# Uji pasang, jalan, ganti versi, dan copot di mesin Windows sekali pakai (GitHub Actions).
# Jangan jalankan di komputer sendiri: skrip ini menulis data tiruan ke folder pengguna.
param([Parameter(Mandatory)][string]$Program)
$ErrorActionPreference = 'Stop'
if (-not $env:GITHUB_ACTIONS) { throw 'Hanya untuk GitHub Actions.' }

$Program = (Resolve-Path $Program).Path
$skrip = (Resolve-Path "$PSScriptRoot\..\..\..\skrip\pemakaian-ai.mjs").Path
$tujuan = "$env:LOCALAPPDATA\Programs\PemakaianAI\pemakaian-ai.exe"
$kunciMulai = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Run'
$kunciCopot = 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\PemakaianAI'
$startup = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup"
$alamat = 'http://127.0.0.1:43117/pemakaian'

function Pastikan($syarat, $pesan) {
  if (-not $syarat) { throw "GAGAL: $pesan" }
  Write-Host "ok  $pesan"
}
function Jalankan($berkas, $argumen) {
  $keluaran = New-TemporaryFile
  $p = Start-Process $berkas -ArgumentList $argumen -PassThru -RedirectStandardOutput $keluaran
  $null = $p.Handle
  if (-not $p.WaitForExit(60000)) { throw "GAGAL: $argumen tidak selesai" }
  $isi = Get-Content $keluaran -Raw -Encoding utf8
  Write-Host $isi
  [pscustomobject]@{ Kode = $p.ExitCode; Isi = $isi }
}
function Tunggu($syarat, $detik = 20) {
  $batas = (Get-Date).AddSeconds($detik)
  while ((Get-Date) -lt $batas) {
    if (& $syarat) { return $true }
    Start-Sleep -Milliseconds 250
  }
  $false
}
function Penanda { try { "$((Invoke-WebRequest $alamat -TimeoutSec 5).Headers['Server'])" } catch { '' } }
function MintaGame($asal) {
  $kepala = if ($asal) { @{ Origin = $asal } } else { @{} }
  $r = Invoke-WebRequest 'http://127.0.0.1:43117/game' -Method Post -Headers $kepala -SkipHttpErrorCheck -TimeoutSec 10
  "$($r.StatusCode) $($r.Content)"
}
function Proses { @(Get-Process pemakaian-ai -ErrorAction SilentlyContinue) }

$proyek = "$env:USERPROFILE\.claude\projects\uji"
New-Item -ItemType Directory -Force $proyek, $startup | Out-Null
$waktu = (Get-Date).ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ss.fffZ')
Set-Content "$proyek\a.jsonl" -Encoding utf8NoBOM ('{"type":"assistant","timestamp":"' + $waktu +
  '","requestId":"r","message":{"id":"m","model":"claude-opus-5-6","usage":{"input_tokens":3,"output_tokens":4}}}')

# Keadaan awal: versi Node.js masih berjalan dan punya pemulai otomatis.
Set-Content "$startup\pemakaian-ai.cmd" "start `"Pemakaian AI`" /min node `"$skrip`""
$node = Start-Process node -ArgumentList "`"$skrip`"" -PassThru -WindowStyle Hidden
Pastikan (Tunggu { try { (Invoke-WebRequest $alamat).StatusCode -eq 200 } catch { $false } }) 'versi Node.js berjalan lebih dulu'

$h = Jalankan $Program '--senyap'
Pastikan ($h.Kode -eq 0) 'pemasangan selesai'
Pastikan ($h.Isi -match 'Tutup jendela hitam') 'pemasangan memberi tahu bahwa versi lama masih berjalan'
Pastikan (-not (Test-Path "$startup\pemakaian-ai.cmd")) 'pemulai otomatis lama dihapus'
Stop-Process -Id $node.Id
Pastikan (Tunggu { (Penanda) -like 'PemakaianAI/*' }) 'versi baru mengambil alih setelah versi lama ditutup'

# Pasang ulang; pemulai yang bukan milik program ini tidak boleh disentuh.
Set-Content "$startup\pemakaian-ai.cmd" 'echo milik orang lain'
$h = Jalankan $Program '--senyap'
Pastikan ($h.Kode -eq 0 -and $h.Isi -match 'Claude: catatan ditemukan') 'pasang ulang dan catatan Claude ditemukan'
Pastikan (Test-Path "$startup\pemakaian-ai.cmd") 'berkas lain bernama sama dibiarkan'
Remove-Item "$startup\pemakaian-ai.cmd"

$mulai = (Get-ItemProperty $kunciMulai).PemakaianAI
Pastikan ($mulai -eq "`"$tujuan`" --layani") 'terdaftar untuk menyala saat masuk Windows'
Pastikan ((Proses).Count -eq 1) 'hanya satu proses'
Pastikan ((Proses)[0].MainWindowHandle -eq 0) 'tidak ada jendela'
$dengar = @(Get-NetTCPConnection -State Listen -OwningProcess (Proses)[0].Id)
Pastikan ($dengar.Count -eq 1 -and $dengar[0].LocalAddress -eq '127.0.0.1') 'hanya mendengar di 127.0.0.1'

