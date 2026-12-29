//! Transkrip JSONL Claude Code (terminal dan tab Code Claude Desktop) dan sesi Cowork lokal.

use std::fs::File;
use std::io::{BufRead, BufReader};
use std::path::{Path, PathBuf};

use chrono::DateTime;
use serde::Deserialize;
use serde_json::Value;

use crate::pembaca::{Catatan, Galat, HasilBerkas, Lingkungan, Token, gabung_catatan, isi_folder};

#[derive(Deserialize)]
struct Baris {
    #[serde(rename = "type")]
    jenis: Option<Value>,
    timestamp: Option<Value>,
    #[serde(rename = "requestId")]
    id_permintaan: Option<Value>,
    message: Option<Pesan>,
}

#[derive(Deserialize)]
struct Pesan {
    id: Option<Value>,
    model: Option<Value>,
    usage: Option<Value>,
}

/// Satu baris transkrip menjadi catatan pemakaian, atau `None` bila bukan jawaban model.
pub fn urai_baris(baris: &str) -> Option<Catatan> {
    if !baris.contains("\"usage\"") {
        return None;
    }
    let isi: Baris = serde_json::from_str(baris).ok()?;
    if isi.jenis?.as_str()? != "assistant" {
        return None;
    }
    let pesan = isi.message?;
    let pakai = pesan.usage?;
    let id = pesan.id?.as_str().filter(|s| !s.is_empty())?.to_owned();
    let waktu = DateTime::parse_from_rfc3339(isi.timestamp?.as_str()?).ok()?;
    let model = match pesan.model {
        Some(Value::String(m)) => m,
        _ => "tidak diketahui".into(),
    };
    if model == "<synthetic>" {
        return None;
    }
    let permintaan = isi.id_permintaan.as_ref().and_then(Value::as_str).unwrap_or("");
    let angka = |nama: &str| pakai.get(nama).and_then(Value::as_f64).map_or(0, |n| n as u64);
    Some(Catatan {
        kunci: format!("{id}:{permintaan}"),
        waktu: waktu.timestamp_millis(),
        model,
        token: Token {
            masuk: angka("input_tokens"),
            keluar: angka("output_tokens"),
            cache_tulis: angka("cache_creation_input_tokens"),
            cache_baca: angka("cache_read_input_tokens"),
        },
    })
}

pub fn baca_transkrip(berkas: &Path) -> Result<HasilBerkas, Galat> {
    let mut pembaca = BufReader::with_capacity(64 * 1024, File::open(berkas)?);
    let mut penyangga = Vec::new();
    let mut hasil = Vec::new();
    while pembaca.read_until(b'\n', &mut penyangga)? > 0 {
        hasil.extend(urai_baris(&String::from_utf8_lossy(&penyangga)));
        penyangga.clear();
    }
    Ok(HasilBerkas { catatan: gabung_catatan([hasil.as_slice()]), tak_terbaca: false })
}

/// Folder `.claude/projects` di dalam folder sesi Cowork, paling dalam empat tingkat.
fn cari_proyek_cowork(folder: &Path, kedalaman: u8, hasil: &mut Vec<PathBuf>) {
    for e in isi_folder(folder).unwrap_or_default() {
        if !e.file_type().is_ok_and(|t| t.is_dir()) {
            continue;
        }
        if e.file_name() == ".claude" {
            hasil.push(e.path().join("projects"));
        } else if kedalaman > 0 {
            cari_proyek_cowork(&e.path(), kedalaman - 1, hasil);
        }
    }
}

pub fn folder(l: &Lingkungan) -> Vec<PathBuf> {
    let atau = |nilai: &Option<PathBuf>, bawaan: &[&str]| {
        nilai.clone().unwrap_or_else(|| l.rumah.join(bawaan.iter().collect::<PathBuf>()))
    };
    let roaming = atau(&l.appdata, &["AppData", "Roaming"]);
    let lokal = atau(&l.localappdata, &["AppData", "Local"]);
    let mut induk = vec![roaming.join("Claude"), lokal.join("Claude-3p")];
    for e in isi_folder(&lokal.join("Packages")).unwrap_or_default() {
        if e.file_type().is_ok_and(|t| t.is_dir())
            && e.file_name().to_string_lossy().starts_with("Claude_")
        {
            induk.push(e.path().join("LocalCache").join("Roaming").join("Claude"));
        }
    }
    let mut hasil = vec![atau(&l.folder_claude, &[".claude"]).join("projects")];
    for i in induk {
        cari_proyek_cowork(&i.join("local-agent-mode-sessions"), 4, &mut hasil);
    }
    hasil
}
