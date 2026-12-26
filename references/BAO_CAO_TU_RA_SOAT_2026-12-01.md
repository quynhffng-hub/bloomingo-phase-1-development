# Báo cáo tự rà soát nội dung — thay cho bước giáo viên duyệt

> **Ngày:** 01/12/2026 · **Áp dụng cho:** 49 mục gắn nhãn cam trong `NHAT_KY_HIEU_DINH_2026-12-01.md`, và mọi nội dung đưa vào `data/*.json`.
> **Tài liệu gốc và bản sao:** giữ nguyên, không chỉnh sửa (4 file `.docx`, `_ban_sao_truoc_hieu_dinh/`). Bản gốc của `data/*.json` được lưu tại `data/_ban_sao_truoc_cap_nhat_2026-12-01/`.

---

## 1. Quy trình và tiêu chí

| Phân loại | Tiêu chí | Xử lý |
|---|---|---|
| ✅ **Đủ căn cứ** | Có trong tài liệu tham khảo của bạn, **hoặc** là hệ quả trực tiếp của dữ liệu có trong tài liệu (ví dụ: ghép số theo quy tắc đã nêu, cách viết thấy rõ ở nhiều ví dụ); **và** không mâu thuẫn với bất kỳ tài liệu nào khác hay dữ liệu dự án | Đưa vào `data/*.json` |
| 🟡 **Cần bổ sung nguồn** | Nội dung do Claude viết thêm hoặc diễn giải (mô tả khẩu hình, ví dụ mới, nghĩa mới, quy tắc tự khái quát) — không có dấu hiệu sai nhưng không có nguồn xác nhận | Giữ trong tài liệu `.docx`, **không** đưa vào dữ liệu website |
| 🔴 **Có nghi vấn** | Các nguồn mâu thuẫn nhau, hoặc chưa chắc đúng sai | **Không** đưa vào bài học |

**Giới hạn cần nói rõ:**
- "Đủ căn cứ" ở đây là **căn cứ nội bộ**: dựa trên tài liệu bạn cung cấp. Bản thân các tài liệu đó là nguồn thứ cấp (một phần trích từ trang web như study4.com, tiengtrungcamxu.com, prepedu.com…).
- Báo cáo này **chưa đối chiếu với văn bản chuẩn bên ngoài** và **không tạo thêm nguồn nào**. Trong dữ liệu, trạng thái được ghi là `verified-internal`, không ghi là "đã chuẩn hoá".
- Tiêu chí được áp dụng cả với nội dung **ngoài** 49 mục khi đưa vào dữ liệu (xem mục 4).

---

## 2. Kết quả phân loại 49 mục

**Tổng quan:** 1 mục đủ căn cứ toàn phần · 11 mục tách thành nhiều phần · 30 mục cần bổ sung nguồn · 7 mục có nghi vấn.

