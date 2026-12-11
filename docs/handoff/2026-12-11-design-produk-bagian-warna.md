# Halaman produk bagian: warna, latar animasi, isi di tengah (2026-12-11)

Masukan pemilik (layar 1916 px): panel hijau menempel di kiri dan form di kanan, isi tidak di tengah; warna hanya hijau, hitam, putih.

Perubahan di `scripts/build-landing-produk-bagian.mjs` (hasil di `public/landing/produk-bagian*`):
- Desktop: panel judul dan kartu form jadi dua kartu bulat berdampingan dalam wadah maks 1180 px di tengah layar.
- Warna utama per halaman lewat `data-k` di `.pg`: Semua Kelas hijau, Per Jenjang biru, Per Kelas koral, Simulasi TKA ungu, Latihan Harian oranye. Hub: tiap pilihan bergaris warnanya sendiri.
- Latar krem dengan gumpalan warna lembut yang bergeser pelan dan simbol matematika melayang (`.deco`, `aria-hidden`, mati untuk `prefers-reduced-motion`).
- Kisi kelas: garis kiri hijau untuk Kelas 1–6, biru untuk Kelas 7–9. Langkah 1/2/3 berwarna beda.
- Font tetap Poppins. Logika checkout tidak berubah.

Pemeriksaan: `node scripts/smoke-landing-produk-bagian.mjs` lulus. Uji desktop kini memeriksa isi di tengah pada 1280 dan 1920 px (dulu panel wajib menempel di x = 0).
Aset tetap `?v=2`, jadi display Scalev tidak perlu diterbitkan ulang.
