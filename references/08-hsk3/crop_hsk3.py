"""Crop page pictures for references/08-hsk3/mo_rong/NN.json sections with "crop": [page, x0, y0, x1, y1]
(coordinates on a 827-px-wide render; page = PDF page = book page). Output: public/textbook/hsk3/gtc-lNN-K.jpg."""
import json, glob, subprocess, sys, os, tempfile
from PIL import Image
ROOT = '/home/user'
PDF = f'{ROOT}/references/08-hsk3/Giao_trinh_chuan_HSK3.pdf'
OUT = f'{ROOT}/public/textbook/hsk3'
tmp = tempfile.mkdtemp()
cache = {}
def page(p):
    if p not in cache:
        subprocess.run(['pdftoppm', '-r', '215', '-f', str(p), '-l', str(p), '-png', PDF, f'{tmp}/p{p}'], check=True)
        f = glob.glob(f'{tmp}/p{p}*.png')[0]
        cache[p] = Image.open(f).convert('RGB')
    return cache[p]
only = set(int(a) for a in sys.argv[1:])
for f in sorted(glob.glob(f'{ROOT}/references/08-hsk3/mo_rong/*.json')):
    d = json.load(open(f))
    if only and d['lesson'] not in only: continue
    k = 0
    for s in d['sections']:
        if 'crop' not in s: continue
        k += 1
        p, x0, y0, x1, y1, *rot = s['crop']
        im = page(p); sc = im.width / 827
        c = im.crop((int(x0 * sc), int(y0 * sc), int(x1 * sc), int(y1 * sc)))
        # optional 6th value: rotation in degrees (the book prints the subway map sideways); maps keep more pixels
        if rot: c = c.rotate(rot[0], expand=True)
        mw = 2400 if rot else 900
        if c.width > mw: c = c.resize((mw, round(c.height * mw / c.width)), Image.LANCZOS)
        c.save(f'{OUT}/gtc-l{d["lesson"]:02d}-{k}.jpg', quality=78, optimize=True)
print('ok')
