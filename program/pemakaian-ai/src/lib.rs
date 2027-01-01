//! Pembaca pemakaian token AI untuk panel Token di Desktop Pixel.
//!
//! Berjalan di komputer sendiri dan hanya melayani 127.0.0.1. Yang dikirim ke halaman hanya
//! tanggal, nama model, dan jumlah token. Semua berkas sumber dibuka dalam mode baca.
//! Program ini juga membuka PowerShell admin di folder pilihan pemilik komputer (lihat `powershell`).
//! Kontrak datanya sama dengan `skrip/pemakaian-ai.mjs`.

pub mod antigravity;
pub mod claude;
#[cfg(windows)]
pub mod pemasangan;
pub mod pembaca;
pub mod powershell;
pub mod server;

pub const PORT_BAWAAN: u16 = 43117;
pub const ASAL_BAWAAN: [&str; 2] = ["https://desktop-pixel.vercel.app", "http://localhost:3000"];
