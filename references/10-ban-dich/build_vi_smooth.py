"""Build data/vi_smooth.json: smoother Vietnamese translations for sentences of GTC HSK 1-2 and "3000 câu giao tiếp".

Chinese and Pinyin are never touched. The app keeps the source translation as `viSource`.
  1. RULES: spelling/style fixes for every ONBU sentence (data/stage2_phrases.json + data/daily_conversation.json).
  2. MANUAL: sentence-by-sentence rewrites, reviewed by hand (wins over RULES).
Run: python3 references/10-ban-dich/build_vi_smooth.py
"""
import json, re, pathlib, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from word_smooth import WORDS

ROOT = pathlib.Path(__file__).resolve().parents[2]
RULES = [
    (r'\bcô ta\b', 'cô ấy'), (r'\bCô ta\b', 'Cô ấy'),
    (r'(?<!^)Tiếng Trung', 'tiếng Trung'), (r'\bhọc Trung\b', 'học tiếng Trung'),
    (r'^Hàng ngày', 'Hằng ngày'), (r'\bhàng ngày\b', 'hằng ngày'),
    (r'\bmầu\b', 'màu'), (r'\bTầu\b', 'Tàu'), (r'\btầu\b', 'tàu'), (r'\bcafé\b', 'cà phê'),
    (r'\bmỳ\b', 'mì'), (r'\bxùi cảo\b', 'sủi cảo'), (r'\bCám ơn\b', 'Cảm ơn'), (r'\bcám ơn\b', 'cảm ơn'),
    (r'\bNước ngoài\b', 'nước ngoài'), (r'\btưng đó\b', 'từng ấy'),
]

