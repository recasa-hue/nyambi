# Nyambi — Prototipe Platform Kerja Harian

> Waktu luang jadi peluang cari cuan · Prototipe Mata Kuliah Manajemen Inovasi, Kelompok 6

---

## 🗂 Struktur Project

```
nyambi/
├── index.html          ← SPA shell (landing page + semua halaman)
├── netlify.toml        ← Konfigurasi Netlify
├── css/
│   └── style.css       ← Design system lengkap (tokens, komponen, layout)
└── js/
    ├── data.js         ← Data statis, konstanta, task list, profil pekerja
    └── app.js          ← Logic aplikasi, rendering, validasi, flow
```

## 🚀 Deploy ke Netlify

1. Upload folder `nyambi/` ke repo GitHub
2. Login ke [netlify.com](https://netlify.com)
3. **New site → Import from Git** → pilih repo
4. Build command: _(kosong)_
5. Publish directory: `.` (root)
6. **Deploy site** — selesai!

Atau drag-and-drop folder `nyambi/` ke [app.netlify.com/drop](https://app.netlify.com/drop).

## ✅ Fitur Utama

| Fitur | Detail |
|---|---|
| **Real-time validasi** | Input NIK, nomor rekening, dan harga: huruf otomatis diblokir, outline merah + pesan error langsung muncul |
| **SPA routing** | Satu `index.html`, semua halaman di-render via JS (home, tasks, post, my, earn, profile) |
| **Verifikasi Plus** | Multi-step form 6 tahap dengan validasi per langkah (NIK 16 digit, umur ≥18, nama rekening = nama KTP) |
| **Alur task penuh** | Tayang → Penawaran → Bayar → Check-in → Kerja → Check-out → Konfirmasi → Selesai |
| **Daring vs Luring** | Alur berbeda: luring ada check-in kode, daring pakai kirim berkas |
| **Chat terenkapsulasi** | Tidak ada nomor HP; pesan terfilter; quick chips |
| **SOS & Stop Task** | Tombol darurat, upah proporsional, laporan moderator |
| **Revisi pekerjaan** | Maks. 2 kali revisi, bukti per butir checklist |
| **Rating bilateral** | Tayang serentak setelah kedua pihak menilai |
| **Notifikasi in-app** | Badge, panel notifikasi, auto-update |
| **Dark mode** | Otomatis via `prefers-color-scheme` |
| **Responsif** | Mobile bottom tab bar, desktop nav + user menu |

## 🛡 Validasi Input

- **NIK**: Hanya angka, tepat 16 digit, outline hijau bila valid / merah bila kurang
- **Kode pos**: Hanya angka, 5 digit
- **RT/RW**: Hanya angka, 2 digit  
- **Nomor rekening**: Hanya angka
- **Anggaran/harga**: Hanya angka, min. Rp1.000
- **Kode check-in**: Hanya angka, 4 digit, strip karakter lain secara real-time

## 🧪 Alur Demo

1. Buka `index.html` di browser
2. Klik **Cari tugas** → lihat daftar tugas
3. Klik **Tawar** → ikuti alur verifikasi Plus (simulasi)
4. Setelah login & verifikasi, tawar tugas, ikuti seluruh alur sampai selesai
5. Atau klik **Pasang tugas** untuk mencoba jalur pemberi tugas
