# Halaman produk bagian: buku tulis kotak-kotak, warna per produk, isi di tengah (2026-12-11)

Masukan pemilik (layar 1916 px): isi menempel ke tepi, warna hanya hijau/hitam/putih. Versi pertama perbaikan (gradien, gumpalan blur, simbol melayang, kartu sangat bulat) ditolak karena terlihat seperti templat AI; versi ini mengikuti skill vectorlab anti-slop, colour-palette, typography, spacing, motion dan frontend-design.

Perubahan di `scripts/build-landing-produk-bagian.mjs` (hasil di `public/landing/produk-bagian*`):
- Konsep buku tulis: panel judul = halaman kertas putih bergaris kotak biru dengan garis pinggir merah (sama dengan gaya video BeSmartKids), harga ditandai stabilo kuning.
- Satu warna aksen per produk lewat `data-k` (Semua hijau, Jenjang biru, Kelas koral, TKA ungu, Harian oranye tua): tombol, pilihan aktif, centang, warna latar meja (tint), dan garis atas buku. Kontras teks putih di tombol ≥ 4,5:1.
- Desktop: buku dan form berdampingan dalam wadah maks 1120 px di tengah.
- Animasi: sketsa pensil (garis bilangan, pecahan, segitiga siku, diagram batang) di pinggir layar ≥ 1360 px, digambar sekali saat halaman dibuka lalu diam. Tidak ada animasi berulang; mati untuk `prefers-reduced-motion`.
- Disiplin: tanpa gradien hias, blur, atau pil dekoratif; berat huruf 400/500/600; ukuran huruf ≥ 12 px; jarak kelipatan 4/8; radius 8 (kontrol) dan 12 (kartu); bayangan alfa 0,06.
- Hub: lima pilihan dalam satu daftar berbingkai dengan pemisah tipis, kotak warna produk di tiap baris.
- Font tetap Poppins. Logika checkout tidak berubah.

Pemeriksaan: `node scripts/smoke-landing-produk-bagian.mjs` lulus; uji desktop kini memeriksa isi di tengah pada 1280 dan 1920 px.
Aset tetap `?v=2`, jadi display Scalev tidak perlu diterbitkan ulang.

Tambahan (permintaan pemilik): di halaman Pilih Bagian, Per Jenjang dijadikan satu-satunya sorotan dengan label "Terlaris". Barisnya pindah ke paling atas, lebih besar, dengan latar biru muda dan tombol panah bulat. Label lama "Paling lengkap" di Semua Kelas dihapus supaya hanya ada satu sorotan. Data pendukungnya: 3 dari 4 pesanan lunas di Scalev (Nov 2026) bernilai Rp79.000. Uji asap memeriksa urutan baru dan memastikan hanya ada satu label Terlaris.
