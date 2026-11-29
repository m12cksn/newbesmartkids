# 2026-11-29 feat/admin-pengunjung-landing: dasbor pengunjung landing page

## Isi
- Halaman baru `/admin/pengunjung` (hanya admin; tautan "Pengunjung" di kepala `/admin`).
- Data dari Scalev Web Analytics (agregat, tanpa data pribadi): pengunjung, kunjungan, tampilan, rata-rata lama membaca (dengan cakupan),
  pesanan dibuat dan dibayar (order funnel), grafik per hari, materi iklan (utm_content), sumber, kampanye, klik iklan per jaringan, perangkat, kota.
- Pilihan halaman: Paket Belajar reguler (page 396427), Promo Recovery (405767), semua halaman. Rentang 7/14/30/90 hari.
- Nilai UTM yang sama dengan spasi dan "+" digabung (`gabungUtm`). Pengunjung luar negeri ditandai kemungkinan pemeriksa iklan Meta.

## Paths
`src/app/admin/pengunjung/page.tsx`, `src/lib/scalev-analytics.ts`, tautan di `src/components/auth/AdminPanel.tsx`.

## Syarat
`SCALEV_API_KEY` di Vercel harus punya izin `web_analytics:read`. Bila belum, halaman menampilkan pesan jelas (bukan angka nol).
Data di-cache 5 menit (fetch revalidate 300). Batas Scalev 600 permintaan per jam per kunci; satu tampilan halaman memakai 8 permintaan.

## Validasi
- `tsc --noEmit` dan eslint bersih; `npm run build` lulus (rute ◐, dirender per permintaan).
- Uji browser lokal dengan data contoh (`PENGUNJUNG_CONTOH=1`): judul, 4 kartu, 7 batang grafik, filter aktif; tanpa gulir mendatar di 320/390/768/1280.
- Data asli diperiksa lewat Scalev MCP (14 hari halaman reguler: 251 pengunjung, 236 dari facebook, 14 pesanan dibuat, 5 dibayar).
- Belum diuji: halaman produksi dengan login admin dan kunci server sungguhan.
