# Bloomingo — Project Status

## Current phase
Chặng 0 đủ 10 đơn vị (25 bài): Pinyin, Thanh điệu, Số đếm, Chữ Hán, từ khóa U1, chào hỏi U10 + Từ vựng theo bài, ôn tập ngắt quãng, xếp lớp, 7 trò chơi. Còn mở: 11 cờ nội dung; phần giải thích khái niệm U1 và hội thoại dài U10 chờ nguồn.

## Completed
- Product overview
- Feature specification
- Beginner-to-advanced curriculum outline
- Mini-game and reward concepts
- UI/UX guide
- Technical specification
- Acceptance tests
- Content guidelines
- Sample structured learning data

## Milestone 1 — done (2026-11-29)
- Vite + React 19 + TypeScript + Tailwind CSS v4 + React Router v7 (xem `DEVELOPMENT.md`).
- Design tokens pastel theo `docs/05_UI_UX_GUIDE.md`; logo chữ Bloomingo; linh vật Tiểu Ái (SVG nguyên bản, 4 biểu cảm).
- Bố cục responsive: sidebar desktop, top bar + tab bar mobile; skip link, focus rõ, hỗ trợ reduced motion.
- 6 mục điều hướng: Trang chủ (`/`), Học tập (`/hoc-tap`, `/hoc-tap/:moduleId`), Lộ trình (`/lo-trinh`), Trò chơi (`/tro-choi`), Thú cưng (`/thu-cung`), Hồ sơ (`/ho-so`), cùng trang 404 và trang lỗi.
- Hồ sơ cục bộ (tên, mục tiêu 5/10/15 phút) lưu localStorage, validate bằng Zod; đặt lại dữ liệu có hộp thoại xác nhận.
- Dịch vụ tiến độ (`services/progress`) với logic trạng thái bài, tổng quan tiến độ và mở khoá chặng — hiện luôn hiển thị 0 vì chưa có bài học thật.
- Cấu trúc chương trình 7 chặng (Chặng 0 có 10 bài) trong `src/data/curriculum`; chưa có nội dung bài.
- 32 test (Vitest) cho logic tiến độ, hồ sơ, lời chào, điều hướng và tương tác chính.

## Milestone 2 — Onboarding — done (2026-11-29)
- Route `/chao-mung`, 5 bước: Chào mừng → Mục tiêu (chọn nhiều) → Trình độ → Thời gian mỗi ngày → Hoàn tất (tóm tắt + nút "Sửa").
- Nút Tiếp tục / Quay lại / Bỏ qua (từng câu) / Bỏ qua thiết lập (bước 1); thanh tiến trình + chấm bước; kiểm tra lựa chọn trước khi sang bước.
- Tiểu Ái xuất hiện ở mọi bước với biểu cảm và lời thoại riêng; hiệu ứng trượt theo hướng đi, tôn trọng reduced motion; focus chuyển về tiêu đề bước.
- Lưu vào hồ sơ (`bloomingo.profile.v1`, schema v2): `learningGoals`, `currentLevel`, `dailyStudyTime`, `onboardingCompleted`, `onboardingCompletedAt`. Hồ sơ v1 cũ được tự động chuyển đổi.
- Nháp đang làm dở lưu ở `bloomingo.onboarding-draft.v1` → tải lại trang vẫn tiếp tục đúng bước; xoá khi hoàn tất.
- `RequireOnboarding` chặn mọi trang khi chưa hoàn tất; đã hoàn tất thì `/chao-mung` tự về Trang chủ.
- Hồ sơ: thẻ "Thiết lập học tập" + nút "Thực hiện lại thiết lập" (điền sẵn câu trả lời cũ, có nút Huỷ). Đặt lại dữ liệu → quay về onboarding.
- Không hỏi thông tin cá nhân (tên vẫn là tuỳ chọn trong Hồ sơ).
- Test: 49 (reducer, migration, luồng đầy đủ, bỏ qua, quay lại/sửa, tải lại trang, làm lại từ Hồ sơ).

## Nội dung nền tảng — tự rà soát (2026-12-01)
- Bỏ bước giáo viên duyệt; thay bằng tự rà soát 3 mức (đủ căn cứ / cần bổ sung nguồn / có nghi vấn) — xem `references/BAO_CAO_TU_RA_SOAT_2026-12-01.md`.
- `data/pinyin_initials_finals.json`, `data/numbers_zh_vi.json` cập nhật; `data/hanzi_foundations.json` mới. Chỉ chứa nội dung "đủ căn cứ" (căn cứ nội bộ, `verified-internal`, có `sources` từng mục). Bản cũ: `data/_ban_sao_truoc_cap_nhat_2026-12-01/`.
- `src/data/content/foundations.ts` (Zod) + 13 test nhất quán (một cách đọc cho mỗi chữ, quy tắc ghép số, không có nhãn chờ duyệt…). Dữ liệu chưa hiển thị trên giao diện.

## Milestone 3 — Bài học tương tác Chặng 0 — done (2026-12-01)
- Nguồn chính: `references/` (người dùng xác nhận tổng hợp chủ yếu từ PREP, CGE); chỉ sửa lỗi đánh máy/định dạng. Thiết kế: `docs/09_MILESTONE3_LESSONS.md`.
- Dữ liệu: `data/lessons_stage0.json` (18 bài, chỉ tham chiếu nội dung qua selector), `data/content_flags.json` (21 mục chờ xử lý, không dùng trong bài học). 3 file kiến thức cập nhật: cách đọc gần giống tiếng Việt và hướng dẫn phát âm của nguồn, ví dụ nét chữ gốc, ngày tháng, 一点五; trích dẫn nguồn trong `meta.citations`.
- Trình học bài `/bai-hoc/:lessonId` (tải riêng – lazy): mục tiêu → thẻ học → trắc nghiệm sinh từ dữ liệu (phản hồi + giải thích) → tổng kết. Không có audio nên không hiển thị nút phát âm.
- Tiến độ v2: số lần học, điểm cao nhất; +10 XP chỉ cho lần hoàn thành đầu tiên; tự chuyển đổi dữ liệu v1.
- Trang chủ gợi ý bài tiếp theo (bỏ qua bài chưa có nguồn); Học tập: Pinyin, Số đếm, Chữ Hán "Đã có"; Lộ trình hiển thị bài học và kết quả.
- Test: 98 (generator câu hỏi đúng theo dữ liệu, không dùng nội dung bị flag, chơi trọn bài trên UI, XP một lần).

## Pinyin Studio + chốt kho kiến thức (2026-12-01)
- Kho kiến thức chốt: mục 12 (bộ 手/扌: nghĩa "bàn tay"; ví dụ 扌 打 找 把 推 拉; 拿, 手机 là dạng 手) và mục 14 (牛 niú) đã `resolved`; 19 mục khác giữ cảnh báo.
- `/hoc-tap/pinyin` (tải riêng): tab Bài học · Thanh mẫu (bảng tra + chi tiết + cặp bật hơi) · Vận mẫu · Thanh điệu (biểu đồ cao độ) · Quy tắc viết · Luyện tập (nhận biết thanh điệu, ôn tổng hợp; không cộng XP). Tab lưu trên URL, điều hướng bàn phím ←/→.
- Test: 112.

