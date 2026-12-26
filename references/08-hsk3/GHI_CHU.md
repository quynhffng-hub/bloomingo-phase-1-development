# 新HSK教程 3 (New HSK Course 3) — ghi chú (2026-12-15)

- `Xin_HSK3_Jiaocheng.pdf`: bản scan 212 trang, song ngữ Trung–Anh. Trang PDF bị xoay 180° trong metadata (trình xem tự xoay đúng). Trang sách 1 = trang PDF 13.
- Cấu trúc: 18 bài (tr.1–173), mỗi bài có mục tiêu, khởi động, 4 bài khóa (từ mới có Pinyin + nghĩa tiếng Anh), «小语讲堂» (ngữ pháp, 3–4 điểm), luyện tập tổng hợp, hoạt động lớp học. Phụ lục: bảng viết tắt từ loại (tr.174), bảng từ (tr.174), bản dịch tiếng Anh các bài khóa (tr.183).
- Bài khóa không in Pinyin; sách không có tiếng Việt.
- Quyết định của chủ dự án (2026-12-15):
  - Nghĩa: **chờ giáo trình HSK 3 bản tiếng Việt**, chưa làm Chặng 3 từ bản tiếng Anh.
  - Pinyin bài khóa: khi làm, tạo tự động (CC-CEDICT + quy tắc biến điệu, đối chiếu từ mới của sách), ghi nhãn «Pinyin tự động, chưa duyệt».

## Giáo trình chuẩn HSK 3 — bản tiếng Việt (2026-12-15)
- `Giao_trinh_chuan_HSK3.pdf`: trang PDF = trang sách. 20 bài (bắt đầu tr.17, 27, 36, 45, 53, 62, 71, 80, 88, 97, 106, 114, 123, 132, 141, 151, 159, 167, 175, 184); văn hóa tr.61, 105, 150, 193; phụ lục từ tr.194.
- Sách in Pinyin bài khóa (khung «拼音课文 Phiên âm») nên Pinyin được chép, không tạo tự động. Sách **không** dịch bài khóa sang tiếng Việt (chỉ dịch đầu đề, từ mới, chú thích).
- `bai_khoa/NN.json` → `data/hsk3_textbook.json` (script `build_hsk3.py`). Đối chiếu CC-CEDICT: 782/784 khớp; giữ như sách: bài 4 «2.99元», bài 8 是呀 «Shì a»; cũng giữ bài 18 有点 «yǒudiǎnr», bài 20 bảng chú thích 1 «帽子|被|刮|跑|了» (có `reviewNote`).
- Phần mở rộng: `mo_rong/NN.json` (khởi động, 练习 1–4, 汉字, 运用, 俗语, 文化) — `build_hsk3.py` gộp vào `sections`; ảnh cắt bằng `crop_hsk3.py` (ô `crop` = [trang, x0, y0, x1, y1(, xoay)] trên ảnh rộng 827 px). Bản đồ tàu điện bài 14 (tr.139) xoay −90°. Giữ như sách: bài 19 bài tập 3 có lượt lời liên tiếp cùng in A.
- Phụ lục: `phu_luc/words.txt` (chữ theo trang), `over.txt` (chỗ khác bài học), `related.tsv` → `build_hsk3_appendix.py` → `data/hsk3_appendix.json`. 张 (lượng từ, tr.203) bản scan không rõ dấu thanh, ghi zhāng như bài 19.
