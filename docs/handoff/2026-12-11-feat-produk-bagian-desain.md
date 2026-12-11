# Desain ulang halaman Scalev Pilih Bagian dan lima halaman produk

Tanggal: 2026-12-11. Cabang: `feat/produk-bagian-desain`.

## Alasan
Halaman versi pertama terlalu panjang di ponsel (form baru muncul setelah beberapa layar), judul di desktop menempel di kiri kolom sempit, dan tampilannya mirip templat.

## Perubahan
- `scripts/build-landing-produk-bagian.mjs`: tampilan ditulis ulang, tidak lagi memakai `paket-belajar.css`. Dua panel: panel hijau (judul, harga, isi singkat, animasi) dan panel form. Di ponsel panel hijau ringkas, form langsung di bawahnya, FAQ dan daftar bab dilipat di bawah form. Pilihan kelas berupa kisi 3 kolom. Logika checkout tidak berubah.
- Hub: daftar lima baris (nama, deskripsi, harga) satu layar di desktop.
- Animasi: video 9 detik (3 + 4 = 7 dengan kotak sepuluh dan garis bilangan), dibuat dengan HyperFrames. Sumber komposisi di `docs/hyperframes-produk-bagian/index.html`; hasil render `public/landing/produk-bagian-hitung.mp4` (+ poster `.webp`). Dimatikan untuk pengguna `prefers-reduced-motion`.
- Aset diberi `?v=2`, sehingga tampilan Scalev perlu dibuat ulang (display baru) agar memuat versi baru.
- `scripts/smoke-landing-produk-bagian.mjs`: penanda baru, uji dua kolom di 1280x800, tombol pesan terlihat di layar pertama desktop, hub satu layar, tinggi halaman ponsel < 1800 px.

## Pemeriksaan
- `node scripts/smoke-landing-produk-bagian.mjs` lulus (sinkron aset, hub, 5 halaman, bundle pesanan, validasi, 320/390/768/1280).
- `npm run build` lulus.

## Status
Perubahan Scalev (display baru untuk 6 halaman) dilakukan setelah merge; lihat ringkasan sesi.
