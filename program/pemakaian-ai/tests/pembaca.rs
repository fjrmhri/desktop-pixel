use std::fs;
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};
use std::path::Path;
use std::sync::Arc;
use std::sync::atomic::{AtomicUsize, Ordering};

use chrono::{DateTime, Local, TimeZone, Utc};
use pemakaian_ai::pembaca::{Harian, Lingkungan, Pemakaian, Pembaca};
use pemakaian_ai::powershell::{
    Hasil, JUDUL, KUNCI_JENDELA, Powershell, argumen, baca_folder, tempat,
};
use pemakaian_ai::server::Server;
use rusqlite::Connection;
use serde_json::{Value, json};

fn sekarang() -> DateTime<Utc> {
    Local.with_ymd_and_hms(2026, 12, 29, 12, 0, 0).unwrap().to_utc()
}

fn pembaca(rumah: &Path) -> Pembaca {
    Pembaca::baru(Lingkungan {
        rumah: rumah.into(),
        folder_claude: None,
        appdata: None,
        localappdata: None,
    })
}

fn baca(rumah: &Path) -> Pemakaian {
    pembaca(rumah).baca(sekarang())
}

fn claude(id: &str, keluar: u64, waktu: &str) -> String {
    json!({
        "type": "assistant", "timestamp": waktu, "requestId": "req",
        "message": {
            "id": id, "model": "claude-opus-5-6",
            "content": [{ "type": "text", "text": "RAHASIA\u{2028}" }],
            "usage": {
                "input_tokens": 10, "output_tokens": keluar,
                "cache_creation_input_tokens": 5, "cache_read_input_tokens": 100
            }
        }
    })
    .to_string()
}

fn tulis(berkas: &Path, isi: &str) {
    fs::create_dir_all(berkas.parent().unwrap()).unwrap();
    fs::write(berkas, isi).unwrap();
}

fn varint(mut n: u64) -> Vec<u8> {
    let mut b = Vec::new();
    while n > 127 {
        b.push((n % 128) as u8 + 128);
        n /= 128;
    }
    b.push(n as u8);
    b
}

fn angka(nomor: u64, n: u64) -> Vec<u8> {
    [varint(nomor * 8), varint(n)].concat()
}

fn data(nomor: u64, isi: &[u8]) -> Vec<u8> {
    [varint(nomor * 8 + 2), varint(isi.len() as u64), isi.to_vec()].concat()
}

#[test]
fn tanpa_data_sumber_tidak_ditemukan() {
    let rumah = tempfile::tempdir().unwrap();
    let hasil = baca(rumah.path());
    assert_eq!(hasil.versi, 1);
    assert!(hasil.sumber.iter().all(|s| !s.ditemukan && s.tak_terbaca == 0 && s.harian.is_empty()));
}

#[test]
fn claude_kembar_dihitung_sekali_dan_isi_tidak_bocor() {
    let rumah = tempfile::tempdir().unwrap();
    let proyek = rumah.path().join(".claude/projects/proyek");
    let kini = sekarang().to_rfc3339();
    tulis(
        &proyek.join("a.jsonl"),
        &[
            claude("m1", 1, &kini),
            claude("m1", 40, &kini),
            "baris rusak \"usage\"".into(),
            claude("lama", 9, "2026-01-01T00:00:00Z"),
        ]
        .join("\n"),
    );
    tulis(&proyek.join("cabang.jsonl"), &claude("m1", 40, &kini));
    tulis(&proyek.join("a/subagents/b.jsonl"), &claude("m2", 2, &kini));

    let mut p = pembaca(rumah.path());
    let hasil = p.baca(sekarang());
    assert_eq!(
        hasil.sumber[0].harian,
        [Harian {
            tanggal: "2026-12-29".into(),
            model: "claude-opus-5-6".into(),
            masuk: 20,
            keluar: 42,
            cache_tulis: 10,
            cache_baca: 200,
        }]
    );
    let teks = serde_json::to_string(&hasil).unwrap();
    assert!(!teks.contains("RAHASIA") && !teks.contains("proyek"));

    tulis(&proyek.join("baru.jsonl"), &claude("m3", 8, &kini));
    fs::remove_file(proyek.join("a/subagents/b.jsonl")).unwrap();
    assert_eq!(p.baca(sekarang()).sumber[0].harian[0].keluar, 48);
}

