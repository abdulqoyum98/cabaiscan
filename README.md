# CabaiScan — AI Chili Leaf Disease Detection Dashboard

Frontend dashboard React + TypeScript + Tailwind CSS yang terhubung dengan model Machine Learning **CNN MobileNetV2** dan **CLIP Zero-Shot** pada Google Colab melalui FastAPI REST API.

## Fitur Utama
- **Deteksi Penyakit Daun Cabai**: Unggah / seret gambar, validasi visual CLIP (`validate_chili_leaf`), klasifikasi CNN MobileNetV2, distribusi probabilitas kelas, dan 5 kartu rekomendasi penanganan dari `Dataset.csv`.
- **Dashboard Ringkasan**: Statistik model, total dataset, distribusi kelas, aktivitas deteksi sesi, dan status komponen sistem.
- **Riwayat Deteksi**: Pencarian, filter kelas/status, pratinjau detail, ubah nama gambar (`PATCH`), dan hapus riwayat (`DELETE`).
- **Basis Pengetahuan**: Katalog lengkap penyebab, gejala, solusi pengobatan, rekomendasi obat, dan pencegahan dari `Dataset.csv`.
- **About**: Informasi proyek Deteksi Penyakit Daun Cabai - CNN - CLIP Zero-Shot dan profil anggota kelompok.
- **Pengaturan**: Pengujian koneksi API dan konfigurasi URL backend Google Colab.

## Menjalankan Secara Lokal

1. Salin `.env.example` menjadi `.env`:
   ```bash
   cp .env.example .env
   ```
2. Isi `VITE_API_BASE_URL` dengan URL publik FastAPI dari Google Colab (atau atur langsung lewat halaman **Pengaturan** di UI).
3. Jalankan aplikasi:
   ```bash
   npm install
   npm run dev
   ```
