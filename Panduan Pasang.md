# Panduan Pasang Portal Rekrutmen

Isi paket:

- **index.html**: seluruh website (halaman pelamar + dashboard admin) dalam satu file.
- **Code.gs**: backend Google Apps Script (database Google Sheets, file di Google Drive, PDF PDP, email).

## Coba dulu tanpa pasang apa-apa (mode demo)

Buka `index.html` di browser. Selama `API_URL` masih kosong, website jalan di mode demo: data cuma tersimpan di browser itu.

- Admin demo: `admin@portal.test` / `admin123`
- Sudah terisi 39 posisi PT PMU dan 3 kandidat contoh (data rekaan).

## Pasang versi online (Google Sheets + Drive)

1. Buat **Google Sheets** baru (pakai akun Google HR). Kasih nama, misalnya "Database Portal Rekrutmen".
2. Di Sheets: **Extensions > Apps Script**. Hapus isi `Code.gs` bawaan, tempel isi file `Code.gs` dari paket ini.
3. Di bagian atas `Code.gs`, ganti:
   - `ADMIN_EMAIL` dan `ADMIN_PASSWORD` (akun admin pertama)
   - `NAMA_PERUSAHAAN` (sudah diisi `PT PMU`)
   - `PDP_HTML` kalau teks surat PDP final sudah siap
4. Pilih fungsi **setup** di toolbar, klik **Run**, lalu izinkan akses (Sheets, Drive, Gmail). Ini membuat semua sheet, folder arsip "Portal Rekrutmen - Arsip" di Drive, akun admin, dan trigger tutup-otomatis lowongan tiap jam.
   Lalu pilih fungsi **isiPosisiPMU** dan klik **Run** sekali untuk mengisi 39 posisi PT PMU (lokasi dikosongkan, buka hari ini, tutup 30 hari lagi; atur lewat dashboard admin). Kalau dijalankan lagi, posisi yang sudah ada tidak digandakan.
5. **Deploy > New deployment > Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
   Salin URL yang berakhiran `/exec`.
6. Buka `index.html`, cari `API_URL:''` di bagian KONFIGURASI, isi dengan URL tadi: `API_URL:'https://script.google.com/macros/s/.../exec'`.
7. Upload `index.html` ke hosting (misalnya GitHub Pages). Selesai.

Setiap kali `Code.gs` diubah: **Deploy > Manage deployments > Edit > Version: New version > Deploy** (URL tetap sama).

## Update Code.gs (misalnya setelah ada kolom data pelamar baru)

1. Tempel isi `Code.gs` terbaru ke Apps Script, klik **Save**.
2. Pilih fungsi **setup**, klik **Run**. Kolom baru ditambahkan di ujung kanan sheet, data lama tidak bergeser. (Kalau lupa, kolom baru juga otomatis ditambahkan saat ada yang menyimpan data.)
3. **Deploy > Manage deployments > Edit (ikon pensil) > Version: New version > Deploy**. Tanpa langkah ini, website masih pakai Code.gs versi lama.

## Lowongan di website masih 0 posisi?

Berarti sheet **Jobs** masih kosong. Jalankan fungsi **isiPosisiPMU** sekali dari Apps Script (langkah 4), atau tambah posisi lewat **Dashboard admin > Kelola lowongan**. Lalu refresh website.

## Tambah atau ganti password admin

Di Apps Script, buat fungsi kecil lalu jalankan:

```js
function tambahAdmin() { setAdminPassword('nama@perusahaan.com', 'PasswordKuat123', 'Nama Admin'); }
```

## Catatan keamanan

- Semua file (foto, CV, PDF PDP) disimpan di folder Drive milik akun yang menjalankan script, tidak dibagikan ke siapa pun. Admin melihat CV lewat dashboard.
- Password disimpan sebagai hash bersalt (SHA-256), bukan teks asli.
- Sesi login berlaku 6 jam.
- Teks surat PDP di mode online diambil dari `Code.gs`, jadi cukup ubah di satu tempat.