#[test]
fn antigravity_waktu_dari_catatan_atau_langkah() {
    let rumah = tempfile::tempdir().unwrap();
    let folder = rumah.path().join(".gemini/antigravity/conversations");
    fs::create_dir_all(&folder).unwrap();
    let waktu = data(1, &angka(1, sekarang().timestamp() as u64));
    let pakai = |id: &str| {
        data(
            4,
            &[angka(2, 1000), angka(3, 200), angka(5, 70_000), data(11, id.as_bytes())].concat(),
        )
    };
    let nama = data(21, b"Gemini Neon");
    let dari_catatan = data(9, &data(4, &angka(1, sekarang().timestamp() as u64)));
    let a = data(1, &[pakai("r1"), dari_catatan, nama.clone()].concat());
    let b = [data(1, &[pakai("r2"), nama].concat()), data(2, &varint(300))].concat();
    for (berkas, isi) in [("a.db", vec![&a, &b]), ("b.db", vec![&a])] {
        let db = Connection::open(folder.join(berkas)).unwrap();
        db.execute_batch(
            "CREATE TABLE gen_metadata (idx integer PRIMARY KEY, data blob);
             CREATE TABLE steps (idx integer PRIMARY KEY, step_type integer, metadata blob);",
        )
        .unwrap();
        for (i, d) in isi.iter().enumerate() {
            db.execute("INSERT INTO gen_metadata VALUES (?, ?)", (i as i64, d)).unwrap();
        }
        db.execute("INSERT INTO steps VALUES (300, 1, ?)", [&waktu]).unwrap();
    }
    fs::write(folder.join("lama.pb"), "x").unwrap();
    let s = &baca(rumah.path()).sumber[1];
    assert!(s.ditemukan);
    assert_eq!(s.tak_terbaca, 1);
    assert_eq!(s.harian.len(), 1);
    let h = &s.harian[0];
    assert_eq!((h.masuk, h.keluar, h.cache_baca), (2000, 400, 140_000));
    assert_eq!((h.tanggal.as_str(), h.model.as_str()), ("2026-12-29", "Gemini Neon"));
}

fn minta(port: u16, permintaan: &str) -> (u16, String, String) {
    let mut s = TcpStream::connect(("127.0.0.1", port)).unwrap();
    s.write_all(permintaan.replace("PORT", &port.to_string()).as_bytes()).unwrap();
    let mut jawaban = String::new();
    s.read_to_string(&mut jawaban).unwrap();
    let (kepala, isi) = jawaban.split_once("\r\n\r\n").unwrap();
    (kepala[9..12].parse().unwrap(), kepala.to_owned(), isi.to_owned())
}

