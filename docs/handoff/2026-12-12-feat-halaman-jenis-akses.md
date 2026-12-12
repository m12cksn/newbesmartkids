# Halaman Jenis Akses (2026-12-12)

Halaman publik `/jenis-akses` menjelaskan lima bagian yang dijual (harga dan isi diambil dari `src/lib/packages.ts`), akses tanpa login, cara menggabungkan akses, peran akun (siswa dan admin), dan paket lama.

- File: `src/app/jenis-akses/page.tsx`; tautan "Jenis Akses" di footer (`SiteFooter.tsx`) dan entri di `sitemap.ts`.
- Pemeriksaan: eslint dan `npm run build` lulus; halaman diperiksa di lebar 320/390/768/1280 tanpa scroll horizontal; daftar 6 baris (Semua Kelas, SD, SMP, Per Kelas, TKA, Harian).
- Cek produksi sebelumnya (2026-12-11): migrasi bsk_produk_bagian terpasang; akun uji tiap jenis akses diuji lewat login produksi, hasil sesuai aturan, akun uji sudah dihapus.
