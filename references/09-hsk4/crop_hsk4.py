"""Crop page pictures for references/09-hsk4/mo_rong/NN.json sections with "crop": [page, x0, y0, x1, y1]
(coordinates on a 1075-px-wide render, i.e. 130 dpi; page = PDF page = book page). Output: public/textbook/hsk4/gtc-lNN-K.jpg.
Run from the repo root: python3 references/09-hsk4/crop_hsk4.py [lesson ...]"""
import json, glob, subprocess, sys, os, tempfile
from PIL import Image
H = os.path.dirname(os.path.abspath(__file__))
PDF = os.path.join(H, 'Giao_trinh_chuan_HSK4_thuong.pdf')
OUT = os.path.join(H, '..', '..', 'public', 'textbook', 'hsk4')
os.makedirs(OUT, exist_ok=True)
tmp = tempfile.mkdtemp()
cache = {}
def page(p):
    if p not in cache:
        subprocess.run(['pdftoppm', '-r', '200', '-f', str(p), '-l', str(p), '-png', PDF, f'{tmp}/p{p}'], check=True)
        cache[p] = Image.open(glob.glob(f'{tmp}/p{p}*.png')[0]).convert('RGB')
    return cache[p]
only = set(int(a) for a in sys.argv[1:])
for f in sorted(glob.glob(os.path.join(H, 'mo_rong', '*.json'))):
    d = json.load(open(f))
    if only and d['lesson'] not in only: continue
    k = 0
    for s in d['sections']:
        if 'crop' not in s: continue
        k += 1
        # one rect [page, x0, y0, x1, y1], or several rects on one page joined side by side (bài 3: two pictures around a paragraph)
        rects = s['crop'] if isinstance(s['crop'][0], list) else [s['crop']]
        parts = []
        for p, x0, y0, x1, y1 in rects:
            im = page(p); sc = im.width / 1075
            parts.append(im.crop((int(x0 * sc), int(y0 * sc), int(x1 * sc), int(y1 * sc))))
        c = Image.new('RGB', (sum(x.width for x in parts), max(x.height for x in parts)), 'white')
        x = 0
        for part in parts: c.paste(part, (x, 0)); x += part.width
        if c.width > 900: c = c.resize((900, round(c.height * 900 / c.width)), Image.LANCZOS)
        c.save(f'{OUT}/gtc-l{d["lesson"]:02d}-{k}.jpg', quality=78, optimize=True)
print('ok')