MANUAL = {
# ---- Giáo trình chuẩn HSK 1 ----
'hsk1:1-1-0':'Xin chào!','hsk1:1-1-1':'Xin chào!','hsk1:1-2-0':'Chào ông ạ!','hsk1:1-2-1':'Chào các anh chị!',
'hsk1:2-2-0':'Cảm ơn bạn!','hsk1:3-1-0':'Bạn tên là gì?','hsk1:3-3-1':'Không, mình không phải người Trung Quốc, mình là người Mỹ.',
'hsk1:5-1-0':'Nhà bạn có mấy người?',
'hsk1:6-1-0':'Em có biết nói tiếng Trung không?','hsk1:6-1-1':'Em biết nói tiếng Trung.','hsk1:6-1-2':'Mẹ em có biết nói tiếng Trung không?','hsk1:6-1-3':'Mẹ em không biết.',
'hsk1:6-2-1':'Món Trung Quốc rất ngon.','hsk1:6-3-1':'Tôi biết viết.','hsk1:6-3-2':'Chữ này viết thế nào?','hsk1:6-3-3':'Xin lỗi, chữ này tôi biết đọc nhưng không biết viết.',
'hsk1:7-1-1':'Hôm nay ngày 1 tháng 9.','hsk1:7-1-3':'Thứ Tư.',
'hsk1:8-1-2':'Cô muốn ăn gì?','hsk1:8-3-1':'28 tệ.','hsk1:8-3-2':'Còn cái ly kia bao nhiêu?','hsk1:8-3-3':'Cái ly kia 18 tệ.',
'hsk1:9-1-3':'Nó ở dưới ghế.','hsk1:9-2-2':'Còn con trai anh làm việc ở đâu?','hsk1:9-3-1':'Không có nhà.',
'hsk1:10-1-3':'Ở trong ngăn bàn.','hsk1:10-3-1':'Chưa có.','hsk1:10-3-2':'Tôi ngồi đây được không?','hsk1:10-3-3':'Mời ngồi.',
'hsk1:11-1-0':'Bây giờ là mấy giờ?','hsk1:11-1-1':'Bây giờ là 10 giờ 10 phút.','hsk1:11-1-2':'Mấy giờ ăn trưa?','hsk1:11-1-3':'12 giờ ăn.',
'hsk1:11-2-0':'Khi nào bố về nhà?','hsk1:11-3-4':'Được.',
'hsk1:12-3-0':'Anh thấy trong người thế nào?','hsk1:12-3-2':'Anh nên ăn nhiều trái cây, uống nhiều nước.',
'hsk1:13-1-3':'Anh ấy không đọc sách, anh ấy đang học nấu món Trung Quốc.','hsk1:13-2-0':'Sáng hôm qua chị đang làm gì?',
'hsk1:13-2-1':'Tôi đang ngủ. Còn cô?','hsk1:13-2-2':'Tôi đang xem tivi ở nhà. Chị có thích xem tivi không?','hsk1:13-2-3':'Tôi không thích xem tivi, tôi thích xem phim.',
'hsk1:13-3-2':'Được, bây giờ tôi gọi cho cô ấy.','hsk1:13-3-3':'Cô ấy đang làm việc, chiều anh hãy gọi nhé.',
'hsk1:14-1-1':'Mình đến cửa hàng mua đồ.','hsk1:14-2-3':'40 phút nữa sẽ về.',
'hsk1:15-1-3':'Chúng tôi quen nhau ở trường, cô ấy là bạn học đại học của tôi.','hsk1:15-2-3':'Ông ấy lái xe đến cùng bạn.',
'hsk1:15-3-0':'Rất vui được làm quen với cô, cô Lý!','hsk1:15-3-1':'Tôi cũng rất vui được làm quen với anh!',
'hsk1:15-3-2':'Nghe ông Trương nói cô đi máy bay đến Bắc Kinh, phải không?','hsk1:15-3-3':'Vâng, đúng vậy.',
# ---- 课堂用语 (HSK 1) ----
'class:1-0':'Bắt đầu giờ học!','class:1-1':'Hết giờ học!','class:2-0':'Mở sách ra.','class:2-2':'Đọc lại một lần nữa.','class:2-4':'Có câu hỏi gì không?',
# ---- Giáo trình chuẩn HSK 2 ----
'hsk2:1-1-0':'Mình định đi du lịch Bắc Kinh, bạn thấy đi lúc nào là tốt nhất?','hsk2:1-1-1':'Đi Bắc Kinh du lịch tốt nhất là vào tháng Chín.',
'hsk2:1-1-3':'Vì tháng Chín thời tiết ở Bắc Kinh không lạnh cũng không nóng.','hsk2:1-3-0':'Chúng ta có nên mua vài chiếc ghế mới không?','hsk2:1-4-2':'Nó đẹp quá.',
'hsk2:2-1-0':'Anh ít khi bị ốm, có phải vì anh thích tập thể thao không?','hsk2:2-1-3':'Tôi dậy lúc 6 giờ.',
'hsk2:2-2-1':'Uống rồi. Giờ đỡ nhiều rồi.','hsk2:2-2-3':'Bác sĩ nói tuần sau.',
'hsk2:2-4-1':'Đúng vậy, mấy hôm nay thầy ấy rất bận, không có thời gian nghỉ.','hsk2:2-4-2':'Thế chắc mệt lắm nhỉ?','hsk2:2-4-3':'Ngày nào về nhà thầy ấy cũng rất mệt.',
'hsk2:3-1-1':'Không phải của tôi, của bố tôi.','hsk2:3-1-3':'Hơn 3.000 tệ.','hsk2:3-2-3':'Để em xem. Không phải, là người giao sữa.',
'hsk2:4-1-3':'Cảm ơn bạn nhiều lắm!','hsk2:4-2-2':'Em không biết, con trai nghe máy.',
'hsk2:5-1-0':'Tối nay mình đi ăn nhà hàng nhé, được không em?','hsk2:5-1-3':'Nấu món cá anh thích nhé.',
'hsk2:5-2-1':'Màu thì tạm được, chỉ hơi rộng.','hsk2:5-2-3':'Chiếc này được đấy, mua chiếc này đi.',
'hsk2:5-3-0':'Hôm nay có đi chơi bóng không?','hsk2:5-3-3':'Đúng vậy, mình thấy phần nghe và nói cũng tạm, nhưng đọc và viết thì không tốt, nhiều chữ mình không biết nghĩa.',
'hsk2:5-4-1':'Thôi, tôi uống hai ly rồi.',
'hsk2:6-2-1':'Tuần này ngày nào cũng ăn thịt cừu, tôi không muốn ăn nữa.','hsk2:6-2-3':'Cho tôi ít mì đi.',
'hsk2:6-3-1':'Vì hôm qua trời mưa nên chúng tôi đều không đi. Tôi đi bơi.','hsk2:6-3-3':'Tháng này ngày nào tôi cũng bơi, giờ tôi nặng 70 kg.',
'hsk2:7-1-2':'Đã hơn 9 giờ rồi, sao anh ấy vẫn còn học?',
'hsk2:7-2-0':'Giờ anh đang ở đâu?','hsk2:7-2-2':'Em xuống máy bay rồi. Bao lâu nữa anh tới đây?','hsk2:7-2-3':'Hai mươi phút nữa là tới.',
'hsk2:7-3-0':'Nhà chị có xa công ty không?','hsk2:7-3-1':'Xa lắm, đi xe buýt mất hơn một tiếng đấy!','hsk2:7-3-3':'Lái xe cũng chẳng nhanh hơn, đường đông xe quá!',
'hsk2:7-4-0':'Tối nay chúng ta cùng đi ăn nhé, tổ chức sinh nhật cho bạn.','hsk2:7-4-2':'Tuần sau mình phải đi Bắc Kinh, tổ chức hôm nay luôn đi.',
'hsk2:8-1-1':'Chiều nay mình không rảnh, chiều mai hãy đi nhé.','hsk2:8-2-2':'Về rồi hãy gọi. Cậu tìm David có việc gì thế?',
'hsk2:8-3-0':'Anh phục vụ ơi, cửa phòng tôi không mở được.','hsk2:8-3-3':'Vâng, tôi sẽ cho người đến xem.',
'hsk2:9-1-1':'Anh gọi nhầm số rồi, ở đây không có ai tên Trương Hoan cả.','hsk2:9-2-3':'Không vấn đề gì, rất hoan nghênh.',
'hsk2:9-4-0':'Bài thi hôm qua thế nào? Phần nghe bạn có hiểu hết không?','hsk2:9-4-1':'Mình nghe hiểu hết.','hsk2:9-4-2':'Thế bạn có làm hết bài không?','hsk2:9-4-3':'Nhiều câu quá, mình chưa làm xong.',
'hsk2:11-1-2':'Bạn nào thế? Có phải bạn trai không?','hsk2:11-1-3':'Không, không phải đâu. Bạn học giới thiệu, hôm qua mới gặp lần đầu.',
'hsk2:11-3-0':'Dưa hấu hôm nay bán bao nhiêu?','hsk2:11-3-1':'Ba tệ rưỡi một cân (1 cân Trung Quốc = nửa ký).','hsk2:11-3-3':'Vâng, táo cũng rẻ hơn hôm qua một chút. Ông mua ít đi ạ.',
'hsk2:11-4-2':'Cô ấy đến từ năm ngoái, họ Vương, 28 tuổi.','hsk2:11-4-3':'Cô ấy kém cô giáo của chúng tôi hai tuổi.',
'hsk2:12-1-2':'Bạn dậy sớm hơn mình một tiếng.','hsk2:12-2-1':'Không ít đâu, hôm nay tôi ăn ngon lắm, cảm ơn chị nhiều.','hsk2:12-2-3':'Thường thôi, vợ tôi nấu ngon hơn tôi.',
'hsk2:12-3-1':'Chắc phải âm 10 độ nhỉ?','hsk2:12-3-2':'Đúng vậy, anh mặc phong phanh quá, chúng ta vào phòng đi.',
'hsk2:12-4-1':'Em trai nhờ mình tìm giúp một căn nhà, giờ nhà nó hơi xa công ty.',
'hsk2:13-1-1':'Xin hỏi, ông Trương có ở đây không?','hsk2:13-1-2':'Ông ấy ra ngoài rồi. Chiều cô quay lại nhé.','hsk2:13-1-3':'Vâng, cảm ơn!',
'hsk2:13-3-1':'Là cô bạn lớp mình, mắt to, rất hay cười ấy.','hsk2:13-3-3':'Đó là bạn trai cũ của cô ấy rồi.',
'hsk2:13-4-0':'Xin hỏi, khách sạn Tân Kinh có xa đây không?','hsk2:13-4-1':'Không xa đâu, đi bộ 20 phút là tới.',
'hsk2:13-4-2':'Anh chỉ giúp tôi đường đi được không?','hsk2:13-4-3':'Từ đây cứ đi thẳng, đến giao lộ phía trước thì rẽ phải.',
'hsk2:14-1-1':'Chưa, nghe nói hay lắm.','hsk2:14-2-1':'Tuy đã đi mấy lần rồi nhưng em vẫn muốn đi chơi nữa.',
'hsk2:14-3-1':'Tuy trời nắng nhưng rất lạnh.','hsk2:14-3-2':'Thế còn đi chạy bộ được không?',
'hsk2:14-4-1':'Mua một lần rồi, đồ ở đây cũng được, chỉ là không rẻ.','hsk2:14-4-3':'Hai trăm tệ cũng được mà, thích thì mua đi.',
'hsk2:15-2-1':'Đúng vậy, cảm ơn mọi người đã giúp đỡ tôi suốt một năm qua!','hsk2:15-2-2':'Hy vọng năm sau công ty chúng ta càng tốt hơn!',
'hsk2:15-3-2':'Đợi nó nửa tiếng rồi đấy!','hsk2:15-3-3':'Nó đến rồi, em nghe thấy tiếng nó rồi.',
'hsk2:15-4-0':'Trời âm u rồi, anh về đây.','hsk2:15-4-1':'Vâng. Sắp mưa rồi, anh đi đường cẩn thận nhé.','hsk2:15-4-3':'Vâng. Tạm biệt anh.',
# ---- 3000 câu giao tiếp (Chặng 2 and Tiếng Trung sinh tồn) ----
'onbu:onbu-2':'Bạn khỏe không?','onbu:onbu-3':'Bố mẹ bạn có khỏe không?','onbu:onbu-4':'Bố mẹ tôi đều rất khỏe.',
'onbu:onbu-51':'Năm nay tôi 20 tuổi.','onbu:onbu-91':'Tôi trả lại bạn 5 tệ.','onbu:onbu-121':'Đây là bánh bao, sủi cảo và mì.',
'onbu:onbu-202':'Chào mừng các bạn đến nhà tôi.','onbu:onbu-235':'Lâu lắm không gặp! Dạo này bạn thế nào?','onbu:onbu-238':'Bạn muốn uống cà phê hay trà?',
'onbu:onbu-285':'Xin hỏi, đến ngân hàng đi đường nào?','onbu:onbu-299':'Chúng ta đi nhà hàng ăn đi.','onbu:onbu-374':'Chúng ta đi taxi đi.',
'onbu:onbu-392':'Bạn đi tàu hỏa hay đi máy bay?','onbu:onbu-393':'Tôi đi máy bay.','onbu:onbu-457':'Ngay trong phòng tôi.',
'onbu:onbu-473':'Mỗi ngày bạn vào học lúc mấy giờ?','onbu:onbu-474':'Mỗi ngày tôi vào học lúc 8 giờ.','onbu:onbu-477':'Mỗi ngày bạn dậy lúc 6 giờ rưỡi hay 7 giờ?',
'onbu:onbu-478':'Mỗi ngày tôi dậy lúc 6 giờ rưỡi.','onbu:onbu-498':'Mỗi ngày bạn đi làm lúc mấy giờ?','onbu:onbu-579':'Hôm nay cô ấy mời tôi đi nhà hàng ăn cơm.',
'onbu:onbu-622':'Xin hỏi, trong túi này có gì?','onbu:onbu-645':'Chúng tôi làm việc từ 8 giờ sáng đến 5 giờ chiều.','onbu:onbu-661':'Tôi muốn đi du lịch nước ngoài.',
'onbu:onbu-690':'Tôi hỏi cô giáo có phải chiều nào cũng có tiết học không.','onbu:onbu-691':'Cô ấy nói không phải chiều nào cũng học, chỉ học thứ Hai, thứ Tư, thứ Sáu.',
'onbu:onbu-704':'Từ 6 giờ rưỡi đến 8 giờ tối, mỗi lần một tiếng rưỡi.','onbu:onbu-707':'Bố mẹ cô ấy vẫn khỏe.',
'onbu:onbu-710':'Cô ấy nói tiếng Trung thế nào?','onbu:onbu-711':'Cô ấy nói tiếng Trung khá tốt.','onbu:onbu-712':'Cô ấy nói tiếng Trung có giỏi không?','onbu:onbu-713':'Cô ấy nói tiếng Trung rất giỏi.',
'onbu:onbu-717':'Tôi nói tiếng Trung không giỏi.','onbu:onbu-727':'Cô ấy học tiếng Trung rất giỏi.','onbu:onbu-737':'Cô ấy viết chữ Hán có nhanh không?','onbu:onbu-738':'Cô ấy viết chữ Hán rất nhanh nhưng không đẹp.',
'onbu:onbu-780':'Tôi đi bệnh viện rồi.','onbu:onbu-833':'Hôm qua tôi đi rồi, hôm nay không muốn đi nữa.','onbu:onbu-882':'Hôm qua mua sách xong tôi về trường luôn.',
'onbu:onbu-883':'Tối nay chúng tôi ăn cơm xong là đi nhảy.','onbu:onbu-897':'Vì cô ấy sắp sang Trung Quốc làm việc nên học tiếng Trung.',
'onbu:onbu-921':'Ngày mai ăn sáng xong tôi sẽ đi tìm cô ấy.','onbu:onbu-925':'Cô ấy uống thuốc xong là đi ngủ.','onbu:onbu-932':'Hôm nay tan học xong cô ấy về nhà nấu cơm cho tôi.',
'onbu:onbu-936':'Ăn sáng xong tôi đến nhà cô giáo học tiếng Trung.','onbu:onbu-938':'Trưa nay tan học xong chúng tôi sẽ đi nhà hàng ăn cơm.',
'onbu:onbu-939':'Tối nay ăn cơm xong bạn làm gì?','onbu:onbu-940':'Tối nay ăn cơm xong tôi xem tivi.','onbu:onbu-982':'Bạn đợi một chút, cô ấy đến ngay.',
'onbu:onbu-1000':'Tối mai ăn tối xong tôi sẽ đến tìm bạn.','onbu:onbu-1008':'Mua đồ xong tôi sẽ về ngay.','onbu:onbu-1036':'Buổi sáng tan học xong cô ấy đến bệnh viện.',
'onbu:onbu-1038':'Mỗi sáng ăn sáng xong bạn làm gì?','onbu:onbu-1048':'Ba ngày sau, tôi đến ở nhà cô ấy.','onbu:onbu-1089':'Tôi đọc nhầm đề rồi.',
'onbu:onbu-1135':'Chỗ quần áo này bạn giặt xong chưa?','onbu:onbu-1168':'Cho tôi xem sách tiếng Trung của bạn được không?','onbu:onbu-1180':'Tôi bơi cả buổi sáng.',
'onbu:onbu-1208':'Cô ấy ngủ được bao lâu rồi?','onbu:onbu-1209':'Cô ấy ngủ được hai tiếng rồi.','onbu:onbu-1216':'Bạn dạy tiếng Trung được mấy năm rồi?','onbu:onbu-1217':'Tôi dạy được chín năm rồi.',
'onbu:onbu-1233':'Tôi đá bóng cả buổi chiều.','onbu:onbu-1244':'Bạn đi khám bệnh mất bao lâu?','onbu:onbu-1245':'Tôi khám mất cả buổi sáng.',
'onbu:onbu-1248':'Bạn lên mạng bao lâu rồi?','onbu:onbu-1249':'Tôi lên mạng một tiếng rồi.','onbu:onbu-1282':'Tôi học tiếng Trung đã được mấy năm rồi.',
'onbu:onbu-1294':'Ngày nào bạn cũng lên mạng à?','onbu:onbu-1295':'Ngày nào tôi cũng lên mạng.','onbu:onbu-1304':'Bạn học tiếng Trung được bao lâu rồi?',
'onbu:onbu-1358':'Từ đây đi về phía kia.','onbu:onbu-1359':'Tôi muốn đi về phía kia.','onbu:onbu-1370':'Chỗ bạn ở có xa đây không?','onbu:onbu-1371':'Mỗi ngày bạn đến trường bằng gì?',
'onbu:onbu-1403':'Tôi muốn mua hai vé.','onbu:onbu-1409':'Tôi đổi xe ở đâu?','onbu:onbu-1431':'Cửa có đang mở không?','onbu:onbu-1440':'Bạn muốn mua vé ngày nào?',
'onbu:onbu-1455':'Mỗi ngày bạn làm việc từ mấy giờ đến mấy giờ?','onbu:onbu-1459':'Bạn mau đi tìm khách sạn để ở đi.','onbu:onbu-1486':'Chúng tôi đi được chưa?','onbu:onbu-1487':'Các bạn đi được rồi.',
'onbu:onbu-1496':'Tôi đã từng học tiếng Trung.','onbu:onbu-1500':'Tôi từng ăn ở quán đó rồi.','onbu:onbu-1533':'Vào học rồi, các bạn vào nhanh đi.','onbu:onbu-1548':'Chúng ta đến sân bay bằng gì đây?',
'onbu:onbu-1567':'Bạn đợi thêm chút đi, cô ấy sắp tới rồi.','onbu:onbu-1568':'Cơm sắp xong rồi, các bạn đợi thêm chút nhé.','onbu:onbu-1589':'Cảm ơn bạn đã đến đón tôi.',
'onbu:onbu-1594':'Tàu sắp chạy rồi, chúng ta lên thôi.','onbu:onbu-1600':'Buổi sáng từ 8 đến 10 giờ chúng ta học tiếng Trung.','onbu:onbu-1728':'8 giờ mới vào học mà 7 giờ cô ấy đã đến rồi.',
'onbu:onbu-1732':'Bạn xuống dưới này nhanh lên.','onbu:onbu-1733':'Vào học rồi, cô giáo đã vào lớp.','onbu:onbu-1746':'Xin lỗi, để bạn đợi lâu rồi.','onbu:onbu-1751':'Tôi tưởng bạn không đến nữa.',
'onbu:onbu-1761':'Cô giáo đến rồi, chúng ta vào lớp nhanh lên.','onbu:onbu-1762':'Muộn lắm rồi, chúng ta mau về nhà thôi.','onbu:onbu-1768':'Cô ấy nhờ tôi nhắn bạn là ngày mai đến nhà cô giáo.',
'onbu:onbu-1771':'Phim này các bạn đều xem rồi, đúng không?','onbu:onbu-1780':'Tôi nghĩ có lẽ là do thời tiết xấu.','onbu:onbu-1806':'Tôi thấy bộ quần áo này đắt hơn bộ kia nhiều.',
'onbu:onbu-1807':'Phòng học này rộng hơn phòng kia nhiều.','onbu:onbu-1832':'Tôi thấy quyển sách này hay hơn quyển kia.','onbu:onbu-1834':'Cái này không đắt bằng cái kia.',
'onbu:onbu-1846':'Tàu hỏa không nhanh bằng máy bay.','onbu:onbu-1875':'Chiếc điện thoại này đắt hơn chiếc kia nhiều.','onbu:onbu-2047':'Tôi mua một bộ quần áo ở cửa hàng về.',
'onbu:onbu-2064':'Cái này thú vị quá.','onbu:onbu-2171':'Sách tiếng Trung của tôi bị cô ấy lấy mất rồi.','onbu:onbu-2224':'Đã mấy hôm rồi tôi không thấy cô ấy đi học.',
'onbu:onbu-2261':'Tôi đọc hiểu được.','onbu:onbu-2266':'Tôi nghe hiểu được.','onbu:onbu-2277':'Phòng học này nhỏ quá, không đủ chỗ ngồi.',
'onbu:onbu-2309':'Có tìm được cuốn sách tiếng Trung tôi cần không?','onbu:onbu-2323':'Nhiều món quá, một mình tôi ăn không hết.','onbu:onbu-2325':'Nhiều đồ quá, một mình tôi không mang hết được.',
'onbu:onbu-2330':'Phòng học này nhỏ quá, không đủ chỗ cho nhiều người như thế.','onbu:onbu-2358':'Từ đây không ra được, chúng ta đi cửa kia đi.','onbu:onbu-2417':'Phía trước đông người quá, tôi không lái qua được.',
'onbu:onbu-2421':'Tôi không lấy xuống được.','onbu:onbu-2424':'Bạn còn đi nổi không?','onbu:onbu-2425':'Tôi mệt quá, đi hết nổi rồi.','onbu:onbu-2428':'Bạn còn chạy nổi không?',
'onbu:onbu-2429':'Tôi chạy lâu lắm rồi, chạy hết nổi rồi.','onbu:onbu-2432':'Bạn còn lái nổi không?','onbu:onbu-2459':'Chúng ta nghỉ một lát đi, tôi đi hết nổi rồi.',
'onbu:onbu-2463':'Xin lỗi, tôi đọc không hiểu tiếng Trung.','onbu:onbu-2634':'Chỗ nào vui thì đi chỗ đó.','onbu:onbu-2675':'Đi với ai cũng được.','onbu:onbu-2685':'Chỗ nào vui thì tôi đi chỗ đó.',
'onbu:onbu-2689':'Cô ấy vừa nhảy vừa hát.','onbu:onbu-2733':'Ở đây có món gì ngon?','onbu:onbu-2734':'Quán có món gì ngon thì chúng tôi ăn món đó.',
'onbu:onbu-2793':'Vì tôi không được khỏe nên không thể đến lớp.','onbu:onbu-2834':'Bạn đọc cuốn sách này chưa?','onbu:onbu-2899':'Chỗ sách này bạn đọc xong mấy quyển rồi?',
}

