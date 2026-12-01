# Berhitung Bersusun: tombol tingkat dirapikan

Tanggal: 2026-12-01. Cabang: `fix/bersusun-tingkat-rapi`.

Masalah: setelah tingkat Dasar ditambahkan (PR #224), empat tombol tingkat dalam satu baris di panel samping desktop terlalu sempit, teks "Sedang" terpotong dan "Kelas 2-3" terbungkus.

Perbaikan (`src/components/mastering/ColumnPractice.tsx`): tombol tingkat memakai kisi 2 x 2 di panel samping dan layar kecil, 4 kolom mulai lebar 640px, dengan jarak antar tombol dan keterangan kelas tidak terbungkus. Tiga tingkat (Kali, Bagi, Soal cerita) tetap 3 kolom.

Pemeriksaan: tsc, eslint, smoke peramban 320/390/768/1280 lulus; tangkapan layar 1280, 390, 320 diperiksa.

Catatan deploy: setelah merge #224 Vercel tidak membuat deployment produksi otomatis; deployment dipicu manual lewat Vercel. Cek deployment setelah setiap merge.
