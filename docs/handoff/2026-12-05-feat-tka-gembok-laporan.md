# Simulasi TKA SMP: gembok paket, navigasi, laporan, dan progres

Tanggal: 2026-12-05. Cabang: `feat/tka-gembok-laporan`. Lanjutan dari `2026-12-01-feat-simulasi-tka-smp-rotasi.md`.

## Isi perubahan
- **Gembok:** `/simulasi-tka` memerlukan akses Kelas 7 (`TKA_CLASS_ID` di `src/lib/access-rules.ts`): paket SMP, paket Keluarga, atau admin. Tanpa akun atau dengan paket lain, proxy mengalihkan ke `/masuk?lanjut=...&kelas=7` (dengan `alasan=paket` bila sudah masuk). `src/proxy.ts` menambah matcher `/simulasi-tka`.
- **Penyimpanan hasil:** setiap percobaan disimpan ke `bsk.results` sebagai `kind = evaluasi` pada path `/simulasi-tka`, bagian "Paket ke-N, tanggal", lengkap dengan `review` 30 soal. `RESULT_PATH` (API) dan `PATH` (SaveResult) menerima `/simulasi-tka`.
- **Migrasi Supabase (sudah diterapkan ke proyek produksi `tdpjqgvhmzsgcrpklmxq` pada 2026-12-05):** `supabase/migrations/20261202100000_bsk_tka_smp.sql` memperluas `results_path_check`, `bsk_save_result` (versi 9 argumen), dan membuat `bsk_my_tka(p_token)` (riwayat percobaan dengan nomor soal yang salah). Perubahan aditif; hasil lama tidak berubah.
- **Laporan setelah latihan** (`src/components/tka/TkaReport.tsx`): skor, waktu, perbandingan dengan percobaan sebelumnya (diambil sebelum menyimpan), kemampuan per bagian (4 elemen), fokus latihan dengan tautan bab, hasil per indikator (30), status tersimpan, cetak atau PDF.
- **Progres** (`/akun/tka`, `TkaProgress.tsx`, `GET /api/tka`): ringkasan, grafik skor tiap percobaan, kemampuan per bagian dari 3 percobaan terakhir, indikator yang perlu dilatih, riwayat dengan tautan pembahasan (`/akun/hasil/[id]`).
- **Analisis murni:** `src/lib/tka-progress.ts` (indikator ke bab di `BAB`; indikator 14, 15, 16, 18, 21 belum punya bab khusus sehingga tanpa tautan).
- **Navigasi:** kartu "Simulasi TKA Matematika SMP" di halaman Kelas 7, 8, 9 (`TkaClassLink`), tombol "Progres Simulasi TKA" di `/akun` untuk pemilik akses Kelas 7, teks kartu beranda diperbarui, label riwayat akun "Simulasi TKA SMP". Tautan "Simulasi TKA" di header sudah ada.
- Hasil TKA otomatis muncul di laporan orang tua (`/akun/laporan`) sebagai satu bab "Simulasi TKA Matematika SMP".
- `tsconfig.json`: `allowImportingTsExtensions` agar pustaka dapat saling mengimpor dan diuji lewat `node --experimental-strip-types`.
- Server tiruan `scripts/mock-supabase-auth.mjs`: akun `siswasmp`, `siswasmp2` sampai `siswasmp4` (PIN 555555, Kelas 7 sampai 9), `bsk_my_tka`, dan penyimpanan `review`.

## Pemeriksaan
- `scripts/verify-tka-smp-rotasi.mjs`: 2.400 soal, 14 soal dihitung ulang independen, pemetaan bab ada di `src/chapters`, analisis percobaan dan tren.
- `scripts/smoke-tka-akses-laporan.mjs` (workflow `tka-akses-laporan-qa.yml`, memakai server tiruan) pada 320/390/768/1280: tanpa akun dan paket Kelas 6 dialihkan, paket SMP membuka halaman, navigasi dari halaman kelas dan akun, laporan skor 80 lalu 100 (naik 20 poin), tersimpan, progres, fokus latihan, tanpa overflow.
- `scripts/smoke-tka-smp-rotasi.mjs` (tanpa autentikasi) tetap lulus.
- `tsc` bersih; lint file yang diubah bersih (error `DailyMastering.tsx` sudah ada sebelumnya).

## Belum diuji
- Alur dengan Supabase produksi sungguhan (hanya diuji dengan server tiruan dan pemeriksaan skema); lakukan satu percobaan dengan akun SMP asli setelah deploy.
- Perangkat sentuh nyata, tinjauan manusia atas laporan, dan kalibrasi tingkat kesulitan.
- Halaman `/akun/hasil/[id]` untuk hasil TKA menampilkan soal sebagai teks (gambar soal tidak disimpan).
- Bab khusus untuk indikator sudut, pola barisan, dan lingkaran belum ada di BeSmartKids.