| # | Mục (theo nhật ký) | Phân loại | Lý do | Vào dữ liệu web? |
|---|---|---|---|---|
| 1 | Pinyin · ghi chú thiếu bảng tổ hợp hợp lệ | 🟡 | Chưa có nguồn cho bảng tổ hợp | Không |
| 2 | Pinyin · lưu ý "cách đọc mô phỏng chỉ là gần đúng" | ✅ | Nhận định thận trọng, không đưa thêm kiến thức | Không cần (dữ liệu không chứa cách đọc mô phỏng) |
| 3 | Pinyin · d: "khoé miệng hơi kéo sang hai bên" | 🟡 | Diễn đạt lại của Claude về khẩu hình | Không |
| 4 | Pinyin · n: như trên | 🟡 | Như trên | Không |
| 5 | Pinyin · h: "âm xát, ma sát ở cuống lưỡi" | 🟡 | Mô tả ngữ âm do Claude viết | Không |
| 6 | Pinyin · s: hướng dẫn viết lại | 🟡 | Phần "s không đi với ü/i…" có trong nguồn, nhưng mô tả khẩu hình là của Claude | Không |
| 7 | Pinyin · j: khẩu hình | 🟡 | Diễn đạt lại | Không |
| 8 | Pinyin · q: khẩu hình | 🟡 | Diễn đạt lại | Không |
| 9 | Pinyin · sh: "hơi đi ra đều…" | 🟡 | Mô tả ngữ âm do Claude viết | Không |
| 10 | Pinyin · r: "âm hữu thanh…" | 🟡 | Mô tả ngữ âm do Claude viết | Không |
| 11 | Thanh điệu · 麻 má | 🟡 | Chữ Hán do Claude gán cho "má (gai, vừng)"; không có trong nguồn | Không (thanh 2 để trống ví dụ) |
| 12 | Thanh điệu · 骂 mà | 🟡 | Như trên | Không (thanh 4 để trống ví dụ) |
| 13 | Thanh điệu · chữ Hán cho thanh nhẹ "ma" | 🟡 | Chưa có chữ trong nguồn | Không |
| 14 | Thanh điệu · nghĩa của 麻 | 🟡 | Đi kèm mục 11 | Không |
| 15 | Thanh điệu · cao độ thanh nhẹ phụ thuộc thanh trước | 🟡 | Kiến thức Claude bổ sung | Không |
| 16 | Thanh điệu · 3+2+3: âm đầu đọc nửa thanh 3 | 🟡 | Kiến thức Claude bổ sung | Không (phần "2+2+3 hoặc 3+2+3" của nguồn thì có) |
| 17 | Thanh điệu · 一个 "yí ge" | 🔴 | Nguồn mâu thuẫn: tài liệu Thanh điệu ghi *yígè*, ảnh tài liệu Số đếm ghi *yī ge* | Không |
| 18 | Thanh điệu · ghi chú thanh gốc / biến điệu | ✅ + 🟡 | ✅ thanh gốc 一 = yī, 不 = bù (nguồn nêu rõ); 🟡 nhận định "từ điển ghi thanh gốc, biến điệu thanh 3 không ghi" | ✅ phần: dữ liệu ghi `pinyinCitation` và `pinyinSpoken` |
| 19 | Thanh điệu · quy tắc nửa thanh 3 | 🟡 | Kiến thức Claude bổ sung | Không |
| 20 | Số đếm · quy tắc 二 / 两 | ✅ + 🟡 | ✅ "两 trước lượng từ" (两本书, 两岁, 两点); 🟡 phần khái quát (二百/两百, vị trí chữ số…) do Claude viết | ✅ phần |
| 21 | Số đếm · ghi chú 一 trong số | ✅ + 🔴 | ✅ 一百 yìbǎi, 一万 yíwàn, 一亿 yíyì (nguồn ghi); 一 giữ yī khi đọc chữ số, đứng cuối, số thứ tự (三点一四, 二分之一, 第一); 🔴 一个 | ✅ phần |
| 22 | Số đếm · sānyuè (bảng ngày tháng) | 🟡 | Cách viết liền tên tháng chưa có nguồn | Không (chỉ đưa cấu trúc 年/月/日/号) |
| 23 | Số đếm · shíyuè | 🟡 | Như trên | Không |
| 24 | Số đếm · shí'èryuè | 🟡 | Như trên | Không |
| 25 | Số đếm · ví dụ 我出生于… | 🟡 | Như trên | Không |
| 26 | Số đếm · ghi chú số phòng / số nhà | 🟡 | Khái quát do Claude viết | Không (các dòng bảng thì có) |
| 27 | Số đếm · bảng số thập phân | ✅ + 🔴 | ✅ 0,2 / 3,14 / 12,08; 🔴 1,5 "yī diǎn wǔ" (chưa rõ 一 có biến điệu không) | ✅ phần |
| 28 | Chữ Hán · bảng 8 nét cơ bản | ✅ + 🟡 | ✅ 8 nét và ví dụ (từ ảnh, khớp chéo với các tài liệu khác); 🟡 ghi chú về tên "Bát pháp" | ✅ phần |
| 29 | Chữ Hán · 权 "quyền" | 🟡 | Nghĩa do Claude đề xuất (nguồn ghi "quả cân") | Không (bỏ ví dụ 权) |
| 30 | Chữ Hán · 建 "xây dựng" | 🟡 | Như trên (nguồn ghi "kiến trúc") | Không (bỏ ví dụ 建) |
| 31 | Chữ Hán · 乙 "Ất (thiên can)" | 🟡 | Như trên (nguồn ghi "họ Ất") | Không (bỏ ví dụ 乙) |
| 32 | Chữ Hán · 丐 có nét 竖折折钩? | 🔴 | Chưa chắc chắn | Không |
| 33 | Chữ Hán · 四 西 要 (nét 竖弯) | ✅ + 🟡 | ✅ 四 sì "bốn" (Số đếm), 要 yào "cần, muốn" (thẻ bộ thủ); 🟡 西 "phía tây" (không có trong nguồn) | ✅ phần |
| 34 | Chữ Hán · 你 了 冗 (nét 横钩) | ✅ + 🔴 + 🟡 | ✅ 你 nǐ "bạn"; 🔴 了; 🟡 nghĩa 冗 | ✅ phần (chỉ 你) |
| 35 | Chữ Hán · 了 thuộc 横钩 hay 横撇 | 🔴 | Tên nét không thống nhất giữa các tài liệu | Không |
| 36 | Chữ Hán · bảng quy tắc viết bổ sung | ✅ + 🔴 + 🟡 | ✅ 7 quy tắc và 7 quy tắc bổ sung; 🔴 nhãn của 风 (ảnh và bản sửa khác nhau); 🟡 thêm 廴 (建) | ✅ phần |
| 37 | Chữ Hán · 20 bộ thủ cấp 1 | ✅ + 🟡 + 🔴 | ✅ bộ thủ, nghĩa, ví dụ lấy từ thẻ; 🟡 热, ghi chú 月–肉; 🔴 Pinyin của 艹 (ảnh ghi "zǎo") | ✅ phần (艹 để trống Pinyin) |
| 38 | Chữ Hán · bảng 57 thẻ | ✅ + 🟡 + 🔴 | Phần lớn lấy từ thẻ; các điểm 🟡/🔴 liệt kê ở mục 39–46 | Chỉ 20 bộ cấp 1 (37 bộ còn lại ngoài phạm vi người mới) |
| 39 | Thẻ 8 · 岛 dǎo | 🟡 | Ví dụ mới | Không |
| 40 | Thẻ 13 · 热 rè | 🟡 | Ví dụ mới | Không |
| 41 | Thẻ 20 · niú; 物 wù | ✅ + 🟡 | ✅ niú (cách đặt dấu của iu thấy rõ ở liù, jiǔ trong nguồn); 🟡 物 là ví dụ mới | Không (bộ 牛 không thuộc cấp 1) |
| 42 | Thẻ 29 · 跄 qiàng | 🔴 | Mâu thuẫn với nguồn (nguồn ghi qiāng, nghĩa khác) | Không |
| 43 | Thẻ 38 · 闷 mèn / mēn | 🔴 | Âm đọc và nghĩa trong nguồn không khớp | Không |
| 44 | Thẻ 40 · 幸 xìng | 🔴 | Mâu thuẫn với nguồn ("hạnh phúc" và "may mắn") | Không |
| 45 | Thẻ 42 · 厂 hǎn/chǎng; 厌 | 🔴 | Mâu thuẫn với nguồn | Không |
| 46 | Thẻ 53 · bỏ giải thích dân gian về 羊 | 🟡 | Việc bỏ đi là thận trọng; nhận định "羊 đổi dạng khi ở trên" chưa có nguồn | Không |
| 47 | Cấu tạo chữ · 201 bộ | 🟡 | Con số do Claude bổ sung | Không (chỉ ghi 214 bộ như nguồn) |
| 48 | Cấu tạo chữ · ví dụ hình thanh 妈 河 | 🟡 | Ví dụ và phân tích do Claude viết | Không (hình thanh chỉ có định nghĩa) |
| 49 | Cấu tạo chữ · giải thích chữ 本 | 🟡 | Diễn giải của Claude | Không (giữ 本 "gốc" như nguồn) |

