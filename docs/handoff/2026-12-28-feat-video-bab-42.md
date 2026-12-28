# Video pelajaran di 8 bab lagi (2026-12-28)

Permintaan pemilik: pasang 8 video bab yang baru Publik di YouTube ke halaman babnya. Total 42 bab punya video.

- Bab: Kelas 3 Bab 5; Kelas 5 Bab 2, 3, 4, 5, 6, 7, 8.
- Data: `src/data/chapter-videos.ts`. Poster 960x540 dari sampul YouTube: `public/video-bab/`.
- Panel `<ChapterVideo />` dipasang tepat di bawah pembuka bab, sama seperti 34 bab sebelumnya. Materi, latihan, dan evaluasi tidak berubah.
- Bab berikutnya: tambah entri di `chapter-videos.ts`, poster, dan satu baris panel. Skrip uji tidak perlu diubah.
- Validasi lokal: `verify-video-bab` lulus (42 video), eslint bersih, `next build` berhasil, `smoke-video-bab` lulus untuk 42 bab di lebar 320, 390, 768, dan 1280.
- Status: PR draft, belum di-merge dan belum tayang.
