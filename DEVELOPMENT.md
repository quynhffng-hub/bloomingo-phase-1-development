# Bloomingo — Hướng dẫn phát triển

## Yêu cầu
- Node.js 20.19+ hoặc 22+ (đã kiểm tra với Node 22), npm 10+.

## Chạy website
```bash
npm install        # cài thư viện (lần đầu)
npm run dev        # chạy bản phát triển tại http://localhost:5173
```

## Chạy thử Phase 1 trên máy tính và điện thoại
1. Cài Node.js 20.19+ (khuyên dùng 22 LTS), giải nén dự án, mở terminal trong thư mục dự án.
2. `npm install` (lần đầu, khoảng 15 giây).
3. Chạy một trong hai:
   - Bản phát triển: `npm run dev:lan` → mở http://localhost:5173
   - Bản production: `npm run build` rồi `npm run preview:lan` → mở http://localhost:4173
4. Điện thoại: kết nối **cùng mạng Wi‑Fi** với máy tính, mở địa chỉ dòng `Network:` mà terminal in ra (ví dụ `http://192.168.1.23:5173`).
   - Windows: nếu tường lửa hỏi, chọn cho phép Node.js trên mạng Private.
   - macOS: cho phép "node" nhận kết nối đến nếu được hỏi.
   - Không mở được: kiểm tra cùng Wi‑Fi (không phải mạng khách/cách ly), tắt VPN, thử lại địa chỉ IP.
5. Dữ liệu học (onboarding, tiến độ, từ đã nhớ) lưu trong trình duyệt của từng thiết bị; muốn làm lại từ đầu: Hồ sơ → Xoá dữ liệu.
6. Nút "Nghe" dùng giọng đọc tiếng Trung của thiết bị; nếu thiết bị không có giọng, nút được ẩn và trang hiện hướng dẫn.

### Chạy không cần `npm install` (khi mạng chặn npm)
Gói zip có sẵn bản build trong `dist/`. Chỉ cần Node.js:
```bash
node scripts/serve-dist.mjs
```
Mở http://localhost:4173 trên máy tính; điện thoại mở địa chỉ "Điện thoại:" mà lệnh in ra. Bản này không tự cập nhật khi sửa code (cần `npm install` + `npm run build`).

### Lỗi `npm error network` khi `npm install`
Máy không kết nối được tới https://registry.npmjs.org (dự án không dùng registry riêng). Kiểm tra lần lượt:
1. `npm config get registry` phải là `https://registry.npmjs.org/` — nếu khác: `npm config set registry https://registry.npmjs.org/`
2. Proxy cũ: `npm config get proxy` và `npm config get https-proxy`; nếu có giá trị mà bạn không dùng proxy: `npm config delete proxy` và `npm config delete https-proxy`
3. Kiểm tra kết nối: `npm ping`
4. Mạng công ty/trường cần proxy: `npm config set proxy http://<proxy>:<port>` và `npm config set https-proxy http://<proxy>:<port>`
5. Thử mạng khác (ví dụ phát Wi‑Fi từ điện thoại), tắt VPN/phần mềm chặn quảng cáo.

## Lệnh khác
| Lệnh | Tác dụng |
|---|---|
| `npm run build` | Kiểm tra kiểu TypeScript + build bản production vào `dist/` |
| `npm run preview` | Chạy thử bản build tại http://localhost:4173 |
| `npm run dev:lan` / `npm run preview:lan` | Như trên, mở thêm cho điện thoại cùng mạng Wi‑Fi |
| `npm run serve` (hoặc `node scripts/serve-dist.mjs`) | Chạy bản build trong `dist/` chỉ với Node.js, không cần cài thư viện |
| `npm run typecheck` | Chỉ kiểm tra kiểu TypeScript |
| `npm run lint` | ESLint |
| `npm test` | Chạy test (Vitest + Testing Library) |
| `npm run check` | typecheck + lint + test |

Khi deploy lên hosting tĩnh, cần cấu hình chuyển mọi đường dẫn về `index.html` (SPA fallback) vì ứng dụng dùng client-side routing.

## Công nghệ
React 19 · TypeScript · Vite · Tailwind CSS v4 · React Router v7 · Zod · lucide-react · Vitest.

