import json,re,collections,sys
b=json.load(open('/tmp/claude-0/onbu/built.json'))
review={r['no'] for r in json.load(open('/home/user/references/05-giao-tiep/ONBU_can_ra_soat.json'))}
BAD=set(json.load(open('bad.json'))) if __import__('os').path.exists('bad.json') else set()
NOPAIR={1559,1499}
sys.path.insert(0,'/tmp/claude-0/verify')
from refs import H31
P=re.compile(r'[^一-鿿]')
# display order
UNITS=[
 ('routine','Sinh hoạt hằng ngày','Giờ giấc, thói quen và việc thường làm mỗi ngày.',['起床','睡觉','每天','常常','早上','晚上','上班','下班','洗','休息','点','多长时间','小时','上网','电视']),
 ('school','Học tập','Lớp học, bài tập, thi cử và việc học tiếng Trung.',['学习','汉语','课','考试','作业','老师','同学','学校','图书馆','生词','复习','练习','懂','问题','汉字','词']),
 ('food','Ăn uống và mua sắm','Gọi món, hỏi giá và mua đồ.',['吃','喝','菜','饭','买','卖','钱','贵','便宜','商店','衣服','水果','包子','饺子','面条']),
 ('travel','Đi lại và hỏi đường','Phương tiện, địa điểm, xa gần.',['坐','车','飞机','机场','路','走','远','近','离','在哪儿','火车站','住','楼','房间','书店','右边','左边']),
 ('hobby','Sở thích, giải trí và thời tiết','Thể thao, phim ảnh, âm nhạc, thời tiết.',['喜欢','爱好','运动','球','游泳','唱','跳舞','电影','音乐','跑步','玩','旅游','天气','下雨','雪','冷','热','晴','风','春天','夏天','秋天','冬天','踢','游了']),
 ('people','Sức khỏe, gia đình và bạn bè','Hỏi thăm sức khỏe, người thân, sinh nhật.',['身体','病','医院','医生','药','疼','累','舒服','感冒','爸爸','妈妈','哥哥','姐姐','弟弟','妹妹','孩子','朋友','生日','姓','名字','家']),
 ('plans','Lời mời và kế hoạch','Rủ rê, hẹn gặp, dự định.',['一起','请','打算','准备','周末','有空','想','要','吧']),
 ('compare','So sánh và mức độ','Câu có 比, 一样, 更, 最, 没有… và các từ chỉ mức độ.',['比','一样','更','最','还是','有点儿','有一点儿','太','多高','没有我','没有你','有你']),
 ('done','Việc đã làm và trải nghiệm','Câu có 已经, 过, 正在, 完, 了 chỉ việc đã xảy ra.',['已经','过','正在','完','了没有','回来了']),
 ('complement','Câu có bổ ngữ','Câu có 得, 对/错, 出来, 下来, 得了/不了… sau động từ.',['得','错','对了','出来','下来','下去','着']),
]
PRIORITY=['compare','complement','done','hobby','people','travel','food','school','routine','plans']
KW={u:k for u,_,_,k in UNITS}
def unit(zh):
  for u in PRIORITY:
    if any(x in zh for x in KW[u]): return u
pool=[i for i in b['items'] if i['hsk']<=2 and 3<=len(P.sub('',i['zh']))<=16 and i['no'] not in review and not set('（()）') & set(i['zh']) and i['no'] not in BAD]
seen=set(); items=[]
for i in sorted(pool,key=lambda i:i['no']):
  if i['zh'] in seen: continue
  seen.add(i['zh']); i['u']=unit(i['zh']); items.append(i)
by={i['no']:i for i in items}
pairs=[]
for i in items:
  n=by.get(i['no']+1)
  if i['zh'].endswith(('？','?')) and n and not n['zh'].endswith(('？','?')) and max(i['hsk'],n['hsk'])==2 and (i['u'] or n['u']) and i['no'] not in NOPAIR:
    pairs.append((i,n))
