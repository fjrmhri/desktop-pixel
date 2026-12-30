//! Pencarian berkas, penggabungan catatan, dan jumlah per hari untuk semua sumber.

use std::collections::{HashMap, HashSet};
use std::fs::{self, DirEntry};
use std::path::{Path, PathBuf};
use std::time::SystemTime;

use chrono::{
    DateTime, Days, Duration, Local, LocalResult, NaiveDate, NaiveTime, SecondsFormat, TimeZone,
    Utc,
};
use serde::Serialize;

use crate::{antigravity, claude};

pub const JUMLAH_HARI: u64 = 30;

pub type Galat = Box<dyn std::error::Error + Send + Sync>;

#[derive(Clone, Copy, Default)]
pub struct Token {
    pub masuk: u64,
    pub keluar: u64,
    pub cache_tulis: u64,
    pub cache_baca: u64,
}

#[derive(Clone)]
pub struct Catatan {
    pub kunci: String,
    /// Milidetik sejak epoch; 0 bila tidak diketahui.
    pub waktu: i64,
    pub model: String,
    pub token: Token,
}

pub struct HasilBerkas {
    pub catatan: Vec<Catatan>,
    pub tak_terbaca: bool,
}

pub struct Lingkungan {
    pub rumah: PathBuf,
    pub folder_claude: Option<PathBuf>,
    pub appdata: Option<PathBuf>,
    pub localappdata: Option<PathBuf>,
}

impl Lingkungan {
    pub fn dari_sistem(rumah: PathBuf) -> Self {
        let env = |n: &str| std::env::var_os(n).filter(|v| !v.is_empty()).map(PathBuf::from);
        Self {
            rumah,
            folder_claude: env("CLAUDE_CONFIG_DIR"),
            appdata: env("APPDATA"),
            localappdata: env("LOCALAPPDATA"),
        }
    }
}

#[derive(Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct Harian {
    pub tanggal: String,
    pub model: String,
    pub masuk: u64,
    pub keluar: u64,
    pub cache_tulis: u64,
    pub cache_baca: u64,
}

#[derive(Serialize, Debug, PartialEq)]
#[serde(rename_all = "camelCase")]
pub struct HasilSumber {
    pub id: &'static str,
    pub ditemukan: bool,
    pub tak_terbaca: usize,
    pub harian: Vec<Harian>,
}

#[derive(Serialize)]
pub struct Pemakaian {
    pub versi: u8,
    pub dibuat: String,
    pub sumber: Vec<HasilSumber>,
}

pub fn isi_folder(folder: &Path) -> Option<Vec<DirEntry>> {
    let mut isi: Vec<DirEntry> = fs::read_dir(folder).ok()?.flatten().collect();
    isi.sort_by_key(DirEntry::file_name);
    Some(isi)
}

fn cari_berkas(folder: &Path, akhiran: &[&str], kedalaman: u8, hasil: &mut Vec<PathBuf>) {
    for e in isi_folder(folder).unwrap_or_default() {
        let Ok(jenis) = e.file_type() else { continue };
        if jenis.is_file() {
            let nama = e.file_name();
            if akhiran.iter().any(|a| nama.to_string_lossy().ends_with(a)) {
                hasil.push(e.path());
            }
        } else if jenis.is_dir() && kedalaman > 0 {
            cari_berkas(&e.path(), akhiran, kedalaman - 1, hasil);
        }
    }
}

/// Menyatukan catatan dengan kunci yang sama. Satu jawaban bisa tercatat berkali-kali: Claude
/// menulis ulang baris selama streaming, dan sesi hasil cabang menyalin riwayat sesi asalnya.
pub fn gabung_catatan<'a>(kelompok: impl IntoIterator<Item = &'a [Catatan]>) -> Vec<Catatan> {
    let mut letak: HashMap<&str, usize> = HashMap::new();
    let mut hasil: Vec<Catatan> = Vec::new();
    for c in kelompok.into_iter().flatten() {
        match letak.get(c.kunci.as_str()) {
            None => {
                letak.insert(&c.kunci, hasil.len());
                hasil.push(c.clone());
            }
            Some(&i) if c.token.keluar > hasil[i].token.keluar => {
                let waktu = c.waktu.min(hasil[i].waktu);
                hasil[i] = Catatan { waktu, ..c.clone() };
            }
            Some(_) => {}
        }
    }
    hasil
}

fn tanggal_lokal(ms: i64) -> Option<NaiveDate> {
    Some(DateTime::<Utc>::from_timestamp_millis(ms)?.with_timezone(&Local).date_naive())
}

/// Awal hari lokal pertama yang masuk hitungan.
fn batas_waktu(sekarang: DateTime<Utc>) -> i64 {
    let hari = sekarang.with_timezone(&Local).date_naive() - Days::new(JUMLAH_HARI - 1);
    let mut awal = hari.and_time(NaiveTime::MIN);
    loop {
        match Local.from_local_datetime(&awal) {
            LocalResult::Single(t) | LocalResult::Ambiguous(t, _) => return t.timestamp_millis(),
            // Tengah malam dilewati pergantian waktu musim panas.
            LocalResult::None => awal += Duration::minutes(30),
        }
    }
}

