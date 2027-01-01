# Desktop Pixel

Panel kerja hitam putih untuk wallpaper desktop: tugas, catatan, kalender, timer fokus, musik, dan pemantau komputer di atas gambar pilihanmu. Adegan pixel art beranimasi yang mengikuti cuaca dan waktu tetap tersedia sebagai latar lain.

**Versi langsung: [desktop-pixel.vercel.app](https://desktop-pixel.vercel.app)**

![Tangkapan layar Desktop Pixel](dokumentasi/tangkapan-layar.png)

Aplikasi ini berjalan sepenuhnya di browser: tanpa backend, akun, atau variabel lingkungan. Data tersimpan di browser dan bisa diekspor atau diimpor sebagai berkas JSON lewat Pengaturan, kecuali gambar latar.

## Daftar isi

- [Fitur](#fitur)
- [Memasang sebagai wallpaper Windows](#memasang-sebagai-wallpaper-windows)
- [Widget kontribusi GitHub](#widget-kontribusi-github)
- [Panel Token AI](#panel-token-ai)
- [Tombol PowerShell](#tombol-powershell)
- [Pengembangan](#pengembangan)
- [Kredit](#kredit)
- [Lisensi](#lisensi)

## Fitur

### Latar

Pilih jenisnya di **Lainnya → Ganti latar** atau **Pengaturan → Tampilan**.

- **Gambar** (bawaan): gambar diam dari komputermu. Gambar disimpan di browser (IndexedDB), tidak diunggah ke mana pun, dan tidak ikut cadangan. Tanpa gambar, latarnya hitam.
- **Pixel**: adegan pixel art beranimasi yang dijelaskan di bawah.

### Adegan pixel

- **Lima latar**: Gunung Fuji, Gang Kyoto, Pesisir Amalfi, Kanal Venesia, dan kamar kota. Posisi meja, kursi, dan karakter tetap sama, sedangkan perabotnya mengikuti budaya tempatnya. Tempat dipilih di **Lainnya → Ganti latar** atau berganti otomatis tiap 15 menit, 1 jam, atau 1 hari.
- **Cuaca dan waktu nyata** dari [Open-Meteo](https://open-meteo.com/): cerah, berawan, hujan, badai petir, dan kabut. Pagi, siang, sore, dan malam mengikuti matahari terbit dan terbenam di lokasimu.
- **Karakter dan kucing**: karakter mengetik saat sesi fokus dan bersandar saat istirahat. Kucing Oyen berkeliaran, tidur di kasurnya, dan mengeong saat diklik.
- **Suara suasana**: hujan, guntur, dan lalu lintas yang dibangkitkan langsung oleh browser.

### Panel

Saat pertama dibuka hanya widget dan catatan yang tampil. Panel lain dibuka dari dok dan dikelompokkan menjadi empat menu. Menu dengan beberapa tab mengingat tab yang terakhir dibuka, dan ukurannya sama di semua tab.

| Menu   | Tab                     |
| ------ | ----------------------- |
| Harian | Kalender, Tugas, Jurnal |
| Fokus  | Timer, Statistik        |
| Musik  | Musik                   |
| Pantau | Komputer, Token, GitHub |

Tombol **Lainnya** di dok berisi catatan baru, jam, ganti latar, sembunyikan panel, rapikan panel, kunci tata letak, layar penuh, dan pengaturan.

| Panel     | Isi                                                                                               |
| --------- | ------------------------------------------------------------------------------------------------- |
| Jam       | sapaan, tanggal, dan cuaca                                                                        |
| Kalender  | libur nasional dan cuti bersama 2026–2027, serta agenda per tanggal                               |
| Tugas     | daftar tugas yang bisa dipilih sebagai tugas fokus                                                |
| Catatan   | catatan tempel, sampai 12 lembar                                                                  |
| Timer     | timer Pomodoro berupa lingkaran titik yang padam                                                  |
| Jurnal    | jurnal harian dengan suasana hati                                                                 |
| Statistik | menit fokus dan tugas selesai per hari untuk 7 atau 30 hari, serta streak                         |
| Musik     | 30 lagu CC0 dalam tiga genre: Chill, Jazzy, Sleepy                                                |
| Latar     | gambar atau adegan pixel, waktu, cuaca, dan suara suasana                                         |
| GitHub    | status CI, 10 commit terakhir, serta PR dan issue terbuka dari satu repo publik                   |
| Token     | pemakaian token Claude dan Antigravity ([perlu program kecil](#panel-token-ai))                   |
| Komputer  | pemakaian CPU, GPU, RAM, dan jaringan ([hanya lewat Lively](#memasang-sebagai-wallpaper-windows)) |

Panel GitHub mengambil data langsung dari API GitHub tanpa login, jadi repo privat tidak didukung dan jatahnya [60 permintaan per jam per alamat IP](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api). Panel yang terbuka memperbarui diri tiap 15 menit. Jangan menaruh token di kode, karena halaman ini terbuka untuk publik.

### Widget

Widget tampil otomatis tanpa bingkai di sudut wallpaper. Tiap widget, termasuk jam, bisa disembunyikan di **Pengaturan → Tampilan → Widget**. Klik widget untuk membuka panel lengkapnya. Widget yang tertutup panel memudar sampai panelnya ditutup; panel Pantau dibuka di tempat yang tidak menutupi widget selama ruangnya cukup. Di layar yang lebih sempit dari 900 piksel hanya jam yang tampil.

| Widget            | Tempat      | Isi                                                                                           |
| ----------------- | ----------- | --------------------------------------------------------------------------------------------- |
| Jam dan cuaca     | kiri atas   | sapaan, waktu, tanggal, dan cuaca                                                             |
| Kontribusi GitHub | kiri bawah  | kalender kontribusi setahun ([perlu token di server](#widget-kontribusi-github))              |
| Token AI          | kanan bawah | token hari ini dan grafik 7 hari ([perlu program kecil](#panel-token-ai))                     |
| Hari ini          | kanan atas  | agenda berikutnya dan kemajuan tugas                                                          |
| Komputer          | tengah atas | CPU, GPU, dan RAM; bawaannya mati ([hanya lewat Lively](#memasang-sebagai-wallpaper-windows)) |

### Tata letak dan tampilan

- Panel bisa digeser dan diubah ukurannya. Panel yang baru dibuka mencari tempat kosong, dan panel lain dirapikan bila ruangnya habis. Tab dalam satu panel berukuran sama. **Lainnya → Rapikan panel** menyusun semua panel yang terbuka.
- Isi panel digulir dengan menyeret isinya atau bilah di sisi kanan, karena Lively tidak meneruskan roda tetikus. Di browser biasa roda tetap berfungsi.
- Tema panel terang, gelap, atau otomatis. Pada tema gelap, latar pagi sampai sore ikut diredupkan; ini bisa dimatikan di Pengaturan → Tampilan.
- Dok bisa ditaruh di samping kanan (bawaan), atas, atau bawah.

| Tombol | Fungsi                                |
| ------ | ------------------------------------- |
| **H**  | menyembunyikan atau menampilkan panel |
| **K**  | mengunci tata letak panel             |
| **D**  | menciutkan dok                        |

## Memasang sebagai wallpaper Windows

Desktop Pixel dipasang lewat [Lively Wallpaper](https://github.com/rocksdanister/lively). Pakai paket di folder `lively/`, bukan **Enter URL**: hanya paket yang membawa argumen `--system-information`, yang dibutuhkan panel Komputer.

1. Unduh repo ini, lalu buat paketnya di PowerShell dari folder repo:

   ```powershell
   Compress-Archive lively\* desktop-pixel-lively.zip
   ```

2. Seret `desktop-pixel-lively.zip` ke jendela Lively, lalu pilih wallpaper **Desktop Pixel**.
3. Di pengaturan Lively, nyalakan **Disk cache**. Bila mati, tugas, catatan, dan pengaturan hilang setiap kali wallpaper dimuat ulang.
4. Tekan **Pilih gambar latar** di tengah layar, lalu pilih gambarnya. Lively tidak bisa menampilkan wallpaper Windows di belakang halaman, jadi gambar dipasang di dalam aplikasi ini.
5. Atur **Wallpaper input** sesuai kebutuhan:

   | Pilihan  | Akibat                                                                  |
   | -------- | ----------------------------------------------------------------------- |
   | Mouse    | panel bisa diklik dan digeser, tetapi tidak bisa mengetik               |
   | Keyboard | mouse dan keyboard berfungsi, tetapi ikon desktop Windows disembunyikan |

Paket memuat `https://desktop-pixel.vercel.app`. Bila memakai alamat deploy sendiri, ubah `FileName` di `lively/LivelyInfo.json` sebelum membuat paket.

Dok dan panel otomatis diberi jarak dari taskbar saat aplikasi menutupi seluruh layar. Bila jaraknya tidak pas, atur di Pengaturan → Tampilan → Dok.

Lively hanya membaca kartu jaringan pertama yang dilaporkan Windows. Nama kartunya tampil di panel Komputer; bila itu adaptor virtual, angka jaringan bukan milik koneksi utama.

Tanpa Lively, buka aplikasi di browser lalu pilih **Lainnya → Layar penuh** di dok atau tekan F11.

## Widget kontribusi GitHub

Kalender kontribusi hanya tersedia lewat [API GraphQL GitHub](https://docs.github.com/en/graphql/reference/users), yang [diakses dengan token](https://docs.github.com/en/graphql/guides/forming-calls-with-graphql). Karena itu datanya diambil server lewat `/api/kontribusi`, dan token tidak pernah sampai ke browser.

1. Buat [fine-grained token](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens) dengan akses repositori publik saja dan tanpa izin tambahan. Jawaban `/api/kontribusi` bisa dibuka siapa saja, jadi jangan memakai token yang bisa membaca data privat.
2. Simpan sebagai variabel lingkungan `TOKEN_GITHUB` di Vercel (jenis Secret, lingkungan Production), atau di `.env.local` untuk pengembangan. Jangan memakai awalan `NEXT_PUBLIC_`.
3. Deploy ulang agar variabelnya terbaca.

Akun yang ditampilkan diatur oleh `AKUN_KONTRIBUSI` di `src/logika/kontribusi.ts`. Server menyimpan hasilnya 15 menit dan widget memperbarui diri tiap 30 menit. Bila GitHub tidak terjangkau atau token kedaluwarsa, widget menampilkan data terakhir beserta waktunya.

## Panel Token AI

Tab **Token** di menu **Pantau** dan widget Token AI menampilkan pemakaian token Claude dan Antigravity per hari dan per model, untuk 7 atau 30 hari terakhir. Angkanya dibaca oleh program kecil **Pemakaian AI** di komputermu, bukan dari internet.

### Memasang di Windows

1. Unduh [pemakaian-ai.exe](https://github.com/fjrmhri/desktop-pixel/releases/latest/download/pemakaian-ai.exe), lalu buka berkasnya. Tidak perlu Node.js atau hak administrator.
2. Tunggu jendela "Terpasang dan sudah berjalan di latar", lalu tekan **OK**. Berkas unduhan boleh dihapus.
3. Buka **Pantau → Token**, tekan **Hubungkan**, lalu izinkan akses jaringan lokal bila diminta.

Program berjalan tanpa jendela dan menyala setiap kali masuk ke Windows. Untuk memperbarui, unduh dan buka versi baru. Untuk mencopot, buka Settings → Apps → Installed apps → **Pemakaian AI (Desktop Pixel)** → Uninstall.

Berkasnya belum bertanda tangan digital, jadi Windows bisa menampilkan "Windows protected your PC". Cocokkan dulu SHA-256 berkas dengan yang tertulis di [halaman rilis](https://github.com/fjrmhri/desktop-pixel/releases/latest) lewat `Get-FileHash pemakaian-ai.exe` di PowerShell. Bila sama dan kamu ingin melanjutkan, pilih **More info** → **Run anyway**. Bila Smart App Control memblokirnya, jangan matikan perlindungan itu; pakai versi Node.js di bawah.

Yang diubah di komputer: berkas `%LOCALAPPDATA%\Programs\PemakaianAI\pemakaian-ai.exe`, nilai `PemakaianAI` di kunci registry `Run`, dan entri di daftar aplikasi, ditambah `powershell.json` di folder yang sama bila memakai tombol PowerShell, semuanya hanya untuk pengguna yang sedang masuk. Pemulai otomatis lama `pemakaian-ai.cmd` di folder Startup dihapus bila isinya menjalankan skrip Node.js. Pencopotan meninggalkan satu salinan program di folder `%TEMP%` (`pemakaian-ai-copot.exe`) yang boleh dihapus.

Untuk memeriksa hasil bacaan tanpa panel, buka `http://127.0.0.1:43117/pemakaian` di browser.

### Versi Node.js

`node skrip/pemakaian-ai.mjs` memberi data token yang sama (tanpa tombol PowerShell) dan butuh Node.js 22.13 atau lebih baru. Biarkan jendelanya terbuka. Tambahkan `--sekali` untuk mencetak hasilnya sekali saja.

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

## Tombol PowerShell

Tombol **PowerShell** di dok membuka Windows PowerShell sebagai administrator, langsung di folder pilihanmu. Halaman web tidak bisa menjalankan program, jadi tombol ini meminta program [Pemakaian AI](#memasang-di-windows) versi 1.2 atau lebih baru untuk melakukannya.

1. Buat berkas `powershell.json` di folder yang sama dengan `pemakaian-ai.exe` hasil unduhan. `folder` harus berupa jalur lengkap:

   ```json
   {
     "folder": "D:\\Proyek"
   }
   ```

2. Buka `pemakaian-ai.exe`. Jendela hasil pemasangan menampilkan folder yang akan dibuka. Untuk mengganti folder, ubah `powershell.json` lalu ulangi langkah ini.

Windows meminta izin administrator (UAC) setiap kali tombol ditekan. Nama yang tampil adalah Windows Command Processor, karena PowerShell dibuka lewat `cmd.exe`. Bila jendela izinnya tidak muncul di depan, klik ikon perisai yang berkedip di taskbar.

Sejak versi 1.3 jendelanya selalu terbuka di sisi kiri layar utama dengan ukuran 100 × 30 huruf (lebih kecil bila layar tidak cukup), sehingga dok tetap terlihat. Tempat itu disimpan di kunci registry `HKCU\Console\PowerShell Desktop Pixel`, ikut dihapus saat program dicopot, dan tidak mengubah PowerShell yang dibuka dengan cara lain. Setelah terbuka, jendelanya bisa digeser seperti biasa; tombol **Rapikan** hanya mengatur panel wallpaper. Bila terminal bawaan Windows adalah Windows Terminal, tempat ini diabaikan.

Halaman hanya bisa meminta "buka PowerShell"; folder selalu diambil dari `powershell.json` di komputermu, dan tidak ada perintah yang bisa dikirim. Permintaan dari situs lain ditolak berdasarkan header `Origin` dan `Host`. Jangan mematikan UAC, karena izin itu pengaman terakhir sebelum hak administrator diberikan.

## Pengembangan

Dibangun dengan Next.js 16, React 19, TypeScript, dan Zustand. Adegan pixel digambar di satu kanvas 480×270 yang diskalakan penuh layar.

| Folder                  | Isi                                                                        |
| ----------------------- | -------------------------------------------------------------------------- |
| `src/adegan/`           | mesin gambar kanvas, lapisan adegan, dan sprite                            |
| `src/komponen/`         | dok, panel, widget, dan komponen antarmuka                                 |
| `src/logika/`           | logika murni beserta unit test                                             |
| `src/layanan/`          | cuaca, lokasi, musik, GitHub, dan sambungan ke program lokal               |
| `src/penyimpanan/`      | data yang tersimpan di browser (Zustand)                                   |
| `src/kait/`             | React hooks                                                                |
| `skrip/`                | pembuat gambar latar dan sprite, daftar musik, pembaca token versi Node.js |
| `program/pemakaian-ai/` | program Windows (Rust) untuk panel Token dan tombol PowerShell             |
| `lively/`               | paket untuk Lively Wallpaper                                               |
| `public/`               | gambar, musik, dan bunyi                                                   |
| `tes-e2e/`              | uji E2E Playwright                                                         |

### Menjalankan secara lokal

Butuh Node.js 22.12 atau lebih baru.

```bash
npm ci
npm run dev
```

Buka `http://localhost:3000`.

| Perintah                                        | Fungsi                                                                         |
| ----------------------------------------------- | ------------------------------------------------------------------------------ |
| `npm run dev`                                   | server pengembangan                                                            |
| `npm run periksa`                               | lint, unit test, build, dan typecheck                                          |
| `npm run test`                                  | unit test (Vitest)                                                             |
| `npm run test:e2e`                              | uji E2E (Playwright, Chromium; build dan start otomatis di port 3100)          |
| `npx playwright test tes-e2e/tangkapan.spec.ts` | membuat tangkapan layar adegan dan layout di `tes-e2e/hasil/`                  |
| `npm run aset:musik`                            | membuat ulang daftar musik dari `public/musik/` (otomatis saat `dev`/`build`)  |
| `npm run aset:latar`                            | menggambar ulang PNG latar di `public/aset/latar/` dari kode di `skrip/latar/` |
| `npm run aset:sprite`                           | menggambar ulang sprite karakter dan kucing dari kode di `skrip/sprite/`       |
| `npm run format`                                | merapikan kode dengan Prettier                                                 |

Pertama kali memakai Playwright, pasang browser dengan `npx playwright install chromium`.

#### Pratinjau adegan lewat URL

Pilih latar **Pixel**, lalu tambahkan `?debug=1` dan parameter berikut:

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

Pratinjau fase dan cuaca juga tersedia di **Lainnya → Ganti latar**.

### Pemeriksaan otomatis

GitHub Actions menjalankan `npm run periksa` dan uji E2E pada setiap pull request. Cabang `main` hanya menerima perubahan yang lulus keduanya. Program di `program/pemakaian-ai/` dibangun dan diuji terpisah di Windows.

### Deploy ke Vercel

Di Vercel pilih **Add New → Project**, impor repo ini, lalu tekan **Deploy**. Pengaturan bawaan sudah cukup dan tidak ada variabel lingkungan yang perlu diisi.

### Mengganti musik dan bunyi

- Lagu diletakkan di `public/musik/chill/`, `public/musik/jazzy/`, dan `public/musik/sleepy/` (format MP3). Judul dan artis dibaca dari tag ID3. Daftar lagu `public/musik/daftar-musik.json` dibuat otomatis oleh `skrip/daftar-musik.mjs` setiap `npm run dev` dan `npm run build`.
- Bunyi selesai Pomodoro dibaca dari `public/suara/selesai.mp3`. Bila berkas tidak ada, aplikasi memakai nada chiptune bawaan.
- Tanpa berkas musik, widget Musik menampilkan "Musik belum tersedia" dan aplikasi tetap berjalan normal.
- Pastikan lisensi setiap lagu dan bunyi mengizinkan distribusi ulang sebelum mengunggahnya ke repo publik.
- Untuk setiap lagu baru, tambahkan baris di [Kredit musik](#kredit-musik): berkas, judul, pencipta, tautan sumber, dan lisensi.

### Mengubah atau menambah latar

Pemandangan digambar oleh kode di `skrip/latar/` (satu berkas per latar, `meja.mjs` untuk meja tiap latar, `sudut.mjs` untuk sudut santainya, `depan.mjs` untuk lantai, karpet, dan perabot bersama). Jalankan `npm run aset:latar`, atau `npm run aset:latar -- kyoto` untuk satu latar, lalu periksa hasilnya di `public/aset/latar/`. Nama, posisi matahari, bulan, dan lentera ada di `src/adegan/latar/daftar.ts`.

### Mengubah sprite karakter dan kucing

Karakter dan kucing digambar oleh kode di `skrip/sprite/karakter.mjs` dan `skrip/sprite/kucing.mjs`. Jalankan `npm run aset:sprite` untuk menulis ulang `src/adegan/sprite/karakter-gambar.json` dan `kucing-gambar.json`. Tambahkan `-- --pratinjau=/tmp/p` untuk melihat lembar semua frame.

### Memperbarui data libur tahunan

Data libur nasional dan cuti bersama ada di `src/data/liburNasional.ts` (`DATA_LIBUR`). Pemerintah biasanya menerbitkan SKB 3 Menteri untuk tahun berikutnya sekitar bulan September. Untuk menambah tahun baru:

1. Tambahkan kunci tahun baru ke `DATA_LIBUR` dengan satu baris per hari: `['MM-DD', 'Nama hari libur', 'libur' | 'cuti']`.
2. Perbarui jumlah yang diharapkan dan contoh hari dalam minggu di `src/logika/libur.test.ts`.
3. Jalankan `npm run test`.

Footer kalender otomatis menampilkan "Data libur {tahun} belum tersedia" bila tahun berjalan belum ada di data.

### Mengubah program Pemakaian AI

Kode Rust ada di `program/pemakaian-ai/` dan harus memberi hasil yang sama dengan `skrip/pemakaian-ai.mjs`. Jalankan `cargo test`, `cargo build --release`, lalu `node uji/banding.mjs target/release/pemakaian-ai` di folder itu. GitHub Actions membangun dan mengujinya di Windows. Naikkan `version` di `Cargo.toml` agar versi baru terbit di halaman rilis setelah masuk ke `main`.

## Kredit

- Data cuaca dan pencarian kota: [Open-Meteo.com](https://open-meteo.com/), lisensi CC BY 4.0.
- Gaya visual terinspirasi karya pixel art Kirokaze.
- Font: Space Grotesk (OFL-1.1) melalui paket `@fontsource-variable`.
- Ikon: [Lucide](https://lucide.dev/) (ISC).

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
