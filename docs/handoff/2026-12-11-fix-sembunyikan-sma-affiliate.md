# fix/sembunyikan-sma-affiliate (11 Des 2026)

Permintaan pemilik: sembunyikan Kelas 10–12 dan program affiliate untuk sementara.

## Kelas 10–12
- `src/components/home/home-data.ts`: `MAX_SHOWN_CLASS = 9`, `shownClasses`, `shownPhases` (tab "Terapan" hilang karena kosong).
- Beranda (kartu kelas, materi terbaru, angka materi di hero) dan `sitemap.xml` hanya Kelas 1–9.
- Halaman Kelas 10–12 tetap bisa dibuka lewat tautan langsung (pemilik paket lama SMA/Keluarga), dengan `robots: noindex`.

## Affiliate
- Tautan "Program affiliate" di footer dan tombol "Affiliate" di halaman akun dihapus.
- `/affiliate` keluar dari sitemap dan diberi `noindex`; halaman, dasbor `/akun/affiliate`, dan tautan referal `/r/[kode]` tetap berjalan untuk affiliate yang sudah ada.
- Paragraf ajakan affiliate dihapus dari pesan WhatsApp sambutan pembeli (`src/lib/welcome-message.ts`).

## Validasi
- `npm run build` lulus; eslint file yang diubah lulus.
- `next start` lokal: 9 kartu kelas (1–9), tab Semua kelas/Fondasi/Akselerasi/Mahir, materi terbaru tanpa kelas 10–12, angka materi 58, 0 tautan affiliate di beranda, sitemap tanpa `/affiliate` dan kelas 10–12, halaman Kelas 10 dan `/affiliate` status 200 dengan noindex.
