# Giáo trình chuẩn HSK 4 (Tập 1, bản Học Bá HSK) — ghi chú (2026-12-27)

- `Giao_trinh_chuan_HSK4_thuong.pdf` (không đưa lên Git): 161 trang, chỉ có ảnh (không có lớp chữ). Trang PDF = trang sách.
- 10 bài bắt đầu ở tr.10, 22, 34, 48, 60, 74, 86, 98, 110, 124; bảng từ vựng tổng tr.137–150; đáp án bài tập tr.151–161.
- Mỗi bài: 热身, 5 bài khóa (1–3 hội thoại có tình huống, 4–5 đoạn văn), 注释 (gồm 比一比 + 做一做), câu hỏi theo bài khóa, 练习, 扩展, 运用, 文化.
- Sách in Pinyin bài khóa (khung «拼音课文 Phiên âm») và nghĩa tiếng Việt của từ mới; **không** dịch bài khóa, không in Pinyin câu hỏi. Đáp án bài tập in ở cuối sách (tr.151–161).
- `bai_khoa/NN.json` → `data/hsk4_textbook.json` bằng `python3 references/09-hsk4/build_hsk4.py data/hsk4_textbook.json` (chạy ở gốc repo).
  - Từ mới: `[hanzi, pinyin, từ loại, nghĩa]`; tiền tố `*` = từ bổ sung. Chú thích 比一比 tách thành mục riêng «比一比：X—Y», phần 做一做 là `practice`, mẫu của sách ghi trong `practice.vi`.
  - `questions` (câu hỏi theo bài khóa) được `build_hsk4.py` đưa vào mục bài tập (pinyin null, nhãn «Bài khóa N»).
- Đối chiếu CC-CEDICT: 655/656 khớp, 0 sai; giữ như sách: bài 9 bài khóa 5 «1%…100%».
- File nghe (RAR đi kèm): `NN-K.mp3` = bài NN, bài khóa K; «00 HSK_A.mp3» không dùng. Nén: `ffmpeg -ac 1 -ar 22050 -b:a 48k` → `public/audio/hsk4/`.
- `mo_rong/NN.json`: 热身, 练习, 扩展, 运用, 文化. Mục `[zh, pinyin, vi, nhãn, ghi chú]`; `crop` = [trang, x0, y0, x1, y1] trên ảnh rộng 1075 px (130 dpi) → `python3 references/09-hsk4/crop_hsk4.py`.
  - Bài 1 热身: Pinyin tên phim 《西雅图夜未眠》 sách in «Xīyǎtú Wèi Mián Yè» (lệch thứ tự âm tiết) — sắp lại theo chữ, có ghi chú.
  - Bài 3 热身 2: chữ trong bảng in mờ («和朋友一样», «一样», «有一点儿关系» trải 2 hàng, «一点儿不一样»).
  - Bài 5 小组活动: sách in nhãn thứ 5 là «c», ghi «e».
  - Ảnh văn hóa cắt đủ 10 bài; bài 3 là 2 khung ghép ngang (`crop` dạng danh sách khung).
- `phu_luc/dap_an.json`: đáp án 热身1, 比一比·做一做 (`compare`: câu 3–5; câu 1–2 là mẫu sách ghi trong `practice.vi`), 练习2, 扩展·做一做 (tr.151–161); số đáp án khớp số câu (build kiểm tra).
- Phụ lục: `phu_luc/words.txt` (trang + từ theo thứ tự sách), `related.tsv` (旧字新词), `extra.tsv` (补充) → `python3 references/09-hsk4/build_hsk4_appendix.py` → `data/hsk4_appendix.json`. 300 từ mới, 15 danh từ riêng, 9 từ bổ sung khớp bài học (từ loại 其次/首先/咱们 xem lại ở 300 dpi: «đt.»).
