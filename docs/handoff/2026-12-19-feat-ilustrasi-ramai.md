# Ilustrasi produk lebih ramai dan detail (2026-12-19)

Permintaan pemilik: ilustrasi tiap pilihan lebih ramai dan detail. Perubahan hanya di `scripts/build-landing-produk-bagian.mjs` (hasil generator di `public/landing/produk-bagian*`).

- Semua Kelas: rak sembilan buku berwarna dengan pita dan titik, bendera "1–9", topi wisuda di buku tertinggi, kaki rak.
- Per Jenjang: tangga SD (padat) ke SMP (garis), label SD dan SMP, jejak putus-putus, bendera di puncak, awan.
- Per Kelas: buku tulis berspiral dengan label Kelas dan nomor 1 sampai 9 berganti, penggaris, pensil.
- Simulasi TKA: stopwatch dengan 12 tanda dan busur waktu, papan jawab dengan tiga centang dan pilihan jawaban.
- Latihan Harian: kalender dengan hari S S R K J S M, tujuh titik terisi bergantian, baris besok putus-putus, bulan, api kebiasaan.
- Gerakan baru: bendera berkibar, bintang berkilau, topi naik turun, awan bergeser, pensil menulis, busur waktu berjalan, api bergetar. Semua mati bila pengunjung mematikan animasi (`prefers-reduced-motion`).

Pemeriksaan: `node scripts/smoke-landing-produk-bagian.mjs` lulus (hub satu layar di desktop, 320/390/768/1280 tanpa scroll horizontal); tangkapan layar tiap ilustrasi pada skala 2x, hub desktop, dan halaman produk ponsel diperiksa. Aset `?v=2`, display Scalev tidak perlu diterbitkan ulang.
