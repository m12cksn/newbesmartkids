# Harga Simulasi TKA dan Latihan Soal Harian jadi Rp24.900 (2026-12-19)

Permintaan pemilik: harga Simulasi TKA dan Latihan Soal Harian disamakan dengan Per Jenjang (Rp24.900, sebelumnya Rp12.900).

- Scalev: variant 681680 (BSK-TKA) dan 681681 (BSK-HARIAN) dinaikkan ke 24900 dulu (harga paket tidak boleh melebihi harga normal bundle), lalu bundle price option 49626 (TKA) dan 49627 (Harian) ke 24900.
- Kode: `src/lib/packages.ts` (daftar penawaran panel admin dan halaman Jenis Akses), `scripts/build-landing-produk-bagian.mjs` (halaman hub dan produk), uji `scripts/smoke-landing-produk-bagian.mjs`. Halaman Jenis Akses mengambil harga dari `packages.ts`, jadi ikut berubah.
- Pesanan yang sudah masuk dengan harga lama tidak berubah.
- Perlu dicek pemilik: promo atau materi iklan yang masih menyebut Rp12.900 untuk dua bagian ini.
