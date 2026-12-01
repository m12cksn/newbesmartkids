# 2026-12-01: alat tambahan skill bsk-iklan-motion

Cabang: `chore/alat-skill-iklan-motion`. Hanya berkas skill di `.claude/skills/bsk-iklan-motion/`; tidak ada perubahan kode situs.

## Isi
- `scripts/periksa_iklan.py`: pemeriksa iklan HTML (durasi 10 sampai 15 dtk, hook maksimal 7 kata, tanpa emoji/panah teks/rantai titik tengah, tanpa klaim terlarang dan angka karangan, harga lama Rp69.000 ditandai, hitungan di layar dicek, ada penutup). Hanya peringatan.
- `scripts/lembar.py` dan `scripts/render.cjs`: mode `--draft` kini membuat `<keluar>-draft/lembar.jpg` (lembar kontak berlabel waktu).
- `kit/kit.css`: kelas `.dip` (krem/putih) untuk dip antar-adegan; `kit/waktu.js`: `warpU` dan `jalur` untuk gerak berbasis JS di `window.seek`.
- `references/periksa-bingkai.md` dan bagian "Peningkatan alat" di `SKILL.md`.

## Pengujian
- Pemeriksa dijalankan pada `contoh/pecahan-kertas-kotak.html` (lolos semua) dan pada HTML buruk sengaja (9 cacat tertangkap).
- `render.cjs --draft` pada salinan contoh dengan elemen `.dip`: lembar terbentuk, dip terlihat di detik 4,5.
- `waktu.js`: uji monoton, tiba tepat di beat, diam di awal dan akhir.
- Belum diuji: pemakaian `warpU` di iklan sungguhan; render penuh dengan `.dip`.

## Keadaan
Belum ada PR. Tidak ada perubahan produksi.
