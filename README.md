# Portal Rekrutmen

Portal rekrutmen PT PMU: papan lowongan publik plus lowongan internal perusahaan, dengan dua jenis pengguna (admin dan pelamar).

## Isi repo

| File | Fungsi |
|---|---|
| `index.html` | Frontend (seluruh aplikasi dalam satu halaman, siap untuk GitHub Pages) |
| `Code.gs` | Backend Google Apps Script (Google Sheets + Drive) |
| `Panduan Pasang.md` | Langkah pemasangan backend dan frontend |
| `Daftar Posisi PT PMU.md` | Daftar 39 posisi per departemen |
| `PDP/` | Template dan PDF persetujuan Pelindungan Data Pribadi |

## Mode

- `CONFIG.API_URL` kosong di `index.html` = **mode demo** (data cuma di browser).
- Isi `CONFIG.API_URL` dengan URL `/exec` dari Apps Script = **mode online** (Google Sheets).

Detail pemasangan ada di [Panduan Pasang.md](Panduan%20Pasang.md).
