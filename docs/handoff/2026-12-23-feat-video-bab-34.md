# Video pelajaran di 11 bab lagi (2026-12-23)

Permintaan pemilik: pasang 11 video bab yang baru Publik di YouTube ke halaman babnya. Total 34 bab punya video.

- Bab: Kelas 2 Bab 8; Kelas 3 Bab 2, 3, 4; Kelas 4 Bab 2, 3, 4, 5, 6; Kelas 9 Bab 3, 4.
- Data: `src/data/chapter-videos.ts`. Poster 960x540 dari sampul YouTube: `public/video-bab/`.
- Panel `<ChapterVideo />` dipasang tepat di bawah pembuka bab, sama seperti 23 bab sebelumnya. Materi, latihan, dan evaluasi tidak berubah.
- Perbaikan uji `scripts/smoke-video-bab.mjs` (workflow "Video bab QA" gagal sejak 17 Des) karena dua hal: skrip statistik Vercel (`/_vercel/insights/script.js`) hanya ada di server Vercel sehingga tercatat sebagai error di mesin uji, dan daftar alamat hanya berisi 4 bab. Sekarang skrip statistik diganti skrip kosong saat uji, alamat dibaca dari data bab, dan empat ukuran layar diuji bersamaan.
- Belum diperbaiki di PR ini: workflow QA lain di master juga merah sejak 17 Des; penyebab skrip statistik itu baru dipastikan untuk uji video.
- Bab berikutnya: tambah entri di `chapter-videos.ts`, poster, dan satu baris panel. Skrip uji tidak perlu diubah.
- Validasi lokal: `verify-video-bab` lulus (34 video), eslint bersih, `next build` berhasil, `smoke-video-bab` lulus untuk 34 bab di lebar 320, 390, 768, dan 1280.
- Status: PR draft, belum di-merge dan belum tayang.
