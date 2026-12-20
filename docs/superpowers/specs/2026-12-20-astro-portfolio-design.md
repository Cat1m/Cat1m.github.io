# Thiết kế: chuyển cat1m.github.io từ Flutter Web sang Astro, cập nhật CV 2027

Ngày: 2026-12-20 · Trạng thái: chờ user duyệt

## Ý định và lý do
Site portfolio hiện là Flutter Web (CanvasKit): tải chậm, Google và AI không đọc được chữ vì nội dung vẽ lên canvas.
Nội dung nằm hard-code trong các `*_repository.dart` và còn ghi "Flutter Expert", lỗi số 1 trong kế hoạch CV
(`Kế hoạch CV Flutter 2027_1.md`). Chiến lược tìm việc 12/2026 – 4/2027 cần một trang công khai: recruiter bấm link
trong CV là thấy ngay nội dung, một AI được hỏi về Chien đọc được HTML, và trang `/cv` in ra PDF.

User đã dùng Astro ở `D:\my_project\astro\t_gym`, thấy nhanh hơn thật.

## Mục tiêu
- Site tĩnh tải nhanh, nội dung nằm sẵn trong HTML (không cần JS).
- Theo **CV quốc tế 2027** (tiếng Anh, có dòng "Open to remote | UTC+7").
- Một nguồn dữ liệu duy nhất sinh ra trang chủ, `/cv`, `/cv.md`, `/resume.json`, `/llms.txt`, JSON-LD.
- Chỉ hiện những gì có thật; chưa làm xong thì không hiện.
- Sửa CV bằng cách sửa một file dữ liệu.

## Không làm
- Không song ngữ EN/VI. Không blog riêng (chỉ liệt kê link Medium). Không chế độ tối. Không animation (bỏ Lottie, Rive).
- Không CMS, không backend, không form liên hệ gửi mail.
- Không Tailwind, không React/Vue island.

## Anti-goals (thất bại dù chạy được)
- Site hiện project hoặc con số chưa có thật (`[X]`, "Coming soon" kèm link chết).
- Giao diện trông như template mặc định, hoặc nặng hơn Flutter cũ về cảm giác chờ.
- Nội dung site và `/cv` PDF lệch nhau.

## Ràng buộc
- Deploy GitHub Pages ở root `Cat1m.github.io`, nhánh `gh-pages` như hiện tại.
- Repo là của user (owner), `CLAUDE.md` được sửa. Không push, không merge khi user chưa đồng ý.
- Tên công ty đúng là **Hùng Duy** (file kế hoạch ghi nhầm "Hưng Duy"); bản tiếng Anh ghi "Hung Duy Group".
- Hàm khó đã có người giải (schema CV) thì dùng chuẩn có sẵn thay vì tự đặt.

## Approaches
**Nguồn dữ liệu** (user chọn B):
- A. Astro content collections + schema Zod tự định nghĩa: linh hoạt, nhưng không theo chuẩn chung.
- **B. `resume.json` theo chuẩn JSON Resume** (`@jsonresume/schema` 1.11.0): chuẩn công khai, tool và AI đọc được,
  một file. Field riêng đặt khóa mở rộng. ← chọn.
- C. Một file `site.ts`: đơn giản nhất, không có kiểm tra lúc build.

**CSS** (user chọn A): A. CSS thuần (`tokens.css` + `<style>` scoped của Astro) ← chọn: site nhỏ, Astro đã có
scoped style, trang in `/cv` viết rõ hơn, tránh giao diện template; B. Tailwind 4 như `t_gym`: quen tay hơn, nhưng
thêm dependency không cần.

**Giao diện** (user chọn A theo phong cách Stanford CV, qua mockup): A. tài liệu một cột ← chọn; B. sidebar cố
định; C. chữ lớn nền tối.

**Deploy:** A. giữ `peaceiris/actions-gh-pages` build `dist/` lên `gh-pages` ← chọn (không phải đổi setting
Pages); B. `withastro/action` + `actions/deploy-pages` (phải đổi Pages source).

**Mã nguồn Flutter:** gắn tag `flutter-v1` rồi xóa khỏi `main` ← chọn; hoặc chuyển vào `legacy/`.

## Thiết kế
### Giao diện (mockup đã duyệt: `.superpowers/brainstorm/*/content/stanford-style.html`)
Theo mẫu "Sample Chronological Resume" của Stanford Career Center:
- Nền trắng, chỉ sáng, một cột rộng tối đa khoảng 760px, căn giữa. Chữ đen.
- **Font: Source Serif 4** (biến thiên, subset latin + vietnamese, vì tên "Lê Minh Chiến" cần dấu), tự host qua
  Astro Fonts API (`fontProviders.fontsource()` hoặc `google()`, tải lúc build, phục vụ từ domain site). `/cv` dùng cùng font.