## Số đếm (Numbers Studio) — 2026-12-01
- `/hoc-tap/numbers` (tải riêng): Bài học · Bảng số 0–99 (chi tiết + quy tắc ghép) · Flashcard (6 bộ) · Ghép số (ô 一…十) · Luyện tập (4 chế độ, dùng QuestionView) · Đời sống.
- "Số trong đời sống" tách thành 4 bài nhỏ (s0-u7-l3…l6) → tổng 21 bài; thêm bài thập phân/phân số/phần trăm/số thứ tự từ dữ liệu sẵn có.
- Component dùng chung `src/features/practice/` (StudioTabs, ModuleProgress, PracticeRun/PracticeMenu, Flashcards, AudioButton) — Pinyin Studio dùng cùng bộ này, có thêm tab Flashcard.
- Tiến độ: `progress.practice[moduleId]` ghi lượt luyện tập (không cộng XP) cho cả Pinyin và Số đếm. Nút nghe chỉ hiện khi dữ liệu có audio (hiện chưa có).
- Test: 128.

## Chữ Hán (Hanzi Studio) — 2026-12-01
- `/hoc-tap/hanzi` (tải riêng) có 8 tab:
  - Bài học (8 bài s0-u8/u9).
  - Kho chữ: 151 chữ cơ bản. Mỗi chữ có Hanzi, Pinyin, thanh, nghĩa, từ/ví dụ và câu HSK1. Tìm được theo chữ, Pinyin không dấu hoặc nghĩa.
  - Nét & thứ tự viết.
  - Bộ thủ.
  - Luyện viết: canvas 米字格 tô chữ mờ, tự đánh giá.
  - Flashcard.
  - Phân biệt chữ.
  - Luyện tập (6 chế độ).
- Bài mới:
  - s0-u9-l4 "Nhận diện mặt chữ".
  - s0-u9-l5 "Phân biệt chữ dễ nhầm" (5 nhóm `confusableSets`: 口/囗, 宀/广, 阝 trái/phải, 冫/氵, 日/目).
  - Tổng: 23 bài.
- `src/features/hanzi/characters.ts`: kho chữ là chỉ mục trên `data/*.json` từ tài liệu nguồn. Mục bị flag bị loại; ví dụ 艹 không có. *(Đính chính 02/12: từ/câu lấy từ `hsk1_sample.json` là dữ liệu mẫu chưa đối chiếu nguồn — nay có nhãn riêng.)*
- Minh họa nét:
  - Hướng 8 nét cơ bản (theo mô tả nguồn).
  - Hoạt ảnh từng nét cho 一 二 三 十 人 (thứ tự suy trực tiếp từ quy tắc nguồn).
  - 明/用/国/小: nguồn chỉ có quy tắc ở mức bộ phận, nên chỉ hiển thị quy tắc, không vẽ từng nét.
- Tiến độ chung:
  - Lượt luyện tập ghi vào `practice.hanzi` (không cộng XP).
  - Chữ đánh dấu "Đã nhớ" trong flashcard được thêm vào `learnedWordIds` (`hanzi:X`) → mục "Từ đã học" ở Trang chủ.
- Test: 146.

## Thứ tự nét, luyện viết có kiểm tra, audio TTS — 2026-12-02
- **Thứ tự nét:**
  - Dữ liệu `hanzi-writer-data` 2.0.1 (từ Make Me a Hanzi; giấy phép Arphic PL, ghi trong `docs/10_THIRD_PARTY_DATA.md`) cho 269 chữ dùng trong `data/*.json`.
  - Thư viện Hanzi Writer 3.7.3 (MIT), tải khi cần.
  - Đã đối chiếu với tất cả quy tắc của tài liệu: 9 test khớp.
- **Hoạt ảnh:** từng nét, có chế độ "Từng nét" và đếm số nét. Có ở Kho chữ, thẻ quy tắc viết và Luyện viết.
- **Luyện viết:**
  - Người học viết trực tiếp; ứng dụng kiểm tra hình nét, hướng và thứ tự.
  - Có phản hồi từng nét và gợi ý sau 3 lần sai.
  - Đạt khi có tối đa 2 lỗi.
  - Có chế độ "Tô tự do" (tự đánh giá) cho chữ không có dữ liệu.
- **Audio:**
  - TTS Google Cloud (cmn-CN), giọng nữ/nam; chọn giọng ở Hồ sơ.
  - Tạo offline bằng `npm run data:tts`; key chỉ dùng phía script.
  - Manifest đang rỗng (chưa có key) → nút Nghe ẩn.
  - Đã nối sẵn vào Kho chữ (chữ/từ/câu), Flashcard, Luyện viết, Bảng số và câu hỏi (chỉ phát sau khi trả lời).
- **Quiz mới:** "Đếm số nét".
- **Build:** tách vendor chunks; hết cảnh báo 500 kB (entry 121 kB).
- Test: 160.

## Giọng đọc Web Speech API — 2026-12-02
- **Lý do:** Google Cloud TTS cần Billing nên tạm không dùng. App đọc tiếng Trung bằng SpeechSynthesis của thiết bị: miễn phí, không cần API key.
- **Kiến trúc** (`src/services/audio/speech.ts`): UI chỉ gọi `speak()` / `AudioButton`. Provider được thử theo thứ tự:
  - File TTS trong `data/audio_manifest.json` (Google TTS sau này; hiện rỗng).
  - Web Speech API.
  - Muốn chuyển sang Google TTS: chạy `npm run data:tts`, không phải sửa UI.
- **Chọn giọng:**
  - Ưu tiên zh-CN, sau đó zh, rồi zh-TW (có ghi chú); loại giọng Quảng Đông.
  - Nam/nữ nhận diện theo tên giọng; nút bị vô hiệu nếu thiết bị không có.
  - Có thể chọn giọng cụ thể.
  - Tốc độ 0.5–1.5× (mặc định 0.85×).
  - Cài đặt ở Hồ sơ, lưu trên thiết bị.
- **Tích hợp nút Nghe:**
  - Kho chữ: chữ, từ HSK1, câu ví dụ.
  - Ví dụ trong thẻ bài học (mọi mô-đun).
  - Pinyin Studio, Bảng số, Flashcard, Luyện viết.
  - Câu hỏi: chỉ phát sau khi trả lời.
- **Thiết bị không hỗ trợ / không có giọng tiếng Trung:** nút ẩn, hiện thông báo hướng dẫn cài giọng ở các studio, trang bài học và Hồ sơ.
- Test: 168.
- **Kiểm thử thực tế (Chromium + speech-dispatcher/espeak-ng, desktop & mobile):**
  - Nút Nghe hoạt động; tốc độ có tác dụng thật (0.5× ≈ 1.9s, 1× ≈ 1.2s, 1.5× ≈ 0.67s).
  - Chọn được giọng nam/nữ.
  - Đã sửa: nhận diện biến thể "+male1"; không tự chọn giọng "whisper"; cảnh báo khi chỉ có giọng chất lượng thấp (espeak-ng đọc sai đa số chữ Hán/thanh điệu).
  - Test: 171.

