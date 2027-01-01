//! Membuka PowerShell sebagai administrator di folder yang ditulis pemilik komputer.
//!
//! Halaman hanya bisa meminta "buka PowerShell". Folder dibaca dari `powershell.json`, tidak ada
//! perintah atau jalur yang diterima dari jaringan, dan Windows tetap meminta izin lewat UAC.

use std::path::{Path, PathBuf};
use std::sync::{Mutex, TryLockError};
use std::{fs, io};

use serde::Deserialize;

pub const BERKAS_POWERSHELL: &str = "powershell.json";

#[derive(Deserialize)]
struct Isi {
    folder: String,
}

#[derive(Clone, Copy, Debug, PartialEq)]
pub enum Hasil {
    Dibuka,
    Dibatalkan,
    Menunggu,
    BelumDiatur,
    TidakDitemukan,
    Gagal,
}

/// `Err` berisi `BelumDiatur`, `TidakDitemukan`, atau `Gagal` bila isinya tidak sah.
pub fn baca_folder(berkas: &Path) -> Result<String, Hasil> {
    let teks = fs::read_to_string(berkas).map_err(|e| match e.kind() {
        io::ErrorKind::NotFound => Hasil::BelumDiatur,
        _ => Hasil::Gagal,
    })?;
    let isi: Isi =
        serde_json::from_str(teks.trim_start_matches('\u{feff}')).map_err(|_| Hasil::Gagal)?;
    // Tanda kutip ganda tidak sah di nama folder Windows dan bisa memecah baris perintah.
    if !Path::new(&isi.folder).is_absolute() || isi.folder.contains('"') {
        return Err(Hasil::Gagal);
    }
    if !Path::new(&isi.folder).is_dir() {
        return Err(Hasil::TidakDitemukan);
    }
    Ok(isi.folder)
}

/// Warna ke-5 adalah latar biru bawaan jendela PowerShell. Yang diganti paletnya, bukan warna
/// teksnya, supaya latar tetap hitam setelah PSReadLine mengembalikan warna ke bawaan.
const LATAR_HITAM: &str = "Write-Host -NoNewline ([char]27+']4;5;rgb:0c/0c/0c'+[char]7)";

/// Folder dipindah lewat perintah karena proses admin bisa dimulai di `System32`.
pub fn argumen(folder: &str) -> String {
    let mut aman = String::with_capacity(folder.len());
    for huruf in folder.chars() {
        // PowerShell juga menganggap kutip tunggal melengkung sebagai penutup teks.
        if matches!(huruf, '\'' | '\u{2018}'..='\u{201b}') {
            aman.push(huruf);
        }
        aman.push(huruf);
    }
    format!("-NoExit -Command \"{LATAR_HITAM}; Set-Location -LiteralPath '{aman}'\"")
}

pub struct Powershell {
    berkas: PathBuf,
    meminta: Mutex<()>,
}

impl Powershell {
    pub fn baru(berkas: PathBuf) -> Self {
        Self { berkas, meminta: Mutex::new(()) }
    }

    /// Menunggu sampai permintaan izin administrator dijawab.
    pub fn buka(&self) -> Hasil {
        let _kunci = match self.meminta.try_lock() {
            Ok(k) => k,
            Err(TryLockError::Poisoned(k)) => k.into_inner(),
            Err(TryLockError::WouldBlock) => return Hasil::Menunggu,
        };
        match baca_folder(&self.berkas) {
            Ok(folder) => jalankan(&folder),
            Err(h) => h,
        }
    }
}

#[cfg(windows)]
fn jalankan(folder: &str) -> Hasil {
    use std::ptr::null;
    use windows_sys::Win32::Foundation::{ERROR_CANCELLED, GetLastError};
    use windows_sys::Win32::System::Com::{
        COINIT_APARTMENTTHREADED, COINIT_DISABLE_OLE1DDE, CoInitializeEx, CoUninitialize,
    };
    use windows_sys::Win32::System::SystemInformation::GetSystemDirectoryW;
    use windows_sys::Win32::UI::Shell::{
        SEE_MASK_FLAG_NO_UI, SEE_MASK_NOASYNC, SHELLEXECUTEINFOW, ShellExecuteExW,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, SW_SHOWNORMAL};

    let lebar = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>();
    // Ditanyakan ke Windows, bukan PATH, supaya yang mendapat hak admin pasti PowerShell bawaan.
    let mut sistem = [0u16; 260];
    // SAFETY: panjang penyangga sesuai dengan yang dikirim.
    let n = unsafe { GetSystemDirectoryW(sistem.as_mut_ptr(), sistem.len() as u32) } as usize;
    if n == 0 || n >= sistem.len() {
        return Hasil::Gagal;
    }
    let sistem = String::from_utf16_lossy(&sistem[..n]);
    let program = lebar(&format!(r"{sistem}\WindowsPowerShell\v1.0\powershell.exe"));
    let (kerja, argumen, folder) = (lebar("runas"), lebar(&argumen(folder)), lebar(folder));
    // SAFETY: semua teks diakhiri nol dan hidup selama pemanggilan; COM ditutup hanya bila dibuka.
    unsafe {
        let com =
            CoInitializeEx(null(), (COINIT_APARTMENTTHREADED | COINIT_DISABLE_OLE1DDE) as u32);
        let mut info = SHELLEXECUTEINFOW {
            cbSize: size_of::<SHELLEXECUTEINFOW>() as u32,
            fMask: SEE_MASK_NOASYNC | SEE_MASK_FLAG_NO_UI,
            // Tanpa jendela pemilik, Windows menaruh permintaan izin di taskbar saja.
            hwnd: GetForegroundWindow(),
            lpVerb: kerja.as_ptr(),
            lpFile: program.as_ptr(),
            lpParameters: argumen.as_ptr(),
            lpDirectory: folder.as_ptr(),
            nShow: SW_SHOWNORMAL,
            ..Default::default()
        };
        let hasil = if ShellExecuteExW(&mut info) != 0 {
            Hasil::Dibuka
        } else if GetLastError() == ERROR_CANCELLED {
            Hasil::Dibatalkan
        } else {
            Hasil::Gagal
        };
        if com >= 0 {
            CoUninitialize();
        }
        hasil
    }
}

#[cfg(not(windows))]
fn jalankan(_folder: &str) -> Hasil {
    Hasil::Gagal
}