chosen={}
used=set()
for u,_,_,_ in UNITS:
  sel=[]
  for a,c in pairs:
    if (a['u'] or c['u'])==u and a['no'] not in used and c['no'] not in used and len(sel)<12:
      a['replyTo_']=None; c['replyTo']=a['no']; sel+=[a,c]; used|={a['no'],c['no']}
  singles=sorted([i for i in items if i['u']==u and i['hsk']==2 and i['no'] not in used],key=lambda i:(len(i['zh']),i['no']))
  for i in singles:
    if len(sel)>=26: break
    sel.append(i); used.add(i['no'])
  if len(sel)<14:
    for i in sorted([i for i in items if i['u']==u and i['hsk']==1 and i['no'] not in used],key=lambda i:(len(i['zh']),i['no'])):
      if len(sel)>=14: break
      sel.append(i); used.add(i['no'])
  chosen[u]=sorted(sel,key=lambda i:i['no'])
out_units=[]; out_items=[]
for k,(u,t,d,kw) in enumerate(UNITS,1):
  words={}
  for i in chosen[u]:
    for tk in i['tokens']:
      h=H31.get(tk['zh'])
      if not h or min(int(x[0].split('-')[0]) for x in h)!=2 or tk['zh'] in words: continue
      py=[x[1] for x in h if x[0].split('-')[0]=='2'][0]
      words[tk['zh']]={'hanzi':tk['zh'],'pinyin':py,'example':f'onbu-{i["no"]}'}
  out_units.append({'id':f's2-u{k}','order':k,'key':u,'titleVi':t,'description':d,'keywords':kw,'words':list(words.values())})
  for i in chosen[u]:
    o={'id':f'onbu-{i["no"]}','no':i['no'],'unit':f's2-u{k}','level':i['hsk'],'vi':i['vi'],'zh':i['zh'],'pinyin':i['pinyin'],'tokens':i['tokens'],'page':i['page'],'check':'pinyin-matches-cedict-neutral-tone' if i['neutralVariant'] else 'pinyin-matches-cedict'}
    if i.get('replyTo') and i['replyTo'] in {x['no'] for x in chosen[u]}: o['replyTo']=f'onbu-{i["replyTo"]}'
    out_items.append(o)
for u in out_units:
  its=[i for i in out_items if i['unit']==u['id']]
  print(u['id'],u['titleVi'],len(its),'words',len(u['words']),'pairs',sum('replyTo' in i for i in its),'lv2',sum(i['level']==2 for i in its))
meta={'title':'Chặng 2 — câu giao tiếp trình độ HSK 2 (chọn lọc)','updatedAt':'2026-12-09',
 'source':'references/05-giao-tiep/ONBU-3000-CAU-GIAO-TIEP-TIENG-TRUNG-THUONG-NGAY.pdf — "3000 câu giao tiếp tiếng Trung thường ngày" (Ôn Ngọc BeU), do người dùng cung cấp',
 'selection':'Chỉ câu có Pinyin khớp CC-CEDICT theo từng từ (cho phép biến điệu 不/一 và thanh nhẹ), không nằm trong danh sách cần rà soát, dài 3–16 chữ Hán, mọi từ thuộc HSK 3.1 cấp 1–2. Ưu tiên cặp hỏi–đáp liền nhau trong sách (tối đa 6 cặp/đơn vị), rồi câu có từ cấp 2 (ngắn trước), tối đa 26 câu/đơn vị; đơn vị thiếu câu được bổ sung câu cấp 1.',
 'grouping':'Đơn vị gán tự động theo từ khoá tiếng Trung (thứ tự ưu tiên cố định). Đây là cách nhóm của app, không phải phân loại của sách; sách không có bài khóa hay giải thích ngữ pháp.',
 'translationNote':'Bản dịch tiếng Việt lấy nguyên văn từ tài liệu, chưa được hiệu đính.',
 'levels':'level = cấp HSK 3.1 cao nhất của các từ trong câu.',
 'pending':'Bài khóa, từ mới có nghĩa tiếng Việt và ngữ pháp sẽ bổ sung khi có Giáo trình chuẩn HSK 2.'}
json.dump({'meta':meta,'units':out_units,'items':out_items},open(sys.argv[1],'w'),ensure_ascii=False,indent=1)
print('total',len(out_items))