## Cấu trúc thư mục
```text
src/
  app/            App, routes, navigation (nguồn duy nhất cho menu), providers
  components/
    brand/        Logo, BlossomMark
    mascot/       TieuAi (SVG), MascotCompanion
    layout/       AppLayout (sidebar desktop, top bar + tab bar mobile)
    ui/           Button, Card, StatusBadge, Progress, PageHeader, Notice, ConfirmDialog
  features/       home, learn, roadmap, games, pet, profile, onboarding, not-found — mỗi trang một thư mục
  data/           curriculum, learn modules, games, mascot — nội dung tách khỏi giao diện
  services/       storage (localStorage an toàn), profile, progress — có interface Repository
  hooks/ utils/ types/ styles/ test/
```

## Onboarding
- Lần đầu truy cập, mọi route chuyển tới `/chao-mung` (xem `src/app/RequireOnboarding.tsx`).
- Logic từng bước là reducer thuần trong `src/features/onboarding/onboardingFlow.ts` (có test riêng).
- Muốn xem lại onboarding khi phát triển: vào Hồ sơ → "Thực hiện lại thiết lập", hoặc xoá key `bloomingo.profile.v1` trong localStorage.

## Bài học (cột mốc 3)
- Nội dung kiến thức: `data/pinyin_initials_finals.json`, `data/numbers_zh_vi.json`, `data/hanzi_foundations.json` (schema: `src/data/content/foundations.ts`).
- Bài học: `data/lessons_stage0.json` — mỗi bước là `cards` (selector) hoặc `quiz` (generator). Thêm bài mới: thêm mục JSON, không cần sửa UI. Selector/generator hợp lệ liệt kê trong `src/data/lessons/lessons.ts`.
- Thẻ học: `src/features/lessons/content.ts`; câu hỏi: `src/features/lessons/quiz.ts` (đáp án và phương án nhiễu chỉ lấy từ dữ liệu).
- Mục có `flags` hoặc nằm trong `data/content_flags.json` không được dùng trong bài học; khi xử lý xong, cập nhật dữ liệu và đổi `status` thành `resolved`.

## Trò chuyện với AI (tùy chọn)
Dialogue Café → “Trò chuyện cùng Tiểu Ái” có hai chế độ:
- **Luyện theo kịch bản** — luôn chạy được, không cần mạng: câu hỏi và câu mẫu là các cặp hỏi–đáp đã kiểm chứng trong `data/daily_conversation.json`. Câu trả lời được **so với câu mẫu**; chế độ này không chấm ngữ pháp tự do.
- **Trò chuyện với AI** — chỉ bật khi máy chủ gia sư AI đang chạy. Khóa API nằm trên máy chủ, không bao giờ nằm trong mã web. Nội dung AI tạo được ghi “AI tạo — chưa kiểm duyệt”.

Cần có: tài khoản Claude Console (có tính phí theo lượng dùng). Cách chạy:
```bash
ant auth login   # hoặc đặt ANTHROPIC_API_KEY=...
AI_TUTOR_USE_PROFILE=1 npm run ai:server   # dùng khi đăng nhập bằng ant; nếu dùng khóa API thì chỉ cần: npm run ai:server
npm run dev      # hoặc npm run build && npm run preview — cả hai chuyển /api tới máy chủ AI (cổng 8787)
```
Biến tùy chọn: `AI_TUTOR_MODEL` (mặc định `claude-opus-5-5`), `AI_TUTOR_PORT` (8787), `AI_TUTOR_ORIGINS`, `VITE_AI_TUTOR_URL` (khi máy chủ AI ở địa chỉ khác). `npm run serve` (serve-dist) không chuyển `/api`, nên ở đó chế độ AI hiển thị “Chưa kết nối”.

## Quy ước
- **Design tokens** nằm trong `src/styles/index.css` (`@theme`). Màu pastel `-100…-400` chỉ dùng cho nền/trang trí; chữ dùng `ink`, `ink-muted` hoặc sắc độ `-700`.
- **Trạng thái tính năng**: dùng `StatusBadge` (`available` / `preview` / `coming-soon`). Không tạo nút giả — tính năng chưa có phải hiện rõ "Sắp ra mắt" hoặc nút bị vô hiệu hoá.
- **Dữ liệu người học** chỉ đi qua `ProfileRepository` / `ProgressRepository`; thay bằng backend sau này mà không sửa giao diện.
- **Tiến độ** chỉ tăng khi bài học thật được hoàn thành; đơn vị chưa có bài (`lessonIds: []`) luôn ở trạng thái "đang soạn nội dung".
- **Nội dung tiếng Trung** phải được kiểm duyệt (xem `docs/08_CONTENT_GUIDELINES.md`). Không ghi nhãn HSK chính thức.