#[test]
fn server_hanya_menjawab_halaman_yang_diizinkan() {
    let pendengar = TcpListener::bind(("127.0.0.1", 0)).unwrap();
    let port = pendengar.local_addr().unwrap().port();
    let hitungan = Arc::new(AtomicUsize::new(0));
    let h = Arc::clone(&hitungan);
    let server = Server::baru(
        vec!["https://boleh.test".into()],
        Box::new(move || {
            h.fetch_add(1, Ordering::SeqCst);
            std::thread::sleep(std::time::Duration::from_millis(100));
            r#"{"versi":1}"#.into()
        }),
        Box::new(|| panic!("PowerShell tidak diminta")),
    );
    std::thread::spawn(move || server.jalankan(pendengar));

    let sah =
        "GET /pemakaian HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\nOrigin: https://boleh.test\r\n\r\n";
    let bersamaan: Vec<_> = (0..5).map(|_| std::thread::spawn(move || minta(port, sah))).collect();
    for b in bersamaan {
        let (kode, kepala, isi) = b.join().unwrap();
        assert_eq!((kode, isi.as_str()), (200, r#"{"versi":1}"#));
        assert!(kepala.contains("Access-Control-Allow-Origin: https://boleh.test"));
        assert!(kepala.contains("Cache-Control: no-store"));
    }
    assert_eq!(hitungan.load(Ordering::SeqCst), 1);

    let kasus = [
        ("GET /pemakaian HTTP/1.1\r\nhost: localhost:PORT\r\n\r\n", 200),
        (
            "GET /pemakaian HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\nOrigin: https://jahat.test\r\n\r\n",
            403,
        ),
        ("GET /pemakaian HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\nOrigin: null\r\n\r\n", 403),
        ("GET /pemakaian HTTP/1.1\r\nHost: jahat.test:PORT\r\n\r\n", 403),
        ("GET /pemakaian HTTP/1.1\r\n\r\n", 403),
        ("GET /pemakaian HTTP/1.1\r\nHost: jahat.test\r\nHost: 127.0.0.1:PORT\r\n\r\n", 400),
        ("POST /pemakaian HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\n\r\n", 405),
        ("GET / HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\n\r\n", 404),
        ("omong kosong\r\n\r\n", 400),
    ];
    for (permintaan, kode) in kasus {
        let (k, kepala, _) = minta(port, permintaan);
        assert_eq!(k, kode, "{permintaan}");
        assert!(!kepala.contains("Access-Control-Allow-Origin"));
    }
    let _: Value = serde_json::from_str(&minta(port, sah).2).unwrap();
}

#[test]
fn powershell_hanya_dibuka_oleh_halaman_yang_diizinkan() {
    let pendengar = TcpListener::bind(("127.0.0.1", 0)).unwrap();
    let port = pendengar.local_addr().unwrap().port();
    let hitungan = Arc::new(AtomicUsize::new(0));
    let h = Arc::clone(&hitungan);
    let server = Server::baru(
        vec!["https://boleh.test".into()],
        Box::new(|| panic!("pemakaian tidak diminta")),
        Box::new(move || {
            [Hasil::Dibuka, Hasil::Dibatalkan, Hasil::BelumDiatur][h.fetch_add(1, Ordering::SeqCst)]
        }),
    );
    std::thread::spawn(move || server.jalankan(pendengar));

    let ditolak = [
        ("POST /powershell HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\n\r\n", 403),
        ("POST /powershell HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\nOrigin: null\r\n\r\n", 403),
        (
            "POST /powershell HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\nOrigin: https://jahat.test\r\n\r\n",
            403,
        ),
        (
            "POST /powershell HTTP/1.1\r\nHost: jahat.test\r\nOrigin: https://boleh.test\r\n\r\n",
            403,
        ),
        (
            "GET /powershell HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\nOrigin: https://boleh.test\r\n\r\n",
            405,
        ),
    ];
    for (permintaan, kode) in ditolak {
        assert_eq!(minta(port, permintaan).0, kode, "{permintaan}");
    }
    assert_eq!(hitungan.load(Ordering::SeqCst), 0);

    let sah = "POST /powershell HTTP/1.1\r\nHost: 127.0.0.1:PORT\r\nOrigin: https://boleh.test\r\nContent-Length: 0\r\n\r\n";
    for (kode, isi) in [(200, "dibuka"), (200, "dibatalkan"), (409, "belum-diatur")] {
        let (k, kepala, badan) = minta(port, sah);
        assert_eq!((k, badan), (kode, format!(r#"{{"powershell":"{isi}"}}"#)));
        assert!(kepala.contains("Access-Control-Allow-Origin: https://boleh.test"));
    }
}

#[test]
fn powershell_json_diperiksa_sebelum_dipakai() {
    let folder = tempfile::tempdir().unwrap();
    let berkas = folder.path().join("powershell.json");
    let isi = |v: Value| fs::write(&berkas, format!("\u{feff}{v}")).unwrap();

    assert_eq!(baca_folder(&berkas), Err(Hasil::BelumDiatur));
    assert_eq!(Powershell::baru(berkas.clone()).buka(), Hasil::BelumDiatur);
    fs::write(&berkas, "bukan json").unwrap();
    assert_eq!(baca_folder(&berkas), Err(Hasil::Gagal));
    isi(json!({ "folder": "relatif" }));
    assert_eq!(baca_folder(&berkas), Err(Hasil::Gagal));
    isi(json!({ "folder": format!("{}\"; calc", folder.path().display()) }));
    assert_eq!(baca_folder(&berkas), Err(Hasil::Gagal));
    isi(json!({ "folder": folder.path().join("tidak-ada") }));
    assert_eq!(baca_folder(&berkas), Err(Hasil::TidakDitemukan));
    isi(json!({ "folder": folder.path() }));
    assert_eq!(baca_folder(&berkas).unwrap(), folder.path().to_str().unwrap());
}

#[test]
fn nama_folder_tidak_bisa_menjadi_perintah() {
    let perintah = |folder: &str| argumen(r"C:\ps.exe", folder);
    assert_eq!(
        perintah(r"D:\Folder Kerja"),
        r#"/d /v:off /s /c "start "PowerShell Desktop Pixel" "C:\ps.exe" -NoExit -Command "Set-Location -LiteralPath ('D:\Folder Kerja')"""#
    );
    assert!(perintah("D:\\a'; calc").ends_with("('D:\\a''; calc')\"\""));
    assert!(perintah("D:\\a\u{2019}; calc").ends_with("('D:\\a\u{2019}\u{2019}; calc')\"\""));
    assert!(perintah(r"D:\%PATH%").ends_with(r#"('D:\'+[char]37+'PATH'+[char]37+'')"""#));
}

#[test]
fn jendela_powershell_tidak_menutupi_dok() {
    assert_eq!(KUNCI_JENDELA, format!(r"Console\{JUDUL}"));
    // Kiri, atas, kanan, bawah, skala layar.
    for (kerja, dpi) in [
        ((0, 0, 1920, 1128), 144),
        ((0, 0, 1920, 1040), 96),
        ((0, 0, 3840, 2064), 192),
        ((0, 0, 1366, 728), 96),
        ((0, 0, 1024, 728), 96),
        ((72, 48, 1920, 1200), 144),
    ] {
        let t = tempat(kerja, dpi);
        let lebar = (t.kolom * 9 + 34) * dpi / 96;
        let tinggi = (t.baris * 16 + 40) * dpi / 96;
        assert!(t.x > kerja.0 && t.y >= kerja.1, "{t:?}");
        assert!(t.x + lebar <= kerja.2 - 90 * dpi / 96, "menutupi dok: {t:?}");
        assert!(t.y + tinggi <= kerja.3, "menutupi taskbar: {t:?}");
    }
    let t = tempat((0, 0, 1920, 1128), 144);
    assert_eq!((t.kolom, t.baris, t.x, t.y), (100, 30, 36, 174));
}