## Kiểm tra luồng học thực tế — 2026-12-02
- **Luồng đã kiểm trên trình duyệt** (desktop + mobile, người dùng mới):
  - Onboarding 5 bước → Trang chủ "Học ngay" (s0-u2-l1) → Lộ trình (23 link bài) → làm hết bài.
  - Kết quả: +10 XP, tiến độ 1/23, trang chủ gợi ý bài tiếp.
  - Học tập → Pinyin / Số đếm / Chữ Hán.
- **Đã sửa:**
  - Trang chủ "Chức năng nổi bật" chỉ dẫn tới Pinyin → thêm thẻ Số đếm và Chữ Hán.
  - Lộ trình đổi nhãn "Xem trước" → "Đã có".
  - Thêm test.
- **Ghi chú:** mục "Not yet implemented" cũ ghi sai rằng chưa có bài học / lesson player; đã cập nhật.

## Nguồn, cờ nội dung, Từ vựng, Ôn tập, Xếp lớp, Trò chơi — 2026-12-02
- **s0-u1 / s0-u10:**
  - 4 tài liệu tham khảo không có nội dung cho hai bài này.
  - Danh sách chính xác những gì cần bổ sung: `references/NGUON_CON_THIEU_S0-U1_S0-U10.md`.
  - Chưa tạo bài.
- **Cờ nội dung: đóng 7/19, còn 12 mở.**
  - Căn cứ: Unicode Unihan 17.0 (kMandarin/kDefinition), đối chiếu chéo với gói `cjk-unihan` (kRSKangXi, kSimplifiedVariant); kèm duyệt Q7 của người dùng.
  - T-2/T-4/T-neutral: điền chữ Hán 麻 骂 吗 cho ví dụ thanh điệu.
  - H-card-lu (律 lǜ), H-card-zhou (帚 zhǒu): ghi Pinyin đúng.
  - H-card-trad: 犖 là phồn thể, giản thể là 荦; tiếp tục loại.
  - H-card-wang-guo: 国 thuộc bộ 囗.
  - 西/了/冗: bổ sung Pinyin, còn thiếu nghĩa nên 2 cờ này vẫn mở.
  - Ghi thêm bằng chứng cho H-rad-cao (phụ âm c xác nhận, thanh chưa xác minh), H-card-tianye (khớp 田径 hơn 田野), H-card-yanyu, T-yige.
- **Thanh điệu:** mô-đun riêng ở Học tập (`/hoc-tap/tones`, bài s0-u4, s0-u5).
- **Sửa thông báo sai:** trang Học tập ghi "bản khung giao diện, chưa có bài học" và trang Trò chơi ghi "chưa có trò chơi" — đã sửa.
- **Từ vựng `/hoc-tap/vocabulary`:**
  - Thư viện dùng chung 215 mục có nguồn: 154 chữ đơn, 12 từ, 49 cụm số. Tìm kiếm, lọc, nút Nghe.
  - Flashcard: mục "Đã nhớ" được tính vào "Từ đã học" và đưa vào lịch ôn.
  - Luyện tập: 3 bộ sinh mới `vocab-meaning`, `meaning-vocab`, `vocab-pinyin`.
  - 8 mục `hsk1_sample.json` hiển thị riêng với nhãn "chưa đối chiếu nguồn", không vào flashcard, quiz hay ôn tập.
- **Ôn tập ngắt quãng:**
  - Leitner 5 hộp, khoảng cách 1/2/4/8/16 ngày; lưu ở `progress.reviews`, dữ liệu cũ tương thích.
  - Dùng chung cho `hanzi:*` và `vocab:*`.
- **Kiểm tra xếp lớp `/hoc-tap/xep-lop`:**
  - 24 câu (6 câu mỗi phần Pinyin/Thanh điệu/Số đếm/Chữ Hán), đạt khi đúng ≥5/6.
  - Gợi ý bài bắt đầu và lưu ở `progress.placement`; không tự hoàn thành bài, không cộng XP.
  - Trang chủ gợi ý làm bài kiểm tra nếu người học tự đánh giá đã biết một ít.
- **Trò chơi Character Match `/tro-choi/character-match`:** ghép 6 cặp chữ – nghĩa hoặc chữ – Pinyin từ các mục đã nhớ; lưu luyện tập `games`.
- Test: 189 · build không cảnh báo · kiểm tra trình duyệt desktop/mobile không lỗi.

## Chốt Pinyin/thanh điệu, từ vựng U1–U10, 7 trò chơi — 2026-12-02
- **Cờ nội dung:**
  - T-yige đã đóng: 一个 = yígè, thanh gốc yī gè (theo REF-T, Unihan, quy ước Q1); đã thêm vào quy tắc 一.
  - P-s-guide đã đóng: cách đọc s là [xư], bỏ câu chép lặp. Hướng dẫn khẩu hình riêng cho s tách thành cờ P-s-guide-text.
  - P-j/q/x-group: chốt cách hiển thị "Nhóm 6", tên nhóm chờ nguồn.
  - Còn mở 11 cờ.
- **`data/vocabulary_stage0.json` (mới, 15 mục):**
  - Mỗi mục khớp ít nhất 2 nguồn (HSK 3.1, CC-CEDICT, Unihan) và ghi rõ căn cứ.
  - 8 mục `hsk1_sample.json` đã đối chiếu (từ + câu).
  - 7 từ khóa U1.
- **Bài mới:** s0-u1-l1 "Từ khóa đầu tiên", s0-u10-l1 "Chào hỏi và giới thiệu đầu tiên". Selector `vocabulary`; quiz từ vựng có tham số `unit`.
- **Từ vựng theo bài:** `unitVocab.ts` suy ra từ thẻ bài học cho đủ U1–U10. Lộ trình có link "Từ vựng của bài (N)"; Thư viện lọc được theo bài và hiện câu ví dụ.
- **7 trò chơi chơi được**, dữ liệu từ `gameData.ts`, kết quả lưu `practice.games`, không cộng XP:
  - Tone Garden.
  - Number Dash (3 chế độ).
  - Pinyin Lab (chỉ dùng tổ hợp tách được đúng theo bảng của tài liệu).
  - Sentence Builder.
  - Detective Bloom.
  - Dialogue Café.
  - Character Match.
  - Mô tả trò chơi đã sửa khớp với cách chơi thực tế. Có "Trò chơi liên quan" ở các studio và trang mô-đun.
- Test: 205 · build không cảnh báo · trình duyệt desktop/mobile không lỗi, không tràn ngang.

