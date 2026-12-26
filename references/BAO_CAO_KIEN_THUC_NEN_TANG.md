# Báo cáo phân tích tài liệu tham khảo — Kiến thức nền tảng Bloomingo

> **Trạng thái:** Chờ phê duyệt. Chưa sửa code, chưa tạo bài học, chưa đưa nội dung lên website.
> **Ngày lập:** 30/11/2026 · **Phạm vi:** 4 file trong `references/` (Pinyin, Tones, Numbers, Hanzi).

---

## 0. Cách đọc báo cáo

### Ký hiệu nguồn

| Mã | File | Số trang* | Nội dung thực tế |
|---|---|---|---|
| **[P]** | `01-pinyin/bảng thanh mẫu, vận mẫu.docx` | 5 | Văn bản + bảng |
| **[T]** | `02-tones/Thanh điệu.docx` | 2 | Bảng + 1 biểu đồ đường nét thanh điệu |
| **[N]** | `03-numbers/numbers.docx` | 2 | **Chỉ có 3 ảnh**, không có chữ |
| **[H]** | `04-hanzi/nét cơ bản và bộ thủ.docx` | 8 | Bảng nét phát sinh (23 ảnh nét) + 3 ảnh tổng hợp |
| **[D]** | `data/*.json` của dự án (từ bộ tài liệu dự án ban đầu) | — | Dùng để đối chiếu chéo |

\* Tài liệu Word không có số trang cố định. Số trang trong báo cáo lấy theo bản chuyển sang PDF (LibreOffice), có thể lệch ±1 trang so với khi mở bằng Word. Mỗi trích dẫn đều ghi kèm tên bảng hoặc mục để tra lại cho chắc.

### Ba trạng thái

| Trạng thái | Ý nghĩa trong báo cáo này |
|---|---|
| ✅ **Verified** | Có trong tài liệu, ví dụ nhất quán, **không mâu thuẫn** với các nguồn khác trong gói hoặc [D], và khớp chuẩn Pinyin/chữ Hán phổ thông theo đối chiếu của mình. Khi có ≥2 nguồn khớp nhau, báo cáo ghi rõ nguồn thứ hai trong ngoặc. Rủi ro thấp. Theo `docs/08`, vẫn cần người duyệt ngôn ngữ ký xác nhận lần cuối trước khi xuất bản. |
| ⚠️ **Needs review** | Chỉ có 1 nguồn, mô tả mơ hồ, có lỗi hoặc mâu thuẫn cần sửa, hoặc là cách mô phỏng âm bằng tiếng Việt (cần người nghe và audio chuẩn xác nhận). |
| 📝 **Draft** | Nội dung **mình đề xuất bổ sung** để lấp chỗ trống. Không có trong tài liệu. Chỉ dùng ví dụ đã có sẵn trong gói, không thêm ví dụ tiếng Trung mới. |

**Giới hạn của việc kiểm chứng:** cả 4 file đều là bản tổng hợp thứ cấp, **không ghi nguồn gốc**. Phần "đối chiếu chuẩn" ở đây dựa trên kiến thức của mình, không phải một văn bản chuẩn được trích dẫn. Vì vậy "Verified" ở đây nghĩa là "đã kiểm tra chéo nội bộ", **không thay thế** việc đối chiếu văn bản chuẩn (xem mục 6).

---

## 1. Tóm tắt nhanh

| Chủ đề | Mức bao phủ so với yêu cầu | Số lỗi/mâu thuẫn phát hiện | Đánh giá |
|---|---|---|---|
| Pinyin | Thanh mẫu ✔, vận mẫu ✔, quy tắc ghép **một phần** | 9 | Dùng được làm khung, cần sửa phân nhóm và bổ sung quy tắc viết tắt |
| Tones | 4 thanh + thanh nhẹ ✔, biến điệu ✔ (thiếu nửa thanh 3) | 4 | Tốt, có 1 lỗi quan trọng ở quy tắc 3 thanh 3 |
| Numbers | 0–10 ✔, 11–50 ✔, đơn vị lớn ✔; **ngày tháng, tuổi, số lượng ✘** | 1 (nghiêm trọng) | Thiếu nhiều, có 1 lỗi dịch nghĩa 亿 |
| Hanzi | Nét cơ bản ✔, nét phát sinh ✔, thứ tự viết ✔; **bộ thủ ✘, cấu tạo chữ ✘** | 6 | Phần nét khá đầy đủ, nhưng file có tên "bộ thủ" mà không có nội dung bộ thủ |

