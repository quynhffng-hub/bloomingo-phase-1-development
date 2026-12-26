# Nguồn còn thiếu: s0-u1 và s0-u10 (02/12/2026)

Hai bài này chưa có bài học vì **4 tài liệu tham khảo hiện có không chứa nội dung tương ứng**. Đã kiểm tra:
`01-pinyin/bảng thanh mẫu, vận mẫu.docx` (REF-P), `02-tones/Thanh điệu.docx` (REF-T), `03-numbers/numbers.docx` (REF-N), `04-hanzi/nét cơ bản và bộ thủ.docx` (REF-H).
Không tự soạn nội dung, không tự xác nhận nguồn. `data/hsk1_sample.json` là dữ liệu mẫu ban đầu của dự án (chưa đối chiếu nguồn) nên **không** dùng làm nguồn cho hai bài này.

## s0-u1 — Tiếng Phổ thông là gì? (docs/03: "What is Mandarin? Difference between sound, Pinyin and Hanzi")

| Cần có trong tài liệu nguồn | Hiện trạng |
|---|---|
| Định nghĩa ngắn "tiếng Phổ thông / Quan thoại" (普通话 pǔtōnghuà) bằng tiếng Việt | Không có trong 4 tài liệu |
| Phân biệt âm thanh – Pinyin – chữ Hán, kèm ít nhất 3 ví dụ chữ Hán + Pinyin + nghĩa | REF-P/REF-H có ví dụ chữ lẻ nhưng không có phần giải thích quan hệ ba thành phần |
| Giản thể và phồn thể (dự án dùng giản thể – docs/08) | Không có |
| Cấu trúc âm tiết: thanh mẫu + vận mẫu + thanh điệu (sơ đồ) | REF-P có bảng thanh mẫu/vận mẫu nhưng không có phần tổng quan âm tiết |

## s0-u10 — Chào hỏi và giới thiệu

| Cần có trong tài liệu nguồn | Hiện trạng |
|---|---|
| Danh sách câu chào hỏi cơ bản: chữ Hán, Pinyin có dấu, nghĩa tiếng Việt (vd. chào, cảm ơn, tạm biệt, xin lỗi) | Không có; 你好/谢谢/再见 chỉ có trong `hsk1_sample.json` (chưa kiểm duyệt) |
| Câu tự giới thiệu (tên, quốc tịch) với cấu trúc câu | Không có |
| 1–2 hội thoại ngắn kèm bản dịch | Không có |
| Ghi chú biến điệu trong các câu (vd. 你好 thanh 3 + thanh 3) theo quy ước Q1 | Quy tắc có ở REF-T, nhưng thiếu câu ví dụ chào hỏi |

## Định dạng đề nghị khi bổ sung
Một tài liệu cùng nguồn với bộ hiện có (PREP / CGE), mỗi mục có: chữ Hán giản thể · Pinyin có dấu (ghi theo từ) · nghĩa tiếng Việt · trang/ảnh nguồn.
Khi có tài liệu: đặt vào `references/05-intro-greetings/`, rà soát theo quy trình hiện tại, chuyển thành dữ liệu và thêm bài vào `data/lessons_stage0.json` (unit `s0-u1`, `s0-u10`). (Chặng 1 hiện khoá vì chưa có bài học có nguồn.)