def load(p): return json.loads((ROOT / p).read_text())
source = {}
for b in (1, 2):
    for l in load(f'data/hsk{b}_textbook.json')['lessons']:
        for t in l['texts']:
            for k, x in enumerate(t['lines']):
                if x['vi']: source[f"hsk{b}:{l['lesson']}-{t['n']}-{k}"] = x['vi']
        if b == 1:
            for s in l.get('sections', []):
                if s['kind'] == 'classroom':
                    for k, it in enumerate(s['items']): source[f"class:{l['lesson']}-{k}"] = it['vi']
for f in ('data/stage2_phrases.json', 'data/daily_conversation.json'):
    for i in load(f)['items']: source[f"onbu:{i['id']}"] = i['vi']

out = {}
for key, vi in source.items():
    if key.startswith('onbu:'):
        new = vi
        for pat, rep in RULES: new = re.sub(pat, rep, new)
        if new != vi: out[key] = new
for key, vi in MANUAL.items():
    assert key in source, f'unknown sentence {key}'
    if vi != source[key]: out[key] = vi
out = dict(sorted(out.items(), key=lambda kv: (kv[0].split(':')[0], [int(n) if n.isdigit() else n for n in re.split(r'[-:]', kv[0].split(':', 1)[1].replace('onbu', ''))])))
(ROOT / 'data/vi_smooth.json').write_text(json.dumps({
    'meta': {'title': 'Bản dịch tiếng Việt đã chỉnh cho tự nhiên', 'updatedAt': '2026-12-28',
             'note': 'Chỉ thay phần tiếng Việt; chữ Hán và Pinyin giữ nguyên. App giữ bản dịch gốc của sách (viSource). Tạo bởi references/10-ban-dich/build_vi_smooth.py.',
             'scope': 'GTC HSK 1, HSK 2 (bài khóa, 课堂用语, nghĩa từ mới) và "3000 câu giao tiếp" (Chặng 2, câu giao tiếp hằng ngày). words: khóa "chữ Hán|nghĩa sách in".'},
    'items': out,
    'words': WORDS}, ensure_ascii=False, indent=1) + '\n')
by = {}
for k in out: by[k.split(':')[0]] = by.get(k.split(':')[0], 0) + 1
print(len(out), by, 'manual', len(MANUAL), 'words', len(WORDS))
