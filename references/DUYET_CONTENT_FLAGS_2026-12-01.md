# Danh sách duyệt — 21 mục trong `data/content_flags.json`

> **Ngày:** 01/12/2026 · **Trạng thái:** chờ bạn duyệt. Chưa sửa file dữ liệu, chưa xoá cảnh báo, không đụng tới file `.docx`.
> **Nguồn đã đối chiếu:**
> - **[P] Pinyin**, **[T] Thanh điệu**, **[N] Số đếm**, **[H] Chữ Hán** — 4 tài liệu trong `references/` (bản v2, 01/12). Số trang theo bản chuyển sang PDF.
> - **[DA]** dữ liệu dự án ban đầu (`data/_ban_sao_truoc_cap_nhat_2026-12-01/`) và **[DOC]** tài liệu dự án `docs/`.

**Kết luận mỗi mục** (dòng cuối của mục):
- ✅ **Đủ căn cứ để sửa:** có bằng chứng ngay trong tài liệu nguồn.
- 🔀 **Cần bạn chọn:** các nguồn mâu thuẫn, mỗi phương án đều có căn cứ.
- 📚 **Cần bổ sung nguồn:** tài liệu hiện có không đủ để xác minh. Phần "đề xuất" chỉ để tham khảo khi đi tìm nguồn, **không** phải nội dung đã xác minh.

**Loại lỗi:** Kiến thức · Pinyin · Thanh điệu · Nghĩa tiếng Việt · Ví dụ · Âm thanh/phát âm.

**Lỗi âm thanh (audio):** không có mục nào, vì dự án **chưa có file audio**. Mục số 1 là lỗi *mô tả cách phát âm* bằng chữ, được xếp vào nhóm Âm thanh/phát âm.

---

## A. PINYIN — bài học Thanh mẫu (s0-u2)

### 1. `P-s-guide` — Hướng dẫn phát âm thanh mẫu **s**
- **Loại lỗi:** Âm thanh/phát âm (mô tả cách đọc).
- **Bài học và vị trí:** *Thanh mẫu nhóm 3–4* (s0-u2-l2) · thẻ học "s", mục "Hướng dẫn". Hiện bị ẩn: `content.ts` chỉ hiện "Hướng dẫn" khi `guideVi` có giá trị. Câu hỏi không dùng trường này. Dữ liệu: `pinyin_initials_finals.json` → `initials[s].guideVi = null`. Nguồn: [P] tr.3–4, nhóm thanh mẫu 4, dòng s.
- **Nội dung hiện tại (nguồn):** "Đọc âm này nhẹ nhàng, thẳng lưỡi và từ từ và giống với tiếng Việt → **[xi]**. Nếu lưỡi đã đụng vào mặt trong của hàm răng dưới thì đã phát âm đúng. → Âm "s" phát âm khác với "x" ở việc các nguyên âm đi với "s" sẽ không bao giờ đi với "x"."
- **Vấn đề:**
  - (a) Hướng dẫn ghi "→ [xi]", mâu thuẫn với cột "Phát âm cụ thể" cùng dòng là "[xư]".
  - (b) Câu "Nếu lưỡi đã đụng vào mặt trong của hàm răng dưới…" trùng nguyên văn với dòng **x** (nhóm 6).
- **Đề xuất sửa:**
  - (a) "→ [xi]" thành "→ **[xư]**".
  - (b) Tạm bỏ câu trùng cho tới khi có mô tả khẩu hình riêng của s. Phần còn lại giữ nguyên.
- **Căn cứ:**
  - (a) Cột "Phát âm cụ thể" của chính dòng s ghi "[xư]". [P] tr.5, Quy tắc 3 ghi: "Số 4 四 Sì đọc giống 'sư'".
  - (b) So sánh văn bản với dòng x ở [P] tr.5.
  - Riêng khẩu hình đúng của s thì tài liệu không mô tả.
- **Kết luận:** ✅ phần (a). 📚 phần (b): cần nguồn mô tả khẩu hình của s.

