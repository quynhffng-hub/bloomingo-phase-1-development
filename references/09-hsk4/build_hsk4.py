"""Build data/hsk4_textbook.json from references/09-hsk4/bai_khoa/NN.json.
Usage: python3 references/09-hsk4/build_hsk4.py data/hsk4_textbook.json  (run from the repo root)"""
import json,glob,os,sys
REF=os.path.join(os.path.dirname(os.path.abspath(__file__)),'bai_khoa')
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
    **({'practice':n['practice']} if n.get('practice') else {})} for n in d['notes']]
  # 根据课文内容回答问题: the book prints no Pinyin for the questions, so they are not shown (the schema requires Pinyin).
  L['readingList']=[]; L['questions']=[]; L['sections']=[]
  out.append(L)
meta={'title':'Giáo trình chuẩn HSK 4 (Tập 1) — bài khóa, từ mới, chú thích và luyện tập chú thích','updatedAt':'2026-12-27',
 'source':{'id':'GTC-HSK4','title':'Giáo trình chuẩn HSK 4 (Tập 1) — bản Học Bá HSK','file':'references/09-hsk4/Giao_trinh_chuan_HSK4_thuong.pdf'},
 'usage':'Dùng cá nhân, phi thương mại, theo quyết định của chủ dự án (2026-12-07).',
 'audio':'File nghe đi kèm sách (bài NN, bài khóa K → public/audio/hsk4/NN-K.mp3), nén lại 48 kbps mono.',
 'translation':'Sách không in bản dịch tiếng Việt của bài khóa (chỉ dịch từ mới, đầu đề, chú thích). Dòng bài khóa để vi = null; app không tự dịch. Đầu đề chú thích không có bản dịch nên titleVi = titleZh.',
 'review':{'status':'pinyin-aligned-with-cc-cedict','note':'Pinyin chép từ khung «拼音课文 Phiên âm» của sách. 656 cặp chữ Hán–Pinyin (đầu đề, tình huống, câu bài khóa, từ mới) căn theo từng chữ với CC-CEDICT: 655 khớp, 0 sai; 1 mục giữ như sách: bài 9 bài khóa 5 «1%…100%» (aligner không đọc ký hiệu %). Ví dụ chú thích không in Pinyin — app chỉ hiện Pinyin khi câu trùng một câu bài khóa. Phần 练一练/做一做 không có đáp án — app để dạng tự luyện.'},
 'missing':'Chưa chép: 热身, 练习, 扩展, 运用, 文化 và bảng từ vựng tổng (tr.137–161). Câu hỏi 根据课文内容回答问题 không có Pinyin trong sách nên chưa đưa vào app. Bài khóa không có bản dịch tiếng Việt trong sách.'}
json.dump({'meta':meta,'lessons':out},open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
print(len(out), sum(len(t['lines']) for l in out for t in l['texts']), sum(len(l['notes']) for l in out), sum(len(t['words']) for l in out for t in l['texts']))