## Chạy thử Phase 1 — 2026-12-02
- **Cài đặt sạch:** từ mã nguồn (không có `node_modules`): `npm ci` (13 giây), build không cảnh báo, typecheck/lint/205 test đều qua.
- **Quét toàn bộ trên dev server (desktop + iPhone):**
  - Onboarding đầy đủ, mọi trang, 12 mô-đun, mọi tab studio, 7 trò chơi, 404, tải lại link sâu.
  - Không lỗi JS, không lỗi HTTP, không tràn ngang.
  - Làm trọn cả 25/25 bài trên cả hai thiết bị; tiến độ lưu đúng.
  - Sau khi xong Chặng 0: trang chủ báo "đã hoàn thành tất cả", Chặng 1 mở (từ 2026-12-07 có 15 đơn vị theo giáo trình HSK 1).
- **Không phát hiện lỗi khởi chạy/điều hướng.** Chỉ bổ sung cấu hình:
  - Script `dev:lan`, `preview:lan` (mở cho điện thoại cùng Wi‑Fi).
  - `engines.node >=20.19.0`.
  - Hướng dẫn chạy trong `DEVELOPMENT.md`.
- **Người dùng gặp `npm error network` trên Windows:** lockfile chỉ dùng registry.npmjs.org, nên lỗi do mạng hoặc proxy của máy. Đã thêm `scripts/serve-dist.mjs` (`npm run serve`) chạy bản build `dist/` chỉ bằng Node.js; zip kèm `dist/`; `DEVELOPMENT.md` có các bước xử lý lỗi mạng npm.

## Nâng cấp Số đếm, Pinyin, Nét chữ và Thứ tự viết — 2026-12-03
- **Số đếm (bài s0-u6-l1):**
  - Học lần lượt từng chữ 0–10. Mỗi chữ có thẻ riêng: chữ Hán, Pinyin, thanh điệu, nghĩa, nút Nghe, số nét, phân tích cách viết và ví dụ thực tế từ REF-N.
  - Cách đọc ghép từ dữ liệu Pinyin (`features/pinyin/pronunciation.ts`): thanh điệu, thanh mẫu, vận mẫu, quy tắc viết; có lưu ý riêng cho 一, 二, 零.
  - Sau mỗi chữ có 2 câu luyện; phải chọn đúng mới qua (`retry`), điểm tính theo lần đầu. Cuối bài là ôn tập tổng hợp. Không còn bảng số ở đầu bài.
- **Tên nét:**
  - `data/stroke_names.json` (271/285 chữ) lấy từ cnchar-order, chỉ giữ khi số nét và hướng nét khớp Make Me a Hanzi.
  - 横撇/横钩 và 斜钩/卧钩 được phân định bằng đo đường tâm; ba cặp còn nhập nhằng hiển thị cả hai tên.
  - Pinyin và tên Việt lấy theo REF-H; 弯, 斜, 卧 lấy Pinyin theo Unihan; 竖钩 → "Sổ móc" là tên ghép, có ghi chú.
- **Phân tích thứ tự viết (`StrokeBreakdown`, theo mẫu 水):**
  - Nét thật từ dữ liệu, số thứ tự đặt tại điểm đặt bút, mũi tên theo đường tâm.
  - Xem lần lượt hoặc phát tự động; chọn một nét để xem tên, Pinyin, tên Việt và cách viết từng thành phần theo REF-H.
  - Có ở: "Nét & thứ tự viết" (mặc định 水, chọn được mọi chữ), Kho chữ (hoạt ảnh cũ vẫn giữ) và thẻ chữ số.
- **8 nét cơ bản (`BasicStrokeDetail`):**
  - Hình nét thật cắt từ chữ ví dụ của REF-H, kèm điểm đặt bút và mũi tên.
  - Có tên Trung/Pinyin/Việt, hình dáng và hướng nét (REF-H), cách thực hiện, ví dụ và các nét phát sinh.
  - Dùng trong bài s0-u8-l1 và studio. Đã bỏ các hình nét vẽ tay.
- **Quiz nhóm thanh mẫu:** đáp án chỉ ghi "Nhóm N – tên đặc điểm phát âm" (nhóm 6 chỉ ghi "Nhóm 6" vì cờ); danh sách thanh mẫu chỉ hiện trong lời giải.
- Test: 214 · build không cảnh báo · trình duyệt desktop/mobile: 4 luồng chạy, không lỗi, không tràn ngang.
- **Sửa lỗi (người dùng báo trên Windows: "Không tải được dữ liệu nét"):** file nét đặt tên bằng chữ Hán (`一.json`) bị Windows Explorer giải nén sai tên vì zip không bật cờ UTF-8. Đã đổi sang tên ASCII theo mã ký tự (`4e00.json`, `strokeFileName()`), và zip giờ tạo bằng Python với cờ UTF-8.

## Thứ tự nét, ngân hàng câu hỏi, bộ thủ gợi nhớ, giao tiếp ONBU — 2026-12-03
- Phân tích thứ tự nét: số nét đặt tự động không chồng nhau/không đè nét (`strokeLabels.ts`), mũi tên hướng viết mọi nét, nét đang chọn nổi bật; chế độ từng bước nét 1 → … → hoàn thành, xem lại quá trình viết, xem toàn bộ. Thứ tự nét giữ nguyên theo dữ liệu.
- Ngân hàng câu hỏi `quizBank.ts`: 23 dạng mới (điền, ghép, nghe, sắp xếp thứ tự nét…) cho thanh mẫu, vận mẫu, thanh điệu, số, nét, chữ Hán; dạng câu `order`/`match`; xáo trộn mỗi lượt; giải thích sau mỗi câu. 6 bài "Ôn tập" cuối chủ đề (Chặng 0: 31 bài), không lặp dạng câu liền nhau. Chế độ luyện mới trong Pinyin/Số đếm/Chữ Hán.
- Bộ thủ: hình gợi nhớ (19 bộ, `radicalArt.tsx`) + mẹo + cách viết, ghi rõ chỉ để ghi nhớ, không phải nguồn gốc chữ.
- Giao tiếp: `data/daily_conversation.json` — 361 câu từ ONBU 3000 câu (vi/zh/pinyin giữ nguyên tài liệu), 10 chủ đề, 3 cấp, 41 cặp hỏi–đáp. 159 câu cần rà soát để riêng ở `references/05-giao-tiep/ONBU_can_ra_soat.json`. Dialogue Café có 5 chế độ mới; Sentence Builder chơi được với câu giao tiếp.
- Tests: 237/237; kiểm tra trình duyệt desktop + iPhone 13, không lỗi console/tràn ngang.
- Còn lại: nghĩa tiếng Việt chưa đối chiếu tự động; chủ đề phân loại tự động theo từ khóa; 山 không có trong danh sách bộ thủ nguồn; chế độ nghe cần giọng tiếng Trung trên thiết bị.

