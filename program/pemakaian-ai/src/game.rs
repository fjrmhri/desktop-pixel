//! Membuka satu game lokal yang ditulis pemilik komputer di `game.json`.
//!
//! Halaman hanya bisa meminta "buka game". Jalur program tidak pernah diterima dari jaringan,
//! dan selama game masih terbuka permintaan berikutnya tidak menjalankan apa pun.

use std::path::{Path, PathBuf};
use std::sync::Mutex;
use std::{fs, io};

use serde::Deserialize;

pub const BERKAS_GAME: &str = "game.json";

#[derive(Deserialize)]
struct Isi {
    program: PathBuf,
    folder: Option<PathBuf>,
}

#[derive(Debug, PartialEq)]
pub struct Tujuan {
    pub program: PathBuf,
    pub folder: PathBuf,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Hasil {
    Dibuka,
    SudahTerbuka,
    BelumDiatur,
    TidakDitemukan,
    Gagal,
}

/// `Err` berisi `BelumDiatur`, `TidakDitemukan`, atau `Gagal` bila isinya tidak sah.
pub fn baca_tujuan(berkas: &Path) -> Result<Tujuan, Hasil> {
    let teks = fs::read_to_string(berkas).map_err(|e| match e.kind() {
        io::ErrorKind::NotFound => Hasil::BelumDiatur,
        _ => Hasil::Gagal,
    })?;
    let isi: Isi =
        serde_json::from_str(teks.trim_start_matches('\u{feff}')).map_err(|_| Hasil::Gagal)?;
    // `.cmd` dan sejenisnya ditolak karena dijalankan lewat cmd.exe dengan aturan kutip berbeda.
    let exe = isi.program.extension().is_some_and(|e| e.eq_ignore_ascii_case("exe"));
    if !isi.program.is_absolute() || !exe {
        return Err(Hasil::Gagal);
    }
    let folder = match isi.folder {
        Some(f) => f,
        None => isi.program.parent().ok_or(Hasil::Gagal)?.to_owned(),
    };
    if !isi.program.is_file() || !folder.is_dir() {
        return Err(Hasil::TidakDitemukan);
    }
    Ok(Tujuan { program: isi.program, folder })
}

pub struct Game {
    berkas: PathBuf,
    proses: Mutex<Option<Proses>>,
}

impl Game {
    pub fn baru(berkas: PathBuf) -> Self {
        Self { berkas, proses: Mutex::new(None) }
    }

    pub fn buka(&self) -> Hasil {
        let mut proses = self.proses.lock().unwrap_or_else(|e| e.into_inner());
        if proses.as_mut().is_some_and(Proses::hidup) {
            return Hasil::SudahTerbuka;
        }
        *proses = None;
        let tujuan = match baca_tujuan(&self.berkas) {
            Ok(t) => t,
            Err(h) => return h,
        };
        match Proses::jalankan(&tujuan) {
            Ok(p) => {
                *proses = Some(p);
                Hasil::Dibuka
            }
            Err(_) => Hasil::Gagal,
        }
    }
}

#[cfg(windows)]
struct Proses(std::os::windows::io::OwnedHandle);

#[cfg(windows)]
impl Proses {
    /// `std::process::Command` meneruskan stdin/stdout milik program ini, yang diarahkan ke NUL,
    /// sehingga game terminal tidak bisa menggambar. Di sini game mendapat konsol baru yang utuh.
    fn jalankan(t: &Tujuan) -> io::Result<Self> {
        use std::os::windows::ffi::OsStrExt;
        use std::os::windows::io::{FromRawHandle, OwnedHandle};
        use std::ptr::null;
        use windows_sys::Win32::Foundation::CloseHandle;
        use windows_sys::Win32::System::Threading::{
            CREATE_NEW_CONSOLE, CreateProcessW, PROCESS_INFORMATION, STARTUPINFOW,
        };

        let lebar = |s: &std::ffi::OsStr| s.encode_wide().chain([0]).collect::<Vec<u16>>();
        let program = lebar(t.program.as_os_str());
        let folder = lebar(t.folder.as_os_str());
        let mut perintah = std::ffi::OsString::from("\"");
        perintah.push(&t.program);
        perintah.push("\"");
        let mut perintah = lebar(&perintah);
        let awal = STARTUPINFOW { cb: size_of::<STARTUPINFOW>() as u32, ..STARTUPINFOW::default() };
        let mut info = PROCESS_INFORMATION::default();
        // SAFETY: semua teks diakhiri nol dan hidup selama pemanggilan; `perintah` bisa ditulis.
        let ok = unsafe {
            CreateProcessW(
                program.as_ptr(),
                perintah.as_mut_ptr(),
                null(),
                null(),
                0,
                CREATE_NEW_CONSOLE,
                null(),
                folder.as_ptr(),
                &awal,
                &mut info,
            )
        };
        if ok == 0 {
            return Err(io::Error::last_os_error());
        }
        // SAFETY: kedua pegangan baru saja dibuat dan hanya dimiliki di sini.
        unsafe {
            CloseHandle(info.hThread);
            Ok(Self(OwnedHandle::from_raw_handle(info.hProcess)))
        }
    }

    fn hidup(&mut self) -> bool {
        use std::os::windows::io::AsRawHandle;
        use windows_sys::Win32::Foundation::WAIT_TIMEOUT;
        use windows_sys::Win32::System::Threading::WaitForSingleObject;
        // SAFETY: pegangan masih dimiliki oleh `self`.
        unsafe { WaitForSingleObject(self.0.as_raw_handle(), 0) == WAIT_TIMEOUT }
    }
}

#[cfg(not(windows))]
struct Proses(std::process::Child);

#[cfg(not(windows))]
impl Proses {
    fn jalankan(t: &Tujuan) -> io::Result<Self> {
        std::process::Command::new(&t.program).current_dir(&t.folder).spawn().map(Self)
    }

    fn hidup(&mut self) -> bool {
        matches!(self.0.try_wait(), Ok(None))
    }
}