**Ba vấn đề cần xử lý trước tiên:**
1. **[N] tr.1:** 亿 (yì) được dịch là "Tỷ". Sai: 亿 = **một trăm triệu** (10⁸). Chính [H] tr.3 ghi đúng "một trăm triệu", nên hai tài liệu mâu thuẫn nhau.
2. **[T] tr.2:** quy tắc ba thanh 3 liền nhau ghi "biến thành **thanh 3**". Phải là **thanh 2**, và ví dụ ngay bên cạnh (wó hén hǎo) cũng cho thấy thanh 2.
3. **[H] tr.8:** câu tóm tắt ghi "từ **trong ra ngoài**", mâu thuẫn với ảnh quy tắc cùng trang ("**ngoài trước, trong sau**").

---

## 2. PINYIN — [P]

### 2.1 Pinyin là gì (tóm tắt cho người mới)
Pinyin là cách dùng chữ cái Latinh để ghi **cách đọc** tiếng Phổ thông. Mỗi âm tiết gồm 3 phần: **thanh mẫu** (phụ âm đầu), **vận mẫu** (phần vần) và **thanh điệu**. Pinyin chỉ giúp đọc đúng, không thay thế chữ Hán.
— 📝 Draft. Tài liệu không có phần giới thiệu này; mình viết dựa trên nội dung đã có trong website.

### 2.2 Vận mẫu (phần vần) — [P] tr.1, bảng "Loại vận mẫu"

| Nhóm | Số lượng | Danh sách theo [P] | Trạng thái |
|---|---|---|---|
| Vận mẫu đơn | 6 | a, o, e, i, u, ü | ✅ Verified (khớp [D]) |
| Vận mẫu kép | 13 | ai, ei, ao, ou, ia, ie, ua, uo, üe, iao, iou, uai, uei | ⚠️ Needs review: danh sách đúng, **mô tả sai** (xem lỗi P-2) |
| Vận mẫu mũi | 16 | an, en, in, ün, ian, uan, üan, uen, ang, eng, ing, ong, iong, iang, uang, ueng | ⚠️ Needs review: danh sách đúng, **mô tả sai** (lỗi P-1) |
| Vận mẫu uốn lưỡi | 1 | er | ✅ Verified (khớp cách phân nhóm phổ biến) |

Tổng cộng 36 vận mẫu là cách đếm phổ biến trong giáo trình. Có tài liệu đếm 38–39 vì tính thêm ê và -i (âm sau z/c/s, zh/ch/sh/r).
— ⚠️ Cần chọn một cách đếm thống nhất cho Bloomingo.

### 2.3 Thanh mẫu (phụ âm đầu) — [P] tr.1–5
[P] có đủ **21 thanh mẫu**, chia 6 nhóm. Mỗi thanh mẫu có âm tiếng Việt gần giống, cách đọc mẫu và hướng dẫn khẩu hình.

| Nhóm theo [P] | Thanh mẫu | Trang | Trạng thái |
|---|---|---|---|
| 1 · Hai môi, răng môi | b, p, m, f | tr.1–2 | ✅ Phân nhóm đúng · ⚠️ Cách đọc mẫu [pua]… cần duyệt |
| 2 · "Đầu lưỡi" | d, t, n, l | tr.2 | ✅ Phân nhóm đúng (đầu lưỡi giữa) · ⚠️ mô tả khẩu hình cần duyệt |
| 3 · "Đầu lưỡi" | g, k, h | tr.3 | ❌ **Tên nhóm sai** → phải là **cuống lưỡi (gốc lưỡi)** (lỗi P-3) |
| 4 · Đầu lưỡi trước | z, c, s | tr.3–4 | ✅ Phân nhóm đúng · ❌ mô tả s sai (lỗi P-4) |
| 5 · Đầu lưỡi sau (uốn lưỡi) | zh, ch, sh, r | tr.4 | ✅ Phân nhóm đúng · ⚠️ mô tả sh, r cần duyệt |
| 6 · "Đầu lưỡi giữa (âm vòm)" | j, q, x | tr.4–5 | ⚠️ Tên nhóm chưa chuẩn → nên là **mặt lưỡi** (lỗi P-5) |

**Kiến thức cốt lõi dùng được (✅ Verified):** các cặp **không bật hơi / bật hơi**: b–p, d–t, g–k, z–c, zh–ch, j–q. [P] mô tả nhất quán ở tr.1–5, và [D] cũng ghi các cặp này giống vậy.

**Phần mô phỏng âm bằng tiếng Việt** (b ≈ "p", d ≈ "t", g ≈ "c", zh ≈ "tr", j ≈ "ch"…): ⚠️ **Needs review**. Cách mô phỏng này giúp người mới, nhưng dễ tạo thói quen phát âm sai, nên cần giáo viên và audio chuẩn kiểm tra từng âm. [P] dùng âm mẫu "ua" cho b/p/m/f và "ưa" cho d/t/n/l, g/k/h. Cần thống nhất với âm tiết luyện đọc mà website sẽ phát audio.

### 2.4 Quy tắc viết (chính tả Pinyin) — [P] tr.1 bảng "Vận mẫu gốc", tr.5 "Quy tắc 1–3"

