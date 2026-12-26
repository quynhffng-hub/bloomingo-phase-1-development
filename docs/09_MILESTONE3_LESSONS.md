# 09 — Cột mốc 3: Tổ chức bài học Chặng 0

## 1. Nguyên tắc nội dung (theo quyết định ngày 01/12/2026)
- **Nguồn chính:** 4 tài liệu trong `references/` (người dùng xác nhận tổng hợp chủ yếu từ PREP và CGE). Trích dẫn trong tài liệu được giữ nguyên trong `meta.citations` của dữ liệu.
- **Chỉ sửa** lỗi đánh máy, định dạng (ví dụ: Pinyin viết liền theo từ — quyết định Q4). **Không** viết lại hay thay kiến thức của nguồn.
- Mục **thiếu dữ liệu** hoặc **mâu thuẫn rõ ràng** → ghi vào `data/content_flags.json`, gắn `flags` tại chỗ, và **không dùng trong bài học** cho đến khi xử lý.

## 2. Cấu trúc dữ liệu
| File | Vai trò |
|---|---|
| `data/pinyin_initials_finals.json` | Thanh mẫu (kèm cách đọc gần giống tiếng Việt và hướng dẫn của nguồn), vận mẫu, quy tắc viết, thanh điệu, biến điệu |
| `data/numbers_zh_vi.json` | Số 0–99, đơn vị lớn, quy tắc, ứng dụng (giờ, tuổi, tiền…) |
| `data/hanzi_foundations.json` | Nét, thứ tự viết, bộ thủ cấp 1, cấu tạo chữ |
| `data/lessons_stage0.json` | **Mới.** Danh sách bài học: mục tiêu, các bước, bộ chọn nội dung (selector) và loại câu hỏi |
| `data/content_flags.json` | **Mới.** Các mục chờ xử lý (thiếu dữ liệu / mâu thuẫn) |

Bài học **không chép lại nội dung**: mỗi bước chỉ tham chiếu tới nội dung trong 3 file kiến thức qua *selector* (ví dụ `initials` + `groups: ["labial", "apical"]`). Nhờ vậy sửa dữ liệu một chỗ là mọi bài học cập nhật theo.

## 3. Bài học (Chặng 0)
| Bài trong lộ trình | Bài học |
|---|---|
| s0-u1 Tiếng Phổ thông là gì? | — (chưa có tài liệu nguồn) |
| s0-u2 Thanh mẫu | 3 bài: nhóm 1–2, nhóm 3–4, nhóm 5–6 |
| s0-u3 Vận mẫu | 3 bài: đơn & kép, mũi & er, quy tắc viết |
| s0-u4 Thanh điệu | 1 bài: 4 thanh và thanh nhẹ |
| s0-u5 Âm tiết thường gặp | 1 bài: biến điệu (thanh 3, 不, 一) |
| s0-u6 Số 0–10 | 1 bài |
| s0-u7 Số 11–99 | 3 bài: ghép số, số lớn & 两, số trong đời sống |
| s0-u8 Nét và thứ tự nét | 3 bài: 8 nét cơ bản, nét phát sinh, quy tắc thứ tự viết |
| s0-u9 Chữ Hán đầu tiên và bộ thủ | 3 bài: bộ thủ (2 bài), cấu tạo chữ |
| s0-u10 Chào hỏi | — (chưa có tài liệu nguồn) |

## 4. Luồng một bài học (docs/02 §D)
1. **Mục tiêu** → 2. **Thẻ học** (Hán tự – Pinyin – nghĩa cùng nhau) → 3. **Luyện tập** (trắc nghiệm sinh từ dữ liệu, phản hồi ngay và giải thích đáp án đúng) → 4. **Tổng kết** (điểm, XP).
- Câu hỏi chỉ dùng đáp án và phương án nhiễu **lấy từ chính dữ liệu** (không tạo âm tiết hay chữ mới).
- Chưa có audio: không hiển thị nút phát âm (docs/07).

## 5. Tiến độ và phần thưởng
- Bài học hoàn thành khi người học đi hết các bước và trả lời hết câu hỏi; lưu số lần học và điểm cao nhất.
- **+10 XP cho lần hoàn thành đầu tiên** của mỗi bài; học lại không cộng thêm (docs/07: thưởng một lần cho mỗi phiên hoàn thành, không “cày” XP).
- Bài trong lộ trình hoàn thành khi xong mọi bài học của nó. Chặng 1 vẫn khóa vì s0-u1 và s0-u10 chưa có nội dung.
- Trang chủ gợi ý **bài học tiếp theo có thể học được**.