## Ẩn/hiện Pinyin, Pinyin trong đáp án, flashcard cuối bài, trò chuyện nhiều lượt — 2026-12-04
- Nút “Ẩn Pinyin / Hiện Pinyin” dùng chung (bài học, thư viện từ vựng, câu ví dụ, trò chơi, hội thoại). Mặc định bật cho người mới; lưu trên thiết bị (`bloomingo.display.v1`). Pinyin hiện ngay dưới chữ Hán; dữ liệu không đổi.
- Đáp án chữ Hán trong trò chơi trắc nghiệm (Dialogue Café, Number Dash, Sentence Builder) có Pinyin lấy từ cùng bản ghi dữ liệu; nghĩa tiếng Việt hiện sau khi trả lời. Từ có nhiều cách đọc trong dữ liệu thì không hiện Pinyin.
- Flashcard tự động sau mỗi bài (mục lấy từ chính bài học, tối đa 12): lật thẻ, nghe, Đã nhớ / Cần ôn lại, thẻ trước/sau, tiến độ, học lại. “Cần ôn lại” lưu ở `progress.reviewLaterIds`, ôn lại trong Từ vựng → Flashcard.
- Dialogue Café → “Trò chuyện cùng Tiểu Ái”: kịch bản offline từ cặp hỏi–đáp đã kiểm chứng (so câu mẫu, không chấm ngữ pháp) + chế độ AI qua `server/ai-tutor-server.mjs` (cần khóa API; chỉ thử với máy chủ giả lập, chưa gọi AI thật). Bỏ liên kết cặp ONBU 1524→1525 (không khớp nghĩa).
- Tests: 249+; trình duyệt desktop + iPhone 13 không lỗi.

## Từ vựng Giáo trình chuẩn HSK 1 — 2026-12-07
- Nguồn: `references/06-hsk1/Giao_trinh_chuan_HSK1.pdf` (scan, không có lớp chữ). Chép tay bảng Từ vựng tr. 132–137 (`tu_vung_phu_luc_tr132-137.tsv`) → `data/vocabulary_hsk1.json`: 148 từ chính + 啊/吧 (bổ sung) + 北京, 中国, 美国, 大卫, 张; tên nhân vật (李月, 王方, 谢朋) không đưa vào.
- Pinyin đối chiếu tự động CC-CEDICT + HSK 3.1: 140/148 khớp cả hai, 8 khớp một (biến điệu/thanh nhẹ do sách ghi). App hiện dạng từ điển; dạng của sách giữ ở `pinyinTextbook`. Nghĩa tiếng Việt chép nguyên văn từ sách.
- Thư viện Từ vựng: lọc “Theo bài” có nhóm Giáo trình chuẩn HSK 1 (Bài 1–15), nhãn “HSK 1 · Bài n” + từ loại; thẻ Flashcard có bộ thẻ theo từng bài. Mục đã có từ nguồn khác giữ nghĩa cũ (vd. 块, 吃).
- Bản quyền: giáo trình có bản quyền — cần xin phép NXB trước khi phát hành công khai (`docs/10_THIRD_PARTY_DATA.md`).
- Tests: 254 (thêm `hsk1Vocabulary.test.tsx`); desktop + iPhone 13 không lỗi.

## Chặng 1 theo Giáo trình chuẩn HSK 1 — 2026-12-07
- 15 đơn vị `s1-u1`…`s1-u15` (tên bài theo sách), 43 bài: Từ mới · Bài khóa · Chú thích và luyện tập (bài 1, 2 không có chú thích).
- Dữ liệu `data/hsk1_textbook.json` (Zod: `src/data/content/hsk1Textbook.ts`), bài học `data/lessons_stage1.json`; selector `hsk1Dialogue`, `hsk1Grammar`; thẻ hội thoại mới; câu hỏi `dialogue-meaning/-reply/-pinyin/-listen` (`dialogueQuiz.ts`) chỉ dùng câu trong sách.
- Pinyin 427 chuỗi căn với CC-CEDICT: 426 khớp, 1 lỗi in (bài 7) đã sửa + ghi chú. Bản scan thiếu tr. 44–45 (chú thích bài 5) — hiển thị rõ là thiếu.
- Từ vựng HSK 1 gán vào đơn vị `s1-uN`. Chặng 1 vẫn mở sau khi xong Chặng 0 (quy tắc cũ). Quyết định bản quyền: dùng cá nhân, phi thương mại.
- Test: `stage1Textbook.test.tsx` (7); `npm run check` 304/304; kiểm tra desktop + iPhone 13 không lỗi console, không tràn ngang.
- Bổ sung 2026-12-07: **Đóng vai theo bài khóa** trong Luyện hội thoại (15 bài, Tiểu Ái đọc lời A, người học nói lời B, so với câu mẫu). **Bài 4 mỗi đơn vị «Ngữ âm, chữ Hán và vận dụng»** (selector `hsk1Practice`, 15 bài, chỉ thẻ, không chấm điểm): ngữ âm, câu lớp học (bài 1–2), chữ Hán (nét, chữ đơn, kết cấu, bộ), bài tập tranh/lượng từ, vận dụng, văn hóa (bài 5, 10, 15) — 117 mục, dữ liệu `sections` trong `data/hsk1_textbook.json`. Sách không in đáp án → ghi rõ «tự luyện». Pinyin phần này: 404 cặp khớp CC-CEDICT, 0 sai. Câu hỏi bài 3–8 là «trả lời theo thực tế» (`questionsKind`), tiêu đề thẻ đổi theo loại. Tổng 89 bài; `npm run check` 324/324.

## Chặng 2: Giáo trình chuẩn HSK 2 + câu giao tiếp — 2026-12-09
- 25 đơn vị, 65 bài.
  - `s2-u1`…`u15` theo 15 bài Giáo trình chuẩn HSK 2: Từ mới · Bài khóa · Chú thích và luyện tập.
  - `s2-u16`…`u25` là 10 chủ đề «Luyện câu» từ sách 3000 câu giao tiếp, đánh số lại từ `s2-u1`…`u10` cũ.
- Dữ liệu `data/hsk2_textbook.json` gồm 60 bài khóa (245 câu), 172 từ mới, 44 chú thích, 75 câu hỏi. Selector `hsk1Dialogue`/`hsk1Grammar` và quiz hội thoại nhận thêm `book: 2`. Thẻ ghi nguồn «GTC-HSK2 tr.N».
- Pinyin: 508 mục căn với CC-CEDICT, 507 khớp. 好好 hǎohāo giữ như sách. Lỗi in bài 12 «d'di» đã sửa và có ghi chú.
- Từ mới HSK 2 có trong thư viện từ vựng, gán đơn vị `s2-uN` và nhãn «HSK 2 · Bài N». 长 cháng/zhǎng là hai mục riêng.
- Bài 4 mỗi đơn vị `s2-u1`…`u15`: «Ngữ âm, chữ Hán và vận dụng» (selector `hsk1Practice` + `book: 2`), dữ liệu `references/07-hsk2/mo_rong/`. Pinyin đối chiếu CC-CEDICT 334/0 sai. Chặng 2 có 80 bài, tổng 169 bài; 421 test đạt.
- 2026-12-13 — Bài 5 «Khởi động, bài tập tranh (và văn hóa ở bài 5/10/15)» và bài 6 «Sách bài tập: đọc hiểu và chữ Hán» cho `s2-u1`…`u15` (selector `hsk1Practice` có thêm `kinds`; loại phần `warmup`, `workbook`; thẻ có ảnh cắt trang ở `public/textbook/hsk2/`, 78 ảnh). Dữ liệu gốc `references/07-hsk2/khoi_dong/`, `sach_bai_tap/`. Pinyin 772/772 khớp CC-CEDICT. Tất cả là tự luyện (sách không in đáp án). Chặng 2 có 110 bài, tổng 199 bài; 455 test đạt.
- 2026-12-14 — Phụ lục giáo trình HSK 2 (tr.135–143) → `data/hsk2_appendix.json`, bài `s2-u15-l7` «Phụ lục: bảng từ vựng, chữ Hán và bộ» (selector `hsk2Appendix`, chỉ bảng tra cứu). 174 từ khớp đúng từ mới từng bài; khác biệt in giữ nguyên + ghi chú; sửa lỗi in 以后 «yǐhōu». «Các từ bổ sung» (补充): Pinyin theo CC-CEDICT, 4 từ không có trong từ điển để trống. Tổng 200 bài; 461 test đạt.
- Chưa làm: phần nghe và ngữ âm của Sách bài tập, đề thi thử HSK 2 (cần âm thanh). Danh sách Vocab_HSK2 (772 từ) mới lưu ở `references/07-hsk2/`.
- Test: thêm `stage2Textbook.test.tsx` (8 test). `npm run check` 404/404, build OK. Desktop và iPhone 13 không lỗi console, không tràn ngang.

