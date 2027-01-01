//! Pemasangan untuk satu pengguna Windows, tanpa hak administrator.

use std::fs;
use std::io::{ErrorKind, Read, Write};
use std::net::{Ipv4Addr, TcpStream};
use std::path::{Path, PathBuf};
use std::process::{Command, Stdio};
use std::ptr::{null, null_mut};
use std::thread;
use std::time::{Duration, Instant};

use serde_json::Value;
use windows_sys::Win32::Foundation::{CloseHandle, ERROR_ALREADY_EXISTS, GetLastError};
use windows_sys::Win32::System::Threading::{
    CreateEventW, EVENT_MODIFY_STATE, INFINITE, OpenEventW, SetEvent, WaitForSingleObject,
};
use windows_sys::Win32::UI::WindowsAndMessaging::{
    MB_ICONERROR, MB_ICONINFORMATION, MB_OK, MB_SETFOREGROUND, MessageBoxW,
};
use winreg::RegKey;
use winreg::enums::{HKEY_CURRENT_USER, KEY_SET_VALUE};

use crate::PORT_BAWAAN;
use crate::pembaca::Galat;
use crate::powershell::{BERKAS_POWERSHELL, Hasil, KUNCI_JENDELA, baca_folder};
use crate::server::PENANDA;

const NAMA: &str = "PemakaianAI";
const BERKAS: &str = "pemakaian-ai.exe";
/// Dipakai tombol Game di versi 1.1; hanya perlu dibersihkan saat mencopot.
const BERKAS_GAME_LAMA: &str = "game.json";
const JUDUL: &str = "Pemakaian AI";
const KUNCI_MULAI: &str = r"Software\Microsoft\Windows\CurrentVersion\Run";
const KUNCI_COPOT: &str = r"Software\Microsoft\Windows\CurrentVersion\Uninstall\PemakaianAI";
const PERISTIWA_BERHENTI: &str = r"Local\PemakaianAI-berhenti";

fn lebar(s: &str) -> Vec<u16> {
    s.encode_utf16().chain([0]).collect()
}

fn folder_env(nama: &str) -> Result<PathBuf, Galat> {
    std::env::var_os(nama)
        .filter(|v| !v.is_empty())
        .map(PathBuf::from)
        .ok_or_else(|| format!("Variabel {nama} tidak ditemukan.").into())
}

fn folder_pasang() -> Result<PathBuf, Galat> {
    Ok(folder_env("LOCALAPPDATA")?.join("Programs").join(NAMA))
}

/// Tunggu tanda berhenti di latar. Hasil `false` berarti program sudah berjalan.
pub fn jaga_satu_proses() -> Result<bool, Galat> {
    let nama = lebar(PERISTIWA_BERHENTI);
    // SAFETY: `nama` diakhiri nol dan hidup selama pemanggilan.
    let (peristiwa, galat) = unsafe { (CreateEventW(null(), 1, 0, nama.as_ptr()), GetLastError()) };
    if peristiwa.is_null() {
        return Err(std::io::Error::from_raw_os_error(galat as i32).into());
    }
    if galat == ERROR_ALREADY_EXISTS {
        return Ok(false);
    }
    let alamat = peristiwa as usize;
    thread::spawn(move || {
        // SAFETY: pegangan peristiwa tidak pernah ditutup selama proses hidup.
        unsafe { WaitForSingleObject(alamat as _, INFINITE) };
        std::process::exit(0);
    });
    Ok(true)
}

fn hentikan() -> Result<(), Galat> {
    let nama = lebar(PERISTIWA_BERHENTI);
    let batas = Instant::now() + Duration::from_secs(10);
    loop {
        // SAFETY: `nama` diakhiri nol; pegangan ditutup sebelum putaran berikutnya.
        let berjalan = unsafe {
            let p = OpenEventW(EVENT_MODIFY_STATE, 0, nama.as_ptr());
            if !p.is_null() {
                SetEvent(p);
                CloseHandle(p);
            }
            !p.is_null()
        };
        if !berjalan {
            return Ok(());
        }
        if Instant::now() > batas {
            return Err(
                "Program yang lama tidak mau berhenti. Coba lagi setelah masuk ulang ke Windows."
                    .into(),
            );
        }
        thread::sleep(Duration::from_millis(100));
    }
}

/// Berkas program bisa masih terkunci sesaat setelah prosesnya berhenti.
fn ulangi(mut kerja: impl FnMut() -> std::io::Result<()>) -> std::io::Result<()> {
    for _ in 0..50 {
        match kerja() {
            Err(e) if e.kind() != ErrorKind::NotFound => thread::sleep(Duration::from_millis(100)),
            hasil => return hasil,
        }
    }
    kerja()
}