### 2. `P-j-group` — Tên nhóm của **j**
### 3. `P-q-group` — Tên nhóm của **q**
### 4. `P-x-group` — Tên nhóm của **x**
*(Ba mục cùng một vấn đề.)*
- **Loại lỗi:** Kiến thức (phân loại thanh mẫu).
- **Bài học và vị trí:** *Thanh mẫu nhóm 5–6* (s0-u2-l3).
  - Thẻ học j, q, x và bảng tổng quan "Các nhóm thanh mẫu trong bài" hiện chỉ ghi **"Nhóm 6"**, đã ẩn tên nhóm (`content.ts` bỏ tên khi có flag kết thúc bằng `-group`).
  - Câu hỏi `initial-group` dùng nhãn "Nhóm 6 (j, q, x)", không dùng tên nên không bị ảnh hưởng.
  - Dữ liệu: `initials[j|q|x].groupVi`. Nguồn: [P] tr.4, tiêu đề "Nhóm thanh mẫu 6".
- **Nội dung hiện tại:** "Nhóm âm đầu lưỡi giữa (âm vòm)".
- **Vấn đề:**
  - Nhóm 2 (d, t, n, l) cũng mang tên "Nhóm âm đầu lưỡi", nên hai nhóm có tên gần như trùng nhau.
  - [DA] ghi j, q, x là "Âm **mặt lưỡi** trước" (`hintVi`).
- **Đề xuất sửa** (chọn một):
  - **Phương án A:** "Nhóm âm **mặt lưỡi** (âm vòm)". Căn cứ: [DA] và mô tả "giữ lưỡi phẳng" ở dòng j trong [P].
  - **Phương án B:** giữ tên của [P] và đổi tên nhóm 2 cho khỏi trùng. Tuy nhiên chưa có nguồn cho tên mới của nhóm 2.
- **Căn cứ:** [P] tr.4 (tên nhóm và mô tả j "giữ lưỡi phẳng"); [DA] `pinyin_initials_finals.json` (j, q, x: "Âm mặt lưỡi trước").
- **Kết luận:** 🔀 Cần bạn chọn. Phương án A có hai căn cứ trong nguồn hiện có.

---

## B. THANH ĐIỆU — bài học *Bốn thanh điệu và thanh nhẹ* (s0-u4-l1) và *Biến điệu* (s0-u5-l1)

### 5. `T-2-hanzi` — Ví dụ thanh 2 thiếu chữ Hán
- **Loại lỗi:** Ví dụ (thiếu chữ Hán).
- **Bài học và vị trí:** s0-u4-l1 · thẻ "Thanh 2 (âm thăng)". Phần ví dụ bị ẩn vì `usableExamples()` đòi có chữ Hán. Câu hỏi `tone-mark` và `tone-contour` không dùng ví dụ. Dữ liệu: `tones[2].example`. Nguồn: [T] tr.1, bảng thanh điệu.
- **Nội dung hiện tại:** chữ Hán: *(trống)* · Pinyin: **má** · nghĩa: **gai, vừng**.
- **Vấn đề:** docs/08 yêu cầu chữ Hán, Pinyin và nghĩa đi cùng nhau, nhưng nguồn không ghi chữ Hán.
- **Đề xuất (tham khảo):** 麻 má — gai, vừng. Bạn đã cho phép bổ sung chữ này ở Q7, nhưng kèm điều kiện phải rà soát.
- **Căn cứ:** không tài liệu nào trong bộ nguồn có chữ 麻.
- **Kết luận:** 📚 Cần bổ sung nguồn cho chữ 麻 (âm má, nghĩa gai/vừng).

### 6. `T-4-hanzi` — Ví dụ thanh 4 thiếu chữ Hán
- **Loại lỗi:** Ví dụ (thiếu chữ Hán).
- **Bài học và vị trí:** s0-u4-l1 · thẻ "Thanh 4 (âm giáng)", phần ví dụ bị ẩn. Dữ liệu: `tones[4].example`. Nguồn: [T] tr.1.
- **Nội dung hiện tại:** chữ Hán: *(trống)* · Pinyin: **mà** · nghĩa: **mắng**.
- **Vấn đề:** như mục 5.
- **Đề xuất (tham khảo):** 骂 mà — mắng (đã nêu ở Q7).
- **Căn cứ:** không tài liệu nào trong bộ nguồn có chữ 骂.
- **Kết luận:** 📚 Cần bổ sung nguồn cho chữ 骂.