## Mục Đọc, Viết, Ngữ pháp — 2026-12-14
- Mở 3 mục kỹ năng (trước là «Sắp có»), chỉ dùng nội dung đã có của Giáo trình chuẩn HSK 1–2; logic ở `src/features/skills/textbookSkills.ts`.
  - **Đọc** `/hoc-tap/reading`: chọn giáo trình + bài (lưu trên URL), bài khóa có nghe từng câu, bật/tắt Pinyin và bản dịch; luyện đọc hiểu (hiểu nghĩa, chọn câu đáp, Pinyin) dùng bộ sinh câu hỏi hội thoại sẵn có.
  - **Ngữ pháp** `/hoc-tap/grammar`: 85 điểm ngữ pháp, tìm theo chữ Hán/tiếng Việt, lọc theo sách, xem giải thích, ví dụ, bảng; liên kết tới bài «Chú thích và luyện tập». Bài 5 HSK 1 hiện rõ là thiếu trang.
  - **Viết** `/hoc-tap/writing`: luyện viết chữ trong từ mới của từng bài (dùng lại `WritingSession`). Âm đọc chỉ hiện khi đúng âm đó có trong Pinyin của từ; nếu không, hiện từ chứa chữ.
- Chạy lại `npm run data:strokes`: dữ liệu nét 286 → 1019 chữ (thêm các chữ của giáo trình), 8 ký tự không có trong bộ dữ liệu.
- `LessonCardView` thêm tùy chọn `hideMeaning`; `WritingSession` ẩn dòng Pinyin khi không có âm đọc.
- Test: `skills.test.tsx` (7). `npm run check` 468/468, build OK; desktop + iPhone 13 không lỗi console, không tràn ngang.

## Chặng 3 — Giáo trình chuẩn HSK 3 (2026-12-15)
- Nguồn: `references/08-hsk3/Giao_trinh_chuan_HSK3.pdf` (bản tiếng Việt). 20 bài chép tay vào `references/08-hsk3/bai_khoa/NN.json`, gộp thành `data/hsk3_textbook.json`: 80 bài khóa (439 câu, bài 11–20 có bài khóa 4 là đoạn văn), 314 từ mới, 47 chú thích kèm 练一练.
- Pinyin chép từ khung «拼音课文» của sách; 784 cặp chữ–Pinyin đối chiếu CC-CEDICT: 782 khớp, 0 sai, 2 giữ như sách (2.99元, 是呀 «Shì a»).
- Sách **không in bản dịch bài khóa**: `vi = null`, thẻ ghi rõ, không có quiz nghĩa câu; app không tự dịch.
- `data/lessons_stage3.json`: s3-u1…u20 × 3 bài (Từ mới, Bài khóa, Chú thích và luyện tập) = 60 bài. 练一练 hiện thành bảng tự luyện (sách không in đáp án).
- Thư viện từ vựng thêm `hsk3Lesson`; giữ dạng in của sách (南(方), 不但……而且……). Sửa lỗi gộp: lượng từ 张 zhāng không còn gộp vào họ 张 Zhāng.
- Đọc/Viết/Ngữ pháp thêm HSK 3 (Đọc: thay «Hiểu nghĩa câu» bằng «Nghe và chọn câu», ẩn nút bản dịch).
- Test: `stage3Textbook.test.tsx` (7), cập nhật số bài 200 → 260. `npm run check` 535/535, build OK; desktop + iPhone 13 không lỗi console, không tràn ngang.

### Chặng 3 — phần mở rộng và phụ lục (2026-12-15)
- Chép `references/08-hsk3/mo_rong/01–20.json`: khởi động, bài tập 1–4, chữ Hán, vận dụng, tục ngữ (kind mới `proverb`), văn hóa (bài 5, 10, 15, 20). 52 ảnh cắt từ trang sách (`public/textbook/hsk3/`, script `crop_hsk3.py`). Pinyin chỉ ghi chỗ sách in: 271/271 khớp CC-CEDICT. Bài tập không có đáp án → tự luyện.
- Phụ lục tr.194–207 → `data/hsk3_appendix.json` (script `build_hsk3_appendix.py`, bản chép `phu_luc/`): 301 từ, 13 danh từ riêng, 13 từ vựng bổ sung, 32 từ liên quan, 5 «từ bổ sung» (Pinyin CC-CEDICT). Mọi từ mới của bài có đúng một lần; chỗ in khác bài học giữ như sách và ghi trong `meta.review`.
- Bài học: mỗi đơn vị thêm l4 «Khởi động và bài tập», l5 «Chữ Hán, vận dụng, tục ngữ (và văn hóa)»; s3-u20-l6 «Phụ lục: bảng từ vựng». Hàm dựng bảng phụ lục dùng chung cho HSK 2 và HSK 3.
- Test: thêm `hsk3Appendix.test.tsx` (4), 2 test mới trong `stage3Textbook.test.tsx`; số bài 260 → 301; nới timeout test số thứ tự nét (thêm chữ mới). `npm run check` 582/582, build OK; desktop + iPhone 13 không lỗi console, không tràn ngang.

## Git và GitHub Pages — 2026-12-26
- Mã nguồn lưu tại GitHub `quynhffng-hub/bloomingo-phase-1-development` (nhánh `main`). PDF/DOCX giáo trình gốc, `dist`, `node_modules`, zip không đưa lên Git.
- Triển khai: `.github/workflows/deploy.yml` build với `GITHUB_PAGES=true` (base `/bloomingo-phase-1-development/`, router dùng `BASE_URL`, `404.html` cho link sâu). Chạy local không đổi.
- Cần bật Settings → Pages → Source: GitHub Actions. Địa chỉ: https://quynhffng-hub.github.io/bloomingo-phase-1-development/

