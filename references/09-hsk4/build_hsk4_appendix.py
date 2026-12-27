"""Build data/hsk4_appendix.json from references/09-hsk4/phu_luc/ (Giáo trình chuẩn HSK 4 Tập 1, tr.137–150).

phu_luc/words.txt   — book page + the hanzi printed on it, in book order (P = proper names, S = 超纲词 with printed level, "/" = dash)
phu_luc/related.tsv — 旧字新词 table (tr.149–150), transcribed row by row
phu_luc/extra.tsv   — 补充 table (tr.150): new word + learned words (the book prints no Pinyin or meaning)
Every row of tr.137–148 was compared with the lesson word lists and agrees, so rows are taken from data/hsk4_textbook.json.
Run from the repo root: python3 references/09-hsk4/build_hsk4_appendix.py
"""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(H, '..', '..')
tb = json.load(open(os.path.join(R, 'data/hsk4_textbook.json')))
cand = {}
for l in tb['lessons']:
    for t in l['texts']:
        for w in t['words']:
            cand.setdefault(w['hanzi'], []).append(dict(hanzi=w['hanzi'], pinyin=w['pinyin'], pos=w['pos'], vi=w['vi'], lesson=l['lesson'], s=w['supplementary']))
        for p in t.get('proper') or []:
            cand.setdefault(p['hanzi'], []).append(dict(hanzi=p['hanzi'], pinyin=p['pinyin'], vi=p['vi'], lesson=l['lesson'], p=True))
strip = lambda w: {k: v for k, v in w.items() if k not in ('s', 'p')}
words, proper, supp = [], [], []
for line in open(os.path.join(H, 'phu_luc/words.txt')):
    tag, *hz = line.split()
    if tag == 'P':
        for h in hz:
            w = strip([x for x in cand[h] if x.get('p')][0]); proper.append(w)
    elif tag == 'S':
        for item in hz:
            h, lv = item.split(':')
            w = strip([x for x in cand[h] if x.get('s')][0]); w['level'] = None if lv == '/' else lv; supp.append(w)
    else:
        for h in hz:
            rows = [x for x in cand.get(h, []) if not x.get('s') and not x.get('p')]
            assert len(rows) == 1, (h, rows)
            w = strip(rows[0]); w['page'] = int(tag); words.append(w)
main = {(w['hanzi'], w['lesson']) for l in tb['lessons'] for t in l['texts'] for w in [dict(x, lesson=l['lesson']) for x in t['words']] if not w['supplementary']}
assert main == {(w['hanzi'], w['lesson']) for w in words}, main ^ {(w['hanzi'], w['lesson']) for w in words}
related = []
for line in open(os.path.join(H, 'phu_luc/related.tsv')):
    h, py, pos, vi, les, learned = line.rstrip('\n').split('\t')
    related.append(dict(hanzi=h, pinyin=py, pos=pos or None, vi=vi, lesson=int(les), learned=learned.split('、')))
CEDICT = {'金钱': 'jīnqián', '里面': 'lǐmiàn', '判断力': 'pànduànlì', '葡萄汁': 'pútaozhī', '心烦': 'xīnfán', '优质': 'yōuzhì', '友情': 'yǒuqíng'}
extra = []
for line in open(os.path.join(H, 'phu_luc/extra.tsv')):
    h, learned = line.rstrip('\n').split('\t')
    extra.append(dict(hanzi=h, pinyin=CEDICT[h], learned=learned.split('、')))
pos = [('名词', 'danh từ', 'dt.'), ('动词', 'động từ', 'đgt.'), ('形容词', 'tính từ', 'tt.'), ('代词', 'đại từ', 'đt.'), ('数词', 'từ chỉ số đếm', 'số.'), ('量词', 'lượng từ', 'lượng.'),
       ('数量词', 'từ chỉ số lượng', 'sl.'), ('能愿动词', 'động từ năng nguyện', 'đtnn.'), ('副词', 'phó từ', 'phó.'), ('介词', 'giới từ', 'giới.'), ('连词', 'liên từ', 'liên.'),
       ('助词', 'trợ từ', 'trợ.'), ('叹词', 'từ cảm thán', 'ct.'), ('拟声词', 'từ tượng thanh', 'tượng.'), ('前缀', 'tiền tố', 'ttố.'), ('后缀', 'hậu tố', 'htố.')]
out = {
  'meta': {
    'title': 'Giáo trình chuẩn HSK 4 (Tập 1) — phụ lục: từ vựng', 'updatedAt': '2026-12-27',
    'source': {'id': 'GTC-HSK4', 'pages': '137–150', 'file': 'references/09-hsk4/Giao_trinh_chuan_HSK4_thuong.pdf'},
    'sectionPages': {'pos': 137, 'proper': 147, 'supplementary': 148, 'related': 149, 'extra': 150},
    'usage': 'Dùng cá nhân, phi thương mại, theo quyết định của chủ dự án (2026-12-07).',
    'review': {'status': 'transcribed-and-cross-checked', 'note': (
      'Chép từ trang scan (tr.137–150), đối chiếu từng dòng với từ mới trong bài (data/hsk4_textbook.json): 300 từ mới, 15 danh từ riêng và 9 từ vựng bổ sung đều khớp Pinyin, từ loại, nghĩa và số bài '
      '(từ loại của 其次, 首先, 咱们 kiểm tra lại ở 300 dpi: «đt.»). Cấp độ 超纲词 theo sách: 精神, 亮, 面对 «五级», các từ khác sách in gạch ngang. '
      'Bảng 旧字新词 (tr.149–150) chép tay theo sách. Phần «Các từ bổ sung» (tr.150) sách không in Pinyin và nghĩa: Pinyin lấy từ CC-CEDICT, không ghi nghĩa.')}},
  'posAbbreviations': [dict(zh=a, vi=b, abbr=c) for a, b, c in pos],
  'words': words, 'proper': proper, 'supplementary': supp, 'related': related, 'extra': extra,
}
json.dump(out, open(os.path.join(R, 'data/hsk4_appendix.json'), 'w'), ensure_ascii=False, indent=1)
print(len(words), len(proper), len(supp), len(related), len(extra))