### 7. `T-neutral-hanzi` — Ví dụ thanh nhẹ thiếu chữ Hán
- **Loại lỗi:** Ví dụ (thiếu chữ Hán).
- **Bài học và vị trí:** s0-u4-l1 · thẻ "Thanh nhẹ", phần ví dụ bị ẩn. Dữ liệu: `tones[neutral].example`. Nguồn: [T] tr.1.
- **Nội dung hiện tại:** chữ Hán: *(trống)* · Pinyin: **ma** · nghĩa: **trợ từ nghi vấn**.
- **Vấn đề:** như mục 5.
- **Đề xuất sửa:** **吗 ma — trợ từ nghi vấn**.
- **Căn cứ:**
  - [DA] `hsk1_sample.json` (mục v005) có câu 你好吗？ — "Nǐ hǎo **ma**?" — "Bạn khỏe không?": chữ 吗 đọc *ma* và dùng để hỏi.
  - [DOC] `docs/03_CURRICULUM.md` liệt kê 吗 trong ngữ pháp Chặng 1.
- **Kết luận:** ✅ Đủ căn cứ trong dữ liệu dự án. Lưu ý: căn cứ này là bộ tài liệu dự án ban đầu, không phải 4 tài liệu trong `references/`.

### 8. `T-yige` — Cách ghi Pinyin của 一个
- **Loại lỗi:** Thanh điệu (biến điệu của 一 và thanh của 个).
- **Bài học và vị trí:**
  - *Biến điệu: thanh 3, 不 và 一* (s0-u5-l1): ví dụ 一个 đã bị loại khỏi `toneSandhi`.
  - `numbers_zh_vi.json` → phần `quantity` (一个人): đã loại; phần này hiện không có trong bài học nào.
  - Nguồn: [T] tr.2 (bảng biến điệu, dòng 一) và [N] tr.5 (bảng số lượng).
