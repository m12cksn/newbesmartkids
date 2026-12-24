# Pembagian garis: soal ribuan, tautan soal, dan ajakan Bab 1

## Cakupan
- Peraga Mastering Pembagian Garis menerima 10 sampai 9.999 (sebelumnya 999), supaya soal di reel (2.496 : 8 = 312) bisa dicoba. Angka ribuan ditulis dengan titik.
- `?soal=2496-8` membuka peraga di soal itu dan menggulir ke peraga. Tautan yang tidak sah diabaikan dan soal awal level dipakai.
- Garis merah pengikat sekarang melintasi semua garis dalam ikatan. Pada empat kolom di ponsel, jarak garis dirapatkan.
- Kartu ajakan setelah tujuh soal diperiksa: pilih kelas 1–9, lalu muncul Bab 1 gratis kelas itu. Tanpa harga dan tautan beli. Disembunyikan bagi akun yang sudah masuk.
- Paket soal harian tidak berubah.

## File penting
- `src/lib/daily-pembagian-garis.ts` (`checkProblem`, `angka`, `problemFromLink`)
- `src/components/mastering/PembagianGarisLab.tsx`, `PembagianGarisMastering.tsx`
- `src/components/mastering/AjakanBabGratis.tsx`, `AjakanBabGratis.css`
- `src/app/mastering-pembagian-garis/[level]/page.tsx`

## Validasi
- `npx tsc --noEmit`: tanpa galat. ESLint pada file yang diubah: bersih.
- `scripts/verify-daily-pembagian-garis.mjs`: 10.986 soal diperagakan, 3 level x 400 hari.
- Paket harian dibandingkan dengan master untuk 1.200 paket: tidak ada yang berbeda.
- Salinan `scripts/smoke-mastering-pembagian-garis.mjs` (impor playwright-core) lulus di 320, 390, 768, 1280 pada server pengembangan.
- Uji browser tambahan: tautan soal, 312, garis tetap di dalam kolom, sembilan kelas, papan ketik, tanpa gulir mendatar.
- CI pertama gagal hanya karena skrip Vercel Web Analytics tidak tersedia di `next start`; uji browser sekarang mengabaikan galat dari `/_vercel/insights/script.js` saja.

## Sisa
- Build produksi tidak dijalankan lokal (node_modules berupa symlink); mengandalkan CI dan Vercel.
- Sembunyinya kartu bagi akun yang sudah masuk tidak diuji ulang di browser.

## Status deploy
Belum tayang saat catatan ini ditulis.
