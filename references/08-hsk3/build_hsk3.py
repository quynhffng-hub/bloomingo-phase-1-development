import json,glob,sys
REF='/home/user/references/08-hsk3/bai_khoa'
MO_RONG='/home/user/references/08-hsk3/mo_rong'
def sections_of(n,titleVi):
  """Warm-up, exercises, characters, application, proverb and culture (mo_rong/NN.json); pictures cropped by crop_hsk3.py."""
  d=json.load(open(f'{MO_RONG}/{n:02d}.json')); out=[]; k=0
  for s in d['sections']:
    o={'kind':s['kind'],'page':s['page'],'titleZh':s['titleZh'],'titleVi':s['titleVi']}
    for f in ('bodyVi','bodyZh'):
      if s.get(f): o[f]=s[f]
    if 'crop' in s:
      k+=1; o['image']={'src':f'textbook/hsk3/gtc-l{n:02d}-{k}.jpg','alt':f'Hình trong Giáo trình chuẩn HSK 3, bài {n}: {s["titleVi"]}'}
    o['items']=[{'zh':it[0],'pinyin':it[1] if len(it)>1 else None,'vi':it[2] if len(it)>2 else None,**({'label':it[3]} if len(it)>3 and it[3] else {})} for it in s.get('items',[])]
    o['tables']=s.get('tables',[])
    out.append(o)
  return out
out=[]
for f in sorted(glob.glob(f'{REF}/*.json')):
  d=json.load(open(f))
  L={'lesson':d['lesson'],'titleZh':d['titleZh'],'titlePinyin':d['titlePinyin'],'titleVi':d['titleVi'],'bookPage':d['page']+1}
  L['texts']=[{'n':t['n'],'page':t['page'],**({'sceneZh':t['sceneZh']} if t.get('sceneZh') else {}),**({'sceneVi':t['sceneVi']} if t.get('sceneVi') else {}),
    **({'note':'Chú thích của sách: '+t['footnote']} if t.get('footnote') else {}),
    'lines':[{'speaker':l['s'],'zh':l['zh'],'pinyin':l['py'],'vi':None} for l in t['lines']],
    'words':[{'hanzi':w[0].lstrip('*'),'pinyin':w[1],'pos':w[2] or None,'vi':w[3],'supplementary':w[0].startswith('*')} for w in t.get('words',[])],
    'proper':[{'hanzi':p[0],'pinyin':p[1],'vi':p[2]} for p in t.get('proper',[])]} for t in d['texts']]
  L['notes']=[{'titleZh':n['titleZh'],'titleVi':n['titleVi'],'page':n['page'],
    'bodyVi':n['vi']+(('\nGhi chú: '+n['reviewNote']) if n.get('reviewNote') else ''),
    'examples':[{'zh':e['zh']} for e in n.get('examples',[])],'tables':n.get('tables',[]),'glossary':[],
    **({'practice':n['practice']} if n.get('practice') else {})} for n in d['notes']]
  L['readingList']=[]; L['questions']=[]
  L['sections']=sections_of(d['lesson'],d['titleVi'])
  out.append(L)
meta={'title':'Giáo trình chuẩn HSK 3 — bài khóa, từ mới, chú thích và luyện tập chú thích','updatedAt':'2026-12-15',
 'source':{'id':'GTC-HSK3','title':'Giáo trình chuẩn HSK 3 (bản dịch tiếng Việt)','file':'references/08-hsk3/Giao_trinh_chuan_HSK3.pdf'},
 'usage':'Dùng cá nhân, phi thương mại, theo quyết định của chủ dự án (2026-12-07).',
 'translation':'Sách không in bản dịch tiếng Việt của bài khóa (chỉ dịch từ mới, đầu đề, chú thích). Dòng bài khóa để vi = null; app không tự dịch.',
 'review':{'status':'pinyin-aligned-with-cc-cedict','note':'Pinyin bài khóa chép từ khung «拼音课文 Phiên âm» của sách. 784 cặp chữ Hán–Pinyin (đầu đề, câu bài khóa, từ mới, tên riêng) căn theo từng chữ với CC-CEDICT: 782 khớp, 0 sai; 2 mục giữ như sách: bài 4 «2.99元» (số thập phân, aligner không đọc dấu chấm) và bài 8 «是呀» in «Shì a». Giữ nguyên như sách: bài 18 «有点奇怪» in Pinyin yǒudiǎnr; bài 19 «只要他爸爸»; bài 20 bảng câu chữ 被 hàng 2 (ghi chú trong phần chú thích). Ví dụ chú thích không in Pinyin — app chỉ hiện Pinyin khi câu trùng một câu bài khóa. Phần 练一练 không có đáp án — app để dạng tự luyện.'},
 'sections':'Khởi động (热身), bài tập (练习 1–4), chữ Hán (汉字), vận dụng (运用), tục ngữ (俗语) và văn hóa (文化, tr.61, 105, 150, 193) chép từ sách (references/08-hsk3/mo_rong/). Pinyin chỉ ghi ở chỗ sách in (từ khởi động, tục ngữ): 271 cặp căn với CC-CEDICT, khớp cả 271. Sách không in đáp án — bài tập là phần tự luyện. Ảnh minh họa cắt từ trang sách (public/textbook/hsk3/). Giữ nguyên như sách: bài 19 bài tập 3 có vài lượt lời liên tiếp đều in là A.',
 'missing':'Bài khóa không có bản dịch tiếng Việt trong sách. Đáp án bài tập không có trong sách. Phụ lục từ vựng ở data/hsk3_appendix.json.'}
json.dump({'meta':meta,'lessons':out},open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
print(len(out), sum(len(t['lines']) for l in out for t in l['texts']), sum(len(l['notes']) for l in out), sum(len(t['words']) for l in out for t in l['texts']))
