# Giáo trình chuẩn HSK 1 — ghi chú trích xuất (2026-12-07)

- File: `Giao_trinh_chuan_HSK1.pdf` (143 trang, bản scan, không có lớp chữ). Trang sách = trang PDF + 2.
- Đã chép: bảng 词语总表 Từ vựng, tr. 132–137 → `tu_vung_phu_luc_tr132-137.tsv`
  (cột: chữ Hán, Pinyin theo sách, từ loại, nghĩa, bài, trang sách); tên 15 bài từ Mục lục.
- Chưa chép: bài khóa/hội thoại, ngữ pháp, bảng chữ Hán (tr. 140), bảng bộ chữ (tr. 141), “Các từ mới có liên quan” (tr. 138–139).
- Đối chiếu Pinyin (CC-CEDICT + HSK 3.1): 140/148 khớp cả hai. 8 mục chỉ khớp một nguồn vì cách sách ghi:
  不客气 bú kèqi, 一点儿 yìdiǎnr (biến điệu); 后面 hòumiàn, 小姐 xiǎojiě, 学生 xuésheng, 谁 shéi (khác thanh nhẹ giữa hai từ điển);
  里 li, 上 shang (thanh nhẹ khi đứng sau danh từ — dạng từ điển lǐ, shàng).
- Bản quyền: sách ghi rõ cấm sao chép. Chủ dự án quyết định (2026-12-07) dùng toàn bộ nội dung bài học vì app dùng cá nhân, phi thương mại; nếu phát hành công khai/thương mại cần xin phép NXB.
- `bai_khoa/NN.json`: bản chép tay bài khóa, từ mới, chú thích, câu hỏi của từng bài (nguồn cho `data/hsk1_textbook.json`). `doi_chieu_pinyin_bai_khoa.json`: kết quả căn Pinyin từng chữ với CC-CEDICT.
- `mo_rong/NN.json`: bản chép phần ngữ âm, câu lớp học, chữ Hán, bài tập tranh, vận dụng, văn hóa của từng bài (nguồn cho trường `sections`). `doi_chieu_pinyin_mo_rong.json`: kết quả căn Pinyin (404 khớp, 0 sai; các dòng NOALIGN là chữ tiếng Việt bị tách nhầm, không phải lỗi).
