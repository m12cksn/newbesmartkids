# Video pelajaran di halaman bab

Cakupan: panel "Video pelajaran" di antara kartu pembuka dan materi untuk Bab 1 Kelas 1, 2, 3, dan 8, serta tanda "Ada video" di kartu bab.

- Daftar video: `src/data/chapter-videos.ts`. `tayang: true` hanya bila video YouTube berstatus Publik atau Tidak Publik; video Pribadi tidak bisa diputar di website sehingga panelnya disembunyikan.
- Panel: `src/components/learn/ChapterVideo.tsx`. Poster dari `public/video-bab/`; pemutar `youtube-nocookie.com` baru dimuat setelah ditekan. CSP tidak berubah.
- Menambah video bab lain: tambah satu entri dan poster 960x540 webp, lalu pasang `<ChapterVideo materialId="..." />` sebelum blok materi di komponen bab.

Status saat PR dibuat: Kelas 8 tayang. Kelas 1, 2, dan 3 sudah terpasang tetapi `tayang: false` karena videonya masih Pribadi (oEmbed 403).

Validasi lokal (Windows, Chrome): eslint, `tsc --noEmit`, `npm run build`, `verify-video-bab`, dan `smoke-video-bab` di 320/390/768/1280 lulus. Video Kelas 8 asli berputar di panel.

Sisa masalah, sudah ada sebelum perubahan ini (gagal sama pada `02d04bf`): `smoke-grade-eight-powers` (teks pembahasan hasil) dan `smoke-class-page` (jumlah tanda "Gratis dicoba" 3, uji mengharapkan 1).

Deploy: belum. Menunggu persetujuan pemilik.