## Chặng 4 theo Giáo trình chuẩn HSK 4 (Tập 1) + file nghe — 2026-12-27
- Chép tay 10 bài (tr.10–136) từ ảnh trang: 5 bài khóa/bài (Pinyin chép từ khung «拼音课文», căn CC-CEDICT 655/656 khớp, 0 sai; câu «1%…100%» giữ như sách), 309 từ mới, 60 chú thích (gồm 比一比) + 练一练/做一做 tự luyện. Nguồn `references/09-hsk4/bai_khoa/` → `build_hsk4.py` → `data/hsk4_textbook.json`.
- 50 file nghe của sách nén 48 kbps vào `public/audio/hsk4/NN-K.mp3`; thẻ bài khóa có trình phát (`TextRecording` trong `LessonCards.tsx`), tải khi bấm phát.
- Chặng 4: s4-u1…u10 × 3 bài (từ mới, bài khóa, chú thích) = 30 bài (`data/lessons_stage4.json`; tổng 331). Thêm HSK 4 vào thư viện từ vựng, Đọc, Ngữ pháp, Viết.
- Không dịch bài khóa (sách không in). (Phần còn lại đã chép — xem mục dưới.)
- Test: 38 file, 617 test qua (thêm `stage4Textbook.test.tsx`); build qua.

## Chặng 4: khởi động, bài tập, mở rộng, vận dụng, văn hóa, đáp án, phụ lục — 2026-12-27
- Chép tay phần còn lại của 10 bài HSK 4 vào `references/09-hsk4/mo_rong/NN.json`: 热身 (13 ảnh cắt từ sách → `public/textbook/hsk4/`, `crop_hsk4.py`), câu hỏi theo bài khóa (chữ Hán, không Pinyin vì sách không in), 复述, 选词填空, 扩展 (同字词 + 做一做; loại mục mới `extension` «Mở rộng»), 运用, 文化.
- Đáp án cuối sách (tr.151–161) cho 热身1, 选词填空, 扩展·做一做 (`phu_luc/dap_an.json` → trường `answerKey`), hiện ở thẻ «Đáp án» ngay sau bài tập. (Đáp án 比一比·做一做 đã bổ sung — xem mục dưới.)
- Phụ lục tr.137–150 → `data/hsk4_appendix.json` (`build_hsk4_appendix.py`; schema dùng chung `appendixSchemaFor`): 300 từ mới khớp từng dòng với bài học, 15 danh từ riêng, 9 từ bổ sung, 37 từ 旧字新词, 7 từ 补充 (Pinyin CC-CEDICT).
- Bài học: s4-uN-l4 (khởi động + bài tập), s4-uN-l5 (mở rộng + vận dụng + văn hóa), s4-u10-l6 (phụ lục) → tổng 352 bài.
- Test: 38 file, 641 test qua; build qua; đã bấm thử s4-u7-l4/l5, s4-u10-l6 trên trình duyệt, không lỗi.

## Chặng 4: đáp án 比一比 + ảnh văn hóa đủ 10 bài — 2026-12-27
- Đáp án 比一比·做一做 (tr.151–160) cho cả 10 bài: `phu_luc/dap_an.json` (`compare`) → `practice.answerKey`; câu 1–2 lấy từ mẫu của sách. Thẻ «Đáp án» hiện ngay sau thẻ luyện tập trong bài chú thích (s4-uN-l3).
- Ảnh văn hóa cho bài 1–5, 9, 10 (bài 3 ghép 2 hình ở hai bên đoạn văn; `crop_hsk4.py` nhận nhiều khung) → 20 ảnh, 1,4 MB.
- Test: 38 file, 642 test qua; build qua.

## Not yet implemented
- s0-u1 (Tiếng Phổ thông là gì?) và s0-u10 (Chào hỏi) — chưa có tài liệu nguồn.
- Chặng 3: không có đáp án bài tập (trang nhantriviet.com bị chặn mạng); bài khóa không có bản dịch tiếng Việt. Chặng 4 trở đi chưa có nguồn.
- Từ vựng theo chủ đề / HSK 2+: cần nghĩa tiếng Việt có nguồn (HSK 1 đã có từ giáo trình)
- Chú thích bài 5 (thiếu trang scan, người dùng chọn bỏ qua); bài tập nghe của sách (cần audio gốc); tranh minh họa của bài tập tranh (chỉ có câu khung).
- Mọi mục Học tập đã mở (Nói, Nghe, Tiếng Trung sinh tồn: 2026-12-28); Đọc chưa có đoạn văn phân cấp (chờ nguồn).
- Dialogue Café/Sentence Builder còn ít câu (chỉ câu đã đối chiếu)
- Phần thưởng, tủ đồ, khu vườn, huy hiệu cho Tiểu Ái
- Audio đã kiểm duyệt (hiện dùng giọng đọc của thiết bị)
- Authentication and cloud sync
- AI pronunciation evaluation
- Full reviewed curriculum content

## Next recommended task
Bổ sung tr. 44–45 (bài 5) nếu có bản đầy đủ; tài liệu giải thích khái niệm cho U1 và hội thoại cho U10; tài liệu ngữ âm cho tên nhóm j/q/x và khẩu hình s.

## Known issues / notes
- s0-u1 mới có phần từ khóa, s0-u10 mới có từ/câu chào hỏi cơ bản; phần giải thích khái niệm và hội thoại giới thiệu dài vẫn chờ nguồn (`references/NGUON_CON_THIEU_S0-U1_S0-U10.md`). Chặng 1 mở khi hoàn thành Chặng 0.
- 30 mục "cần bổ sung nguồn" và 7 mục "có nghi vấn" chưa được đưa vào dữ liệu; cần đối chiếu nguồn chuẩn có thật trước khi dùng.
- Giọng Web Speech phụ thuộc thiết bị (Chromium headless/Linux thường không có giọng tiếng Trung). Chữ đa âm đọc đơn lẻ có thể sai âm; cần giáo viên nghe duyệt. Pipeline Google TTS (`npm run data:tts`) giữ sẵn, chưa dùng vì cần Billing.
- 11 cờ nội dung vẫn mở (P-j/q/x-group, P-s-guide-text, H-竖弯/横钩 thiếu nghĩa, H-rad-cao, H-rule-feng, H-card-tianye, H-card-yanyu, H-card-numbering) — cần tài liệu gốc.
- Phông chữ Hán dùng phông hệ thống (`font-hanzi`); cân nhắc tự host Noto Sans SC khi có nhiều nội dung chữ Hán.

## Decisions
- Product name: Bloomingo
- Initial interface language: Vietnamese
- Target language: Mandarin Chinese
- Default script: Simplified Chinese
- First platform: responsive web app
- Stack: Vite + React + TypeScript + Tailwind CSS v4 + React Router + Zod
- Onboarding lưu trong hồ sơ (một nguồn dữ liệu duy nhất cho thời gian học mỗi ngày), không tách key riêng
- Mascot: Tiểu Ái, mèo hoa nguyên bản; tương tác chỉ mang tính trang trí, không cộng điểm
- URL tiếng Việt không dấu (`/hoc-tap`, `/lo-trinh`, …)

