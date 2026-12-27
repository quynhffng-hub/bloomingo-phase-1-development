"""Build data/hsk4_textbook.json from references/09-hsk4/bai_khoa/NN.json.
Usage: python3 references/09-hsk4/build_hsk4.py data/hsk4_textbook.json  (run from the repo root)"""
import json,glob,os,re,sys
H=os.path.dirname(os.path.abspath(__file__))
REF=os.path.join(H,'bai_khoa'); MO_RONG=os.path.join(H,'mo_rong')
KEY=json.load(open(os.path.join(H,'phu_luc/dap_an.json')))['lessons']
def sections_of(d):
  """热身, 练习 (questions, 复述, 选词填空), 扩展, 运用, 文化 from mo_rong/NN.json; pictures cropped by crop_hsk4.py.
  The comprehension questions have no printed Pinyin: they come from bai_khoa/NN.json with pinyin null.
  Answers (tr.151–161) are attached to 热身1, 选词填空 and 扩展·做一做."""
  n=d['lesson']; m=json.load(open(f'{MO_RONG}/{n:02d}.json')); key=KEY[str(n)]; out=[]; k=0; warm=0
  for s in m['sections']:
    o={'kind':s['kind'],'page':s['page'],'titleZh':s['titleZh'],'titleVi':s['titleVi']}
    for f in ('bodyVi','bodyZh'):
      if s.get(f): o[f]=s[f]
    if 'crop' in s:
      k+=1; o['image']={'src':f'textbook/hsk4/gtc-l{n:02d}-{k}.jpg','alt':f'Hình trong Giáo trình chuẩn HSK 4 (Tập 1), bài {n}: {s["titleVi"]}'}
    if 'questions' in s:
      items=[{'zh':q['zh'],'pinyin':None,'vi':None,'label':f'Bài khóa {q["text"]}'} for t in s['questions'] for q in d['questions'] if q['text']==t]
      assert items, (n, s['questions'])
    else:
      items=[{'zh':it[0],'pinyin':it[1] if len(it)>1 else None,'vi':it[2] if len(it)>2 else None,
              **({'label':it[3]} if len(it)>3 and it[3] else {}),**({'note':it[4]} if len(it)>4 else {})} for it in s.get('items',[])]
    o['items']=items
    o['tables']=s.get('tables',[])
    ans=None
    if s['kind']=='warmup':
      warm+=1
      if warm==1: ans=key['warmup']
    elif s['titleZh'].startswith('选择合适的词语填空'): ans=key['fill']
    elif s['kind']=='extension' and s['titleZh']=='做一做': ans=key['ext']
    if ans:
      assert len(ans)==sum(1 for it in items if it.get('label','').startswith('Câu')), (n, s['titleZh'])
      o['answerKey']={'page':key['page'] if n!=10 or s['kind']!='extension' else 161,'items':ans}
    out.append(o)
  return out
def practice_of(note,n):
  """比一比·做一做: items 1–2 are the book's worked samples (stated in practice.vi), items 3–5 come from the answer pages."""
  p=dict(note['practice'])
  if not note['titleZh'].startswith('比一比'): return p
  m=re.search(r'câu 1 dùng được cả hai; câu 2 chỉ dùng (\S+?)\.$',p['vi']); words=note['titleZh'].split('：')[1].split('—')
  assert m and len(p['items'])==5, note['titleZh']
  p['answerKey']={'page':KEY[str(n)]['page'],'items':['/'.join(words),m.group(1),*KEY[str(n)]['compare']]}
  return p
