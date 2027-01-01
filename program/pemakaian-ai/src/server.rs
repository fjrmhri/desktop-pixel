//! Server HTTP kecil yang hanya menjawab `GET /pemakaian` dan `POST /powershell` dari halaman yang diizinkan.

use std::io::{self, Read, Write};
use std::net::{TcpListener, TcpStream};
use std::panic::{AssertUnwindSafe, catch_unwind};
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::{Duration, Instant};

use crate::powershell::Hasil;

pub const PENANDA: &str = concat!("PemakaianAI/", env!("CARGO_PKG_VERSION"));
const UMUR_HASIL: Duration = Duration::from_secs(30);
const BATAS_TUNGGU: Duration = Duration::from_secs(5);
const BATAS_KEPALA: usize = 16 * 1024;
const BATAS_SAMBUNGAN: usize = 32;

type Baca = Box<dyn FnMut() -> String + Send>;
type Buka = Box<dyn Fn() -> Hasil + Send + Sync>;

struct Sumber {
    baca: Baca,
    simpanan: Option<(Instant, Arc<str>)>,
}

pub struct Server {
    asal: Vec<String>,
    sumber: Mutex<Sumber>,
    buka: Buka,
    sambungan: AtomicUsize,
}

struct Permintaan {
    metode: String,
    jalur: String,
    host: Option<String>,
    asal: Option<String>,
}

fn urai_kepala(kepala: &str) -> Option<Permintaan> {
    let mut baris = kepala.split("\r\n");
    let mut awal = baris.next()?.split(' ');
    let mut p = Permintaan {
        metode: awal.next()?.to_owned(),
        jalur: awal.next()?.to_owned(),
        host: None,
        asal: None,
    };
    if !awal.next()?.starts_with("HTTP/1.") || awal.next().is_some() {
        return None;
    }
    for b in baris.take_while(|b| !b.is_empty()) {
        let (nama, nilai) = b.split_once(':')?;
        let tempat = match nama.to_ascii_lowercase().as_str() {
            "host" => &mut p.host,
            "origin" => &mut p.asal,
            _ => continue,
        };
        // Header kembar ditolak agar pemeriksaan tidak bisa diakali.
        if tempat.replace(nilai.trim().to_owned()).is_some() {
            return None;
        }
    }
    Some(p)
}

fn terima_kepala(s: &mut TcpStream) -> io::Result<Option<Permintaan>> {
    let batas = Instant::now() + BATAS_TUNGGU;
    let mut data = Vec::new();
    let mut potongan = [0; 2048];
    loop {
        let sisa = batas.saturating_duration_since(Instant::now());
        if sisa.is_zero() || data.len() > BATAS_KEPALA {
            return Ok(None);
        }
        s.set_read_timeout(Some(sisa))?;
        let n = s.read(&mut potongan)?;
        if n == 0 {
            return Ok(None);
        }
        data.extend_from_slice(&potongan[..n]);
        if data.windows(4).any(|w| w == b"\r\n\r\n") {
            return Ok(std::str::from_utf8(&data).ok().and_then(urai_kepala));
        }
    }
}

fn kirim(s: &mut TcpStream, status: &str, tambahan: &str, isi: &str) -> io::Result<()> {
    let jawaban = format!(
        "HTTP/1.1 {status}\r\nServer: {PENANDA}\r\nContent-Type: application/json\r\n\
         Cache-Control: no-store\r\n{tambahan}Content-Length: {}\r\nConnection: close\r\n\r\n{isi}",
        isi.len()
    );
    s.write_all(jawaban.as_bytes())
}

impl Server {
    pub fn baru(asal: Vec<String>, baca: Baca, buka: Buka) -> Arc<Self> {
        Arc::new(Self {
            asal,
            sumber: Mutex::new(Sumber { baca, simpanan: None }),
            buka,
            sambungan: AtomicUsize::new(0),
        })
    }