fn jalankan(program: &Path, argumen: &[&str]) -> Result<(), Galat> {
    Command::new(program)
        .args(argumen)
        .current_dir(folder_env("LOCALAPPDATA")?)
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .spawn()?;
    Ok(())
}

fn daftarkan(program: &Path) -> Result<(), Galat> {
    let pengguna = RegKey::predef(HKEY_CURRENT_USER);
    let jalur = program.display();
    let (mulai, _) = pengguna.create_subkey(KUNCI_MULAI)?;
    mulai.set_value(NAMA, &format!("\"{jalur}\" --layani"))?;
    let (copot, _) = pengguna.create_subkey(KUNCI_COPOT)?;
    copot.set_value("DisplayName", &"Pemakaian AI (Desktop Pixel)")?;
    copot.set_value("DisplayVersion", &env!("CARGO_PKG_VERSION"))?;
    copot.set_value("Publisher", &"Desktop Pixel")?;
    copot.set_value("InstallLocation", &program.parent().unwrap_or(program).as_os_str())?;
    copot.set_value("UninstallString", &format!("\"{jalur}\" --copot"))?;
    copot.set_value("QuietUninstallString", &format!("\"{jalur}\" --copot --senyap"))?;
    copot.set_value("NoModify", &1u32)?;
    copot.set_value("NoRepair", &1u32)?;
    Ok(())
}

/// Hapus pemulai versi Node.js, hanya bila isinya memang menjalankan skrip lama.
fn hapus_pemulai_lama() -> bool {
    let Ok(roaming) = folder_env("APPDATA") else { return false };
    let berkas = roaming.join(r"Microsoft\Windows\Start Menu\Programs\Startup\pemakaian-ai.cmd");
    fs::read(&berkas).is_ok_and(|isi| String::from_utf8_lossy(&isi).contains("pemakaian-ai.mjs"))
        && fs::remove_file(&berkas).is_ok()
}

fn minta() -> std::io::Result<String> {
    let mut s = TcpStream::connect_timeout(
        &(Ipv4Addr::LOCALHOST, PORT_BAWAAN).into(),
        Duration::from_secs(1),
    )?;
    s.set_read_timeout(Some(Duration::from_secs(30)))?;
    write!(
        s,
        "GET /pemakaian HTTP/1.1\r\nHost: 127.0.0.1:{PORT_BAWAAN}\r\nConnection: close\r\n\r\n"
    )?;
    let mut jawaban = String::new();
    s.read_to_string(&mut jawaban)?;
    Ok(jawaban)
}

/// Tanya server yang baru dijalankan, lalu jelaskan apa yang ditemukannya.
fn periksa() -> String {
    let batas = Instant::now() + Duration::from_secs(10);
    let jawaban = loop {
        match minta() {
            Ok(j) => break j,
            Err(_) if Instant::now() < batas => thread::sleep(Duration::from_millis(200)),
            Err(_) => return "Program sudah dijalankan, tetapi belum menjawab. Tunggu sebentar sebelum menekan Hubungkan.".into(),
        }
    };
    if !jawaban.contains(&format!("Server: {PENANDA}")) {
        return "Versi lama atau program lain masih memakai alamat yang sama. Tutup jendela hitam \"Pemakaian AI\" (Node.js); versi baru mengambil alih dalam beberapa detik.".into();
    }
    let isi: Value = jawaban
        .split_once("\r\n\r\n")
        .and_then(|(_, isi)| serde_json::from_str(isi).ok())
        .unwrap_or_default();
    let baris = |id: &str, nama: &str| {
        let ada = isi["sumber"]
            .as_array()
            .and_then(|s| s.iter().find(|s| s["id"] == id))
            .is_some_and(|s| s["ditemukan"] == true);
        format!("{nama}: {}", if ada { "catatan ditemukan" } else { "catatan tidak ditemukan" })
    };
    format!("{}\n{}", baris("claude", "Claude"), baris("antigravity", "Antigravity"))
}

/// `powershell.json` di samping berkas pemasang disalin; tanpa itu, pengaturan lama tetap dipakai.
fn pasang_powershell(asal: &Path, tujuan: &Path) -> Result<String, Galat> {
    let baru = asal.with_file_name(BERKAS_POWERSHELL);
    let terpasang = tujuan.with_file_name(BERKAS_POWERSHELL);
    if baru.is_file()
        && fs::canonicalize(&baru)? != fs::canonicalize(&terpasang).unwrap_or_default()
    {
        fs::copy(&baru, &terpasang)?;
    }
    Ok(match baca_folder(&terpasang) {
        Ok(f) => format!("Tombol PowerShell membuka: {f}"),
        Err(Hasil::BelumDiatur) => {
            "Tombol PowerShell: belum diatur (powershell.json tidak ada di samping berkas pemasang)"
                .into()
        }
        Err(Hasil::TidakDitemukan) => {
            "Tombol PowerShell: folder di powershell.json tidak ditemukan".into()
        }
        Err(_) => "Tombol PowerShell: isi powershell.json tidak sah".into(),
    })
}