| # | Quy tắc (diễn giải lại) | Ví dụ trong [P] | Trạng thái |
|---|---|---|---|
| R1 | Vận mẫu bắt đầu bằng **i** đứng đầu âm tiết: i → **y** (riêng i, in, ing thì thêm y: yi, yin, ying) | 一 yī, 鸭 yā, 叶 yè, 优 yōu | ✅ Verified (一 yī khớp [N] tr.1 và [D]) |
| R2 | Vận mẫu bắt đầu bằng **u** đứng đầu âm tiết: u → **w** (riêng u thành wu) | 五 wǔ, 瓦 wǎ, 我 wǒ, 为 wèi | ✅ Verified (五 wǔ khớp [N]; 我 wǒ khớp [H], [T]) |
| R3 | **ü sau j, q, x** viết thành u, bỏ hai chấm | 聚 jù, 去 qù, 需 xū; j+ün → jun, x+üe → xue | ✅ Verified (khớp ở 2 chỗ trong [P]: tr.1 và tr.5) |
| R4 | **ü sau n, l** giữ nguyên hai chấm | 绿 lǜ, 女 nǚ | ✅ Verified (女 nǚ khớp [H] tr.2) |
| R5 | **ü đứng đầu âm tiết** → yu (yu, yue, yuan, yun) | Chỉ có ô "yu" trong bảng, không giải thích | ⚠️ Needs review: [P] thiếu quy tắc này trong phần giải thích (lỗi P-6) |
| R6 | Sau z, c, s, zh, ch, sh, r, chữ **i** không đọc là "i" (người Việt thường mô phỏng gần "ư") | 四 sì, 吃 chī | ✅ Verified về quy tắc (四 sì khớp [N]) · ⚠️ cách mô phỏng "ư" cần duyệt bằng audio |
| R7 | **iou, uei, uen** viết tắt thành **-iu, -ui, -un** khi có thanh mẫu đứng trước | [P] chỉ ghi "uen (un)", không giải thích | 📝 Draft: thiếu hoàn toàn. Có thể minh hoạ bằng ví dụ đã có trong gói: 六 liù ([N]) và 队 duì ([H] tr.4) |
| R8 | **Dấu cách âm (')** khi âm tiết bắt đầu bằng a, o, e đứng sau âm tiết khác | Không có | 📝 Draft: thiếu. Liên quan lỗi T-3 (不爱) |
| R9 | **Bảng tổ hợp hợp lệ** thanh mẫu × vận mẫu | Không có | 📝 Draft: thiếu. Đây là yêu cầu bắt buộc của `docs/02` (chỉ dạy tổ hợp hợp lệ) |

### 2.5 Lỗi và điểm chưa rõ trong [P]

| Mã | Vị trí | Vấn đề | Đề xuất |
|---|---|---|---|
| P-1 | tr.1, bảng vận mẫu, dòng "âm mũi" | Ghi "kết thúc bằng n/**m**/ng". Tiếng Phổ thông **không có** vận mẫu kết thúc bằng -m, và chính danh sách của [P] cũng chỉ có -n, -ng | Sửa thành "n/ng" |
| P-2 | tr.1, dòng "vận mẫu kép" | Ghi "ghép **2** nguyên âm", nhưng iao, iou, uai, uei có 3 nguyên âm | Sửa thành "ghép 2–3 nguyên âm" |
| P-3 | tr.3, "Nhóm thanh mẫu 3" | g, k, h bị gọi là "đầu lưỡi", trùng tên với nhóm 2. Thực tế đây là nhóm **cuống lưỡi**; [D] cũng ghi "gốc lưỡi" | Sửa tên nhóm |
| P-4 | tr.3–4, dòng **s** | (a) Viết "s phát âm **hoàn toàn giống** x". **Sai**: s và x là hai âm khác nhau, chỉ là không bao giờ đi với cùng loại vận mẫu. (b) Cột cách đọc ghi [xư] nhưng phần hướng dẫn lại ghi "→ [xi]". (c) Câu cuối chép lặp từ dòng x | Viết lại dòng s |
| P-5 | tr.4, "Nhóm thanh mẫu 6" | Gọi j, q, x là "đầu lưỡi giữa", trong khi phần hướng dẫn mô tả mặt lưỡi phẳng. [D] ghi "mặt lưỡi trước" | Thống nhất dùng "mặt lưỡi" |
| P-6 | tr.1 và tr.5 | Quy tắc ü chỉ nói j, q, x và n, l, **bỏ sót y** (yu, yue, yuan, yun) | Bổ sung R5 |
| P-7 | tr.1, bảng R1 | Liệt kê "yo", đây là âm tiết hiếm | Cân nhắc bỏ khỏi bài cho người mới |
| P-8 | tr.2–3 | Lỗi chính tả: "không bật phát âm" (đúng là "không bật hơi"), "cuống lưỡi vào" (đúng là "cuốn lưỡi") | Sửa chính tả |
| P-9 | tr.3, dòng **h** | Ghi "không bật hơi". Khái niệm bật hơi dùng cho âm tắc như b/p, d/t; h là âm xát nên cách nói này dễ gây hiểu lầm | Diễn đạt lại: "đọc nhẹ, hơi ma sát ở cuống họng" |

### 2.6 Đối chiếu với dữ liệu sẵn có [D] `data/pinyin_initials_finals.json`
- [D] chỉ có 22 vận mẫu; [P] có đủ 36.
- [D] xếp **ian** vào nhóm "compound", trong khi [P] xếp vào nhóm mũi. **[P] đúng**, vì ian kết thúc bằng -n.
- [D] dùng ví dụ "lǎi" cho thanh mẫu l. Ví dụ này đã bị đánh dấu nghi vấn từ trước, và [P] không có ví dụ thay thế.
- [D] đặt tên nhóm "gốc lưỡi" và "mặt lưỡi trước", đúng hơn tên trong [P] (lỗi P-3, P-5).

---

## 3. THANH ĐIỆU — [T]

### 3.1 Bốn thanh và thanh nhẹ — [T] tr.1, bảng chính và biểu đồ

| Thanh | Dấu | Đường nét (thang 5 bậc) | Mô tả dễ hiểu | Ví dụ [T] | Trạng thái |
|---|---|---|---|---|---|
| 1 | ā | 5-5 | Cao, đều, giữ ngang | mā (mẹ) | ✅ Verified. Biểu đồ khớp bảng; "mẹ" khớp 妈 mā ở [H] tr.2 |
| 2 | á | 3-5 | Từ giữa đi lên cao | má (gai, vừng) | ⚠️ Needs review: [T] không ghi chữ Hán của "má"; nghĩa "gai, vừng" cần xác nhận chữ |
| 3 | ǎ | 2-1-4 | Xuống thấp rồi đi lên | mǎ (ngựa) | ✅ Verified. Khớp 马 mǎ "ngựa" ở [H] tr.3 |
| 4 | à | 5-1 | Từ cao rơi mạnh xuống | mà (mắng) | ⚠️ Needs review: thiếu chữ Hán |
| Nhẹ | a | — | Ngắn, nhẹ, không dấu | ma (trợ từ nghi vấn) | ⚠️ Needs review: thiếu chữ Hán; thiếu giải thích cao độ phụ thuộc thanh đứng trước |

Các giá trị 55 – 35 – 214 – 51 khớp giữa bảng và biểu đồ trong [T], và khớp với [D] (`tones`).

**Mẹo cho người Việt:** so sánh từng thanh với dấu tiếng Việt. 📝 Draft, tài liệu không có. Chỉ nên làm sau khi giáo viên duyệt, vì các thanh không trùng khớp hoàn toàn với dấu tiếng Việt.

### 3.2 Biến điệu — [T] tr.2

| # | Quy tắc (diễn giải lại) | Ví dụ [T] | Trạng thái |
|---|---|---|---|
| S1 | Hai thanh 3 liền nhau: âm tiết đầu đọc thành **thanh 2** | 我很 wǒ hěn → wó hěn | ✅ Verified (một nguồn; quy tắc chuẩn, ví dụ nhất quán) |
| S2 | Ba thanh 3 liền nhau: tuỳ cách ngắt nhịp | 我很好 → wǒ hén hǎo **hoặc** wó hén hǎo | ⚠️ Needs review: [T] ghi nhầm "thành thanh 3" (lỗi T-1). Hai cách đọc cần giáo viên giải thích khi nào dùng cách nào |
| S3 | **不 (bù)** đứng trước thanh 4 → đọc **bú** | 不要 búyào, 不变 búbiàn, 不爱, 不去 búqù | ✅ Verified về quy tắc · ⚠️ thiếu dấu cách âm ở 不爱 (lỗi T-3) |
| S4 | **一 (yī)** đứng trước thanh 4 → **yí** | 一样 yíyàng, 一个 yígè, 一遍 yíbiàn, 一定 yídìng | ✅ Verified |
| S5 | **一** đứng trước thanh 1, 2, 3 → **yì** | 一天 yìtiān, 一年 yìnián, 一瓶 yìpíng, 一秒 yìmiǎo | ✅ Verified. Khớp [D] 一百 "yì bǎi" (一 trước thanh 3) |
| S6 | **一 giữ nguyên yī** khi đứng một mình, khi đếm số, khi đứng cuối từ | [T] không nói. [N] ghi 一 yī, 十一 | 📝 Draft: thiếu, **rất quan trọng** cho bài số đếm (lỗi T-2) |
| S7 | **Nửa thanh 3**: thanh 3 đứng trước thanh 1, 2, 4 hoặc thanh nhẹ chỉ đọc phần thấp | Có thể minh hoạ bằng 很高兴 trong chính ví dụ của [T] | 📝 Draft: thiếu |
| S8 | **Quy ước ghi dấu**: Pinyin chuẩn thường ghi thanh gốc; ghi thanh đã biến điệu là cách của tài liệu dạy học | [T] ghi thanh đã biến điệu | ⚠️ **Cần quyết định** quy ước cho Bloomingo: ghi thanh gốc, thanh biến điệu, hay cả hai |

### 3.3 Lỗi và điểm chưa rõ trong [T]

| Mã | Vị trí | Vấn đề |
|---|---|---|
| T-1 | tr.2, dòng "Hai hoặc nhiều thanh ba" | Viết "biến thành **thanh 3**". Phải là **thanh 2**; ví dụ cùng ô cho thấy thanh 2 (wó hén) |
| T-2 | tr.2, dòng "Chữ 一" | Chỉ nêu hai trường hợp biến điệu, không nói khi nào **không** biến điệu (S6) |
| T-3 | tr.2 | "búài" thiếu dấu cách âm (bú'ài); "/yìtiān" thiếu dấu "/" đóng |
| T-4 | tr.2, cuối trang | Tiêu đề "Chú ý: Một số quy tắc biến điệu" bị đặt lệch vị trí (lỗi trình bày) |

---

## 4. SỐ ĐẾM — [N]

> [N] **chỉ gồm 3 ảnh**, không có chữ, không có giải thích. Nguồn gốc ảnh không rõ.

### 4.1 Nội dung trích xuất

| Nội dung | Vị trí | Trạng thái |
|---|---|---|
| **0–10**: 零 líng, 一 yī, 二 èr, 三 sān, 四 sì, 五 wǔ, 六 liù, 七 qī, 八 bā, 九 jiǔ, 十 shí, kèm nghĩa tiếng Việt | tr.1, ảnh 1 | ✅ Verified. Khớp hoàn toàn với [D] `numbers_zh_vi.json`; 九 jiǔ khớp [H] tr.3 |
| **百 bǎi = trăm, 千 qiān = nghìn, 万 wàn = vạn (10.000)** | tr.1, ảnh 2 | ✅ Verified. 百 khớp [D] 一百 |
| **亿 yì = "Tỷ"** | tr.1, ảnh 2 | ❌ **Sai.** 亿 = 100.000.000 = **một trăm triệu**. [H] tr.3 ghi đúng; chính tiêu đề cột trong ảnh cũng ghi 100.000.000 nhưng phần nghĩa lại ghi "Tỷ" |
| **Ghép số 11–50**: 十一…十九, 二十…五十, 二十一… | tr.2, ảnh 3 | ✅ Verified về chữ Hán. Khớp [D] (十一, 十二, 二十, 二十一, 三十). Ảnh **không ghi Pinyin** cho 11–50 |

### 4.2 Quy tắc ghép số (diễn giải từ bảng)
- 11–19 = 十 + số (十一, 十二…).
- Các số tròn chục = số + 十 (二十, 三十…).
- Số còn lại = số + 十 + số (二十一…).
— ✅ Verified về cấu trúc: suy ra trực tiếp từ ảnh 3 và khớp [D]. Tài liệu không có lời giải thích; phần diễn giải là của mình.

### 4.3 Phần còn thiếu so với yêu cầu
| Chủ đề yêu cầu | Có trong [N]? | Trạng thái |
|---|---|---|
| Cách đọc số lớn hơn 50, số có 零 ở giữa, cách đọc theo 万 | ✘ | 📝 Draft: cần nguồn |
| Biến điệu 一 trong số (一百 yìbǎi nhưng 十一 shíyī) | ✘ (chỉ suy được khi ghép [T] với [D]) | 📝 Draft: xem S5, S6 |
| **二 và 两** | ✘ | 📝 Draft: cần nguồn. `docs/03` và [D] đều yêu cầu dạy phần này |
| **Ngày tháng** | ✘ | 📝 Draft: cần nguồn |
| **Tuổi** | ✘ | 📝 Draft: cần nguồn |
| **Số lượng / lượng từ** | ✘ | 📝 Draft: cần nguồn |
| Số điện thoại, giá tiền, giờ | ✘ | 📝 Draft: cần nguồn (`docs/02` mục B2) |

Mình **không tự viết ví dụ** cho các mục trên. Cần bạn bổ sung tài liệu.

---

## 5. CHỮ HÁN — [H]

### 5.1 Tám nét cơ bản — [H] tr.1, ảnh tổng hợp (có watermark PREP)

| Nét | Tên Hán | Hướng viết (diễn giải lại) | Ví dụ trong ảnh | Trạng thái |
|---|---|---|---|---|
| Ngang | 横 héng | Trái → phải | 一, 二 | ✅ Verified (一 二 khớp [N]) |
| Sổ | 竖 shù | Trên → dưới | 十 | ✅ Verified |
| Chấm | 点 diǎn | Chấm ngắn, nhấn bút | 主, 六 | ✅ Verified (主 cũng có ở ảnh quy tắc tr.8) |
| Phẩy | 撇 piě | Cong từ trên xuống, chéo sang trái | 人, 八 | ✅ Verified (人 cũng có ở ảnh quy tắc tr.8) |
| Mác | 捺 nà | Từ trên xuống, chéo sang phải, cuối nét đậm | 大, 入 | ✅ Verified |
| Hất | 提 tí | Từ dưới hất lên, chéo sang phải | 冰, 扌 | ✅ Verified (khớp ví dụ 地 ở tr.8) |
| Móc | 钩 gōu | Móc lên ở cuối một nét khác | 小, 水 | ✅ Verified |
| Gập | 折 zhé | Đổi hướng giữa ngang và sổ | 口, 田 | ✅ Verified (口 khớp mục 横折 tr.2) |

⚠️ Ảnh gọi đây là "Bát pháp". Thuật ngữ "bát pháp" (永字八法) truyền thống phân loại hơi khác, không có nét "gập". Cần chọn tên gọi, nên dùng "8 nét cơ bản".

### 5.2 Nét phát sinh — [H] tr.1–7, bảng "Các nét phát sinh"
[H] liệt kê **23 nét phát sinh**. Mỗi nét có ảnh minh hoạ hướng viết và 1–5 chữ ví dụ kèm Pinyin và nghĩa. Mình đã đối chiếu từng nét với chữ ví dụ:

| Nét (vị trí) | Ví dụ [H] | Trạng thái |
|---|---|---|
| Nghiêng móc 斜钩 (tr.1) | 我, 贱, 伐, 代, 或 | ✅ nét · ⚠️ 伐 nghĩa "chặt, **đón**" (có thể là lỗi gõ của "đốn") |
| Ngang gập 横折 (tr.2) | 国, 口, 见, 目, 皿 | ✅ · thiếu tên Hán 横折 |
| Ngang phẩy 横撇 (tr.2) | 又, 友, 叉, 权, 麦 | ✅ nét · ⚠️ 权 "quả cân" là nghĩa cổ; nghĩa thông dụng là "quyền" |
| Phẩy chấm 撇点 (tr.2) | 女, 巡, 姜, 好, 妈 | ✅ |
| Ngang gập gập phẩy 横折折撇 (tr.2, **lặp lại** ở tr.4) | 及, 建, 极, (级) | ✅ nét · ⚠️ 建 "kiến trúc" chưa chính xác (建 = xây dựng) · bỏ dòng trùng |
| Ngang gập cong móc 横折弯钩 (tr.3) | 乙, 亿, 忆, 九, 几 | ✅ nét · ⚠️ 乙 "họ Ất" nên ghi "Ất (can thứ hai)"; "忆." thừa dấu chấm |
| Sổ cong móc 竖弯钩 (tr.3) | 乱, 扎, 己 | ✅ |
| Sổ gập gập móc 竖折折钩 (tr.3) | 马, 号, 丐, 弓 | ✅ 马 号 弓 · ⚠️ 丐: cần kiểm tra thứ tự nét |
| Cong móc 弯钩 (tr.3) | 家, 狐, 逐 | ✅ nét · ❌ 狐 nghĩa "con **cái**" → đúng là "con **cáo**" |
| Ngang gập móc 横折钩 (tr.4) | 羽, 包, 刀, 习 | ✅ |
| Ngang gập hất 横折提 (tr.4) | 计, 认, 识 | ✅ (认识 khớp [T] tr.2) |
| Ngang phẩy cong móc 横撇弯钩 (tr.4) | 邮, 队, 邓, 郊 | ✅ |
| Phẩy gập 撇折 (tr.5) | 公, 弘, 挨, 台 | ✅ |
| Sổ hất 竖提 (tr.5) | 民, 很, 良 | ✅ (很 khớp [T]) |
| Sổ gập phẩy 竖折撇 (tr.5) | 专, 传, 转, 砖 | ✅ |
| Sổ gập gập 竖折折 (tr.5) | 鼎 | ✅ |
| Ngang gập gập 横折折 (tr.6) | 凹 | ✅ |
| Ngang gập gập gập 横折折折 (tr.6) | 凸 | ✅ |
| Ngang gập cong 横折弯 (tr.6) | 朵, 投, **沿**, 剁 | ❌ "沿/méi/: không" sai chữ. 沿 đọc là yán (dọc theo); chữ có méi = "không" là **没** |
| Nằm móc 卧钩 (tr.7) | 心, 必, 蕊, 沁 | ✅ |
| Ngang nghiêng móc 横斜钩 (tr.7) | 飞, 气, 风 | ✅ |
| Sổ cong 竖弯 (tr.7) | 四, 西, 要 | ✅ nét · ⚠️ thiếu Pinyin và nghĩa (四 sì có ở [N]) |
| Ngang móc 横钩 (tr.7) | 你, 了, 冗 | ✅ 你 冗 · ⚠️ 了: nhiều tài liệu xếp nét đầu là 横撇, cần kiểm tra · thiếu Pinyin và nghĩa |

Lưu ý chung: nhiều chữ ví dụ (鼎, 凹, 凸, 蕊, 沁, 丐, 剁…) **quá khó cho người mới**. Nên chọn ví dụ trùng với từ vựng của Chặng 0.

### 5.3 Quy tắc thứ tự viết — [H] tr.8 (2 ảnh có watermark PREP + 1 câu tóm tắt)

**7 quy tắc cơ bản** (✅ Verified: các ví dụ đều là chữ đơn giản, đối chiếu được, và ăn khớp với bảng nét):
1. Ngang trước, sổ sau — 十
2. Phẩy trước, mác sau — 人
3. Trên trước, dưới sau — 三
4. Trái trước, phải sau — 明
5. Ngoài trước, trong sau — 用
6. Vào nhà trước, đóng cửa sau (khung ngoài → bên trong → nét đáy) — 国
7. Giữa trước, hai bên sau (chữ đối xứng) — 小

**Quy tắc bổ sung:**
| Quy tắc | Ví dụ | Trạng thái |
|---|---|---|
| Khung kín: vào nhà rồi đóng cửa | 国 | ✅ Verified (trùng quy tắc 6) |
| Khung hở phía dưới: ngoài trước, trong sau | 风 | ⚠️ Ảnh gắn nhãn "hở **trên/trái**" cho 风, dễ gây hiểu nhầm, vì khung của 风 bao phía trên và hở phía dưới |
| Bộ 辶 (và các bộ tương tự): trong trước, ngoài sau | 道 | ✅ Verified về quy tắc · ⚠️ chưa nói tới các trường hợp khác như 廴 (建 ở tr.2) |
| Chấm ở trên/trái viết trước; chấm ở dưới/phải/trong viết sau | 主 / 玉 | ✅ Verified |
| Nét xuyên tâm viết sau cùng; nét ngang đáy viết sau cùng | 中 / 王 | ✅ Verified |
| Nhường nét: bộ bên trái thu gọn (mác → chấm, ngang → hất) | 木→林, 土→地 | ✅ Verified (khớp mô tả nét hất ở 5.1) |

**❌ Mâu thuẫn H-1:** câu tóm tắt ở tr.8 ghi "từ **trong ra ngoài**", trái với quy tắc 5 trong ảnh ngay bên dưới ("ngoài trước, trong sau"). Cần sửa câu tóm tắt.

### 5.4 Phần còn thiếu so với yêu cầu
| Chủ đề | Có trong [H]? | Trạng thái |
|---|---|---|
| **Bộ thủ** (dù tên file có "bộ thủ") | ✘ Chỉ nhắc 辶, 扌, 冫 thoáng qua trong ví dụ | 📝 Draft: cần nguồn (danh sách bộ thủ, ý nghĩa, ví dụ) |
| **Cấu tạo chữ Hán** (trái–phải, trên–dưới, bao quanh…; tượng hình, hình thanh…) | ✘ | 📝 Draft: cần nguồn |
| Tên gọi chuẩn của nét (ví dụ 横钩 hay 横撇 cho 了) | Một phần | ⚠️ cần chọn văn bản chuẩn làm căn cứ |

---

## 6. Đề xuất nguồn chuẩn để kiểm chứng (chưa dùng trong báo cáo)

Các văn bản dưới đây thường được dùng làm căn cứ. Cần nhóm nội dung **xác nhận phiên bản hiện hành** trước khi dùng:
- **Pinyin:** 《汉语拼音方案》 (1958); quy tắc chính tả Pinyin GB/T 16159.
- **Thứ tự nét:** 《现代汉语通用字笔顺规范》; quy phạm tên nét gập GF 0012-2009.
- **Bộ thủ:** 《汉字部首表》 GF 0011-2009.
- **Danh sách chữ:** 《通用规范汉字表》 (2013).
- **Âm đọc và nghĩa:** 《现代汉语词典》.
- **Cấp độ HSK:** chỉ dán nhãn sau khi đối chiếu tài liệu chính thức hiện hành (theo `docs/08`).

---

## 7. Bản quyền và tái sử dụng

| Tài sản | Nhận định | Khuyến nghị |
|---|---|---|
| Ảnh "8 nét cơ bản", "7 quy tắc", "Quy tắc bổ sung" ([H] tr.1, tr.8) | Có **watermark PREP**, là ảnh của bên thứ ba | **Không** dùng ảnh trên website. Kiến thức thì được tự trình bày lại bằng thiết kế riêng |
| 23 ảnh minh hoạ nét ([H] tr.1–7) | Không rõ nguồn | Không dùng; tự vẽ lại (SVG) |
| 3 ảnh số đếm ([N]) | Không rõ nguồn | Không dùng ảnh. Dữ liệu số tự nhập lại vào JSON |
| Văn bản hướng dẫn phát âm ([P]) | Do bạn biên soạn, nhưng có thể tham khảo từ nguồn khác | Báo cáo này đã **diễn giải lại**, không chép nguyên văn. Khi đưa lên web nên viết lại và có giáo viên duyệt |
| Alt text của ảnh | Do Word tự sinh ("AI-generated content may be incorrect"), không phải nội dung | Bỏ qua; khi làm web cần alt text thật |

---

## 8. Kiến thức cần kiểm duyệt trước (theo mức ưu tiên)

**Ưu tiên cao: sai hoặc mâu thuẫn, phải sửa trước khi dùng**
1. 亿 = một trăm triệu, không phải "tỷ" ([N] tr.1, đối chiếu [H] tr.3)
2. Ba thanh 3 liền nhau → thanh 2 ([T] tr.2)
3. "Ngoài trước, trong sau", không phải "từ trong ra ngoài" ([H] tr.8)
4. s ≠ x ([P] tr.3–4)
5. 沿 → 没 ở ví dụ nét 横折弯 ([H] tr.6)
6. 狐 = con cáo ([H] tr.3)
7. Vận mẫu mũi chỉ kết thúc bằng -n / -ng ([P] tr.1)
8. Tên nhóm g, k, h và j, q, x ([P] tr.3, tr.4)

**Ưu tiên trung bình: cần giáo viên và audio xác nhận**
9. Toàn bộ cách mô phỏng âm bằng tiếng Việt cho 21 thanh mẫu ([P] tr.1–5)
10. Chữ Hán và nghĩa cho bộ ví dụ thanh điệu má / mà / ma ([T] tr.1)
11. Hai cách đọc 我很好 ([T] tr.2)
12. Ví dụ nét còn nghi vấn: 了 (横钩), 丐 (竖折折钩); nghĩa của 伐, 权, 建, 乙
13. Quy ước ghi dấu thanh khi có biến điệu (S8)
14. Cách đếm vận mẫu: 36 hay 38–39

**Cần bổ sung nguồn (hiện chỉ là Draft)**
15. Quy tắc viết tắt iu/ui/un, dấu cách âm, ü → yu, bảng tổ hợp hợp lệ
16. Nửa thanh 3; trường hợp 一 giữ nguyên yī
17. 二 và 两, ngày tháng, tuổi, số lượng và lượng từ, giá tiền, giờ
18. Bộ thủ và cấu tạo chữ Hán

---

## 9. Đề xuất ánh xạ vào lộ trình (chỉ để tham khảo, chưa triển khai)

| Bài trong lộ trình | Nguồn có thể dùng (sau khi sửa) | Còn thiếu |
|---|---|---|
| s0-u1 Pinyin vs chữ Hán | — | Toàn bộ (chỉ có đoạn giới thiệu hiện có trên web) |
| s0-u2 Thanh mẫu | [P] tr.1–5 | Audio; ví dụ cho từng thanh mẫu |
| s0-u3 Vận mẫu | [P] tr.1, tr.5 | Quy tắc viết tắt, bảng tổ hợp hợp lệ |
| s0-u4 Thanh điệu | [T] tr.1 | Chữ Hán cho bộ ví dụ ma; audio |
| s0-u5 Âm tiết thường gặp | [T] tr.2 (biến điệu) | Danh sách âm tiết luyện tập |
| s0-u6 Số 0–10 | [N] tr.1 | Biến điệu 一 trong số |
| s0-u7 Số 11–99 | [N] tr.2 (đến 50) | 51–99, 二/两, Pinyin cho số ghép |
| s0-u8 Nét và thứ tự nét | [H] tr.1–8 | Ảnh tự vẽ; chọn ví dụ dễ hơn |
| s0-u9 Chữ đầu tiên và bộ thủ | — | **Bộ thủ: chưa có nguồn** |
| s0-u10 Chào hỏi | — | Không có trong gói |

---

## 10. Việc cần bạn quyết định

1. **Phê duyệt** các bản sửa ở mục 8 (ưu tiên cao)?
2. **Quy ước dấu thanh** khi biến điệu: ghi thanh gốc, thanh đã biến điệu, hay cả hai?
3. **Cách đếm vận mẫu**: 36 (như [P]) hay 38–39?
4. **Bổ sung tài liệu** cho: bộ thủ, cấu tạo chữ, ngày tháng / tuổi / số lượng, 二/两.
5. **Ai là người duyệt ngôn ngữ** (giáo viên hoặc người bản ngữ) để chuyển các mục Needs review sang Verified?