    /// Permintaan yang datang bersamaan menunggu satu pembacaan yang sama.
    fn hasil(&self) -> Option<Arc<str>> {
        let mut kunci = self.sumber.lock().unwrap_or_else(|e| e.into_inner());
        let Sumber { baca, simpanan } = &mut *kunci;
        if let Some((pada, isi)) = simpanan
            && pada.elapsed() < UMUR_HASIL
        {
            return Some(isi.clone());
        }
        let isi: Arc<str> = catch_unwind(AssertUnwindSafe(baca)).ok()?.into();
        *simpanan = Some((Instant::now(), isi.clone()));
        Some(isi)
    }

    fn layani(&self, mut s: TcpStream) -> io::Result<()> {
        s.set_write_timeout(Some(BATAS_TUNGGU))?;
        let port = s.local_addr()?.port();
        let Some(p) = terima_kepala(&mut s)? else {
            return kirim(&mut s, "400 Bad Request", "", r#"{"galat":"permintaan tidak sah"}"#);
        };
        // Host diperiksa agar domain asing yang diarahkan ke 127.0.0.1 tidak bisa membaca data.
        let host = p.host.unwrap_or_default();
        if host != format!("127.0.0.1:{port}") && host != format!("localhost:{port}") {
            return kirim(&mut s, "403 Forbidden", "", r#"{"galat":"host ditolak"}"#);
        }
        let mut tambahan = String::from("Vary: Origin\r\n");
        let asal = p.asal.filter(|a| !a.is_empty());
        let dari_halaman = asal.is_some();
        if let Some(a) = asal {
            if !self.asal.contains(&a) {
                return kirim(&mut s, "403 Forbidden", &tambahan, r#"{"galat":"asal ditolak"}"#);
            }
            tambahan += &format!("Access-Control-Allow-Origin: {a}\r\n");
        }
        if p.jalur == "/powershell" {
            // Browser selalu menyertakan Origin pada POST, jadi permintaan tanpa Origin ditolak.
            if !dari_halaman {
                return kirim(&mut s, "403 Forbidden", &tambahan, r#"{"galat":"asal ditolak"}"#);
            }
            if p.metode != "POST" {
                return kirim(
                    &mut s,
                    "405 Method Not Allowed",
                    &tambahan,
                    r#"{"galat":"hanya POST"}"#,
                );
            }
            let (status, isi) = match (self.buka)() {
                Hasil::Dibuka => ("200 OK", r#"{"powershell":"dibuka"}"#),
                Hasil::Dibatalkan => ("200 OK", r#"{"powershell":"dibatalkan"}"#),
                Hasil::Menunggu => ("200 OK", r#"{"powershell":"menunggu"}"#),
                Hasil::BelumDiatur => ("409 Conflict", r#"{"powershell":"belum-diatur"}"#),
                Hasil::TidakDitemukan => ("409 Conflict", r#"{"powershell":"tidak-ditemukan"}"#),
                Hasil::Gagal => ("500 Internal Server Error", r#"{"powershell":"gagal"}"#),
            };
            return kirim(&mut s, status, &tambahan, isi);
        }
        if p.metode != "GET" {
            return kirim(&mut s, "405 Method Not Allowed", &tambahan, r#"{"galat":"hanya GET"}"#);
        }
        if p.jalur != "/pemakaian" {
            return kirim(&mut s, "404 Not Found", &tambahan, r#"{"galat":"tidak ada"}"#);
        }
        match self.hasil() {
            Some(isi) => kirim(&mut s, "200 OK", &tambahan, &isi),
            None => kirim(
                &mut s,
                "500 Internal Server Error",
                &tambahan,
                r#"{"galat":"gagal membaca"}"#,
            ),
        }
    }

    pub fn jalankan(self: &Arc<Self>, pendengar: TcpListener) {
        for s in pendengar.incoming() {
            let Ok(s) = s else {
                thread::sleep(Duration::from_millis(100));
                continue;
            };
            if self.sambungan.fetch_add(1, Ordering::Relaxed) >= BATAS_SAMBUNGAN {
                self.sambungan.fetch_sub(1, Ordering::Relaxed);
                continue;
            }
            let server = Arc::clone(self);
            thread::spawn(move || {
                let _ = server.layani(s);
                server.sambungan.fetch_sub(1, Ordering::Relaxed);
            });
        }
    }
}
