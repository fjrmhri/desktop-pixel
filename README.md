# Desktop Pixel

Wallpaper desktop pixel art interaktif. Karakter bekerja di depan laptop dengan **latar yang bisa diganti** (Gunung Fuji, Gang Kyoto, Pesisir Amalfi, Kanal Venesia, atau kamar kota), pemandangan yang mengikuti **cuaca dan fase waktu nyata** lokasimu, widget produktivitas yang bisa digeser, dan kucing peliharaan bernama Oyen.

![Tangkapan layar Desktop Pixel](dokumentasi/tangkapan-layar.png)

## Fitur

- **Lima latar** dengan posisi meja, kursi, dan karakter yang sama. Pilih lewat panel **Suasana** di dok, atau aktifkan ganti otomatis di Pengaturan → Tampilan (15 menit, 1 jam, atau 1 hari). Keempat latar pemandangan punya lampu tali, lilin, dan sudut santai yang khas: zabuton dan bola temari di Fuji, bangku tatami dan hibachi di Kyoto, keranjang piknik di Amalfi, bangku beledu dan biola di Venesia. Teras diteduhi atap balkon: bagian dalam gelap, cahaya datang dari pemandangan, dan sinar matahari hanya masuk di dekat pagar. Meja, benda di atasnya, meja kecil, dan karpet mengikuti budaya tempatnya: hinoki dan shoji di Fuji, tansu berlak merah di Kyoto, ubin mayolika di Amalfi, barok berukir emas di Venesia. Setiap latar punya versi pagi, siang, sore, dan malam, serta elemen yang bergerak sendiri: air, dedaunan, dan lentera; perahu, angsa, dan lentera hanyut (malam) di Fuji; pejalan berkimono di Kyoto; kapal layar dan mercusuar di Amalfi; gondola dan merpati di Venesia.
- **Adegan pixel art** di satu kanvas 480×270 yang diskalakan penuh layar. Latar kamar kota berisi dinding bata, meja, laptop, rak buku, lampu bercincin cahaya, karpet, jendela ke jalan kota, lampu tali, neon kucing, lampu lantai, tanaman, rak dinding, bingkai foto, lemari dengan radio, dan kasur kucing. Kota di luar jendela punya antena, tandon air, papan neon, dan lima jenis pejalan kaki dengan payung warna-warni saat hujan.
- **Cuaca dan waktu nyata** dari [Open-Meteo](https://open-meteo.com/): cerah, berawan, hujan (ringan/sedang/lebat), badai petir, dan kabut. Fase pagi, siang, sore, dan malam mengikuti matahari terbit/terbenam lokasimu. Pejalan kaki lewat di jalan (berpayung saat hujan), hujan dan tetes di kaca, kilat, awan, bintang, dan bulan.
- **Karakter berganti pose**: mengetik saat sesi fokus, merokok dan bersandar saat istirahat. Klik karakter untuk mengganti pose secara manual.
- **Pemandangan jadi pusat**: saat pertama dibuka hanya jam dan catatan yang tampil. Panel lain dibuka dari dok, yang juga memuat pemutar musik ringkas dan timer fokus. Tombol mata di dok (atau tombol **H**) menyembunyikan semua panel.
- **Panel tidak saling menutupi**: panel yang dibuka mencari tempat kosong bila tempatnya terisi. Tombol **Rapikan panel** di dok menyusun semua panel yang terbuka; bila tidak muat, panel dipendekkan lalu yang paling lama tidak disentuh diciutkan. Posisi yang kamu simpan tidak berubah dan dipakai lagi saat panel dibuka ulang.
- **Kunci tata letak**: tombol gembok di dok (atau tombol **K**) mencegah panel tergeser atau berubah ukuran. Jam selalu diam di tempatnya.
- **Dok bisa diciutkan** menjadi satu tombol kecil lewat tombol garis di dok (atau tombol **D**).
- **Panel Suasana** di dok: latar, waktu, cuaca, dan suara dalam satu tempat.
- **Panel**: Jam (sapaan dan cuaca), Kalender (libur nasional dan cuti bersama 2026–2027, agenda per tanggal), Tugas, Catatan tempel (sampai 12), Fokus (timer Pomodoro berupa cangkir teh yang menyusut, dengan tugas fokus), Jurnal harian dengan suasana hati, Statistik (menit fokus dan tugas selesai per hari untuk 7 atau 30 hari, serta streak), Musik, dan Token AI (pemakaian token Claude dan Antigravity). Semua panel bisa digeser dan diubah ukurannya dalam batas tertentu.
- **Panel GitHub**: status CI commit terbaru, 10 commit terakhir, serta PR dan issue terbuka dari satu repo publik. Akun dan repo dipilih di panel. Data diambil langsung dari API GitHub tanpa login, jadi repo privat tidak didukung dan jatahnya [60 permintaan per jam per alamat IP](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api). Panel yang terbuka memperbarui diri tiap 15 menit; panel yang tertutup tidak meminta data. Jangan menaruh token di kode, karena halaman ini terbuka untuk publik.
- **Tema panel** terang, gelap, atau otomatis (gelap saat malam dan saat sistem operasi memakai mode gelap), dipilih di Pengaturan → Tampilan. Pada tema gelap, latar pagi sampai sore ikut diredupkan dan lampu dinyalakan; bisa dimatikan di tempat yang sama.
- **Pemutar musik** dengan tiga genre (Chill, Jazzy, Sleepy), putar/jeda, lagu sebelum/berikutnya, acak, volume, dan sampul pixel art yang digambar oleh kode. Radio di adegan mengeluarkan not musik saat lagu diputar.
- **Panel Komputer**: pemakaian CPU, GPU, RAM, dan jaringan saat dijalankan lewat Lively Wallpaper ([cara memasang](#status-komputer-lewat-lively)). Di browser biasa panel menyatakan data belum tersedia.
- **Tombol Game** di dok: membuka satu game di komputermu lewat program kecil Pemakaian AI ([cara mengatur](#tombol-game)).
- **Suara suasana** (aktifkan di panel Suasana): desis dan rintik hujan yang mengikuti intensitas hujan, tetesan talang, guntur yang muncul setelah kilat di jendela, serta dengung lalu lintas dan mobil yang lewat (lebih basah saat hujan, lebih sepi saat malam). Semua suara dibangkitkan langsung oleh browser, tanpa berkas audio.
- **Bunyi selesai sesi fokus** bisa dipilih di Pengaturan → Fokus (di sana juga ada mode uji 10 detik): berkas suara atau nada chiptune bawaan (otomatis dipakai bila berkas tidak ada).
- **Kucing Oyen** berkeliaran bebas di lantai (tidak bersembunyi di balik dok), melompat naik-turun meja, tidur di kasurnya, dan bereaksi ("MIAW!") saat diklik. Klik buku jurnal di meja untuk membuka Jurnal.
- Semua data tersimpan di browser (localStorage), bisa **diekspor dan diimpor** sebagai berkas JSON.
- Tanpa backend, tanpa akun, tanpa variabel lingkungan.

## Menjalankan secara lokal

Butuh Node.js 22.12 atau lebih baru.

```bash
npm install
npm run dev
```

Buka `http://localhost:3000`.

| Perintah                                        | Fungsi                                                                                              |
| ----------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `npm run dev`                                   | server pengembangan                                                                                 |
| `npm run periksa`                               | lint, unit test, build, dan typecheck                                                               |
| `npm run test`                                  | unit test (Vitest)                                                                                  |
| `npm run test:e2e`                              | uji E2E (Playwright, Chromium; build dan start otomatis di port 3100)                               |
| `npx playwright test tes-e2e/tangkapan.spec.ts` | membuat tangkapan layar adegan dan layout di `tes-e2e/hasil/`                                       |
| `npm run aset:ruangan`                          | mengolah gambar ruangan opsional (lihat di bawah)                                                   |
| `npm run aset:musik`                            | membuat ulang daftar musik dari `public/musik/` (otomatis saat `dev`/`build`)                       |
| `npm run aset:latar`                            | menggambar ulang PNG latar di `public/aset/latar/` dari kode di `skrip/latar/`                      |
| `npm run aset:sprite`                           | menggambar ulang sprite karakter dan kucing dari kode di `skrip/sprite/`                            |
| `npm run aset:sampul`                           | mengubah gambar enam sampul musik menjadi PNG 64×64 di `public/aset/sampul/`                        |
| `npm run aset:ekspor`                           | mengekspor ruangan, pose sprite, dan palet sebagai bahan peningkatan gambar ke `aset-sumber/bahan/` |
| `npm run format`                                | merapikan kode dengan Prettier                                                                      |

Pertama kali memakai Playwright, pasang browser dengan `npx playwright install chromium`.

### Pratinjau adegan lewat URL

Tambahkan `?debug=1` lalu parameter berikut:

```
/?debug=1&fase=malam&cuaca=hujan&intensitas=lebat&pose=istirahat&widget=0&seed=1&beku=1
```

| Parameter    | Nilai                                         |
| ------------ | --------------------------------------------- |
| `fase`       | `pagi`, `siang`, `sore`, `malam`              |
| `cuaca`      | `cerah`, `berawan`, `hujan`, `badai`, `kabut` |
| `intensitas` | `ringan`, `sedang`, `lebat`                   |
| `latar`      | `fuji`, `kyoto`, `amalfi`, `venesia`, `kamar` |
| `pose`       | `kerja`, `istirahat`                          |
| `widget`     | `0` menyembunyikan semua widget dan dok       |
| `seed`       | bilangan bulat untuk PRNG                     |
| `beku`       | `1` membekukan animasi                        |

Pratinjau fase dan cuaca juga tersedia di panel Suasana.

## Deploy ke Vercel

1. Push repo ini ke GitHub.
2. Di Vercel pilih **Add New → Project**, lalu impor repo tersebut.
3. Biarkan semua pengaturan bawaan (framework Next.js terdeteksi otomatis) dan tekan **Deploy**. Tidak ada variabel lingkungan yang perlu diisi.

## Memakai sebagai wallpaper

Buka aplikasi di browser, lalu tekan tombol layar penuh di dok (atau F11). Aplikasi wallpaper berbasis web seperti Lively Wallpaper bisa memuat alamat deploy-mu sebagai wallpaper.

Dok dan panel otomatis diberi jarak setinggi taskbar Windows, ditambah 24 piksel, saat aplikasi menutupi seluruh layar. Bila jaraknya tidak pas, atur di Pengaturan → Tampilan → Dok, atau pindahkan dok ke atas atau ke bawah. Bawaannya di samping kanan, jauh dari ikon desktop.

## Panel Token AI

Panel **Token** di dok menampilkan pemakaian token Claude dan Antigravity per hari dan per model, untuk 7 atau 30 hari terakhir. Angkanya dibaca oleh program kecil **Pemakaian AI** di komputermu, bukan dari internet.

### Memasang di Windows

1. Unduh [pemakaian-ai.exe](https://github.com/fjrmhri/desktop-pixel/releases/latest/download/pemakaian-ai.exe), lalu buka berkasnya. Tidak perlu Node.js atau hak administrator.
2. Tunggu jendela "Terpasang dan sudah berjalan di latar", lalu tekan **OK**. Berkas unduhan boleh dihapus.
3. Buka panel **Token**, tekan **Hubungkan**, lalu izinkan akses jaringan lokal bila diminta.

Program berjalan tanpa jendela dan menyala setiap kali masuk ke Windows. Untuk memperbarui, unduh dan buka versi baru. Untuk mencopot, buka Settings → Apps → Installed apps → **Pemakaian AI (Desktop Pixel)** → Uninstall.

Berkasnya belum bertanda tangan digital, jadi Windows bisa menampilkan "Windows protected your PC". Cocokkan dulu SHA-256 berkas dengan yang tertulis di [halaman rilis](https://github.com/fjrmhri/desktop-pixel/releases/latest) lewat `Get-FileHash pemakaian-ai.exe` di PowerShell. Bila sama dan kamu ingin melanjutkan, pilih **More info** → **Run anyway**. Bila Smart App Control memblokirnya, jangan matikan perlindungan itu; pakai versi Node.js di bawah.

Yang diubah di komputer: berkas `%LOCALAPPDATA%\Programs\PemakaianAI\pemakaian-ai.exe`, nilai `PemakaianAI` di kunci registry `Run`, dan entri di daftar aplikasi, ditambah `game.json` di folder yang sama bila memakai tombol Game, semuanya hanya untuk pengguna yang sedang masuk. Pemulai otomatis lama `pemakaian-ai.cmd` di folder Startup dihapus bila isinya menjalankan skrip Node.js. Pencopotan meninggalkan satu salinan program di folder `%TEMP%` (`pemakaian-ai-copot.exe`) yang boleh dihapus.

Untuk memeriksa hasil bacaan tanpa panel, buka `http://127.0.0.1:43117/pemakaian` di browser.

### Versi Node.js

`node skrip/pemakaian-ai.mjs` memberi data token yang sama (tanpa tombol Game) dan butuh Node.js 22.13 atau lebih baru. Biarkan jendelanya terbuka. Tambahkan `--sekali` untuk mencetak hasilnya sekali saja.

### Yang dihitung

| Sumber                                              | Status                                                    |
| --------------------------------------------------- | --------------------------------------------------------- |
| Claude Code di terminal dan tab Code Claude Desktop | dihitung                                                  |
| Cowork lokal di Claude Desktop                      | dihitung bila transkripnya ada di komputer; belum diuji   |
| Obrolan biasa di Claude Desktop dan claude.ai       | tidak tersedia; jumlah tokennya tidak dicatat di komputer |
| Percakapan Antigravity (`.db`)                      | dihitung                                                  |
| Percakapan Antigravity lama (`.pb`)                 | tidak terbaca; panel menampilkan jumlah berkasnya         |
| Sisa kuota paket Claude dan Antigravity             | tidak ditampilkan; lihat Settings → Usage di aplikasinya  |

- Angka utama adalah token baru (masuk, tulis cache, dan keluar). Pembacaan ulang cache ditampilkan terpisah. Angka ini bukan tagihan.
- Format catatan kedua aplikasi bersifat internal dan bisa berubah setelah pembaruan aplikasi.
- Program hanya melayani `127.0.0.1` dan hanya menjawab halaman produksi serta `http://localhost:3000`. Alamat lain bisa ditambahkan pada versi Node.js dengan `--asal=https://alamat-lain`. Yang dikirim ke halaman hanya tanggal, nama model, dan jumlah token.

### Mengubah programnya

Kode Rust ada di `program/pemakaian-ai/` dan harus memberi hasil yang sama dengan `skrip/pemakaian-ai.mjs`. Jalankan `cargo test`, `cargo build --release`, lalu `node uji/banding.mjs target/release/pemakaian-ai` di folder itu. GitHub Actions membangun dan mengujinya di Windows. Naikkan `version` di `Cargo.toml` agar versi baru terbit di halaman rilis setelah masuk ke `main`.

## Musik dan bunyi

- Lagu diletakkan di `public/musik/chill/`, `public/musik/jazzy/`, dan `public/musik/sleepy/` (format MP3). Judul dan artis dibaca dari tag ID3. Daftar lagu `public/musik/daftar-musik.json` dibuat otomatis oleh `skrip/daftar-musik.mjs` setiap `npm run dev` dan `npm run build`.
- Bunyi selesai Pomodoro dibaca dari `public/suara/selesai.mp3`. Bila berkas tidak ada, aplikasi memakai nada chiptune bawaan.
- Tanpa berkas musik, widget Musik menampilkan "Musik belum tersedia" dan aplikasi tetap berjalan normal.
- Pastikan lisensi setiap lagu dan bunyi mengizinkan distribusi ulang sebelum mengunggahnya ke repo publik.
- Untuk setiap lagu baru, tambahkan baris di [Kredit musik](#kredit-musik): berkas, judul, pencipta, tautan sumber, dan lisensi.

## Tombol Game

Halaman web tidak bisa menjalankan program, jadi tombol **Game** di dok meminta program [Pemakaian AI](#memasang-di-windows) versi 1.1 atau lebih baru untuk melakukannya.

1. Buat berkas `game.json` di folder yang sama dengan `pemakaian-ai.exe` hasil unduhan:

   ```json
   {
     "program": "D:\\Game\\arcade.exe",
     "folder": "D:\\Game"
   }
   ```

   `program` harus berupa jalur lengkap ke berkas `.exe`. `folder` adalah folder kerjanya dan boleh dihapus bila sama dengan letak program.

2. Buka `pemakaian-ai.exe`. Jendela hasil pemasangan menampilkan game yang akan dibuka. Untuk mengganti game, ubah `game.json` lalu ulangi langkah ini.

Game terminal dibuka di jendela terminal baru. Selama game masih terbuka, tombolnya tidak membuka jendela kedua.

Halaman hanya bisa meminta "buka game"; jalur program selalu diambil dari `game.json` di komputermu. Permintaan dari situs lain ditolak berdasarkan header `Origin` dan `Host`.

## Status komputer lewat Lively

Browser tidak bisa membaca CPU, GPU, RAM, dan jaringan. Lively Wallpaper mengirimkannya ke halaman bila `LivelyInfo.json` memuat `"Arguments": "--system-information"`, termasuk untuk wallpaper bertipe URL. Wallpaper yang ditambahkan lewat **Enter URL** tidak punya argumen itu, jadi pasang lewat paket:

1. Ubah `FileName` di `lively/LivelyInfo.json` bila memakai alamat deploy sendiri.
2. Kompres isi folder `lively/` (bukan foldernya) menjadi berkas `.zip`.
3. Seret berkas `.zip` ke jendela Lively, lalu pilih wallpaper **Desktop Pixel** yang baru.

Lively hanya membaca kartu jaringan pertama yang dilaporkan Windows. Nama kartunya tampil di panel; bila itu adaptor virtual, angka jaringan bukan milik koneksi utama.

## Mengubah atau menambah latar

Pemandangan digambar oleh kode di `skrip/latar/` (satu berkas per latar, `meja.mjs` untuk meja tiap latar, `sudut.mjs` untuk sudut santainya, `depan.mjs` untuk lantai, karpet, dan perabot bersama). Jalankan `npm run aset:latar`, atau `npm run aset:latar -- kyoto` untuk satu latar, lalu periksa hasilnya di `public/aset/latar/`. Nama, posisi matahari, bulan, dan lentera ada di `src/adegan/latar/daftar.ts`.

## Mengganti gambar ruangan (opsional)

Ruangan digambar prosedural oleh kode. Untuk memakai gambar buatanmu sendiri:

1. Simpan gambar sebagai `aset-sumber/ruangan-asli.png` (folder ini tidak ikut di-commit). Warnai area yang harus transparan dengan magenta murni; area kaca jendela otomatis dibuat transparan.
2. Jalankan `npm run aset:ruangan`. Skrip mengecilkan gambar ke 480×270, mengkuantisasi ke palet adegan, dan menulis `public/aset/ruangan.png` serta memperbarui `public/aset/daftar-aset.json`.
3. Sesuaikan koordinat perabot dan titik klik di `src/adegan/manifest.json` bila tata letak gambarmu berbeda. Hanya angka di manifest yang perlu diubah, bukan kode.

Untuk kembali ke ruangan prosedural, set isi `public/aset/daftar-aset.json` menjadi `{ "ruangan": null }`.

## Mengubah sprite karakter dan kucing

Karakter dan kucing digambar oleh kode di `skrip/sprite/karakter.mjs` dan `skrip/sprite/kucing.mjs`. Jalankan `npm run aset:sprite` untuk menulis ulang `src/adegan/sprite/karakter-gambar.json` dan `kucing-gambar.json`. Tambahkan `-- --pratinjau=/tmp/p` untuk melihat lembar semua frame.

## Mengganti sampul musik (opsional)

1. Jalankan `npm run aset:ekspor`; lembar `aset-sumber/bahan/sampul-musik.png` berisi enam sampul bawaan (kolom: Chill, Jazzy, Sleepy; baris: varian 1 dan 2).
2. Buat versi barumu dengan susunan yang sama di atas latar magenta polos, lalu simpan sebagai `aset-sumber/sampul.png` (JPEG juga diterima).
3. Jalankan `npm run aset:sampul`. Bila jumlah atau susunan sampul berbeda, sebutkan genre tiap sampul berurutan per baris, misalnya `npm run aset:sampul -- chill,jazzy,sleepy,chill,chill,jazzy,jazzy,sleepy`. Widget Musik memakai sampul ini bergantian per lagu; bila tidak ada, sampul buatan kode dipakai.

## Memperbarui data libur tahunan

Data libur nasional dan cuti bersama ada di `src/data/liburNasional.ts` (`DATA_LIBUR`). Pemerintah biasanya menerbitkan SKB 3 Menteri untuk tahun berikutnya sekitar bulan September. Untuk menambah tahun baru:

1. Tambahkan kunci tahun baru ke `DATA_LIBUR` dengan satu baris per hari: `['MM-DD', 'Nama hari libur', 'libur' | 'cuti']`.
2. Perbarui jumlah yang diharapkan dan contoh hari dalam minggu di `src/logika/libur.test.ts`.
3. Jalankan `npm run test`.

Footer kalender otomatis menampilkan "Data libur {tahun} belum tersedia" bila tahun berjalan belum ada di data.

## Kredit

- Data cuaca dan pencarian kota: [Open-Meteo.com](https://open-meteo.com/), lisensi CC BY 4.0.
- Gaya visual terinspirasi karya pixel art Kirokaze.
- Font: Jersey 15 (OFL-1.1) melalui paket `@fontsource`.

### Kredit musik

Semua lagu bawaan berlisensi [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), diperiksa di halaman tiap lagu pada 2026-12-29. Berkas dikodekan ulang ke MP3 128 kbps dan volumenya diselaraskan (sekitar -16 LUFS; beberapa lagu bernada lembut lebih pelan). Sebagian judul dirapikan dari judul asli di sumbernya.

| Berkas                 | Judul                                 | Pencipta            | Sumber                                                                                                                                       | Lisensi |
| ---------------------- | ------------------------------------- | ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| `chill/chill_1.mp3`    | Tranquil Mindscape                    | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/tranquil-mindscape-lofi-happy-reflection/)             | CC0 1.0 |
| `chill/chill_2.mp3`    | Bubbles                               | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/bubbles-lofi-bright-relaxed/)                          | CC0 1.0 |
| `chill/chill_3.mp3`    | Tokyo Sunset                          | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/tokyo-sunset-lofi-peaceful-soft/)                      | CC0 1.0 |
| `chill/chill_4.mp3`    | One Good Day                          | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/one-good-day-1/)                                       | CC0 1.0 |
| `chill/chill_5.mp3`    | Morning Coffee                        | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/lo-fi-and-chill/morning-coffee/)                                          | CC0 1.0 |
| `chill/chill_6.mp3`    | Blue Skies                            | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/lazy-summer-lofi-1/blue-skiesmp3/)                                        | CC0 1.0 |
| `chill/chill_7.mp3`    | Laundry On The Wire                   | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/lazy-summer-lofi-1/laundry-on-the-wiremp3/)                               | CC0 1.0 |
| `chill/chill_8.mp3`    | Relax A While                         | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/be-happy-with-who-you-are/relax-a-while/)                                 | CC0 1.0 |
| `chill/chill_9.mp3`    | Spring At Last                        | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/spring-at-last-lofi-tape/spring-at-last/)                                 | CC0 1.0 |
| `chill/chill_10.mp3`   | Ocean Memory                          | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/ocean-memory-lo-fi-chill/ocean-memory/)                                   | CC0 1.0 |
| `jazzy/jazzy_1.mp3`    | Busted Guitar 1 (Jazz)                | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/busted-guitar-jazz/1-jazz/)                                               | CC0 1.0 |
| `jazzy/jazzy_2.mp3`    | Busted Guitar 2 (Jazz)                | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/busted-guitar-jazz/2-jazz/)                                               | CC0 1.0 |
| `jazzy/jazzy_3.mp3`    | Busted Guitar 3 (Jazz)                | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/busted-guitar-jazz/3-jazz/)                                               | CC0 1.0 |
| `jazzy/jazzy_4.mp3`    | Busted Guitar 4 (Jazz)                | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/busted-guitar-jazz/4-jazz/)                                               | CC0 1.0 |
| `jazzy/jazzy_5.mp3`    | Sax and Piano                         | Maarten Schellekens | [Free Music Archive](https://freemusicarchive.org/music/maarten-schellekens/public-domain-1/sax-and-piano-free-track/)                       | CC0 1.0 |
| `jazzy/jazzy_6.mp3`    | Busted Jazz                           | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/lo-fi-and-chill/busted-jazz/)                                             | CC0 1.0 |
| `jazzy/jazzy_7.mp3`    | Panama Lounge                         | John Bartmann       | [Free Music Archive](https://freemusicarchive.org/music/John_Bartmann/hot-equatorial-night/panama-lounge/)                                   | CC0 1.0 |
| `jazzy/jazzy_8.mp3`    | Oriental Bossa                        | John Bartmann       | [Free Music Archive](https://freemusicarchive.org/music/John_Bartmann/chinese-valentine/oriental-bossa/)                                     | CC0 1.0 |
| `jazzy/jazzy_9.mp3`    | Busking In the SunLight               | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/city-slacker/busking-in-the-sunlight/)                                    | CC0 1.0 |
| `jazzy/jazzy_10.mp3`   | Nowhere To Be, Nothing To Do          | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/city-slacker/nowhere-to-be-nothing-to-do/)                                | CC0 1.0 |
| `sleepy/sleepy_1.mp3`  | Drifting Piano                        | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/background-music/drifting-piano/)                                         | CC0 1.0 |
| `sleepy/sleepy_2.mp3`  | Autumn Wind                           | John Bartmann       | [Free Music Archive](https://freemusicarchive.org/music/John_Bartmann/softly-boldly-with-a-piano/autumn-wind/)                               | CC0 1.0 |
| `sleepy/sleepy_3.mp3`  | On A Breeze                           | John Bartmann       | [Free Music Archive](https://freemusicarchive.org/music/John_Bartmann/softly-boldly-with-a-piano/on-a-breeze/)                               | CC0 1.0 |
| `sleepy/sleepy_4.mp3`  | Poetic Love Letter                    | John Bartmann       | [Free Music Archive](https://freemusicarchive.org/music/John_Bartmann/softly-boldly-with-a-piano/poetic-love-letter/)                        | CC0 1.0 |
| `sleepy/sleepy_5.mp3`  | Peaceful Drift                        | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/peaceful-drift-lofi-nostalgic-calm/)                   | CC0 1.0 |
| `sleepy/sleepy_6.mp3`  | Ease into Night                       | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/public-domain-lofi/ease-into-night-lofi-relax-chill/)                     | CC0 1.0 |
| `sleepy/sleepy_7.mp3`  | Whispered                             | Ondrosik            | [Free Music Archive](https://freemusicarchive.org/music/Ondrosik/whispered/whispered/)                                                       | CC0 1.0 |
| `sleepy/sleepy_8.mp3`  | soirée.                               | oji                 | [Free Music Archive](https://freemusicarchive.org/music/oji/quiet-music/soiree/)                                                             | CC0 1.0 |
| `sleepy/sleepy_9.mp3`  | Lullabies For The End Of The World #1 | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/lullabies-for-the-end-of-the-world/lullabies-for-the-end-of-the-world-1/) | CC0 1.0 |
| `sleepy/sleepy_10.mp3` | OST Music Box 7                       | HoliznaCC0          | [Free Music Archive](https://freemusicarchive.org/music/holiznacc0/background-music/ost-music-box-7/)                                        | CC0 1.0 |

## Lisensi

MIT. Lihat berkas [LICENSE](LICENSE). Lisensi MIT hanya mencakup kode; musik, bunyi, dan font mengikuti lisensi masing-masing.