## Mục Nói: luyện nhại câu theo bài khóa — 2026-12-28
- Mở mục «Nói» (`/hoc-tap/speaking`, `SpeakingStudioPage.tsx`, dữ liệu `shadowing.ts`): chọn sách HSK 1–4, bài, bài khóa; từng câu: nghe mẫu (giọng đọc thiết bị) → ghi âm → nghe lại / «Mẫu rồi giọng bạn»; danh sách câu, đánh dấu câu đã ghi; HSK 4 có thêm file nghe cả bài của sách.
- Ghi âm (`services/audio/recorder.ts`): chỉ xin micro khi bấm «Ghi âm», tự dừng sau 20 giây, bản ghi chỉ ở bộ nhớ trang (không lưu, không gửi đi). Có thông báo khi trình duyệt không hỗ trợ, bị chặn micro hoặc không có giọng đọc.
- Không chấm điểm phát âm (chưa có dịch vụ thật). Mục «Nghe» vẫn «Sắp có».
- Test: 39 file, 647 test qua; build qua; thử trên Chromium với micro giả (máy tính và điện thoại), không lỗi, không tràn ngang.

## Mục Nghe + tự chấm điểm (Nghe, Nói) — 2026-12-28
- Mở mục «Nghe» (`/hoc-tap/listening`, `ListeningStudioPage.tsx`, dữ liệu `listening.ts`), sách HSK 1–4:
  - Trắc nghiệm nghe: nghe chọn từ, nghe chọn nghĩa, nghe chọn câu, nghe xếp thứ tự câu (thẻ sắp xếp nay có nút nghe). Lưu kết quả luyện tập như các mục khác.
  - Nghe viết lại: gõ chữ Hán hoặc Pinyin không dấu, chấm 0–100 theo chữ/chữ cái đúng thứ tự, tô màu chữ đúng/sai, hiện đáp án, điểm trung bình cuối bài.
  - HSK 4: file nghe của sách, lời ẩn đến khi bấm «Nghe xong, hiện lời».
- Mục «Nói» thêm bước 4 «Chấm điểm»: dùng nhận dạng giọng nói của trình duyệt (Web Speech, lấy tới 5 phương án), so từng chữ với câu của sách (`utils/textMatch.ts`, đổi số Ả Rập sang chữ), điểm 0–100, chữ đúng xanh/sai đỏ, điểm tốt nhất và trung bình theo bài khóa (chỉ trong phiên). Có ghi rõ: Chrome/Edge gửi giọng nói tới máy chủ nhận dạng của Google/Microsoft; điểm không chấm riêng thanh điệu, chỉ để tham khảo. Trình duyệt không hỗ trợ (vd. Firefox) → nút tắt kèm hướng dẫn.
- Test: 41 file, 658 test qua; build qua; thử Chromium máy tính + điện thoại, không lỗi, không tràn ngang.

## Mục Tiếng Trung sinh tồn — 2026-12-28
- Mở mục (`/hoc-tap/survival`, `features/survival/`): 9 tình huống (chào hỏi; cảm ơn, xin lỗi; giới thiệu; trong lớp, khi chưa hiểu; hỏi đường, đi lại; mua sắm; ăn uống; hỏi giờ/ngày; nhờ giúp đỡ, ốm đau).
- Dữ liệu `src/data/content/survival.ts` chỉ chứa tham chiếu: câu, Pinyin, nghĩa đọc thẳng từ GTC HSK 1–2 (bài khóa, 课堂用语) và «3000 câu giao tiếp» (đã khớp CC-CEDICT). Test kiểm tra mọi tham chiếu tồn tại và có bản dịch.
- Mỗi tình huống: «Câu cần nhớ» (nghe, nói và chấm điểm từng câu bằng nhận dạng giọng nói của trình duyệt), «Hội thoại» (3–4 bài khóa ngắn, nghe từng câu hoặc cả đoạn, ẩn/hiện Pinyin và nghĩa), «Luyện tập» tự chấm (hiểu nghĩa, nói thế nào, nghe chọn câu, chọn câu đáp).
- Test: 43 file, 665 test qua; build qua; thử Chromium máy tính + điện thoại, không lỗi.

## Tiếng Trung sinh tồn: chỉnh bản dịch cho tự nhiên — 2026-12-28
- 94/160 câu của mục được chỉnh bản dịch tiếng Việt (`SMOOTH_VI` trong `src/data/content/survival.ts`): sửa dịch sát chữ, sai thứ tự (vd. 咖啡还是茶), xưng hô theo tranh («Cô tên gì?» → «Bạn tên là gì?»), đổi 块 → tệ, giải thích 斤. Chữ Hán và Pinyin giữ nguyên; bản dịch của sách vẫn hiện bên cạnh («sách dịch: …»). Chỉ áp dụng trong mục này, các bài học khác vẫn dùng bản dịch của sách.
- Test: 43 file, 666 test qua; build qua.

## Chỉnh bản dịch tiếng Việt cho tự nhiên (HSK 1–2, Chặng 2) — 2026-12-28
- `data/vi_smooth.json` (tạo bởi `references/10-ban-dich/build_vi_smooth.py`): 357 câu — HSK 1 bài khóa 52, 课堂用语 5, HSK 2 bài khóa 82, «3000 câu giao tiếp» 218 (277 câu sửa tay; phần còn lại là quy tắc chính tả/văn phong cho sách «3000 câu»: cô ta→cô ấy, Tiếng Trung→tiếng Trung, Hàng ngày→Hằng ngày, mầu/tầu/café…). Chữ Hán, Pinyin không đổi.
- Áp dụng tại tầng dữ liệu (`viSmooth.ts` → `hsk1Textbook.ts`, `stage2Phrases.ts`, `conversation.ts`) nên bài học, Đọc, luyện tập, trò chơi, Tiếng Trung sinh tồn dùng chung một bản dịch; bản dịch gốc giữ ở `viSource` và hiện trong chú thích thẻ («Sách dịch: …»). Mục sinh tồn bỏ bảng riêng, dùng chung tệp này.
- Test: 44 file, 669 test qua; build qua; kiểm tra trên trình duyệt.

## Chỉnh nghĩa từ mới (HSK 1–2) — 2026-12-28
- `references/10-ban-dich/word_smooth.py` → mục `words` của `data/vi_smooth.json`: 72 nghĩa từ (khóa «chữ Hán|nghĩa sách in»), áp dụng cho danh sách từ mới trong bài, bảng từ vựng HSK 1 (`vocabulary_hsk1.json`) và phụ lục HSK 2. Bỏ lối dịch sát chữ («có màu trắng» → «trắng»), rút gọn giải thích hư từ, sửa nghĩa hẹp («tên (là)» → «gọi; tên là»). Nghĩa sách in giữ ở `viSource`/`meaningViSource`, hiện trong ghi chú từ («sách: …»).
- Test: 670 qua; build qua; kiểm tra trên trình duyệt.
