//! Basis data SQLite percakapan Antigravity; angka token ada di dalam blob protobuf.

use std::path::{Path, PathBuf};
use std::time::Duration;

use rusqlite::{Connection, OpenFlags, OptionalExtension};

use crate::pembaca::{Catatan, Galat, HasilBerkas, Lingkungan, Token};

const LANGKAH_RINGKASAN: i64 = 23;

#[derive(Clone, Copy)]
enum Nilai<'a> {
    Angka(u64),
    Data(&'a [u8]),
}

type Isi<'a> = Vec<(u64, Nilai<'a>)>;

fn varint(data: &[u8], i: &mut usize) -> Result<u64, Galat> {
    let mut nilai = 0u64;
    for geser in (0..70).step_by(7) {
        let b = *data.get(*i).ok_or("protobuf terpotong")?;
        *i += 1;
        nilai |= u64::from(b & 127).checked_shl(geser).unwrap_or(0);
        if b < 128 {
            return Ok(nilai);
        }
    }
    Err("varint terlalu panjang".into())
}

fn urai(data: &[u8]) -> Result<Isi<'_>, Galat> {
    let mut hasil = Vec::new();
    let mut i = 0;
    while i < data.len() {
        let tanda = varint(data, &mut i)?;
        let nomor = tanda >> 3;
        let panjang = match tanda & 7 {
            0 => {
                hasil.push((nomor, Nilai::Angka(varint(data, &mut i)?)));
                continue;
            }
            1 => 8,
            2 => usize::try_from(varint(data, &mut i)?)?,
            5 => 4,
            _ => return Err("protobuf tidak dikenal".into()),
        };
        let akhir = i.checked_add(panjang).ok_or("protobuf tidak dikenal")?;
        hasil.push((nomor, Nilai::Data(data.get(i..akhir).ok_or("protobuf terpotong")?)));
        i = akhir;
    }
    Ok(hasil)
}

fn ambil<'a>(isi: &Isi<'a>, nomor: u64) -> Option<Nilai<'a>> {
    isi.iter().find(|(n, _)| *n == nomor).map(|(_, v)| *v)
}

fn data<'a>(isi: &Isi<'a>, nomor: u64) -> Option<&'a [u8]> {
    match ambil(isi, nomor) {
        Some(Nilai::Data(d)) => Some(d),
        _ => None,
    }
}

fn pesan<'a>(isi: &Isi<'a>, nomor: u64) -> Result<Isi<'a>, Galat> {
    data(isi, nomor).map_or(Ok(Vec::new()), urai)
}

fn teks(isi: &Isi, nomor: u64) -> Option<String> {
    data(isi, nomor).filter(|d| !d.is_empty()).map(|d| String::from_utf8_lossy(d).into_owned())
}

fn angka(isi: &Isi, nomor: u64) -> u64 {
    match ambil(isi, nomor) {
        Some(Nilai::Angka(n)) => n,
        _ => 0,
    }
}

fn waktu_ms(isi: &Isi) -> i64 {
    i64::try_from(angka(isi, 1)).unwrap_or(0).saturating_mul(1000)
}

fn token(u: &Isi) -> Token {
    Token {
        masuk: angka(u, 2),
        keluar: angka(u, 3),
        cache_tulis: angka(u, 4),
        cache_baca: angka(u, 5),
    }
}

fn langkah_pertama(akar: &Isi) -> Option<u64> {
    match ambil(akar, 2)? {
        Nilai::Angka(n) => Some(n),
        Nilai::Data(d) => varint(d, &mut 0).ok(),
    }
}

pub fn baca_percakapan(berkas: &Path) -> Result<HasilBerkas, Galat> {
    if berkas.extension().is_some_and(|e| e == "pb") {
        return Ok(HasilBerkas { catatan: Vec::new(), tak_terbaca: true });
    }
    let db = Connection::open_with_flags(
        berkas,
        OpenFlags::SQLITE_OPEN_READ_ONLY | OpenFlags::SQLITE_OPEN_NO_MUTEX,
    )?;
    db.busy_timeout(Duration::from_secs(1))?;
    let nama = berkas.file_stem().unwrap_or_default().to_string_lossy();
    let mut langkah = db.prepare("SELECT metadata FROM steps WHERE idx = ?")?;
    let mut catatan = Vec::new();
    let mut model_akhir = String::from("tidak diketahui");

    let mut kueri = db.prepare("SELECT idx, data FROM gen_metadata ORDER BY idx")?;
    let mut baris = kueri.query([])?;
    while let Some(b) = baris.next()? {
        let akar = urai(b.get_ref(1)?.as_blob()?)?;
        let obrolan = pesan(&akar, 1)?;
        let u = pesan(&obrolan, 4)?;
        let t = token(&u);
        if t.masuk == 0 && t.keluar == 0 && t.cache_baca == 0 {
            continue;
        }
        let mut waktu = waktu_ms(&pesan(&pesan(&obrolan, 9)?, 4)?);
        if waktu == 0
            && let Some(l) = langkah_pertama(&akar).and_then(|l| i64::try_from(l).ok())
        {
            let m: Option<Option<Vec<u8>>> = langkah.query_row([l], |r| r.get(0)).optional()?;
            if let Some(m) = m.flatten() {
                waktu = waktu_ms(&pesan(&urai(&m)?, 1)?);
            }
        }
        if let Some(m) = teks(&obrolan, 21).or_else(|| teks(&obrolan, 19)) {
            model_akhir = m;
        }
        let kunci = match teks(&u, 11) {
            Some(k) => k,
            None => format!("{nama}:{}", b.get::<_, i64>(0)?),
        };
        catatan.push(Catatan { kunci, waktu, model: model_akhir.clone(), token: t });
    }

    // Peringkasan konteks memakai model juga, tetapi dicatat pada langkah, bukan gen_metadata.
    let mut kueri = db.prepare("SELECT idx, metadata FROM steps WHERE step_type = ?")?;
    let mut baris = kueri.query([LANGKAH_RINGKASAN])?;
    while let Some(b) = baris.next()? {
        let Some(d) = b.get_ref(1)?.as_blob_or_null()? else { continue };
        let m = urai(d)?;
        let u = pesan(&m, 9)?;
        if u.is_empty() {
            continue;
        }
        let kunci = match teks(&u, 11) {
            Some(k) => k,
            None => format!("{nama}:ringkasan:{}", b.get::<_, i64>(0)?),
        };
        catatan.push(Catatan {
            kunci,
            waktu: waktu_ms(&pesan(&m, 1)?),
            model: model_akhir.clone(),
            token: token(&u),
        });
    }
    Ok(HasilBerkas { catatan, tak_terbaca: false })
}

pub fn folder(l: &Lingkungan) -> Vec<PathBuf> {
    ["antigravity", "antigravity-ide", "antigravity-cli"]
        .iter()
        .flat_map(|n| {
            ["conversations", "implicit"].map(|f| l.rumah.join(".gemini").join(n).join(f))
        })
        .collect()
}