out=[]
for f in sorted(glob.glob(f'{REF}/*.json')):
  d=json.load(open(f))
  L={'lesson':d['lesson'],'titleZh':d['titleZh'],'titlePinyin':d['titlePinyin'],'titleVi':d['titleVi'],'bookPage':d['page']}
  L['texts']=[{'n':t['n'],'page':t['page'],**({'sceneZh':t['sceneZh']} if t.get('sceneZh') else {}),**({'scenePinyin':t['scenePy']} if t.get('scenePy') else {}),
    'audio':f"audio/hsk4/{t['audio']}.mp3",
    'lines':[{'speaker':l['s'],'zh':l['zh'],'pinyin':l['py'],'vi':None} for l in t['lines']],
    'words':[{'hanzi':w[0].lstrip('*'),'pinyin':w[1],'pos':w[2] or None,'vi':w[3],'supplementary':w[0].startswith('*')} for w in t.get('words',[])],
    'proper':[{'hanzi':p[0],'pinyin':p[1],'vi':p[2]} for p in t.get('proper',[])]} for t in d['texts']]
  L['notes']=[{'titleZh':n['titleZh'],'titleVi':n['titleZh'],'page':n['page'],'bodyVi':n['vi'],
    'examples':[{'zh':e['zh']} for e in n.get('examples',[])],'tables':[],'glossary':[],
    **({'practice':practice_of(n,d['lesson'])} if n.get('practice') else {})} for n in d['notes']]
  # 根据课文内容回答问题 has no printed Pinyin, so the questions go into sections (pinyin null), not L['questions'].
  L['readingList']=[]; L['questions']=[]; L['sections']=sections_of(d)
  out.append(L)
meta={'title':'Giáo trình chuẩn HSK 4 (Tập 1) — bài khóa, từ mới, chú thích và luyện tập chú thích','updatedAt':'2026-12-27',
 'source':{'id':'GTC-HSK4','title':'Giáo trình chuẩn HSK 4 (Tập 1) — bản Học Bá HSK','file':'references/09-hsk4/Giao_trinh_chuan_HSK4_thuong.pdf'},
 'usage':'Dùng cá nhân, phi thương mại, theo quyết định của chủ dự án (2026-12-07).',
 'audio':'File nghe đi kèm sách (bài NN, bài khóa K → public/audio/hsk4/NN-K.mp3), nén lại 48 kbps mono.',
 'translation':'Sách không in bản dịch tiếng Việt của bài khóa (chỉ dịch từ mới, đầu đề, chú thích). Dòng bài khóa để vi = null; app không tự dịch. Đầu đề chú thích không có bản dịch nên titleVi = titleZh.',
 'review':{'status':'pinyin-aligned-with-cc-cedict','note':'Pinyin chép từ khung «拼音课文 Phiên âm» của sách. 656 cặp chữ Hán–Pinyin (đầu đề, tình huống, câu bài khóa, từ mới) căn theo từng chữ với CC-CEDICT: 655 khớp, 0 sai; 1 mục giữ như sách: bài 9 bài khóa 5 «1%…100%» (aligner không đọc ký hiệu %). Ví dụ chú thích không in Pinyin — app chỉ hiện Pinyin khi câu trùng một câu bài khóa. Phần 练一练 (trong chú thích) không có đáp án — app để dạng tự luyện; phần 比一比·做一做 có đáp án ở cuối sách (câu 1–2 là mẫu của sách).'},
 'sections':'Khởi động (热身), bài tập (练习: câu hỏi theo bài khóa, 复述, 选词填空), mở rộng (扩展: 同字词 + 做一做), vận dụng (运用) và văn hóa (文化) chép từ sách (references/09-hsk4/mo_rong/). Câu hỏi theo bài khóa không in Pinyin nên chỉ hiện chữ Hán. Pinyin chỉ ghi ở chỗ sách in (từ khởi động): căn với CC-CEDICT, khớp; 1 chỗ sách in lệch thứ tự âm tiết (bài 1, 《西雅图夜未眠》) đã sắp lại theo chữ và ghi chú. Đáp án 热身1, 比一比·做一做, 选词填空 và 扩展·做一做 lấy từ phần «Đáp án phần bài tập từng bài» cuối sách (tr.151–161). Ảnh minh họa cắt từ trang sách (public/textbook/hsk4/).',
 'missing':'Bài khóa không có bản dịch tiếng Việt trong sách. Phụ lục từ vựng ở data/hsk4_appendix.json.'}
json.dump({'meta':meta,'lessons':out},open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
print(len(out), sum(len(t['lines']) for l in out for t in l['texts']), sum(len(l['notes']) for l in out), sum(len(t['words']) for l in out for t in l['texts']))
