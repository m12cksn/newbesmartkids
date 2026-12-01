# Simulasi TKA SMP: 30 soal per indikator, berganti setiap 10 hari

Tanggal: 2026-12-01. Cabang: `feat/simulasi-tka-smp`.

## Latar belakang
Halaman `/simulasi-tka` sudah ada di master (35 soal tetap, dibuat sesi lain). Pengguna meminta paket 30 soal yang memetakan indikator pada PDF contoh soal TKA SMP yang ia unduh, berganti setiap 10 hari, dengan pembahasan, dalam bentuk halaman ujian di situs. Pengguna memilih nama "Simulasi TKA" (keputusan 2026-12-01 yang menggantikan aturan lama "tanpa klaim simulasi TKA"); halaman tetap menyatakan bahwa ini latihan mandiri BeSmartKids, bukan naskah resmi TKA.

## Isi perubahan
- `src/lib/tka-smp-rotasi.ts`: 30 templat soal (satu per indikator 1 sampai 30; indikator 27 tidak ada di PDF sehingga diisi rata-rata data tunggal, ganti bila ada kisi-kisi aslinya), angka acak deterministik per periode 10 hari (WIB, mulai 1 Januari 2026), kunci jawaban dihitung program. Soal orisinal, tidak menyalin soal PDF.
- `src/lib/tka-types.ts`: tipe soal dan `TkaFigure` (gambar soal berbasis data).
- `src/components/tka/TkaFigures.tsx`: gambar SVG (tabel, kartu infografik, diagram batang dan garis, grafik, diagram panah, bidang koordinat, garis bilangan, pola batu bata, sudut, jaring-jaring, tangga, juring, tangki, titik).
- `src/components/tka/TkaPaketRotasi.tsx`: membuat paket di peramban sesuai tanggal WIB hari ini; `TkaSimulation` kini menerima `questions` dan `period`, mendukung pilihan bergambar dan label kolom kategori. Durasi 75 menit.
- `src/app/simulasi-tka/page.tsx`: memakai paket rotasi.
- `scripts/verify-tka-smp-rotasi.mjs`, `scripts/smoke-tka-smp-rotasi.mjs`, `.github/workflows/tka-smp-rotasi-qa.yml`.
- Data lama `src/data/tka-smp.ts` tidak dihapus (tidak dipakai lagi).

## Pemeriksaan
- 80 periode x 30 soal (2.400 soal): jumlah, determinisme, paket sama selama 10 hari dan berganti setelahnya, satu soal per indikator, pilihan unik, MCMA 1 sampai 3 jawaban benar, sebaran posisi kunci 0,24 sampai 0,26, 90 persen soal bergambar; 14 soal dihitung ulang secara independen dari teks atau gambar soal (kunci cocok).
- Smoke peramban 320/390/768/1280: tautan dari beranda, periode tampil, 30 soal dijawab benar semua = nilai 100, dijawab salah semua = nilai 0, pembahasan tiap nomor, tanpa overflow.
- Belum diuji: pengguna nyata, perangkat sentuh, dan tinjauan manusia atas seluruh gaya bahasa soal. Tingkat kesulitan belum dikalibrasi dengan siswa.

## Keputusan yang masih terbuka
- Apakah halaman ini diberi gerbang paket berbayar (saat ini terbuka, seperti sebelumnya).
- Durasi resmi dan jumlah soal TKA sebenarnya (tidak diketahui dari PDF).
- Indikator 27 sesungguhnya.
