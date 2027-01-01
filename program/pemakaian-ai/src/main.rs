#![cfg_attr(windows, windows_subsystem = "windows")]

use std::io::{ErrorKind, Write};
use std::net::{Ipv4Addr, TcpListener};
use std::path::PathBuf;
use std::process::ExitCode;

use chrono::Utc;
use pemakaian_ai::pembaca::{Galat, Lingkungan, Pembaca};
use pemakaian_ai::powershell::{BERKAS_POWERSHELL, Powershell};
use pemakaian_ai::server::Server;
use pemakaian_ai::{ASAL_BAWAAN, PORT_BAWAAN};

fn buka_port(port: u16) -> Result<TcpListener, Galat> {
    loop {
        match TcpListener::bind((Ipv4Addr::LOCALHOST, port)) {
            // Versi Node.js mungkin masih berjalan; ambil alih begitu jendelanya ditutup.
            Err(e) if cfg!(windows) && e.kind() == ErrorKind::AddrInUse => {
                std::thread::sleep(std::time::Duration::from_secs(5));
            }
            Err(e) if e.kind() == ErrorKind::AddrInUse => {
                return Err(format!(
                    "Port {port} sudah dipakai. Mungkin program ini sudah berjalan."
                )
                .into());
            }
            hasil => return Ok(hasil?),
        }
    }
}

fn utama() -> Result<(), Galat> {
    let argumen: Vec<String> = std::env::args().skip(1).collect();
    let opsi = |nama: &str| {
        argumen.iter().find_map(|a| a.strip_prefix("--")?.strip_prefix(nama)?.strip_prefix('='))
    };
    let ada = |nama: &str| argumen.iter().any(|a| a == nama);

    #[cfg(windows)]
    {
        use pemakaian_ai::pemasangan;
        if ada("--copot") {
            return pemasangan::copot(ada("--senyap"), ada("--dari-salinan"));
        }
        if !ada("--layani") && !ada("--sekali") {
            return pemasangan::pasang(ada("--senyap"));
        }
    }

    let rumah = match opsi("rumah") {
        Some(r) => PathBuf::from(r),
        None => std::env::home_dir().ok_or("Folder pengguna tidak ditemukan.")?,
    };
    let mut pembaca = Pembaca::baru(Lingkungan::dari_sistem(rumah));
    if ada("--sekali") {
        let isi = serde_json::to_string_pretty(&pembaca.baca(Utc::now()))?;
        writeln!(std::io::stdout(), "{isi}")?;
        return Ok(());
    }

    #[cfg(windows)]
    if !pemakaian_ai::pemasangan::jaga_satu_proses()? {
        return Ok(());
    }
    let port = opsi("port").map_or(Ok(PORT_BAWAAN), str::parse)?;
    let mut asal: Vec<String> = ASAL_BAWAAN.map(String::from).into();
    asal.extend(opsi("asal").into_iter().flat_map(|a| a.split(',')).map(String::from));
    let berkas_powershell = match opsi("powershell") {
        Some(b) => PathBuf::from(b),
        None => std::env::current_exe()?.with_file_name(BERKAS_POWERSHELL),
    };
    let powershell = Powershell::baru(berkas_powershell);
    let pendengar = buka_port(port)?;
    let _ = writeln!(
        std::io::stdout(),
        "Pemakaian AI siap di http://{}/pemakaian",
        pendengar.local_addr()?
    );
    let server = Server::baru(
        asal,
        Box::new(move || serde_json::to_string(&pembaca.baca(Utc::now())).expect("JSON sah")),
        Box::new(move || powershell.buka()),
    );
    server.jalankan(pendengar);
    Ok(())
}

fn main() -> ExitCode {
    match utama() {
        Ok(()) => ExitCode::SUCCESS,
        Err(galat) => {
            let _ = writeln!(std::io::stderr(), "{galat}");
            ExitCode::FAILURE
        }
    }
}