fn jumlahkan_harian(catatan: Vec<Catatan>, awal: i64) -> Vec<Harian> {
    let mut letak: HashMap<(NaiveDate, String), usize> = HashMap::new();
    let mut hasil: Vec<Harian> = Vec::new();
    for c in catatan {
        if c.waktu < awal {
            continue;
        }
        let Some(tanggal) = tanggal_lokal(c.waktu) else { continue };
        let i = *letak.entry((tanggal, c.model.clone())).or_insert_with(|| {
            hasil.push(Harian {
                tanggal: tanggal.to_string(),
                model: c.model,
                masuk: 0,
                keluar: 0,
                cache_tulis: 0,
                cache_baca: 0,
            });
            hasil.len() - 1
        });
        let h = &mut hasil[i];
        h.masuk = h.masuk.saturating_add(c.token.masuk);
        h.keluar = h.keluar.saturating_add(c.token.keluar);
        h.cache_tulis = h.cache_tulis.saturating_add(c.token.cache_tulis);
        h.cache_baca = h.cache_baca.saturating_add(c.token.cache_baca);
    }
    hasil.sort_by(|a, b| a.tanggal.cmp(&b.tanggal));
    hasil
}

type Sidik = (SystemTime, u64, Option<(SystemTime, u64)>);

fn sidik(berkas: &Path) -> Result<(SystemTime, Sidik), Galat> {
    let m = fs::metadata(berkas)?;
    let ubah = m.modified()?;
    let wal = if berkas.extension().is_some_and(|e| e == "db") {
        let mut nama = berkas.as_os_str().to_owned();
        nama.push("-wal");
        fs::metadata(nama).ok().and_then(|w| Some((w.modified().ok()?, w.len())))
    } else {
        None
    };
    let terbaru = wal.map_or(ubah, |(w, _)| w.max(ubah));
    Ok((terbaru, (ubah, m.len(), wal)))
}

struct Sumber {
    id: &'static str,
    folder: fn(&Lingkungan) -> Vec<PathBuf>,
    akhiran: &'static [&'static str],
    kedalaman: u8,
    baca: fn(&Path) -> Result<HasilBerkas, Galat>,
    /// Berkas yang tidak berubah tidak dibaca ulang.
    simpanan: HashMap<PathBuf, (Sidik, HasilBerkas)>,
}

impl Sumber {
    /// Hasil `Ok(false)` berarti berkas terlalu lama untuk dihitung.
    fn segarkan(&mut self, berkas: &Path, awal: SystemTime) -> Result<bool, Galat> {
        let (ubah, tanda) = sidik(berkas)?;
        if ubah < awal {
            return Ok(false);
        }
        if self.simpanan.get(berkas).is_none_or(|(t, _)| *t != tanda) {
            let isi = (self.baca)(berkas)?;
            self.simpanan.insert(berkas.to_owned(), (tanda, isi));
        }
        Ok(true)
    }

    fn hitung(&mut self, l: &Lingkungan, awal: i64) -> HasilSumber {
        let batas: SystemTime =
            DateTime::<Utc>::from_timestamp_millis(awal).unwrap_or_default().into();
        let folder = (self.folder)(l);
        let mut berkas = Vec::new();
        for f in &folder {
            cari_berkas(f, self.akhiran, self.kedalaman, &mut berkas);
        }
        let mut tak_terbaca = 0;
        let mut dipakai = Vec::new();
        for b in berkas {
            match self.segarkan(&b, batas) {
                Ok(false) => continue,
                Ok(true) => {}
                Err(_) => tak_terbaca += 1,
            }
            dipakai.push(b);
        }
        let masih_ada: HashSet<&PathBuf> = dipakai.iter().collect();
        self.simpanan.retain(|b, _| masih_ada.contains(b));
        let isi: Vec<&HasilBerkas> =
            dipakai.iter().filter_map(|b| Some(&self.simpanan.get(b)?.1)).collect();
        tak_terbaca += isi.iter().filter(|i| i.tak_terbaca).count();
        HasilSumber {
            id: self.id,
            ditemukan: folder.iter().any(|f| fs::read_dir(f).is_ok()),
            tak_terbaca,
            harian: jumlahkan_harian(
                gabung_catatan(isi.iter().map(|i| i.catatan.as_slice())),
                awal,
            ),
        }
    }
}

pub struct Pembaca {
    lingkungan: Lingkungan,
    sumber: [Sumber; 2],
}

impl Pembaca {
    pub fn baru(lingkungan: Lingkungan) -> Self {
        Self {
            lingkungan,
            sumber: [
                Sumber {
                    id: "claude",
                    folder: claude::folder,
                    akhiran: &[".jsonl"],
                    kedalaman: 4,
                    baca: claude::baca_transkrip,
                    simpanan: HashMap::new(),
                },
                Sumber {
                    id: "antigravity",
                    folder: antigravity::folder,
                    akhiran: &[".db", ".pb"],
                    kedalaman: 0,
                    baca: antigravity::baca_percakapan,
                    simpanan: HashMap::new(),
                },
            ],
        }
    }

    pub fn baca(&mut self, sekarang: DateTime<Utc>) -> Pemakaian {
        let awal = batas_waktu(sekarang);
        Pemakaian {
            versi: 1,
            dibuat: sekarang.to_rfc3339_opts(SecondsFormat::Millis, true),
            sumber: self.sumber.iter_mut().map(|s| s.hitung(&self.lingkungan, awal)).collect(),
        }
    }
}
