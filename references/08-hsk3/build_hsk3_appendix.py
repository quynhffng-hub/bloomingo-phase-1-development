"""Build data/hsk3_appendix.json from the transcription in references/08-hsk3/phu_luc/.

phu_luc/words.txt   — book page + the hanzi printed on it, in book order (P = proper names, S = supplementary:level)
phu_luc/over.txt    — where the appendix prints something other than the lesson word list (hanzi|lesson|field=value),
                      or an extra row the lessons do not list (hanzi+|lesson|pinyin|pos|vi)
phu_luc/related.tsv — 旧字新词 table, transcribed row by row
Rows that agree with the lesson word lists are taken from data/hsk3_textbook.json.
"""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
R = os.path.join(H, '..', '..')
tb = json.load(open(os.path.join(R, 'data/hsk3_textbook.json')))
cand = {}
for l in tb['lessons']:
    for t in l['texts']:
        for w in t['words']:
            cand.setdefault(w['hanzi'], []).append(dict(hanzi=w['hanzi'], pinyin=w['pinyin'], pos=w['pos'], vi=w['vi'], lesson=l['lesson'], s=w['supplementary']))
        for p in t.get('proper') or []:
            cand.setdefault(p['hanzi'], []).append(dict(hanzi=p['hanzi'], pinyin=p['pinyin'], vi=p['vi'], lesson=l['lesson'], p=True))
over, extra_rows = {}, {}
for line in open(os.path.join(H, 'phu_luc/over.txt')):
    f = line.rstrip('\n').split('|')
    if f[0].endswith('+'):
        extra_rows[f[0][:-1]] = dict(hanzi=f[0][:-1], pinyin=f[2], pos=f[3], vi=f[4], lesson=int(f[1]))
    else:
        k, v = f[2].split('=', 1)
        over.setdefault((f[0], int(f[1])), {})[k] = v
def fix(w):
    w = {k: v for k, v in w.items() if k not in ('s', 'p')}
    w.update(over.pop((w['hanzi'], w['lesson']), {}))
    return w
words, proper, supp = [], [], []
for line in open(os.path.join(H, 'phu_luc/words.txt')):
    tag, *hz = line.split()
    if tag == 'P':
        for h in hz:
            c = [x for x in cand[h] if x.get('p')] or cand[h]
            w = fix(c[0]); w.pop('pos', None); proper.append(w)
    elif tag == 'S':
        for item in hz:
            h, lv = item.split(':')
            w = fix([x for x in cand[h] if x.get('s')][0]); w['level'] = None if lv == '/' else lv; supp.append(w)
    else:
        for h in hz:
            rows = [x for x in cand.get(h, []) if not x.get('s') and not x.get('p')]
            if h in extra_rows: rows.append(extra_rows.pop(h))
            rows.sort(key=lambda x: x['lesson'])
            if h == '只': rows.sort(key=lambda x: -x['lesson'])  # printed zhī (bài 18) before zhǐ (bài 3)
            assert rows, h
            for w in rows: w = fix(w); w['page'] = int(tag); words.append(w)
assert not over and not extra_rows, (over, extra_rows)
related = []
for line in open(os.path.join(H, 'phu_luc/related.tsv')):
    h, py, pos, vi, les, learned = line.rstrip('\n').split('\t')
    related.append(dict(hanzi=h, pinyin=py, pos=pos or None, vi=vi, lesson=int(les), learned=learned.replace('（很）', '(很)').split('、')))
extra = [dict(hanzi=h, pinyin=p, learned=l) for h, p, l in [
    ('电子游戏', 'diànzǐyóuxì', ['电子邮件', '游戏']), ('电子词典', 'diànzǐcídiǎn', ['电子邮件', '词典']), ('花瓶', 'huāpíng', ['花', '瓶子']),
    ('奶瓶', 'nǎipíng', ['牛奶', '瓶子']), ('以上', 'yǐshàng', ['以前', '上'])]]
pos = [('名词', 'danh từ', 'dt.'), ('动词', 'động từ', 'đgt.'), ('形容词', 'tính từ', 'tt.'), ('代词', 'đại từ', 'đt.'), ('数词', 'từ chỉ số đếm', 'số.'), ('量词', 'lượng từ', 'lượng.'),
       ('数量词', 'từ chỉ số lượng', 'sl.'), ('能愿动词', 'động từ năng nguyện', 'đtnn.'), ('副词', 'phó từ', 'phó.'), ('介词', 'giới từ', 'giới.'), ('连词', 'liên từ', 'liên.'),
       ('助词', 'trợ từ', 'trợ.'), ('叹词', 'từ cảm thán', 'ct.'), ('拟声词', 'từ tượng thanh', 'tượng.'), ('前缀', 'tiền tố', 'ttố.'), ('后缀', 'hậu tố', 'htố.')]
out = {
  'meta': {
    'title': 'Giáo trình chuẩn HSK 3 — phụ lục: từ vựng', 'updatedAt': '2026-12-15',
    'source': {'id': 'GTC-HSK3', 'pages': '194–207', 'file': 'references/08-hsk3/Giao_trinh_chuan_HSK3.pdf'},
    'sectionPages': {'pos': 194, 'proper': 203, 'supplementary': 204, 'related': 205, 'extra': 207},
    'usage': 'Dùng cá nhân, phi thương mại, theo quyết định của chủ dự án (2026-12-07).',
    'review': {'status': 'transcribed-and-cross-checked', 'note': (
      'Chép tay từ trang scan (tr.194–207), đối chiếu từng dòng với từ mới trong bài (data/hsk3_textbook.json). '
      'Chỗ phụ lục in khác bài học được giữ như phụ lục in: Pinyin 故事 «gùshì» (bài in gùshi), cách ghép 聊天(儿) «liáotiān (r)», 春(天)/南(方)/夏(天) có dấu cách; '
      'từ loại 其他, 自己 là «đt.» (đại từ); nghĩa của 啊, 节目, 结婚, 久, 客人, 帽子, 其实, 起来, 生气, 一会儿, 最近, 情况. '
      'Phụ lục có hai dòng mà phần từ mới của bài 4 không in: 分 fēn (lượng., xu) và 角 jiǎo (lượng., hào) — giữ như phụ lục in. '
      '中文 và 黄河 nằm trong phần từ mới của bài nhưng phụ lục xếp vào danh từ riêng. '
      'Pinyin của 张 (lượng từ, tr.203) trên bản scan không rõ dấu thanh; ghi zhāng như bài 19. '
      'Phần «Các từ bổ sung» (tr.207) sách không in Pinyin và nghĩa: Pinyin lấy từ CC-CEDICT (ghép liền theo từ), không ghi nghĩa.')}},
  'posAbbreviations': [dict(zh=a, vi=b, abbr=c) for a, b, c in pos],
  'words': words, 'proper': proper, 'supplementary': supp, 'related': related, 'extra': extra,
}
json.dump(out, open(os.path.join(R, 'data/hsk3_appendix.json'), 'w'), ensure_ascii=False, indent=1)
print(len(words), len(proper), len(supp), len(related), len(extra))
