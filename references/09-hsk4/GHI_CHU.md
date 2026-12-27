# Giáo trình chuẩn HSK 4 (Tập 1, bản Học Bá HSK) — ghi chú (2026-12-27)

- `Giao_trinh_chuan_HSK4_thuong.pdf` (không đưa lên Git): 161 trang, chỉ có ảnh (không có lớp chữ). Trang PDF = trang sách.
- 10 bài bắt đầu ở tr.10, 22, 34, 48, 60, 74, 86, 98, 110, 124; bảng từ vựng tổng tr.137–161.
- Mỗi bài: 热身, 5 bài khóa (1–3 hội thoại có tình huống, 4–5 đoạn văn), 注释 (gồm 比一比 + 做一做), câu hỏi theo bài khóa, 练习, 扩展, 运用, 文化.
- Sách in Pinyin bài khóa (khung «拼音课文 Phiên âm») và nghĩa tiếng Việt của từ mới; **không** dịch bài khóa, không in Pinyin câu hỏi, không có đáp án.
- `bai_khoa/NN.json` → `data/hsk4_textbook.json` bằng `python3 references/09-hsk4/build_hsk4.py data/hsk4_textbook.json` (chạy ở gốc repo).
  - Từ mới: `[hanzi, pinyin, từ loại, nghĩa]`; tiền tố `*` = từ bổ sung. Chú thích 比一比 tách thành mục riêng «比一比：X—Y», phần 做一做 là `practice`, mẫu của sách ghi trong `practice.vi`.
  - `questions` (câu hỏi theo bài khóa) giữ trong file gốc nhưng không đưa vào app.
- Đối chiếu CC-CEDICT: 655/656 khớp, 0 sai; giữ như sách: bài 9 bài khóa 5 «1%…100%».
- File nghe (RAR đi kèm): `NN-K.mp3` = bài NN, bài khóa K; «00 HSK_A.mp3» không dùng. Nén: `ffmpeg -ac 1 -ar 22050 -b:a 48k` → `public/audio/hsk4/`.
- Chưa chép: 热身, 练习, 扩展, 运用, 文化, bảng từ tổng.
