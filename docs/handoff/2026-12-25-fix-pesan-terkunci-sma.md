# fix/pesan-terkunci-sma (25 Des 2026)

Permintaan pemilik: di halaman bab terkunci Kelas 10–12, tulisannya "Paket SMA belum dibuka", tanpa tombol beli, dengan tautan ke Bab 1 gratis di kelas yang sama.

## Isi
- `LoginForm.tsx`: kotak baru untuk kelas yang paketnya belum dijual, baik bagi pengunjung maupun akun tanpa paket kelas itu. Tautan "Dapatkan akses" di bawah formulir ikut disembunyikan di sana.
- `packages.ts`: `classOnSale(classId)` membaca `onSale`. Bila Paket Jenjang SMA nanti dijual (`onSale: true`), kotak ini kembali ke bentuk biasa. Tautan belinya (`classAccessUrl`) masih harus disiapkan saat itu karena sekarang hanya melayani Kelas 1–9.
- `access-rules.ts`: `freeChapterHref(classId)` memberi alamat bab gratis. Aturan kunci tidak berubah.

## Validasi
- `scripts/smoke-pesan-terkunci.mjs` (masuk ke `login-qa.yml`): Kelas 1, 5, 9, 10, 11, 12 di 320/390/1280 px lolos dengan `mock-supabase-auth.mjs`.
- Halaman `/masuk` untuk Kelas 1–9, TKA, Latihan Harian, dan admin sama dengan situs asli (teks, elemen, dan gaya, 22 dari 22).
- `smoke-paket-jenjang.mjs`, `tsc`, eslint, dan build lolos.

## Belum diubah
- Kartu di akhir Bab 1 (`FreeChapterNext.tsx`) dan kunci evaluasi (`EvaluationGate.tsx`) masih menampilkan tombol beli di Kelas 10–12.
