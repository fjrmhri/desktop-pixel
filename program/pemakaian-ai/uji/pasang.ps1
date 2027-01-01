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
function MintaPowershell($asal) {
  $kepala = if ($asal) { @{ Origin = $asal } } else { @{} }
  $r = Invoke-WebRequest 'http://127.0.0.1:43117/powershell' -Method Post -Headers $kepala -SkipHttpErrorCheck -TimeoutSec 10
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

# Tombol PowerShell. Runner sudah admin, jadi UAC tidak muncul; yang diuji hak dan foldernya.
$halaman = 'https://desktop-pixel.vercel.app'
Pastikan ((MintaPowershell $halaman) -match 'belum-diatur') 'tanpa powershell.json tidak ada yang dibuka'
$paket = New-Item -ItemType Directory "$env:RUNNER_TEMP\paket powershell"
$folderKerja = New-Item -ItemType Directory "$env:RUNNER_TEMP\folder %OS% & kerja's"
$catatan = "$env:RUNNER_TEMP\prompt.txt"
Copy-Item $Program "$paket\pemakaian-ai.exe"
@{ folder = "$folderKerja" } | ConvertTo-Json | Set-Content "$paket\powershell.json" -Encoding utf8BOM
$h = Jalankan "$paket\pemakaian-ai.exe" '--senyap'
Pastikan ($h.Kode -eq 0 -and $h.Isi.Contains("Tombol PowerShell membuka: $folderKerja")) 'powershell.json ikut terpasang'

# Prompt dipanggil setelah -Command selesai, jadi folder yang dicatat adalah yang dilihat pengguna.
$profil = powershell -NoProfile -Command '$PROFILE.CurrentUserAllHosts'
New-Item -ItemType Directory -Force (Split-Path $profil) | Out-Null
Set-Content $profil -Encoding utf8BOM @"
Add-Type -Namespace Uji -Name Konsol -MemberDefinition @'
[StructLayout(LayoutKind.Sequential)] public struct Info {
  public int cb; public short x, y, cx, cy; public ushort atribut; public short a, b, c, d, mx, my;
  public ushort sembul; public int penuh;
  [MarshalAs(UnmanagedType.ByValArray, SizeConst = 16)] public uint[] warna;
}
[DllImport("kernel32.dll")] static extern IntPtr GetStdHandle(int n);
[DllImport("kernel32.dll", SetLastError = true)] static extern bool GetConsoleScreenBufferInfoEx(IntPtr h, ref Info i);
public static string Latar() {
  var i = new Info(); i.cb = Marshal.SizeOf(typeof(Info));
  if (!GetConsoleScreenBufferInfoEx(GetStdHandle(-11), ref i)) return "gagal";
  return i.warna[(i.atribut >> 4) & 15].ToString("x6") + "," + i.warna[5].ToString("x6");
}
[DllImport("kernel32.dll")] static extern IntPtr GetConsoleWindow();
[DllImport("user32.dll")] static extern bool GetWindowRect(IntPtr h, int[] r);
[DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
[DllImport("user32.dll")] static extern IntPtr GetForegroundWindow();
public static string Jendela() {
  var h = GetConsoleWindow(); var r = new int[4]; GetWindowRect(h, r);
  return string.Join(",", r) + "," + IsWindowVisible(h) + "," + (h == GetForegroundWindow()) + "," + Console.WindowWidth + "," + Console.BufferWidth;
}
'@
`$awal = [Uji.Konsol]::Latar()
`$jendela = [Uji.Konsol]::Jendela()
function prompt {
  `$admin = ([Security.Principal.WindowsPrincipal][Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)
  Set-Content '$catatan' "`$PID|`$admin|`$(`$PWD.ProviderPath)|`$awal|`$jendela"
  'PS> '
}
"@
# Pembanding: tanpa tombol, Windows membuka jendela PowerShell dengan latar biru.
# Warna dan jenis konsol disamakan dulu dengan Windows biasa: konsol klasik, bukan Windows Terminal.
$mulaiKonsol = 'HKCU:\Console\%%Startup'
Write-Host "Terminal bawaan runner: $((Get-ItemProperty $mulaiKonsol).DelegationConsole)"
'DelegationConsole', 'DelegationTerminal' | ForEach-Object {
  Set-ItemProperty $mulaiKonsol $_ '{B23D10C0-E52E-411E-9D5B-C09FDF709C7D}'
}
$kunciKonsol = (Get-Item HKCU:\).OpenSubKey('Console', $true).CreateSubKey('%SystemRoot%_System32_WindowsPowerShell_v1.0_powershell.exe')
$kunciKonsol.SetValue('ColorTable05', 0x562401, 'DWord')
$kunciKonsol.SetValue('ColorTable06', 0xf0edee, 'DWord')
$kunciKonsol.SetValue('ScreenColors', 0x56, 'DWord')
$kunciKonsol.Close()
$langsung = Start-Process "$env:SystemRoot\System32\WindowsPowerShell\v1.0\powershell.exe" -PassThru
Pastikan (Tunggu { (Get-Content $catatan -Raw -ErrorAction SilentlyContinue) -match '\S' } 45) 'PowerShell pembanding terbuka'
$biru = ((Get-Content $catatan -Raw).Trim() -split '\|')[3]
Write-Host "Jendela pembanding: $(((Get-Content $catatan -Raw).Trim() -split '\|')[4])"
Write-Host "Latar PowerShell yang dibuka langsung: $biru; konsol: $((Get-Process conhost, OpenConsole, WindowsTerminal -ErrorAction SilentlyContinue).ProcessName -join ', ')"
Pastikan ($biru -like '562401,*') 'jendela pembanding berlatar biru'
Stop-Process -Id $langsung.Id
Remove-Item $catatan
Pastikan ((MintaPowershell 'https://jahat.test') -like '403*' -and (MintaPowershell '') -like '403*') 'situs lain tidak bisa membuka PowerShell'
Start-Sleep -Seconds 3
Pastikan (-not (Test-Path $catatan)) 'permintaan yang ditolak tidak menjalankan PowerShell'
Pastikan ((MintaPowershell $halaman) -match '"dibuka"') 'halaman wallpaper membuka PowerShell'
Pastikan (Tunggu { (Get-Content $catatan -Raw -ErrorAction SilentlyContinue) -match '\S' } 45) 'PowerShell menampilkan prompt'
$id, $admin, $letak, $latar, $jendela = (Get-Content $catatan -Raw).Trim() -split '\|'
Write-Host "PowerShell: admin=$admin, folder=$letak, latar=$latar"
Pastikan ($admin -eq 'True') 'PowerShell berjalan sebagai administrator'
Pastikan ($letak -eq "$folderKerja") 'PowerShell terbuka di folder pilihan'
Pastikan ($latar -like '0c0c0c,*') 'latar PowerShell hitam sejak awal'
$kunciJendela = 'HKCU:\Console\PowerShell Desktop Pixel'
$tempat = Get-ItemProperty $kunciJendela
Add-Type -AssemblyName System.Windows.Forms
$kerja = [Windows.Forms.Screen]::PrimaryScreen.WorkingArea
$kiri, $atas, $kanan, $bawah, $tampak, $depan, $kolom, $penyangga = $jendela -split ','
Write-Host "Jendela: $jendela; layar kerja: $kerja"
Pastikan ($tampak -eq 'True') 'jendela PowerShell terlihat'
Pastikan ([int]$kiri -eq ($tempat.WindowPosition -band 0xffff) -and [int]$atas -eq ($tempat.WindowPosition -shr 16)) 'jendela PowerShell terbuka di tempat yang ditentukan'
Pastikan ([int]$kolom -eq ($tempat.WindowSize -band 0xffff) -and $kolom -eq $penyangga) 'lebar jendela sesuai tanpa gulir mendatar'
Pastikan ([int]$kanan -le $kerja.Right - 90 -and [int]$bawah -le $kerja.Bottom) 'jendela PowerShell tidak menutupi dok dan taskbar'
Pastikan (-not (Get-Process cmd -ErrorAction SilentlyContinue | Where-Object MainWindowHandle -ne 0)) 'tidak ada jendela perantara'
Pastikan ($null -ne (Get-Process -Id $id -ErrorAction SilentlyContinue)) 'jendela PowerShell tetap terbuka'
Stop-Process -Id $id
Remove-Item $profil
Set-Content "$(Split-Path $tujuan)\game.json" '{}' # sisa versi 1.1 harus ikut dibersihkan

$copot = (Get-ItemProperty $kunciCopot).QuietUninstallString
cmd /c $copot
Pastikan (Tunggu { -not (Test-Path $kunciCopot) }) 'entri di daftar aplikasi dihapus'
Pastikan (-not (Test-Path (Split-Path $tujuan))) 'folder program dihapus'
Pastikan (-not (Test-Path $kunciJendela)) 'setelan jendela PowerShell dihapus'
Pastikan (-not (Get-ItemProperty $kunciMulai).PSObject.Properties['PemakaianAI']) 'mulai otomatis dihapus'
Pastikan (-not (Get-Process pemakaian-ai -ErrorAction SilentlyContinue)) 'program berhenti'
Pastikan (Test-Path "$proyek\a.jsonl") 'catatan Claude tidak disentuh'
Write-Host 'Semua uji pemasangan lulus.'