$rust = (Invoke-RestMethod $alamat).sumber | ConvertTo-Json -Depth 9 -Compress
$acuan = (& node $skrip --sekali | Out-String | ConvertFrom-Json).sumber | ConvertTo-Json -Depth 9 -Compress
Pastikan ($rust -eq $acuan) 'jawaban server sama dengan versi Node.js'

# Perintah yang sama dengan yang dijalankan Windows saat masuk.
Stop-Process -Id (Proses)[0].Id
Pastikan (Tunggu { (Proses).Count -eq 0 }) 'proses dihentikan untuk meniru masuk ulang'
cmd /c "start `"`" $mulai"
Pastikan (Tunggu { (Penanda) -like 'PemakaianAI/*' }) 'perintah mulai otomatis berjalan'
$kedua = Start-Process $tujuan -ArgumentList '--layani' -PassThru
Pastikan ($kedua.WaitForExit(5000)) 'proses kedua langsung berhenti'
$null = Invoke-RestMethod $alamat
$p = (Proses)[0]
Write-Host ('RAM: {0:n1} MB working set, {1:n1} MB privat; berkas {2:n1} MB' -f `
  ($p.WorkingSet64 / 1MB), ($p.PrivateMemorySize64 / 1MB), ((Get-Item $tujuan).Length / 1MB))

# Tombol Game: pasang ulang dengan game.json di samping berkas pemasang.
$halaman = 'https://desktop-pixel.vercel.app'
Pastikan ((MintaGame $halaman) -match 'belum-diatur') 'tanpa game.json tidak ada yang dibuka'
$paket = New-Item -ItemType Directory "$env:RUNNER_TEMP\paket game"
$folderGame = New-Item -ItemType Directory "$env:RUNNER_TEMP\folder game"
$game = "$paket\game uji.exe"
Copy-Item $Program "$paket\pemakaian-ai.exe"
Copy-Item (Resolve-Path "$PSScriptRoot\..\target\release\examples\game_uji.exe") $game
@{ program = $game; folder = "$folderGame" } | ConvertTo-Json | Set-Content "$paket\game.json" -Encoding utf8BOM
$h = Jalankan "$paket\pemakaian-ai.exe" '--senyap'
Pastikan ($h.Kode -eq 0 -and $h.Isi.Contains("Tombol Game membuka: $game")) 'game.json ikut terpasang'
Pastikan ((MintaGame 'https://jahat.test') -like '403*' -and (MintaGame '') -like '403*') 'situs lain tidak bisa membuka game'
Pastikan (-not (Get-Process 'game uji' -ErrorAction SilentlyContinue)) 'permintaan yang ditolak tidak menjalankan game'
Pastikan ((MintaGame $halaman) -match '"dibuka"') 'halaman wallpaper membuka game'
Pastikan (Tunggu { Test-Path "$folderGame\hasil.txt" }) 'game berjalan di folder kerjanya'
Pastikan ((Get-Content "$folderGame\hasil.txt" -Raw).Trim() -eq 'terminal') 'game mendapat terminal sungguhan'
Pastikan ((MintaGame $halaman) -match 'sudah-terbuka') 'klik kedua tidak membuka game kembar'
Pastikan (@(Get-Process 'game uji').Count -eq 1) 'hanya satu game berjalan'
Set-Content "$folderGame\tutup.txt" ''
Pastikan (Tunggu { -not (Get-Process 'game uji' -ErrorAction SilentlyContinue) }) 'game ditutup'
Remove-Item "$folderGame\*.txt"
Pastikan ((MintaGame $halaman) -match '"dibuka"') 'game bisa dibuka lagi setelah ditutup'
Set-Content "$folderGame\tutup.txt" ''

$copot = (Get-ItemProperty $kunciCopot).QuietUninstallString
cmd /c $copot
Pastikan (Tunggu { -not (Test-Path $kunciCopot) }) 'entri di daftar aplikasi dihapus'
Pastikan (-not (Test-Path (Split-Path $tujuan))) 'folder program dihapus'
Pastikan (-not (Get-ItemProperty $kunciMulai).PSObject.Properties['PemakaianAI']) 'mulai otomatis dihapus'
Pastikan (-not (Get-Process pemakaian-ai -ErrorAction SilentlyContinue)) 'program berhenti'
Pastikan (Test-Path "$proyek\a.jsonl") 'catatan Claude tidak disentuh'
Write-Host 'Semua uji pemasangan lulus.'