- **Nội dung hiện tại:** [T]: 一个 **/yígè/**. [N]: 一个人 **"yī ge rén"**.
- **Vấn đề:** hai tài liệu ghi khác nhau ở **hai chỗ**:
  - (a) Thanh của 一: yí hay yī.
  - (b) Thanh của 个: gè hay ge (thanh nhẹ).
- **Đề xuất sửa:**
  - (a) **yí**. Đây là cách đọc thực tế theo quyết định Q1; thanh gốc yī được ghi kèm.
  - (b) Chọn một trong hai: `yí ge` (个 đọc nhẹ) hoặc `yígè`. Đề xuất ghi `pinyinSpoken: "yí ge"`, `pinyinCitation: "yī gè"`.
- **Căn cứ:**
  - (a) [T] tr.2 nêu quy tắc "一 đứng trước thanh 4 → thanh 2" và tự ghi 个 là gè (thanh 4), nên phải đọc yí. Chính [N] tr.2 cũng ghi biến điệu (一百 yìbǎi, 一万 yíwàn), nên "yī" trong ảnh của [N] không khớp với cách ghi của chính tài liệu đó.
  - (b) [T] ghi gè; [N] ghi ge; [DA] `hsk1_sample.json` (v008) ghi 那个人 "Nà **ge** rén".
- **Kết luận:** ✅ phần (a). 🔀 phần (b): bạn chọn cách ghi 个.

---

## C. CHỮ HÁN — bài học *Nét phát sinh* (s0-u8-l2) và *Quy tắc thứ tự viết* (s0-u8-l3)

### 9. `H-竖弯-missing` — Ví dụ 西 của nét Sổ cong
- **Loại lỗi:** Ví dụ (thiếu Pinyin và nghĩa).
- **Bài học và vị trí:** s0-u8-l2 · bảng "Nét phát sinh (2/2)", dòng *Sổ cong 竖弯*. Hiện chỉ hiện 四 sì (bốn) và 要 yào (cần, muốn); 西 bị ẩn vì `usableExamples()` đòi có Pinyin. Câu hỏi `compound-stroke-name` chỉ hỏi tên nét. Dữ liệu: `compoundStrokes[竖弯].examples`. Nguồn: [H] tr.7.
- **Nội dung hiện tại:** 西 — Pinyin: *(trống)* — nghĩa: *(trống)*. Nguồn chỉ ghi "四 西 要".
- **Vấn đề:** thiếu Pinyin và nghĩa.
- **Đề xuất (tham khảo):** 西 xī — phía tây.
- **Căn cứ:** 西 chỉ xuất hiện ở [H] tr.7, không kèm Pinyin hay nghĩa; không tài liệu nào khác có chữ này.
- **Kết luận:** 📚 Cần bổ sung nguồn.

### 10. `H-横钩-missing` — Ví dụ 了 và 冗 của nét Ngang móc
- **Loại lỗi:** Ví dụ (thiếu Pinyin và nghĩa). Với 了 còn có vấn đề **Kiến thức** (tên nét).
- **Bài học và vị trí:** s0-u8-l2 · bảng "Nét phát sinh (2/2)", dòng *Ngang móc 横钩*. Hiện chỉ hiện 你 nǐ (bạn). Dữ liệu: `compoundStrokes[横钩].examples`. Nguồn: [H] tr.7.
- **Nội dung hiện tại:** 了 và 冗 — Pinyin: *(trống)* — nghĩa: *(trống)*. Nguồn chỉ ghi "你 了 冗".
- **Vấn đề:**
  - (a) Thiếu Pinyin và nghĩa.
  - (b) Bản hiệu đính trước đã nêu nghi vấn: nét đầu của 了 có thể được gọi là 横撇 chứ không phải 横钩. Điều này chưa được nguồn xác nhận.
- **Đề xuất (tham khảo):** 了 le — trợ từ (còn đọc liǎo); 冗 rǒng — thừa, rườm rà, đánh dấu [Nâng cao]. Có thể cân nhắc chưa dùng 了 làm ví dụ cho nét này.
- **Căn cứ:** 了 và 冗 chỉ xuất hiện ở [H] tr.7, không kèm Pinyin hay nghĩa.
- **Kết luận:** 📚 Cần bổ sung nguồn (gồm cả nguồn về tên nét của 了).

### 11. `H-rule-feng` — Nhãn quy tắc viết của chữ 风
- **Loại lỗi:** Kiến thức (quy tắc thứ tự viết).
- **Bài học và vị trí:** s0-u8-l3 · bảng "Quy tắc bổ sung". Quy tắc có 风 hiện **không có** trong dữ liệu (`supplementaryRules` chỉ có 7 quy tắc khác). Nguồn: [H] tr.8, ảnh "Quy tắc viết chữ Hán bổ sung", mục 1.
- **Nội dung hiện tại (ảnh nguồn):** "Hở trên/trái: Ngoài trước → Trong sau" — ví dụ 风 (Fēng).
- **Vấn đề:** nhãn "Hở trên/trái" có thể hiểu theo hai cách:
  - "hở ở phía trên hoặc bên trái" — không đúng với hình chữ 风, vì khung của 风 bao phía trên và hở phía dưới;
  - "khung nằm ở phía trên hoặc bên trái".
- **Đề xuất (tham khảo):** giữ nguyên quy tắc "Ngoài trước → Trong sau" và ví dụ 风; viết lại nhãn cho rõ, ví dụ "Khung bao phía trên (hở phía dưới)".
- **Căn cứ:** phần quy tắc khớp với quy tắc 5 "Ngoài trước, trong sau" (ví dụ 用) ở [H] tr.8. Tên chuẩn của nhóm khung thì tài liệu không có.
- **Kết luận:** 📚 Cần bổ sung nguồn cho tên nhóm. Phần quy tắc đã có căn cứ.

---

## D. BỘ THỦ CẤP 1 — bài học *Bộ thủ cấp 1 (phần 2)* (s0-u9-l2)

### 12. `H-rad-shou` — Nghĩa của bộ **Thủ 手 (扌)**
- **Loại lỗi:** Nghĩa tiếng Việt.
- **Bài học và vị trí:** s0-u9-l2 · bộ thứ 13 trong danh sách cấp 1. **Toàn bộ thẻ học và câu hỏi về bộ này đang bị ẩn** (`content.ts` và `quiz.ts` bỏ qua bộ thủ có flag). Dữ liệu: `radicalsLevel1[手].meaningVi = null`. Nguồn: [H] tr.10, thẻ 16.
- **Nội dung hiện tại (thẻ nguồn):** "Nghĩa: **Trái tim** — thường xuất hiện trong các chữ liên quan tới hoạt động bằng tay".
- **Vấn đề:** nghĩa "Trái tim" mâu thuẫn với phần mô tả ngay sau nó, và trùng nguyên văn phần mở đầu của thẻ 12 bộ Tâm (心: "Nghĩa: Trái tim — … suy nghĩ, cảm xúc").
- **Đề xuất sửa:** nghĩa gốc **"tay"**.
- **Căn cứ (đều nằm trên chính thẻ 16, [H] tr.10):**
  - Mô tả "các chữ liên quan tới hoạt động bằng tay".
  - Hình minh hoạ bàn tay.
  - Các ví dụ 拿 ná "cầm, lấy", 打 dǎ "đánh", 手机 shǒujī "điện thoại di động" đều liên quan đến tay.
  - Câu "Nghĩa: Trái tim" giống hệt thẻ 12, nên đây là lỗi chép nhầm.
- **Kết luận:** ✅ Đủ căn cứ (lỗi chép nhầm, sửa theo chính thẻ nguồn). Sau khi sửa, bộ 手 sẽ tự hiện lại trong bài s0-u9-l2.

### 13. `H-rad-cao` — Pinyin của bộ **Thảo 艹**
- **Loại lỗi:** Pinyin (thanh mẫu).
- **Bài học và vị trí:** s0-u9-l2 · bộ thứ 15 trong danh sách cấp 1, toàn bộ thẻ và câu hỏi đang bị ẩn. Dữ liệu: `radicalsLevel1[艹].pinyin = null`. Nguồn: [H] tr.10, thẻ 17.
- **Nội dung hiện tại (thẻ nguồn):** "17. Bộ Thảo | **zǎo** |".
- **Vấn đề:** nghi sai thanh mẫu. Mình không tìm thấy tài liệu nào khác ghi cách đọc của 艹 hay 草. Cũng lưu ý "zǎo" trùng với âm của 早 trên thẻ 23 bộ Nhật ("早 | zǎo | sáng sớm"), có thể là chép nhầm.
- **Đề xuất (tham khảo):** cǎo.
- **Căn cứ:** không có trong bộ nguồn.
- **Kết luận:** 📚 Cần bổ sung nguồn. Trong lúc chờ có thể làm một trong hai cách:
  - bật lại bộ 艹 trong bài nhưng **không hiện Pinyin**: nghĩa "cỏ" và ví dụ 花 huā "hoa" đều không có vấn đề;
  - giữ ẩn như hiện tại.

  Bạn chọn cách nào cũng được.

---

## E. THẺ BỘ THỦ NGOÀI CẤP 1 — chưa dùng trong bài học nào
*(Các thẻ này chỉ nằm trong ảnh của [H] tr.9–13 và trong bảng chữ của bản `.docx` đã hiệu đính; chưa có trong `data/hanzi_foundations.json`.)*

### 14. `H-card-niu` — Pinyin của 牛 (thẻ 20, bộ Ngưu)
- **Loại lỗi:** Pinyin (vị trí dấu thanh).
- **Vị trí:** [H] tr.10, thẻ 20: tiêu đề và ví dụ "牛 | níu | con trâu, bò".
- **Nội dung hiện tại:** **níu**.
- **Vấn đề:** dấu thanh đặt trên i, trong khi mọi chỗ khác trong bộ tài liệu viết vần *iu* với dấu đặt trên u.
- **Đề xuất sửa:** **niú**. Chỉ đổi vị trí dấu; vẫn là thanh 2, chữ cái không đổi.
- **Căn cứ:** [N] tr.1 ghi 六 **liù**, 九 **jiǔ**; [H] tr.3 ghi 九 /jiǔ/. Cả ba đều đặt dấu trên u.
- **Kết luận:** ✅ Đủ căn cứ (lỗi định dạng dấu thanh).

### 15. `H-card-lu` — Pinyin của 律 (thẻ 28, bộ Xích)
- **Loại lỗi:** Pinyin.
- **Vị trí:** [H] tr.11, thẻ 28: "律 | **wàng** | (n): pháp luật, quy tắc".
- **Vấn đề:** nghi sai toàn bộ âm tiết.
- **Đề xuất (tham khảo):** lǜ.
- **Căn cứ:** chữ 律 không xuất hiện ở tài liệu nào khác.
- **Kết luận:** 📚 Cần bổ sung nguồn.

### 16. `H-card-zhou` — Pinyin của 帚 (thẻ 41, bộ Cân)
- **Loại lỗi:** Pinyin (thiếu phụ âm đầu).
- **Vị trí:** [H] tr.12, thẻ 41: "帚 | **hǒu** | (n): cái chổi".
- **Vấn đề:** nghi thiếu phụ âm đầu.
- **Đề xuất (tham khảo):** zhǒu.
- **Căn cứ:** chữ 帚 không xuất hiện ở tài liệu nào khác.
- **Kết luận:** 📚 Cần bổ sung nguồn.

### 17. `H-card-tianye` — Ví dụ 田野 (thẻ 10, bộ Điền)
- **Loại lỗi:** Ví dụ (chữ Hán, Pinyin và nghĩa không khớp nhau).
- **Vị trí:** [H] tr.9, thẻ 10: "田野 | **tián jìng** | (n): **Điền kinh**".
- **Vấn đề:** Pinyin và nghĩa không khớp với chữ 野. Chữ 田 thì khớp (tián, theo tiêu đề thẻ).
- **Đề xuất (tham khảo, chọn một):**
  - giữ chữ 田野 và sửa thành tiányě "đồng ruộng";
  - giữ Pinyin và nghĩa, sửa chữ thành 田径 tiánjìng "điền kinh".
- **Căn cứ:** 野 và 径 không xuất hiện ở tài liệu nào khác.
- **Kết luận:** 📚 Cần bổ sung nguồn.

### 18. `H-card-yanyu` — Nghĩa của 言语 (thẻ 4, bộ Ngôn)
- **Loại lỗi:** Nghĩa tiếng Việt.
- **Vị trí:** [H] tr.9, thẻ 4: "言语 | yán yǔ | (n): **Ngôn ngữ**".
- **Vấn đề:** nghi nhầm nghĩa với một từ khác.
- **Đề xuất (tham khảo, chọn một):**
  - giữ 言语 yányǔ và sửa nghĩa thành "lời nói";
  - đổi ví dụ thành 语言 yǔyán "ngôn ngữ".
- **Căn cứ:** không tài liệu nào khác có 言语 hay 语言.
- **Kết luận:** 📚 Cần bổ sung nguồn.

### 19. `H-card-trad` — Chữ phồn thể 犖 (thẻ 20, bộ Ngưu)
- **Loại lỗi:** Ví dụ (chữ phồn thể lẫn vào tài liệu giản thể).
- **Vị trí:** [H] tr.10, thẻ 20: "犖 | luò | (adj): rõ ràng".
- **Vấn đề:** docs/08 quy định dùng chữ giản thể và không trộn với phồn thể nếu không có nhãn.
- **Đề xuất (tham khảo, chọn một):**
  - thay bằng dạng giản thể 荦 luò;
  - giữ 犖 nhưng gắn nhãn "phồn thể";
  - bỏ ví dụ này.
- **Căn cứ:** quy định giản thể có trong [DOC] `docs/08_CONTENT_GUIDELINES.md` và `PROJECT_STATUS.md`. Dạng giản thể 荦 thì không có trong bộ nguồn.
- **Kết luận:** Việc 犖 vi phạm quy định giản thể là ✅ đủ căn cứ; chọn chữ thay thế thì 📚 cần bổ sung nguồn (hoặc 🔀 bạn chọn gắn nhãn hay bỏ).

### 20. `H-card-numbering` — Thiếu thẻ số 21 và 52
- **Loại lỗi:** Kiến thức (thiếu nội dung / đánh số).
- **Vị trí:** [H] tr.10 (thẻ 20 nhảy sang 22) và tr.13 (thẻ 51 nhảy sang 53).
- **Vấn đề:** không biết hai thẻ này bị thiếu nội dung hay chỉ đánh số sai.
- **Đề xuất:**
  - nếu bộ thẻ gốc (PREP/CGE) có thẻ 21 và 52: bổ sung từ đó;
  - nếu không: đánh số lại 1–57.
- **Căn cứ:** không có trong bộ nguồn.
- **Kết luận:** 📚 Cần bổ sung nguồn (bộ thẻ gốc).

### 21. `H-card-wang-guo` — Ví dụ 国 ở thẻ 59 (bộ Vương)
- **Loại lỗi:** Ví dụ.
- **Vị trí:** [H] tr.13, thẻ 59: "国 | guó | quốc gia, đất nước". 国 cũng là ví dụ của thẻ 31 bộ Ngọc ([H] tr.11).
- **Vấn đề:** cùng một chữ được dùng làm ví dụ cho hai bộ khác nhau. Phần bên trong của 国 có một chấm, tức là dạng 玉 (bộ Ngọc), không phải 王.
- **Đề xuất sửa:** giữ 国 ở thẻ 31 (bộ Ngọc) và bỏ 国 khỏi thẻ 59 (bộ Vương). Thẻ 59 còn lại ví dụ 住 zhù "ở, cư trú".
- **Căn cứ:** thẻ 31 của chính tài liệu ([H] tr.11) xếp 国 vào bộ Ngọc 玉. Việc phần trong của 国 có thêm một chấm so với 王 là quan sát hình chữ, không có tài liệu nào phân tích riêng.
- **Kết luận:** 🔀 Cần bạn chọn. Đề xuất có căn cứ từ thẻ 31, nhưng việc bỏ ví dụ là quyết định biên tập.

---

## Tổng hợp

| # | Mã | Loại lỗi | Ảnh hưởng bài học hiện tại | Kết luận |
|---|---|---|---|---|
| 1 | P-s-guide | Âm thanh/phát âm | s0-u2-l2: ẩn "Hướng dẫn" của s | ✅ (a) · 📚 (b) |
| 2 | P-j-group | Kiến thức | s0-u2-l3: chỉ hiện "Nhóm 6" | 🔀 |
| 3 | P-q-group | Kiến thức | như trên | 🔀 |
| 4 | P-x-group | Kiến thức | như trên | 🔀 |
| 5 | T-2-hanzi | Ví dụ | s0-u4-l1: ẩn ví dụ thanh 2 | 📚 |
| 6 | T-4-hanzi | Ví dụ | s0-u4-l1: ẩn ví dụ thanh 4 | 📚 |
| 7 | T-neutral-hanzi | Ví dụ | s0-u4-l1: ẩn ví dụ thanh nhẹ | ✅ (吗, theo [DA]) |
| 8 | T-yige | Thanh điệu | s0-u5-l1: thiếu ví dụ 一个 | ✅ (a) · 🔀 (b) |
| 9 | H-竖弯-missing | Ví dụ | s0-u8-l2: ẩn 西 | 📚 |
| 10 | H-横钩-missing | Ví dụ + Kiến thức | s0-u8-l2: ẩn 了, 冗 | 📚 |
| 11 | H-rule-feng | Kiến thức | s0-u8-l3: thiếu quy tắc của 风 | 📚 (tên nhóm) |
| 12 | H-rad-shou | Nghĩa tiếng Việt | s0-u9-l2: ẩn toàn bộ bộ 手 | ✅ |
| 13 | H-rad-cao | Pinyin | s0-u9-l2: ẩn toàn bộ bộ 艹 | 📚 (có cách tạm thời) |
| 14 | H-card-niu | Pinyin (dấu thanh) | Chưa dùng | ✅ |
| 15 | H-card-lu | Pinyin | Chưa dùng | 📚 |
| 16 | H-card-zhou | Pinyin | Chưa dùng | 📚 |
| 17 | H-card-tianye | Ví dụ | Chưa dùng | 📚 |
| 18 | H-card-yanyu | Nghĩa tiếng Việt | Chưa dùng | 📚 |
| 19 | H-card-trad | Ví dụ (chữ viết) | Chưa dùng | ✅ / 📚 / 🔀 |
| 20 | H-card-numbering | Kiến thức | Chưa dùng | 📚 |
| 21 | H-card-wang-guo | Ví dụ | Chưa dùng | 🔀 |

**Thống kê** (một mục có thể có nhiều phần):
- **✅ Đủ căn cứ để sửa ngay — 6 mục:** 1a, 7, 8a, 12, 14, và phần nhận định của 19.
- **🔀 Cần bạn chọn — 6 mục:** 2, 3, 4, 8b, 19, 21.
- **📚 Cần bổ sung nguồn — 13 mục:** 1b, 5, 6, 9, 10, 11, 13, 15, 16, 17, 18, 19 (chữ thay thế), 20.

**Cách duyệt:** trả lời theo số mục, ví dụ "Duyệt 1a, 7, 12, 14; mục 2–4 chọn phương án A; mục 8b chọn yí ge". Mình sẽ cập nhật dữ liệu, chuyển `status` của flag tương ứng sang `resolved` kèm nguồn, rồi chạy lại toàn bộ test. Các mục chưa duyệt giữ nguyên cảnh báo.

---

## Cập nhật sau khi người dùng chốt (01/12/2026)

| # | Mã | Quyết định | Đã làm | Trạng thái flag |
|---|---|---|---|---|
| 12 | H-rad-shou | Chưa duyệt; sửa theo chỉ đạo rồi gửi lại để kiểm tra | Sửa dữ liệu bộ 手/扌 (chi tiết bên dưới) | **open** — bộ 手 vẫn ẩn khỏi bài học |
| 14 | H-card-niu | Duyệt: niú (dấu trên u, như 六 liù, 九 jiǔ) | Ghi `resolution` và nguồn vào `content_flags.json`. Không cần đổi `data/*.json` vì thẻ 20 chưa có trong dữ liệu bài học; `.docx` giữ nguyên | **resolved** |
| Còn lại | 19 mục | Giữ nguyên cảnh báo | — | **open** |

### Nội dung bộ 手 / 扌 sau khi sửa (`data/hanzi_foundations.json` → `radicalsLevel1[手]`) — chờ duyệt

| Trường | Trước | Sau |
|---|---|---|
| Nghĩa gốc | *(trống; nguồn ghi "Trái tim" — chép từ thẻ bộ Tâm)* | **bàn tay** |
| Thường gặp trong | — | Các chữ liên quan tới bàn tay và hoạt động bằng tay |
| Dạng | 手 (扌) | 手 (扌) — không đổi |

| Ví dụ | Pinyin | Nghĩa | Dạng chứa | Nguồn | Hiện trong bài học? |
|---|---|---|---|---|---|
| 打 | dǎ | đánh | 扌 | [H] tr.10, thẻ 16 | Có (khi gỡ flag) |
| 找 | zhǎo | tìm | 扌 | Chữ do người dùng chỉ định; **Pinyin và nghĩa do Claude đề xuất** | Không — `pendingReview` |
| 把 | bǎ | cầm, nắm *(còn dùng trong câu chữ 把, Chặng 4)* | 扌 | Như trên | Không — `pendingReview` |
| 推 | tuī | đẩy | 扌 | Như trên | Không — `pendingReview` |
| 拉 | lā | kéo | 扌 | Như trên | Không — `pendingReview` |
| 拿 | ná | cầm, lấy | **手** (không phải 扌) | [H] tr.10, thẻ 16 | Có, ghi "chứa dạng 手" |
| 手机 | shǒujī | điện thoại di động | **手** (không phải 扌) | [H] tr.10, thẻ 16 | Có, ghi "chứa dạng 手" |
