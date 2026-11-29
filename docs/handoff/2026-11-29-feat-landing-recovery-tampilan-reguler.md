# 2026-11-29 feat/landing-recovery-tampilan-reguler: halaman Promo Recovery memakai tampilan checkout reguler

## Permintaan
Halaman `besmartkids-promo-recovery-20261128` (Scalev page 405767) diubah agar tampil seperti halaman checkout reguler (`paket-belajar-besmartkids`, page 396427), tetapi hero dan harga tetap milik recovery.

## Cara kerja
- Halaman reguler dirender oleh `public/landing/paket-belajar.js` dan `.css` (dimuat dari newbesmartkids.vercel.app).
- Halaman recovery sekarang dirender oleh `public/landing/paket-belajar-recovery.js` dan `.css`, yang **dibangun otomatis dari aset reguler** oleh
  `node scripts/build-landing-recovery.mjs`. Skrip itu mengganti hanya: bar atas, hero (judul, kotak harga Rp59.000/Rp99.000, hitung mundur 24 jam),
  harga paket (harga normal dicoret), tabel perbandingan les, uid paket form (paket "Promo Recovery" di Scalev), dan tombol yang mati saat promo berakhir.
- Bila halaman reguler berubah dan salah satu bagian yang diganti hilang, skrip gagal dengan pesan jelas, dan CI (`landing-recovery-qa.yml`) menandainya.
  Jalankan skrip lagi dan commit hasilnya agar recovery mengikuti perubahan reguler.
- Catatan: beberapa commit terakhir pada halaman reguler mengubah `public/landing/paket-belajar.*` langsung, sehingga `scripts/landing/paket-belajar.src.html` tertinggal
  (uji `smoke-landing-paket.mjs` tidak sinkron). Itu masalah yang sudah ada sebelum perubahan ini; recovery dibangun dari berkas yang tayang, bukan dari sumber.
- Isi halaman Scalev recovery tinggal pemuat kecil: `public/landing/paket-belajar-recovery-scalev-shell.html`. Form pesanan memakai bundle price option "Promo Recovery" milik tampilan recovery.

## Tidak disalin dari halaman reguler yang tayang
Bar bukti sosial "4.8/5 dari 1.200+ orang tua, Garansi 7 hari" yang ditambahkan lewat HTML Scalev halaman reguler tidak dipakai di recovery
(angka belum terbukti; aturan proyek melarang angka karangan).

## Validasi
`node scripts/smoke-landing-recovery.mjs` (Scalev tiruan, tanpa pesanan sungguhan): aset sinkron, bagian sama dengan reguler, hero dan harga recovery, tidak ada harga reguler yang tidak dicoret,
tidak ada klaim karangan, pesanan memakai uid recovery tanpa email, promo berakhir mematikan tombol, tanpa gulir mendatar di 320/390/768/1280.

## Status (29 Nov 2026)
- PR #221 digabung (squash 5170698); aset recovery tayang di Vercel dan identik dengan yang ada di repo.
- Scalev halaman 405767: dibuat display baru **4399259** (pemuat kecil + CSP dengan Google Fonts + form_display yang sama dengan sebelumnya: 4 bundle Promo Recovery 48299-48302, email tetap berstatus wajib di Scalev; halaman otomatis menampilkan kolom email bila diminta) lalu diterbitkan.
- **Untuk membatalkan:** terbitkan kembali display lama **4396400** lewat `PATCH /v3/pages/405767` dengan `current_page_display_id: 4396400`.
- Diuji di halaman live (390 dan 1280 px): judul, hitung mundur, 4 paket dengan harga recovery, 7 metode pembayaran termuat, tombol aktif, tanpa gulir mendatar. **Pesanan sungguhan belum dicoba.**
- Pelacakan tidak diubah (halaman recovery sebelumnya juga tanpa piksel Meta).
