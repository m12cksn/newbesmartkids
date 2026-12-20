# Simulasi TKA SMP: soal model B bergaya Paket 1 (2026-12-20)

Cabang `feat/tka-smp-model-paket1` (PR #243).

- Tiap dari 30 indikator mendapat satu templat tambahan (model B) di `src/lib/tka-smp-model-b.ts`; pembantu bersama dipindah ke `src/lib/tka-bantu.ts`. Semua soal orisinal dengan angka acak; kunci jawaban dihitung program.
- Mulai periode 36 (27 Desember 2026) tiap paket berisi 15 soal model A dan 15 model B, bergantian tiap periode (`modelOf`, `TKA_MODEL_B_FROM` di `src/lib/tka-smp-rotasi.ts`). Periode sebelumnya tidak berubah.
- Empat jenis gambar baru di `src/components/tka/TkaFigures.tsx`: `xangle`, `ladder`, `altitude`, `prismnet` (tipe di `src/lib/tka-types.ts`).
- Uji: `scripts/verify-tka-model-b.mjs` (30 templat x 1.500 percobaan, kunci dihitung ulang dari teks soal) masuk workflow `tka-smp-rotasi-qa.yml`; `verify-tka-smp-rotasi.mjs` melewati pemeriksaan lama untuk nomor model B.

Pemeriksaan sebelum merge (20 Des 2026): kedua skrip verifikasi dan eslint lulus; build lulus; uji browser sementara dengan tanggal dimajukan ke 1 Jan dan 11 Jan 2027 (semua nomor model B muncul di salah satunya) menyelesaikan 30 soal di 390 dan 1280 px, nilai 100 bila semua benar, tanpa kesalahan halaman dan tanpa overflow; keempat gambar baru diperiksa dengan mata dan cocok dengan soalnya. Uji browser bawaan (`smoke-tka-smp-rotasi.mjs`) hanya memakai paket hari ini sehingga belum menyentuh model B sebelum 27 Desember.
Catatan: pemeriksaan `... || true` di `verify-tka-model-b.mjs` (soal pernyataan) selalu lolos; sebaiknya dirapikan kelak.
