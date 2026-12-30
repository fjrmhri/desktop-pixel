//! Pengganti game untuk `uji/pasang.ps1`: mencatat apakah ia mendapat terminal, lalu menunggu.

use std::io::{IsTerminal, stdin, stdout};
use std::path::Path;
use std::time::Duration;

fn main() {
    let terminal = stdin().is_terminal() && stdout().is_terminal();
    std::fs::write("hasil.txt", if terminal { "terminal" } else { "bukan terminal" }).unwrap();
    for _ in 0..300 {
        if Path::new("tutup.txt").exists() {
            return;
        }
        std::thread::sleep(Duration::from_millis(100));
    }
}
