# Berhitung Bersusun: tingkat Dasar (Kelas 1)

Tanggal: 2026-12-01. Cabang: `feat/mastering-level-dasar`.

## Cakupan
- Tingkat baru **Dasar (Kelas 1)** di `/mastering-berhitung-bersusun`, hanya untuk **Tambah** dan **Kurang**. Tingkat Mudah, Sedang, Sulit tidak berubah.
- Tambah Dasar: bilangan dua angka sampai 99, tanpa simpanan, jumlah paling banyak 99 (contoh 34 + 52, 37 + 2).
- Kurang Dasar: bilangan sampai 99, tanpa pinjaman, hasil positif (contoh 79 − 60, 47 − 1).
- Di tingkat Dasar kotak simpanan/pinjaman dan sakelarnya disembunyikan; panduan "Cara menghitung" memakai teks khusus.
- Kali, Bagi, dan Soal cerita tidak memiliki Dasar; berpindah ke jenis itu dari Dasar otomatis memilih Mudah.
- Penyimpanan lokal per jenis dan tingkat (`bsk-bersusun-v2-<jenis>-0`); soal harian tetap deterministik per tanggal WIB, 7 soal.

## Berkas
- `src/lib/daily-column.ts` (tipe `ColLevel` 0 sampai 3, `levelsFor`, rentang dan aturan Dasar)
- `src/components/mastering/ColumnPractice.tsx` (tombol tingkat, panduan Dasar, sembunyikan kotak bantu)
- `scripts/verify-berhitung-bersusun.mjs`, `scripts/smoke-berhitung-bersusun.mjs`

## Pemeriksaan
- Validasi soal: 60 hari, tanpa simpanan/pinjaman, sampai 99, Dasar lebih mudah dari Mudah, Kali/Bagi/Cerita menolak Dasar: lulus.
- `tsc`, `eslint`, `next build`: lulus.
- Smoke peramban 320/390/768/1280: lulus (Dasar tambah dan kurang, tanpa kotak bantu, Kali tanpa Dasar, Bagi dari Dasar kembali ke Mudah, tanpa overflow).
- Belum diuji: pengguna nyata di perangkat sentuh dengan papan angka pada tingkat Dasar.

## Status
Belum digabung saat catatan ini ditulis.
