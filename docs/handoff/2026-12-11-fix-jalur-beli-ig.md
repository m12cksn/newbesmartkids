# fix/jalur-beli-ig (11 Des 2026)

## Lingkup
Jalur beli untuk pengunjung dari Instagram. Semua tombol beli memakai `accessUrl()` (Scalev lewat `NEXT_PUBLIC_SCALEV_URL`, sudah diisi di Vercel Production 11 Des).

- `src/components/home/SiteHeader.tsx`: strip atas "Bab pertama setiap kelas gratis dicoba. Lihat paket belajar"; menu desktop "Paket belajar".
- `src/components/home/HeroSection.tsx`: hapus klaim "Video singkat" (semua bab masih "Video menyusul"); angka latihan harian dihitung dari daftar latihan (5, sebelumnya tertulis 2); kalimat bab 1 gratis + tautan paket.
- `src/components/home/DailyPracticeCard.tsx`: `practices` diekspor untuk angka di hero.
- `src/components/home/CallToAction.tsx`: penutup beranda jadi ajakan paket + "Coba bab 1 gratis".
- `src/components/home/TkaSimulationCard.tsx`: "Untuk pemilik paket SMP atau paket Keluarga" → "Termasuk dalam paket Simulasi TKA".
- `src/components/auth/LoginForm.tsx`: bab terkunci menampilkan kotak "Lihat paket belajar" di atas form login.

Harga tidak ditulis di situs; harga hanya di halaman Scalev.

## Validasi
- `npm run build` lulus (dengan `NEXT_PUBLIC_SCALEV_URL` terisi), `eslint` untuk komponen yang diubah lulus.
- Dicek di `next start` lokal ukuran 375 px: beranda (strip, hero, angka 5, penutup), kartu TKA, `/masuk?kelas=1&lanjut=...`. Tidak ada scroll horizontal. Tautan mengarah ke Scalev.

## Belum dikerjakan
- Kelas 10–12 masih tampil di beranda walau paket SMA tidak dijual (perlu keputusan pemilik).
- `syarat-layanan` dan `affiliate` masih menyebut Paket Keluarga/SMA.
- Tanpa uji Playwright; perubahan hanya teks dan tautan.
