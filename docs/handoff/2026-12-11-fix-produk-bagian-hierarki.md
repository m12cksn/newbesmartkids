# Hierarki visual halaman Pilih Bagian dan produk (2026-12-11)

Masalah dari pemilik: halaman hanya hijau, putih, dan teks hitam, sehingga tidak jelas mana yang penting.

Perubahan di `scripts/build-landing-produk-bagian.mjs` (hasil generator di `public/landing/produk-bagian*`):
- Satu sorotan per area: harga di label kuning besar, tombol pesan hijau tua besar (menempel di bawah layar pada desktop, tidak menutupi isian di ponsel), total harga besar di ringkasan.
- Langkah form bernomor 1, 2, 3 (urutan nyata: pilih, data orang tua, bayar).
- Latar kanan krem hangat, kartu form putih dengan bayangan, video diperbesar dengan bingkai kuning.
- Hub: "Semua Kelas" menjadi kartu hijau dengan keterangan "Paling lengkap" (56 bab, benar sesuai data); empat lainnya kartu putih.

Pemeriksaan: `node scripts/smoke-landing-produk-bagian.mjs` lulus; tangkapan layar desktop hub dan kelas, mobile semua kelas diperiksa manual.
Aset dimuat dengan `?v=2` dan Vercel menyajikan ulang, jadi display Scalev tidak perlu diterbitkan ulang.