fn tampilkan(senyap: bool, isi: &str, galat: bool) {
    if senyap {
        let _ = writeln!(std::io::stdout(), "{isi}");
        return;
    }
    let ikon = if galat { MB_ICONERROR } else { MB_ICONINFORMATION };
    // SAFETY: kedua teks diakhiri nol dan hidup selama pemanggilan.
    unsafe {
        MessageBoxW(
            null_mut(),
            lebar(isi).as_ptr(),
            lebar(JUDUL).as_ptr(),
            MB_OK | MB_SETFOREGROUND | ikon,
        );
    }
}

fn laporkan(senyap: bool, awalan: &str, hasil: Result<String, Galat>) -> Result<(), Galat> {
    match hasil {
        Ok(isi) => {
            tampilkan(senyap, &isi, false);
            Ok(())
        }
        Err(e) => {
            tampilkan(senyap, &format!("{awalan}\n\n{e}"), true);
            Err(e)
        }
    }
}

pub fn pasang(senyap: bool) -> Result<(), Galat> {
    laporkan(senyap, "Pemasangan gagal.", kerjakan_pasang())
}

fn kerjakan_pasang() -> Result<String, Galat> {
    let folder = folder_pasang()?;
    let tujuan = folder.join(BERKAS);
    let ini = std::env::current_exe()?;
    hentikan()?;
    fs::create_dir_all(&folder)?;
    if fs::canonicalize(&ini)? != fs::canonicalize(&tujuan).unwrap_or_default() {
        let isi = fs::read(&ini)?;
        ulangi(|| fs::write(&tujuan, &isi))?;
    }
    let powershell = pasang_powershell(&ini, &tujuan)?;
    daftarkan(&tujuan)?;
    let pemulai_lama = hapus_pemulai_lama();
    jalankan(&tujuan, &["--layani"])?;
    let mut isi = format!(
        "Terpasang dan sudah berjalan di latar. Program ikut menyala setiap kali Anda masuk ke Windows.\n\n{}\n{powershell}\n\n\
         Untuk angka token, buka panel Token di wallpaper lalu tekan Hubungkan.\n\n\
         Untuk mencopot: Settings > Apps > Installed apps > Pemakaian AI (Desktop Pixel).",
        periksa()
    );
    if pemulai_lama {
        isi += "\n\nPemulai otomatis versi Node.js (pemakaian-ai.cmd) sudah dihapus.";
    }
    Ok(isi)
}

pub fn copot(senyap: bool, dari_salinan: bool) -> Result<(), Galat> {
    if !dari_salinan {
        // Program yang sedang berjalan tidak bisa menghapus berkasnya sendiri.
        let salinan = std::env::temp_dir().join("pemakaian-ai-copot.exe");
        let isi = fs::read(std::env::current_exe()?)?;
        ulangi(|| fs::write(&salinan, &isi))?;
        let mut argumen = vec!["--copot", "--dari-salinan"];
        if senyap {
            argumen.push("--senyap");
        }
        return jalankan(&salinan, &argumen);
    }
    laporkan(senyap, "Pencopotan gagal.", kerjakan_copot())
}

fn abaikan_tidak_ada(hasil: std::io::Result<()>) -> std::io::Result<()> {
    match hasil {
        Err(e) if e.kind() == ErrorKind::NotFound => Ok(()),
        lain => lain,
    }
}

fn kerjakan_copot() -> Result<String, Galat> {
    let pengguna = RegKey::predef(HKEY_CURRENT_USER);
    abaikan_tidak_ada(
        pengguna
            .open_subkey_with_flags(KUNCI_MULAI, KEY_SET_VALUE)
            .and_then(|k| k.delete_value(NAMA)),
    )?;
    hentikan()?;
    let folder = folder_pasang()?;
    abaikan_tidak_ada(ulangi(|| fs::remove_file(folder.join(BERKAS))))?;
    for berkas in [BERKAS_POWERSHELL, BERKAS_GAME_LAMA] {
        abaikan_tidak_ada(fs::remove_file(folder.join(berkas)))?;
    }
    // Hanya folder kosong yang dihapus; berkas lain di dalamnya dibiarkan.
    let _ = fs::remove_dir(&folder);
    abaikan_tidak_ada(pengguna.delete_subkey(KUNCI_JENDELA))?;
    abaikan_tidak_ada(pengguna.delete_subkey(KUNCI_COPOT))?;
    Ok("Pemakaian AI sudah dicopot. Catatan Claude dan Antigravity tidak diubah.".into())
}
