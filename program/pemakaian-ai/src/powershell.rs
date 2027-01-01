//! Membuka PowerShell sebagai administrator di folder yang ditulis pemilik komputer.
//!
//! Halaman hanya bisa meminta "buka PowerShell". Folder dibaca dari `powershell.json`, tidak ada
//! perintah atau jalur yang diterima dari jaringan, dan Windows tetap meminta izin lewat UAC.

use std::path::{Path, PathBuf};
use std::sync::{Mutex, TryLockError};
use std::{fs, io};

use serde::Deserialize;

pub const BERKAS_POWERSHELL: &str = "powershell.json";
/// Windows mencari setelan jendela konsol di `HKCU\Console\<judul>`. Judul ini hanya dipakai
/// tombol, jadi PowerShell dan Command Prompt yang dibuka dengan cara lain tidak ikut berubah.
pub const JUDUL: &str = "PowerShell Desktop Pixel";
pub const KUNCI_JENDELA: &str = r"Console\PowerShell Desktop Pixel";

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

/// Ukuran jendela dalam huruf, letaknya dalam piksel layar.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Tempat {
    pub kolom: i32,
    pub baris: i32,
    pub x: i32,
    pub y: i32,
}

/// Tempat di sisi kiri, di tengah antara tepi atas dan taskbar, supaya dok di sisi kanan terlihat.
///
/// `kerja` adalah kiri, atas, kanan, dan bawah layar utama tanpa taskbar.
pub fn tempat((kiri, atas, kanan, bawah): (i32, i32, i32, i32), dpi: i32) -> Tempat {
    let skala = |n: i32| n * dpi / 96;
    // Perkiraan huruf bawaan konsol (Consolas 16), ditambah bilah gulir, judul, dan bingkai.
    let (lebar_huruf, tinggi_huruf) = (skala(9), skala(16));
    let (tepi_lebar, tepi_tinggi) = (skala(34), skala(40));
    let (margin, ruang_dok) = (skala(24), skala(96));
    let kolom =
        ((kanan - kiri - margin - ruang_dok - tepi_lebar) / lebar_huruf.max(1)).clamp(40, 100);
    let baris = ((bawah - atas - 2 * margin - tepi_tinggi) / tinggi_huruf.max(1)).clamp(10, 30);
    let tinggi = baris * tinggi_huruf + tepi_tinggi;
    Tempat { kolom, baris, x: kiri + margin, y: atas + ((bawah - atas - tinggi) / 2).max(0) }
}

/// Argumen `cmd.exe` yang menjalankan PowerShell di `folder`.
///
/// Windows memberi latar biru pada jendela `powershell.exe` yang dibuka langsung. Dengan judul
/// sendiri lewat `start`, jendelanya memakai warna konsol biasa (hitam) dan tempat dari
/// `KUNCI_JENDELA` sejak awal.
/// Folder dipindah lewat perintah karena proses admin bisa dimulai di `System32`.
pub fn argumen(powershell: &str, folder: &str) -> String {
    let mut aman = String::with_capacity(folder.len());
    for huruf in folder.chars() {
        match huruf {
            // PowerShell juga menganggap kutip tunggal melengkung sebagai penutup teks.
            '\'' | '\u{2018}'..='\u{201b}' => aman.extend([huruf, huruf]),
            // `cmd.exe` mengganti %NAMA% walau di dalam kutip, dan tidak punya cara meloloskannya.
            '%' => aman.push_str("'+[char]37+'"),
            _ => aman.push(huruf),
        }
    }
    format!(
        "/d /v:off /s /c \"start \"{JUDUL}\" \"{powershell}\" -NoExit -Command \
         \"Set-Location -LiteralPath ('{aman}')\"\""
    )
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

/// Jendela milik administrator tidak bisa dipindah dari program biasa, jadi tempatnya dititipkan
/// ke Windows sebelum jendela dibuat.
#[cfg(windows)]
fn simpan_tempat() -> io::Result<()> {
    use std::ptr::from_mut;
    use windows_sys::Win32::Foundation::RECT;
    use windows_sys::Win32::UI::HiDpi::{
        DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2, GetDpiForSystem, SetThreadDpiAwarenessContext,
    };
    use windows_sys::Win32::UI::WindowsAndMessaging::{SPI_GETWORKAREA, SystemParametersInfoW};

    let mut kerja = RECT::default();
    // SAFETY: `kerja` adalah RECT yang sah; mode DPI utas dikembalikan seperti semula.
    let (ada, dpi) = unsafe {
        // Tanpa ini Windows memberi ukuran layar yang sudah dikecilkan sesuai skala.
        let lama = SetThreadDpiAwarenessContext(DPI_AWARENESS_CONTEXT_PER_MONITOR_AWARE_V2);
        let ada = SystemParametersInfoW(SPI_GETWORKAREA, 0, from_mut(&mut kerja).cast(), 0);
        let dpi = GetDpiForSystem();
        SetThreadDpiAwarenessContext(lama);
        (ada, dpi)
    };
    if ada == 0 {
        return Err(io::Error::last_os_error());
    }
    let t = tempat((kerja.left, kerja.top, kerja.right, kerja.bottom), dpi as i32);
    let gabung = |rendah: i32, tinggi: i32| {
        u32::from(rendah as i16 as u16) | u32::from(tinggi as i16 as u16) << 16
    };
    let (kunci, _) =
        winreg::RegKey::predef(winreg::enums::HKEY_CURRENT_USER).create_subkey(KUNCI_JENDELA)?;
    kunci.set_value("WindowPosition", &gabung(t.x, t.y))?;
    kunci.set_value("WindowSize", &gabung(t.kolom, t.baris))?;
    // Lebar penyangga yang berbeda memunculkan bilah gulir mendatar.
    kunci.set_value("ScreenBufferSize", &gabung(t.kolom, 9001))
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
    use windows_sys::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, SW_HIDE};

    let lebar = |s: &str| s.encode_utf16().chain([0]).collect::<Vec<u16>>();
    // Ditanyakan ke Windows, bukan PATH, supaya yang mendapat hak admin pasti PowerShell bawaan.
    let mut sistem = [0u16; 260];
    // SAFETY: panjang penyangga sesuai dengan yang dikirim.
    let n = unsafe { GetSystemDirectoryW(sistem.as_mut_ptr(), sistem.len() as u32) } as usize;
    if n == 0 || n >= sistem.len() {
        return Hasil::Gagal;
    }
    let sistem = String::from_utf16_lossy(&sistem[..n]);
    let program = lebar(&format!(r"{sistem}\cmd.exe"));
    let argumen = argumen(&format!(r"{sistem}\WindowsPowerShell\v1.0\powershell.exe"), folder);
    // Bila gagal, PowerShell tetap dibuka di tempat pilihan Windows.
    let _ = simpan_tempat();
    let (kerja, argumen, folder) = (lebar("runas"), lebar(&argumen), lebar(folder));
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
            // Hanya jendela perantara yang disembunyikan; `start` membuka jendela PowerShell.
            nShow: SW_HIDE,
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
