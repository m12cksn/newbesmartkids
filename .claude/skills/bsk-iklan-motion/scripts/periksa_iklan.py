#!/usr/bin/env python3
# periksa_iklan.py <iklan.html>: periksa iklan motion BeSmartKids terhadap aturan merek dan fakta (peringatan, bukan penghalang).
import re, sys
from html.parser import HTMLParser
src = open(sys.argv[1], encoding='utf-8').read()
class P(HTMLParser):
    def __init__(s): super().__init__(); s.skip = 0; s.stack = []; s.items = []  # (detik_muncul, teks)
    def handle_starttag(s, t, a):
        if t in ('script', 'style'): s.skip += 1
        d = dict(a); m = re.search(r"--d\s*:\s*([0-9.]+)", d.get('style', '') or ''); s.stack.append((t, float(m.group(1)) if m else None))
    def handle_endtag(s, t):
        if t in ('script', 'style'): s.skip = max(0, s.skip - 1)
        if s.stack: s.stack.pop()
    def handle_data(s, x):
        x = x.strip()
        if x and not s.skip:
            d = next((v for _, v in reversed(s.stack) if v is not None), 0.0); s.items.append((d, x))
p = P(); p.feed(src); items = p.items; text = ' '.join(t for _, t in items)
dur = float((re.search(r'data-detik\s*=\s*"?([0-9.]+)', src) or [0, 0])[1] or 0)
hook = ' '.join(t for d, t in items if d <= 0.35); hw = len(re.findall(r"\S+", hook))
emoji = re.findall("[\U0001F300-\U0001FAFF☀-➿⭐⬆]", text)
low = text.lower()
dilarang = [w for w in ['simulasi', 'prediksi soal', 'terbukti', 'garansi', 'nomor 1', 'peringkat', 'solusi terbaik', 'tingkatkan potensi', 'seamless', 'video pembelajaran', 'testimoni', 'dijamin'] if w in low]
angka = re.findall(r"(?:naik|meningkat\w*)\s+\d+\s*%|\d[\d.]*\s*(?:ribu|juta)?\s*(?:orang tua|pengguna|siswa|murid)\s*(?:sudah|telah)|rating\s*\d|bintang\s*\d", low)
harga_lama = re.findall(r"69\.?000|69\s*rb|rp\s*69", low)
mat = []
for a, op, b, c in re.findall(r"(\d+)\s*([+\-−×x÷:/*])\s*(\d+)\s*=\s*(\d+)", text):
    A, B, C = int(a), int(b), int(c); o = op
    v = A + B if o == '+' else A - B if o in '-−' else A * B if o in '×x*' else (A / B if B else None)
    if v is None or abs(v - C) > 1e-9: mat.append(f'{a} {o} {b} = {c}')
akhir = [t for d, t in items if dur and d >= dur - 2.6]
cek = [
 ('Durasi 10 sampai 15 detik (data-detik)', 10 <= dur <= 15, f'{dur:g} detik' if dur else 'data-detik tidak ada'),
 ('Hook di detik 0 maksimal 7 kata', 0 < hw <= 7, f'{hw} kata: "{hook[:50]}"'),
 ('Tanpa emoji (pakai ikon lucide atau gambar)', not emoji, f'ditemukan {len(emoji)}' if emoji else 'ok'),
 ('Tanpa panah teks atau rantai titik tengah', not (re.search(r"->|→", text) or text.count('·') >= 2), 'ok' if not (re.search(r"->|→", text) or text.count('·') >= 2) else 'ditemukan'),
 ('Tanpa klaim atau kata terlarang', not dilarang, 'ok' if not dilarang else 'ditemukan: ' + ', '.join(dilarang)),
 ('Tanpa angka pengguna, rating, atau hasil karangan', not angka, 'ok' if not angka else 'ditemukan: ' + '; '.join(angka)),
 ('Harga memakai Rp79.000 (bukan harga lama Rp69.000)', not harga_lama, 'ok' if not harga_lama else 'harga lama ditemukan'),
 ('Hitungan di layar benar', not mat, 'ok' if not mat else 'salah: ' + '; '.join(mat)),
 ('Ada penutup (logo, penawaran, ajakan) di 2,5 detik terakhir', bool(akhir), f'{len(akhir)} elemen' if akhir else 'tidak ada elemen dengan --d di akhir'),
]
print('== Periksa iklan BeSmartKids (peringatan, bukan penghalang) ==')
for n, ok, d in cek: print(('[ok]    ' if ok else '[CEK]   ') + n + ' : ' + d)