- Header: tên small caps, rồi 2–3 dòng liên hệ ngăn bằng "•" (chức danh/địa điểm/email/điện thoại; link; dòng remote).
- Mỗi mục: đường kẻ ngang 1px, tiêu đề small caps. Hàng nội dung có lưới 2 cột: cột trái ~84px cho ngày tháng
  (`9/2023 – present`), cột phải cho tên in đậm + gạch đầu dòng. Trên mobile cột ngày tháng xếp lên trên.
- Thứ tự mục: Summary, Experience, Projects, Open Source, Education, Skills (gồm Languages). Project `building`
  hiện nhãn "In progress" nhỏ, không link.
- Màu nhấn duy nhất: link gạch chân. Không icon, không ảnh đại diện trên `/cv`.

### Dữ liệu
- `src/data/resume.json` theo JSON Resume. Field riêng đặt dưới khóa mở rộng (vd `projects[].x-status` =
  `planned | building | shipped`); builder phải kiểm tra `additionalProperties` trong `schema.json` thật.
- `loadResume()`: (1) validate theo schema, (2) chặn placeholder khớp
  `/\[(X|N|Y|x\.x|99\.x|5th app|Optional)[^\]]*\]/`, build fail nếu còn, (3) lọc project: `planned` ẩn,
  `building` hiện không link, `shipped` hiện đầy đủ. Mọi trang và endpoint chỉ đọc qua hàm này.

### Trang và endpoint
- `/` (trang chủ như mockup), `/cv` (cùng dữ liệu, `print.css` với `@page` A4, `break-inside: avoid`, không ảnh,
  nút/chỉ dẫn Ctrl+P), `/404`.
- Lớp cho máy đọc: `/resume.json` (đã lọc), `/cv.md`, `/llms.txt`, JSON-LD `ProfilePage` + `Person`, `robots.txt`
  cho phép bot tìm kiếm AI, sitemap. `llms.txt` hiện ít được ChatGPT/Perplexity tải; làm vì rẻ, không kỳ vọng hiệu quả.
- Nút "Download CV" trên trang chủ trỏ tới `/cv`.

### Stack và hạ tầng
Astro 7 (hiện 7.5.2), `@astrojs/sitemap`, `@jsonresume/schema`, Vitest. Mượn tổ chức của `t_gym` (`SEOHead.astro`,
`src/config/site.ts`) nhưng t_gym ở Astro 5.17 nên tra docs v7 trước khi chép cấu hình. Workflow deploy:
Node, `npm ci`, `astro check`, `npm test`, `npm run build`, đẩy `dist/` lên `gh-pages` kèm `.nojekyll`.

### Kiểm thử (viết test trước, tên theo kịch bản)
`hides planned projects`, `shows building project without links`, `fails on leftover [X] placeholder`,
`rejects resume that breaks JSON Resume schema`, `cv.md contains every visible section`,
`resume.json endpoint omits hidden projects`.

## Nội dung
- Soạn từ `Le Minh Chien CV 2027_1.md`. Mọi bullet còn `[X]/[N]` viết lại định tính hoặc bỏ; user duyệt từng bullet
  trước khi vào `resume.json`.
- Ban đầu chỉ project `building`/`shipped` hiện ra. Theo lộ trình, project đầu tiên (quality template) bắt đầu 12/2026.
- Tên app thứ 5 và bài Medium để user cung cấp.
- Dùng được từ site cũ: avatar (`assets/images/avatar.jpg`, chỉ khi cần), danh sách blog trong
  `lib/features/blogs/blog_repository.dart`, thông tin liên hệ.

## Việc để builder tự quyết (ghi chú lại trong plan)
Tên file/thư mục cụ thể, thứ tự chữ trong dòng liên hệ, cách tự động hóa Playwright/Lighthouse, ngưỡng trang in (≤ 2).

## Kiểm tra hoàn thành
`npm test` xanh, `astro check` sạch, `npm run build` ra `dist/`; trang `/`, `/cv`, `/404` không có chữ "Expert" hay
placeholder; HTML đọc đủ nội dung khi tắt JS; `/resume.json` qua schema; `/cv` ra PDF 1 cột, chữ chọn được, ≤ 2 trang;
Lighthouse Performance và SEO ≥ 95; workflow xanh sau khi user cho push.
