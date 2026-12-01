# lembar.py <folder_bingkai> [keluar.jpg]: gabungkan bingkai uji (*.jpg) menjadi satu lembar kontak berlabel waktu.
# Nama bingkai memuat waktu/nomor, mis. s_1.50.jpg atau t00.5.jpg. Urutan mengikuti angka itu.
import sys, os, glob, re
from PIL import Image, ImageDraw, ImageFont
d = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(d, 'lembar.jpg')
num = lambda f: float(re.findall(r'([0-9]+(?:\.[0-9]+)?)\.jpg$', os.path.basename(f))[0])
fs = [f for f in glob.glob(os.path.join(d, '*.jpg')) if os.path.basename(f) != os.path.basename(out) and re.search(r'[0-9]\.jpg$', f)]
fs.sort(key=num)
if not fs: sys.exit('tidak ada bingkai')
im0 = Image.open(fs[0]); ar = im0.height / im0.width; w = 270; h = int(w * ar); cols = min(6, len(fs)); rows = (len(fs) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w, rows * (h + 26)), '#111'); dr = ImageDraw.Draw(sheet)
try: ft = ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf', 20)
except Exception: ft = None
for i, f in enumerate(fs):
    im = Image.open(f).convert('RGB').resize((w, h)); x, y = (i % cols) * w, (i // cols) * (h + 26)
    sheet.paste(im, (x, y + 26)); dr.text((x + 8, y + 3), 't = %g dtk' % num(f), fill='#ffd44a', font=ft)
sheet.save(out, quality=88); print('lembar:', out)
