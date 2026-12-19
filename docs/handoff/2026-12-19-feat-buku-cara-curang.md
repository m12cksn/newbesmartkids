# Halaman beli buku Kumpulan Cara Curang (2026-12-19)

Produk Scalev yang sudah ada: "Kumpulan Cara Curang" (product 532462, variant 693717), buku digital PDF 116 halaman, 50 trik hitung cepat, Rp39.000. Dijual terpisah dari akses belajar: tidak membuka materi di website dan tidak membuat akun.

- Scalev: bundle baru id 39860 "Buku Kumpulan Cara Curang (PDF)" dengan satu bundle price option `bpo_1bF3qyimrbhKOhVpEGiQYQb2` (Rp39.000), agar halaman memakai alur checkout bundle yang sama dengan lima bagian.
- Generator `scripts/build-landing-produk-bagian.mjs`: halaman `buku-cara-curang` (ilustrasi buku dengan bintang "50 trik", warna teal), baris "Buku digital" di hub dan ikon keenam di panel kiri hub. Tombol "Beli Buku PDF", kolom email wajib (file PDF dikirim lewat email), FAQ khusus buku, tanpa istilah akses atau akun.
- Smoke `scripts/smoke-landing-produk-bagian.mjs` diperluas: enam halaman, baris buku di hub, email wajib, bundle pesanan buku. Batas tinggi hub desktop naik dari 800 ke 900 px karena ada satu baris tambahan.

Perlu dicek pemilik: file PDF di Scalev bertanda publik (`is_public: true`), artinya siapa pun yang punya tautan CDN bisa mengunduh tanpa membeli. Pengiriman file setelah bayar lewat email belum diuji dengan pembelian sungguhan.