---

## 3. Nội dung đã đưa vào dữ liệu website (`data/*.json`)

Mọi mục đều có trường `sources` (file và trang của tài liệu tham khảo) và trạng thái `verified-internal`.

### `data/pinyin_initials_finals.json` (cập nhật)
- **21 thanh mẫu**, chia 6 nhóm theo tài liệu. Có cờ bật hơi cho 6 cặp b–p, d–t, g–k, z–c, zh–ch, j–q.
  - Mỗi thanh mẫu có một ví dụ Hán tự – Pinyin – nghĩa lấy từ tài liệu (八 bā, 他 tā, 好 hǎo…).
  - Đã thay ví dụ cũ "lǎi" (đáng ngờ) bằng 六 liù.
- **36 vận mẫu** (6 đơn, 13 kép, 16 mũi, 1 uốn lưỡi), kèm cách viết tắt iou → iu, uei → ui, uen → un.
- **5 quy tắc viết:**
  - i → y
  - u → w
  - ü: bỏ hai chấm sau j, q, x; giữ hai chấm sau n, l; viết yu khi đứng đầu âm tiết
  - viết tắt iu, ui, un
  - chữ i sau z, c, s, zh, ch, sh, r
- **5 thanh điệu:** đường nét 55, 35, 214, 51 và mô tả. Chỉ thanh 1 (妈 mā) và thanh 3 (马 mǎ) có ví dụ; thanh 2, thanh 4 và thanh nhẹ để trống ví dụ.
- **6 quy tắc biến điệu, 18 ví dụ:** mỗi ví dụ ghi cả thanh gốc và cách đọc thực tế. Nghĩa tiếng Việt để trống vì tài liệu không có.

