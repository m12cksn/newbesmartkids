# Ilustrasi animasi per produk (2026-12-12)

Permintaan pemilik: tampilan lebih visual dan beranimasi, ada ikon untuk tiap pilihan supaya produk terasa nyata.

Perubahan di `scripts/build-landing-produk-bagian.mjs` (hasil generator di `public/landing/produk-bagian*`):
- Lima ilustrasi SVG buatan sendiri, satu warna per produk: Semua Kelas (rak sembilan buku), Per Jenjang (tangga SD ke SMP dengan bola yang naik), Per Kelas (buku tulis dengan nomor kelas berganti 1 sampai 9), Simulasi TKA (stopwatch dan lembar centang), Latihan Harian (kalender dengan tujuh titik terisi bergantian).
- Halaman produk: video hitung diganti ilustrasi produknya. Hub: tiap baris punya ikon, panel kiri (layar lebar) menampilkan kelima ikon yang melayang pelan.
- Animasi hanya jalan bila pengunjung tidak mematikan animasi (`prefers-reduced-motion: no-preference`); bila dimatikan, ilustrasi tampil diam dalam keadaan lengkap.
- Label Terlaris Per Jenjang tidak diubah (keputusan pemilik 11 Des 2026).

Pemeriksaan: `node scripts/smoke-landing-produk-bagian.mjs` lulus (hub satu layar di desktop, 320/390/768/1280 tanpa scroll horizontal); tangkapan layar hub dan halaman produk diperiksa di desktop dan ponsel. Aset dimuat dengan `?v=2`, jadi display Scalev tidak perlu diterbitkan ulang.
