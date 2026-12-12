# Batas tinggi uji halaman produk bagian (2026-12-12)

`scripts/smoke-landing-produk-bagian.mjs`: batas tinggi halaman di ponsel (390px) dinaikkan dari 1800 ke 1900 px. Halaman Per Kelas setinggi 1757 px di mesin lokal dan 1821 px di CI (huruf cadangan di CI lebih lebar, Poppins tidak termuat). Di Scalev dengan Poppins terukur sekitar 1733 px. Tidak ada perubahan pada halaman.

Uji lain yang masih gagal di master berasal dari perubahan sesi lain (#233 sampai #235) dan bukan dari pekerjaan ini: `seo` (mencari menu "Paket" yang sudah dihapus), `class-page` (bab bertanda gembok), `login`, dan QA bab lama.