### `data/numbers_zh_vi.json` (cập nhật)
- **Số 0–99:** 0–10 lấy nguyên văn từ tài liệu; 11–99 ghép theo quy tắc trong tài liệu, có cờ `derivedByRule`.
- **Đơn vị lớn:** 百, 千, 万 = vạn (mười nghìn), 亿 = **trăm triệu**.
- **Ví dụ số lớn:** 一百 yìbǎi, 一百零五, 两百, 两千零二十六, 一万 yíwàn, 一亿 yíyì.
- **9 quy tắc:** ghép số, số 0, nhóm 4 chữ số, 两 trước lượng từ, đọc từng chữ số với 幺 yāo, đọc năm từng chữ số.
- **Ứng dụng:**
  - giờ (5 ví dụ), tuổi (5 ví dụ và 2 câu hội thoại), số lượng (4 ví dụ), số phòng / số nhà (3 ví dụ)
  - tiền: 5 đơn vị và 10 ví dụ giá
  - số thập phân (3), phân số (4), phần trăm (4), số thứ tự (5)
  - cấu trúc ngày tháng (年/月/日/号)

### `data/hanzi_foundations.json` (file mới)
- **8 nét cơ bản**, có tên Hán, Pinyin tên nét, cách viết và ví dụ.
- **23 nét phát sinh** với các ví dụ trong tài liệu. Chữ ít gặp được đánh dấu `advanced`.
- **7 quy tắc thứ tự viết** và **7 quy tắc bổ sung**.
- **20 bộ thủ cấp 1**, có dạng biến thể, nghĩa và ví dụ lấy từ thẻ.
  - Ví dụ được ghi là chữ **chứa** thành phần đó; không khẳng định đó là bộ dùng để tra từ điển.
- **Cấu tạo chữ:** 3 cấp độ, 4 kiểu bố cục và 6 phép lục thư (chuyển chú, giả tá đánh dấu `advanced`).

### Không thay đổi
- `data/hsk1_sample.json`: thuộc bộ tài liệu dự án ban đầu, ngoài phạm vi 4 tài liệu tham khảo.

