fn main() {
    println!("cargo:rerun-if-changed=build.rs");
    if std::env::var("CARGO_CFG_TARGET_OS").as_deref() == Ok("windows") {
        winresource::WindowsResource::new()
            .set("ProductName", "Desktop Pixel")
            .set("FileDescription", "Pemakaian AI (Desktop Pixel)")
            .compile()
            .expect("gagal menulis informasi versi");
    }
}
