# Produk dibagi lima bagian (akses dan halaman Scalev)

Cabang: `feat/produk-bagian-akses`.

## Keputusan produk
| Bagian | Harga | Akses |
| --- | --- | --- |
| Semua Kelas | Rp49.000 | Materi Kelas 1–9 (paket `semua`), 1 akun, 12 bulan. Tidak termasuk TKA dan Latihan Harian. |
| Per Jenjang SD / SMP | Rp24.900 | Beberapa baris `kelas` (1–6 atau 7–9), 12 bulan. |
| Per Kelas | Rp12.900 | Satu baris `kelas`, 12 bulan. |
| Simulasi TKA | Rp12.900 | Entitlement baru `tka`, 12 bulan. |
| Latihan Soal Harian | Rp12.900 | Entitlement baru `harian`, 12 bulan. |

Paket Keluarga lama (Rp129.000) dan jenjang Rp79.000 tidak dijual lagi di halaman baru; admin masih bisa membuatnya (Keluarga lama memberi `semua` + `tka` + `harian`).

## Perubahan kode
- Migrasi `supabase/migrations/20261210100000_bsk_produk_bagian.sql`: `package` boleh `tka`/`harian`; `bsk.grant_package`; `bsk_session` menambah `products`; pemilik paket lama mendapat `tka` (paket `semua` atau Kelas 7 aktif) dan `harian` (paket apa pun aktif) sampai akhir paketnya.
- `src/lib/access-rules.ts`: kind `product`; `/mastering-*` butuh `harian`, `/simulasi-tka` butuh `tka` (admin selalu boleh). Paket kelas/semua tidak lagi membuka dua produk itu.
- `src/lib/packages.ts` (daftar penawaran dan `grantsFor`), `src/app/api/admin/route.ts`, `OrderForm.tsx` (pilih kelas), `AdminPanel.tsx`, `renewal.ts`, `LoginForm.tsx`, `AccountPanel.tsx`, `src/proxy.ts` (`produk=` di alamat masuk).
- Halaman Scalev: `scripts/build-landing-produk-bagian.mjs` menghasilkan `public/landing/produk-bagian*.{css,js}` dan cangkang HTML. Kumpulan bundle price option ada di `produk-bagian-config.json`.

## Scalev
Produk 495932 punya variant baru (Kelas 1–9, Semua Kelas, Jenjang SD/SMP, Simulasi TKA, Latihan Harian) dan 14 bundle bernama "BeSmartKids Bagian — ...". Halaman HTML: hub `besmartkids-pilih-bagian`, `bagian-semua-kelas`, `bagian-jenjang`, `bagian-per-kelas`, `bagian-tka`, `bagian-latihan-harian`.

## Uji
- `node scripts/smoke-landing-produk-bagian.mjs` (hub, 5 halaman, bundle pesanan, validasi, 320/390/768/1280).
- `node scripts/smoke-produk-akses.mjs` dengan `scripts/mock-supabase-auth.mjs` (akses per produk, panel admin, 4 lebar).
- `smoke-paket-jenjang`, `smoke-tka-akses-laporan` ikut lulus. `smoke-login` lulus bagian akses lalu gagal di langkah lama (teks "Jawabanmu benar."), `smoke-renewal` gagal karena judul "Akun saya" tidak ada di master; keduanya kegagalan lama.

## Perlu keputusan pemilik
- Komisi affiliate masih tetap Rp19.900 (jenjang) dan Rp34.900 (Keluarga); belum disesuaikan dengan harga baru.
- Akun tetap dibuat manual oleh admin setelah pesanan Scalev (nama bundle menunjukkan bagian/kelas).
- Produk Scalev terdaftar di marketplace Scalev; periksa pengaturannya.