### Kiểm tra tự động
Thêm `src/data/content/foundations.ts` (schema Zod, kiểm tra khi nạp) và `foundations.test.ts` với 13 test:
- Dữ liệu đúng schema.
- Không còn nhãn chờ duyệt trong dữ liệu.
- Không có chữ phồn thể nằm trong danh sách kiểm tra.
- **Mỗi chữ đơn chỉ có một cách đọc trên cả 3 file.**
- Từ ghép khớp với cách đọc của từng chữ.
- Hán tự của số 0–99 khớp quy tắc ghép.
- 亿 = trăm triệu.
- Các ví dụ đang chờ xác minh không có mặt.

Đã thử cố ý đưa một lỗi Pinyin vào dữ liệu: test phát hiện được, sau đó dữ liệu đã được khôi phục nguyên trạng.

### Trạng thái trên giao diện
Dữ liệu đã sẵn sàng và được kiểm tra, nhưng **chưa hiển thị trên giao diện**. Các trang mô-đun Học tập vẫn ghi "Sắp ra mắt", vì trình học bài và nội dung bài học thuộc cột mốc 3. Không có nội dung chưa kiểm chứng nào xuất hiện trên website.

---

## 4. Nội dung còn chờ xác minh (không có trong dữ liệu website)

### 4.1 Từ 49 mục
Gồm 30 mục 🟡, 7 mục 🔴, và các phần 🟡/🔴 của 11 mục tách (xem bảng mục 2).

### 4.2 Ngoài 49 mục, cũng bị loại theo cùng tiêu chí
| Nội dung | Phân loại | Lý do |
|---|---|---|
| Toàn bộ cách đọc mô phỏng bằng tiếng Việt ("pua", "tưa", "trư", "chi"…) và mô tả khẩu hình gốc | 🟡 | Không kiểm chứng được nếu không có audio chuẩn hoặc nguồn ngữ âm |
| Pinyin của bộ 艹 | 🔴 | Ảnh ghi "zǎo"; bản hiệu đính sửa thành "cǎo" nhưng không có nguồn thứ hai trong bộ tài liệu |
| Các sửa lỗi chỉ dựa vào hiểu biết của Claude: 律 lǜ (ảnh: wàng), 帚 zhǒu (ảnh: hǒu), 田野 tiányě (ảnh: tián jìng), 言语 "lời nói" | 🔴 | Mâu thuẫn với ảnh nguồn, chưa có nguồn thứ hai — không thuộc bộ cấp 1 nên chưa cần dùng |
| Quy tắc vị trí dấu thanh, quy tắc dấu cách âm, cách viết yao / yun | 🟡 | Quy tắc do Claude khái quát. Các ví dụ có dấu ' (十二 shí'èr, 第二 dì'èr) vẫn có trong dữ liệu vì nguồn viết như vậy |
| Nghĩa tiếng Việt của các ví dụ biến điệu (不要, 一样…) | 🟡 | Tài liệu nguồn không có |
| 37 bộ thủ ngoài cấp 1 | — | Không phải vấn đề độ chính xác: ngoài phạm vi người mới. Sẽ rà soát khi mở rộng |
| Nhãn "Cần GV xác nhận" trong 4 file `.docx` | — | Giữ nguyên theo yêu cầu (không sửa tài liệu gốc). Tình trạng thực tế của từng mục xem báo cáo này |

---

## 5. Đề xuất để chuyển mục 🟡/🔴 sang ✅ mà không cần giáo viên

1. **Đối chiếu nguồn chuẩn có thật:** tra từng mục trong từ điển hoặc văn bản chuẩn (ví dụ 《现代汉语词典》, quy tắc chính tả Pinyin GB/T 16159, bảng bộ thủ GF 0011-2009), ghi rõ tên nguồn và mục tra. Mỗi mục chỉ được chuyển trạng thái khi có trích dẫn kiểm tra được.
2. **Audio chuẩn có giấy phép** cho phần phát âm. Khi có, các mô tả khẩu hình sẽ chỉ là phần hỗ trợ.
3. Giữ nguyên quy trình này: dữ liệu chỉ nhận mục có `sources`; test tự động chặn nhãn chờ duyệt và chặn các cách đọc mâu thuẫn.
