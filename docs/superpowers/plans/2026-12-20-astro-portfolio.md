# Astro Portfolio Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Thay site Flutter Web của Le Minh Chien bằng site tĩnh Astro 7 theo CV quốc tế 2027, phong cách Stanford CV, một nguồn dữ liệu `resume.json`.

**Architecture:** `src/data/resume.json` (chuẩn JSON Resume + khóa mở rộng) đi qua `loadResume()` (validate, chặn placeholder, lọc project) rồi tới mọi đầu ra: trang `/`, `/cv`, `/resume.json`, `/cv.md`, `/llms.txt`, JSON-LD. Logic nằm trong `src/lib/` (thuần TypeScript, test bằng Vitest), trang `.astro` chỉ ghép.

**Tech Stack:** Astro 7 (7.5.2 lúc viết plan), CSS thuần, Source Serif 4 (Astro Fonts API), Vitest, `@jsonresume/schema` 1.11.0 + `ajv`, `@astrojs/sitemap`, Playwright + `pdf-lib` (chỉ script kiểm tra).

**Spec:** `docs/superpowers/specs/2026-12-20-astro-portfolio-design.md`

## Global Constraints

- Tiếng Anh, bản CV quốc tế, chỉ giao diện sáng, không Tailwind, không animation, không JS phía client cho nội dung.
- Font: Source Serif 4, subset `latin` + `vietnamese`, tự host qua Astro Fonts API. `/cv` dùng cùng font.
- Cột ngày tháng dạng `9/2023 – present`; layout 760px tối đa; mục theo thứ tự Summary, Experience, Projects, Open Source (gồm Writing), Education, Skills (gồm Languages, Certifications).
- Placeholder bị chặn: `/\[(X|N|Y|x\.x|99\.x|5th app|Optional)[^\]]*\]/`; build phải fail nếu còn.
- Project `x-status`: `planned` ẩn, `building` hiện nhãn "In progress" và **không bất kỳ URL nào**, `shipped` hiện đầy đủ.
- Không có chữ "Expert" ở đâu trong site. Công ty ghi "Hung Duy Group" (tiếng Anh); chữ tiếng Việt trong repo viết "Hùng Duy".
- Site URL: `https://cat1m.github.io`. Deploy: `dist/` lên nhánh `gh-pages` kèm `.nojekyll`.
- **Không tự commit, không push, không merge.** Mỗi task kết thúc bằng bước "đề xuất commit message rồi chờ user" (không thêm `Co-Authored-By`). Lệnh xóa file chỉ chạy sau khi user xem danh sách.
- Không comment trong code trừ 1 dòng giải thích *vì sao* khi code trông thừa mà cố ý. Ghi file có tiếng Việt bằng Write/Edit, không heredoc.
- Tên commit/branch: branch `astro-migration`, tag `flutter-v1`.

## Review Focus

Các đầu vào mà spec không nói rõ nhưng dễ vỡ nhất (mỗi dòng có test ở task nêu trong ngoặc):

1. Không còn project nào hiện ra (mọi project `planned`): không in tiêu đề mục Projects/Open Source rỗng ở `/`, `/cv`, `/cv.md`, `/llms.txt` (Task 6, 8).
2. Project `building` có `url`/`repository` trong dữ liệu: URL không được lọt vào bất kỳ đầu ra nào (HTML, JSON, Markdown, llms.txt, JSON-LD) (Task 4, 6).
3. Tên và nội dung có dấu tiếng Việt ("Lê Minh Chiến" làm `alternateName`): file build phải chứa subset `vietnamese` của font và endpoint văn bản trả `charset=utf-8` (Task 7, 8).
4. Dòng liên hệ dài (URL pub.dev, email) trên điện thoại 375px và trang in A4: không tràn ngang, `/cv` ≤ 2 trang (Task 9, 12).
5. Trường tùy chọn thiếu (không `highlights`, không `url`, không `endDate`): không in "undefined", không có gạch đầu dòng rỗng, không có link rỗng (Task 5, 6, 8).

## Cấu trúc file

```
astro.config.mjs        vitest.config.ts       tsconfig.json       package.json
public/                 favicon.svg|ico, robots.txt (sinh từ endpoint thì không cần)
scripts/cv-pdf.mjs      in /cv ra PDF, báo số trang, thoát 1 nếu > 2
src/config/site.ts      SITE: name, url, locale, description
src/data/resume.json    nguồn dữ liệu duy nhất
src/lib/resume/types.ts       Resume, ResumeProject, PublicResume, ProjectStatus
src/lib/resume/schema.ts      validateResume
src/lib/resume/placeholders.ts findPlaceholders
src/lib/resume/projects.ts    visibleProjects
src/lib/resume/load.ts        loadResume
src/lib/resume/format.ts      formatRange
src/lib/resume/markdown.ts    toMarkdown, toLlmsTxt
src/lib/resume/jsonld.ts      toJsonLd
src/components/SEOHead.astro  ResumeDocument.astro  Entry.astro
src/layouts/Base.astro
src/pages/index.astro cv.astro 404.astro resume.json.ts cv.md.ts llms.txt.ts robots.txt.ts
src/styles/tokens.css global.css print.css
tests/lib/*.test.ts  tests/pages/*.test.ts
.github/workflows/deploy.yml (sửa)    CLAUDE.md (viết lại)    .claude/settings.json (sửa)
.agent_chien/GOAL.md HANDOFF.md (điền)
```

---

### Task 1: Branch, tag, gỡ Flutter, dựng khung Astro 7

**Files:**
- Delete (sau khi user duyệt danh sách): `lib/`, `web/`, `test/`, `assets/` (trừ file cần giữ), `pubspec.yaml`, `pubspec.lock`, `analysis_options.yaml`, `.metadata`, `devtools_options.yaml`
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `vitest.config.ts`, `src/config/site.ts`, `src/pages/index.astro` (tạm)

**Interfaces:**
- Produces: `npm run dev|build|preview|test|check`; `SITE = { name: 'Le Minh Chien', url: 'https://cat1m.github.io', locale: 'en', description: string }` trong `src/config/site.ts`.

- [ ] **Step 1: Tra docs.** Đọc docs Astro 7 về: `fonts` config và component `<Font>`, endpoint tĩnh (`APIRoute`), `@astrojs/sitemap` (kiểm tra `npm view @astrojs/sitemap peerDependencies`), `npm view astro engines` để chọn Node cho CI. Ghi ba kết luận vào đầu `docs/superpowers/plans/` notes (một dòng mỗi mục) nếu khác giả định trong plan này, rồi tiếp tục.
- [ ] **Step 2: Lưu trạng thái hiện tại.** `git status` rồi đề xuất cho user commit phần chưa commit (`.agent_chien/`, `.claude/`, `CLAUDE.md`, `.gitignore`, `docs/`) trên `main` trước khi rẽ nhánh. Chờ user commit (hoặc user bảo mang theo sang branch).
- [ ] **Step 3: Gắn tag và rẽ nhánh.** `git tag flutter-v1 ae324b3` (commit Flutter cuối, đã xác nhận bằng `git log`), `git switch -c astro-migration`. Hỏi lại trước khi `git push` tag.
- [ ] **Step 4: Giữ lại tài sản cần dùng, rồi xóa.** Liệt kê file Flutter sẽ xóa cho user xem; giữ `web/favicon.ico`, `web/icons/` (chép sang `public/`), `assets/images/avatar.jpg` (chép sang `src/assets/`). Xóa sau khi user đồng ý.
- [ ] **Step 5: Dựng khung.** Tạo `package.json` (`"type": "module"`, scripts `dev`, `build`, `preview`, `test: vitest run`, `check: astro check`), cài `astro@^7`, `@astrojs/sitemap`, `@astrojs/check`, `typescript`, `vitest`, `ajv`, `@jsonresume/schema`. `astro.config.mjs` đặt `site: 'https://cat1m.github.io'`, tích hợp sitemap, khai báo font Source Serif 4 (`cssVariable: '--font-serif'`, `subsets: ['latin','vietnamese']`, weights biến thiên, `fallbacks: ['Times New Roman','serif']`). `vitest.config.ts` chạy `tests/**/*.test.ts` trong môi trường node.
- [ ] **Step 6: Kiểm tra.** Run: `npm run build && npm test -- --passWithNoTests`. Expected: build ra `dist/index.html`, không lỗi.
- [ ] **Step 7: Đề xuất commit** (`chore: dựng khung Astro 7, gỡ Flutter`) và chờ user.

### Task 2: `validateResume` (kiểm tra theo schema JSON Resume)

**Files:**
- Create: `src/lib/resume/types.ts`, `src/lib/resume/schema.ts`
- Test: `tests/lib/schema.test.ts`

**Interfaces:**
- Produces: `type ProjectStatus = 'planned' | 'building' | 'shipped'`; `type ProjectGroup = 'portfolio' | 'open-source'`; `interface ResumeProject { name: string; description?: string; highlights?: string[]; keywords?: string[]; startDate?: string; url?: string; 'x-status': ProjectStatus; 'x-group': ProjectGroup }`; `type Resume` (kiểu JSON Resume với `projects?: ResumeProject[]`); `validateResume(data: unknown): Resume`, ném `Error` có `message` bắt đầu bằng `resume.json breaks JSON Resume schema:` rồi liệt kê lỗi.

- [ ] **Step 1: Kiểm tra giả định về khóa mở rộng.** Đọc `schema.json` trong `@jsonresume/schema` và xác nhận `projects.items` cho phép `x-status`/`x-group` (`additionalProperties`). Nếu **không** cho phép: dùng file `src/data/project-meta.json` (`{ [projectName]: { status, group } }`) thay cho hai khóa, sửa `ResumeProject` và `visibleProjects` tương ứng, và ghi quyết định vào đầu file này.
- [ ] **Step 2: Test.** `accepts a minimal valid resume` (`{ basics: { name: 'A' } }` trả về cùng object) và `rejects resume that breaks JSON Resume schema` (`{ basics: { name: 'A', email: 42 } }` ném lỗi, message chứa `basics`).
- [ ] **Step 3: Run:** `npx vitest run tests/lib/schema.test.ts`. Expected: FAIL (`validateResume` chưa có).
- [ ] **Step 4: Implement** `validateResume` bằng `ajv` biên dịch schema từ package (`strict: false`, vì schema draft-07 cũ).
- [ ] **Step 5: Run lại.** Expected: PASS.
- [ ] **Step 6: Đề xuất commit** (`feat: validate resume theo JSON Resume`).

### Task 3: `findPlaceholders`

**Files:**
- Create: `src/lib/resume/placeholders.ts`
- Test: `tests/lib/placeholders.test.ts`

**Interfaces:**
- Produces: `findPlaceholders(data: unknown): string[]`: duyệt đệ quy mọi chuỗi trong object/array, trả về danh sách `"<json.path>: <đoạn khớp>"`, rỗng nếu sạch.

- [ ] **Step 1: Test** (mỗi test một kịch bản): `fails on leftover [X] placeholder` (`{ a: { b: ['ok', 'cut from [X] days'] } }` → `['a.b[1]: [X]']`); `catches [x.x]-star, [99.x]% and [5th app]`; `ignores brackets that are not placeholders` (`'array[0]'`, `'[sic]'` → rỗng); `returns empty for clean data`.
- [ ] **Step 2: Run** `npx vitest run tests/lib/placeholders.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** với regex đúng như Global Constraints (cờ `g`, tạo mới mỗi lần gọi để tránh `lastIndex` dính).
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Đề xuất commit** (`feat: chặn placeholder trong resume`).

### Task 4: `visibleProjects`

**Files:**
- Create: `src/lib/resume/projects.ts`
- Test: `tests/lib/projects.test.ts`

**Interfaces:**
- Consumes: `ResumeProject` (Task 2).
- Produces: `interface VisibleProject extends Omit<ResumeProject, 'x-status'> { inProgress: boolean }` (không còn trường `url`/`repository` khi `inProgress`); `visibleProjects(projects: ResumeProject[] | undefined): VisibleProject[]`, giữ thứ tự gốc.

- [ ] **Step 1: Test:** `hides planned projects`; `shows building project without links` (đầu vào có `url: 'https://github.com/x/y'` → kết quả không có khóa `url`, `inProgress: true`, và `JSON.stringify` không chứa `github.com`); `shows shipped project with link` (`inProgress: false`, giữ `url`); `returns empty array for undefined`.
- [ ] **Step 2: Run** `npx vitest run tests/lib/projects.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** thuần hàm, không đột biến đầu vào.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Đề xuất commit** (`feat: lọc project theo status`).

### Task 5: `loadResume`, `formatRange` và `resume.json` thật

**Files:**
- Create: `src/lib/resume/load.ts`, `src/lib/resume/format.ts`, `src/data/resume.json`
- Test: `tests/lib/load.test.ts`, `tests/lib/format.test.ts`

**Interfaces:**
- Consumes: `validateResume`, `findPlaceholders`, `visibleProjects`.
- Produces: `type PublicResume = Omit<Resume, 'projects'> & { projects: VisibleProject[] }`; `loadResume(raw?: unknown): PublicResume`, mặc định `raw` là `src/data/resume.json`; thứ tự: validate, rồi nếu `findPlaceholders` khác rỗng thì ném `Error('resume.json has unfilled placeholders:\n' + list)`, rồi lọc project. `formatRange(start?: string, end?: string): string`.

- [ ] **Step 1: Test `formatRange`:** `('2023-09', undefined)` → `'9/2023 – present'`; `('2019-10', '2023-04')` → `'10/2019 – 4/2023'`; `(undefined, '2023')` → `'2023'`; `(undefined, undefined)` → `''`. Test `loadResume`: `fails the build on leftover placeholder` (message chứa `[X]`), `hides planned projects in the public resume`, và `loads the real resume.json` (không ném, không còn chuỗi nào khớp regex placeholder, không chứa `Expert`).
- [ ] **Step 2: Run** `npx vitest run tests/lib/load.test.ts tests/lib/format.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `formatRange` (tháng không đệm số 0, dấu gạch ngang là `–` có khoảng trắng hai bên) và `loadResume`.
- [ ] **Step 4: Soạn `src/data/resume.json`.** Lấy từ `D:\Downloads\Le Minh Chien CV 2027_1.md` (bản quốc tế, **bỏ** dòng "Timezone" nếu user bảo; mặc định giữ ở `basics.summary`-riêng: để trong `basics.x-availability`). Quy tắc nội dung, đã chốt với user:
  - `basics`: name `Le Minh Chien`, label `Senior Mobile Developer (Flutter)`, email, phone `(+84) 359 509 251`, location Ho Chi Minh City, `profiles` LinkedIn/GitHub/Medium, `url` `https://cat1m.github.io`.
  - Summary: viết lại "3.5 years of Flutter and 7 years in IT. Sole architect of 5 production Flutter apps on the App Store and Google Play across healthcare, building management, hospitality, retail and distribution, including their .NET Core APIs." (CV cũ ghi "HR"; HRM không nằm trong danh sách 5 app user gửi).
  - `work[0]` Hung Duy Group, `startDate: 2023-09`, không `endDate`, các highlight (tiếng Anh, định tính, **user duyệt từng dòng ở Step 5**):
    1. "Hong Hung Hospital patient app: online appointment booking, viewing test and visit results, hospital news, and follow-up during visits."
    2. "BMS Hung Duy: shows live building-system data from the server APIs, and is used on site to install device firmware and switch devices on and off during setup."
    3. "Hospitality: lets members of the group's travel and sports services view their registered service packages and read news and announcements."
    4. "Tanione: retail sales app for tablets, covering customer orders, delivery, in-store selling, stock and stock-taking from the web APIs, notifications, restocking, and fault monitoring of vending machines."
    5. "Distribution Hung Duy: replaces low-cost tablets for field marketing staff, installed through MDM, with sales by assigned product category, order tracking, and check-in protected against fake GPS by a native module."
    6. "Standardized Clean Architecture, BLoC/Cubit, Freezed and Injectable in a shared core package used by the apps."
    7. "Built .NET Core Web API and SQL Server backends for several of the apps, owning the API contract on both sides."
    8. "Set up CI/CD with Codemagic and GitHub Actions plus dev/staging/prod flavors."
    - **Chưa đưa vào, chờ user xác nhận:** bullet MQTT/Cana smart-room, bullet quy trình Claude Code/Cursor, mọi con số `[N]`/`[X]`.
  - `work[1]` Tanos JSC `2019-10` → `2023-04`: một highlight KiotViet ERP (giữ), bỏ bullet có `[N]`.
  - `projects`: 4 project của CV (FieldSales Offline, VietQR Merchant POS, CareMate AI, FHIR Patient Companion), `x-group: portfolio`, **tất cả `x-status: planned`** cho tới khi user nói project nào đang `building`; bullet có `[X]` viết lại định tính. Open source: `emv_qr_builder` và `flutter_clean_arch_demo`, `x-group: open-source`, `x-status: shipped`, bỏ chuỗi `[N] pub points…`.
  - `publications` (hiển thị dưới Open Source dạng "Writing"): 4 bài Medium từ `lib/features/blogs/blog_repository.dart` (đọc trước khi xóa ở Task 1; nếu đã xóa, lấy từ tag: `git show flutter-v1:lib/features/blogs/blog_repository.dart`), `publisher: Medium`, `releaseDate` và `url` theo file; **bỏ bài "Sealed Classes"** vì link trùng bài "7 Flutter Patterns" (cần user đưa link đúng).
  - `education`: Van Hien University, Engineer's Degree, Electronics & Communications Engineering, `endDate: 2023`.
  - `certificates`: 2 mục gộp: `Flutter courses (4)` / Udemy / 2025-01 và `Go, Linux Command Line` / LinkedIn Learning / 2025-04.
  - `skills`: chia nhóm theo CV nhưng **chỉ kỹ năng user đã thật sự dùng**; loại các mục chỉ gắn với project `planned` (Riverpod 3, PowerSync, Supabase, GenUI, Firebase AI Logic, flutter_edge_ai, Patrol, Fastlane, HL7 FHIR). Cuối bước này đưa danh sách skills cho user duyệt.
  - `languages`: Vietnamese (native), English (B1, CEFR).
- [ ] **Step 5: Đưa nháp `resume.json` cho user duyệt** (đặc biệt 8 bullet Hùng Duy, skills, project nào `building`) và chờ phản hồi; sửa theo ý user.
- [ ] **Step 6: Run** `npx vitest run`. Expected: toàn bộ PASS, gồm `loads the real resume.json`.
- [ ] **Step 7: Đề xuất commit** (`feat: loadResume và dữ liệu CV 2027`).

### Task 6: Đầu ra cho máy đọc (`/resume.json`, `/cv.md`, `/llms.txt`, `robots.txt`)

**Files:**
- Create: `src/lib/resume/markdown.ts`, `src/pages/resume.json.ts`, `src/pages/cv.md.ts`, `src/pages/llms.txt.ts`, `src/pages/robots.txt.ts`
- Test: `tests/lib/markdown.test.ts`, `tests/pages/endpoints.test.ts`

**Interfaces:**
- Consumes: `PublicResume`, `loadResume`, `formatRange`, `SITE`.
- Produces: `toMarkdown(r: PublicResume): string`; `toLlmsTxt(r: PublicResume, siteUrl: string): string` (tiêu đề `# Le Minh Chien`, đoạn mô tả, danh sách link tới `/cv.md`, `/resume.json`, `/cv`); mỗi endpoint xuất `GET: APIRoute` trả `Response` với `Content-Type` `application/json` / `text/markdown` / `text/plain`, tất cả `; charset=utf-8`. `robots.txt` cho phép tất cả, trỏ `Sitemap: https://cat1m.github.io/sitemap-index.xml`.

- [ ] **Step 1: Test:** `cv.md contains every visible section` (tiêu đề Summary, Experience, Education, Skills, và tên một bullet Hùng Duy); `markdown omits Projects section when no project is visible` và `markdown omits Open Source section when empty` (Review Focus 1); `markdown never prints undefined or empty bullets` với resume tối thiểu thiếu `highlights`/`url`/`endDate` (Review Focus 5); `building project URL never appears in any output` chạy `toMarkdown`, `toLlmsTxt` và body của `resume.json` trên resume có project `building` kèm URL (Review Focus 2); `resume.json endpoint omits hidden projects` (gọi `GET` trực tiếp, parse JSON, không có project `planned`); `endpoints declare utf-8` (header `Content-Type` chứa `charset=utf-8`, Review Focus 3); `text endpoints keep Vietnamese characters` (đầu vào có `Lê Minh Chiến`, đầu ra chứa nguyên chuỗi).
- [ ] **Step 2: Run** `npx vitest run tests/lib/markdown.test.ts tests/pages/endpoints.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** các hàm và endpoint; endpoint chỉ gọi `loadResume()` rồi định dạng.
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Đề xuất commit** (`feat: resume.json, cv.md, llms.txt, robots.txt`).

### Task 7: JSON-LD và `SEOHead`

**Files:**
- Create: `src/lib/resume/jsonld.ts`, `src/components/SEOHead.astro`
- Test: `tests/lib/jsonld.test.ts`

**Interfaces:**
- Consumes: `PublicResume`, `SITE`.
- Produces: `toJsonLd(r: PublicResume, siteUrl: string): object` trả `ProfilePage` có `mainEntity` kiểu `Person` (`name`, `alternateName: 'Lê Minh Chiến'`, `jobTitle`, `url`, `sameAs` từ `profiles`, `email`); `SEOHead.astro` nhận `{ title?: string; description?: string }`, in `<title>`, `description`, canonical, Open Graph, và `<script type="application/ld+json">` ở trang chủ.

- [ ] **Step 1: Test:** `person json-ld lists profiles in sameAs`; `json-ld keeps Vietnamese alternateName`; `json-ld never contains a building project url`.
- [ ] **Step 2: Run** `npx vitest run tests/lib/jsonld.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** `toJsonLd` và `SEOHead.astro`. Title mặc định `Le Minh Chien | Senior Mobile Developer (Flutter)`.
- [ ] **Step 4: Run.** Expected: PASS.
- [ ] **Step 5: Đề xuất commit** (`feat: json-ld và SEO head`).

### Task 8: Giao diện Stanford: tokens, layout, trang chủ

**Files:**
- Create: `src/styles/tokens.css`, `src/styles/global.css`, `src/layouts/Base.astro`, `src/components/Entry.astro`, `src/components/ResumeDocument.astro`
- Modify: `src/pages/index.astro`
- Test: `tests/pages/home.test.ts`

**Interfaces:**
- Consumes: `loadResume`, `formatRange`, `SEOHead`, font `--font-serif`.
- Produces: `Entry.astro` props `{ dates?: string; title: string; org?: string; url?: string; badge?: string; bullets?: string[] }` (lưới 2 cột `84px 1fr`, cột ngày tháng xếp lên trên khi `max-width: 560px`); `ResumeDocument.astro` props `{ resume: PublicResume; variant: 'web' | 'print' }`, in đúng thứ tự mục, bỏ qua mục rỗng; `Base.astro` props `{ title?: string; description?: string }`.

- [ ] **Step 1: Test `home.test.ts`** chạy sau `astro build` (script `npm run build` rồi đọc `dist/index.html`; test tự chạy build một lần trong `beforeAll`): `home renders full content without JavaScript` (HTML chứa tên, bullet Hùng Duy đầu tiên, và không có thẻ `<script>` ngoài JSON-LD); `home has no Expert and no placeholder`; `home omits empty Projects heading when nothing is visible` (Review Focus 1, dữ liệu thật đang là mọi project `planned`); `build ships the vietnamese font subset` (CSS trong `dist/` chứa `unicode-range` có `U+1EA0-1EF9`) (Review Focus 3).
- [ ] **Step 2: Run** `npx vitest run tests/pages/home.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.** `tokens.css`: `--ink`, `--rule`, `--link`, thang chữ dùng `clamp()` quanh 12.5px–15px, `--measure: 760px`, khoảng cách theo nhịp dòng. `global.css`: reset, `body { font-family: var(--font-serif) }`, tên `font-variant: small-caps`, tiêu đề mục small caps với `border-top: 1px solid`. Mỗi component dùng `<style>` scoped. Nút/link "Download CV" trỏ `/cv`. Tham chiếu hình dạng: mockup `.superpowers/brainstorm/*/content/stanford-style.html`.
- [ ] **Step 4: Run** `npx vitest run` rồi `npm run check`. Expected: PASS, không lỗi kiểu.
- [ ] **Step 5: Xem bằng mắt.** `npm run preview`, chụp màn hình desktop (1280) và mobile (375) bằng Playwright MCP, so với mockup; sửa chênh lệch.
- [ ] **Step 6: Đề xuất commit** (`feat: trang chủ phong cách Stanford`).

### Task 9: Trang `/cv` (bản in) và `404`

**Files:**
- Create: `src/styles/print.css`, `src/pages/cv.astro`, `src/pages/404.astro`
- Test: `tests/pages/cv.test.ts`

**Interfaces:**
- Consumes: `ResumeDocument` với `variant="print"`, `Base`.
- Produces: `/cv` (cùng nội dung `/`, không nút điều hướng; một dòng hướng dẫn chỉ hiện trên màn hình, ẩn khi in), `@page { size: A4; margin: 14mm }`, `break-inside: avoid` cho mỗi `Entry`.

- [ ] **Step 1: Test:** `cv contains the same experience bullets as home` (so sánh tập bullet từ hai file trong `dist/`); `cv hides screen-only hint in print css` (`print.css` chứa quy tắc `@media print` ẩn `.screen-only`); `404 page links back home`.
- [ ] **Step 2: Run** `npx vitest run tests/pages/cv.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** theo Interfaces; dòng liên hệ cho phép ngắt dòng (`overflow-wrap: anywhere`) để URL dài không tràn (Review Focus 4).
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Đề xuất commit** (`feat: trang /cv in được và 404`).

### Task 10: Script xuất PDF và kiểm tra tràn ngang

**Files:**
- Create: `scripts/cv-pdf.mjs`; Modify: `package.json` (script `cv:pdf`, devDeps `playwright`, `pdf-lib`)

**Interfaces:**
- Produces: `npm run cv:pdf` build, chạy `astro preview` ở cổng ngẫu nhiên, mở `/cv` bằng Playwright, ghi `Le_Minh_Chien_Flutter_CV.pdf` (thư mục `dist-pdf/`, đã `.gitignore`), in số trang, thoát mã 1 nếu > 2; đồng thời mở `/` ở 375px và thoát mã 1 nếu `document.documentElement.scrollWidth > innerWidth`.

- [ ] **Step 1: Hỏi user trước khi cài trình duyệt Playwright** (`npx playwright install chromium`) nếu chưa có.
- [ ] **Step 2: Implement** script; thêm `dist-pdf/` vào `.gitignore`.
- [ ] **Step 3: Run** `npm run cv:pdf`. Expected: in `pages: 1` hoặc `2`, `mobile overflow: none`, mã thoát 0.
- [ ] **Step 4: Mở PDF** bằng PyMuPDF (đã có trên máy) kiểm chữ chọn/copy được: `page.get_text()` trả về tên và một bullet.
- [ ] **Step 5: Đề xuất commit** (`feat: script xuất PDF CV`).

### Task 11: Workflow deploy

**Files:**
- Modify: `.github/workflows/deploy.yml`

- [ ] **Step 1: Viết lại workflow:** trigger giữ nguyên (`push` lên `main`, `workflow_dispatch`); `actions/checkout`, `actions/setup-node` (phiên bản Node theo Task 1 Step 1, bật `cache: npm`), `npm ci`, `npm run check`, `npm test`, `npm run build`, `touch dist/.nojekyll`, `peaceiris/actions-gh-pages` (bản mới nhất còn hỗ trợ; kiểm tra tag trên GitHub) với `publish_dir: ./dist`, `force_orphan: true`. `permissions: contents: write`. Bỏ toàn bộ bước Flutter.
- [ ] **Step 2: Kiểm tra cú pháp** bằng cách đọc lại file và chạy `npm ci && npm run check && npm test && npm run build` cục bộ đúng thứ tự như workflow. Expected: thành công.
- [ ] **Step 3: Đề xuất commit** (`ci: deploy Astro lên gh-pages`). **Không push.**

### Task 12: Kiểm tra toàn bộ

- [ ] **Step 1:** `npm test`, `npm run check`, `npm run build`. Expected: xanh, không cảnh báo.
- [ ] **Step 2: Build phải fail khi dữ liệu xấu.** Tạm thêm `[X]` vào một bullet của `resume.json`, chạy `npm run build`, xác nhận lỗi `unfilled placeholders`, rồi hoàn tác.
- [ ] **Step 3: Xem bản preview** bằng Playwright MCP ở `/`, `/cv`, `/404` (desktop + mobile), `curl` `/resume.json`, `/cv.md`, `/llms.txt`, `/robots.txt`, `sitemap-index.xml`; xác nhận không có chữ `Expert`, không `[`-placeholder, không project `planned`.
- [ ] **Step 4: Lighthouse** (Performance, SEO) ≥ 95 trên `astro preview`.
- [ ] **Step 5: Sau khi user cho phép push:** chạy workflow xong thì kiểm `https://cat1m.github.io/cv.md` trả `text/markdown` (GitHub Pages có thể trả kiểu khác; nếu sai, đổi tên đầu ra thành `/cv.txt` và sửa `llms.txt`) và đọc JSON-LD bằng Google Rich Results Test.

### Task 13: Tài liệu repo

**Files:**
- Modify: `CLAUDE.md`, `.claude/settings.json`, `.agent_chien/GOAL.md`, `.agent_chien/HANDOFF.md`

- [ ] **Step 1: Viết lại `CLAUDE.md`:** bỏ mọi phần Flutter/BLoC/build_runner/hot reload/deploy Flutter; thay bằng lệnh Astro (`npm run dev|build|test|check|cv:pdf`), cấu trúc `src/lib/resume` (luồng `loadResume`), quy tắc nội dung (project `x-status`, không hiện thứ chưa có, placeholder chặn build), ngôn ngữ (nội dung tiếng Anh). **Giữ nguyên** khối `<!-- cs:chien --> … <!-- /cs:chien -->` ở cuối file.
- [ ] **Step 2: `.claude/settings.json`:** bỏ `enabledPlugins` dart-and-flutter, giữ `plansDirectory`.
- [ ] **Step 3: Điền `.agent_chien/GOAL.md`** (mục tiêu: site CV Astro, lộ trình CV 2027; Xong khi: Task 12 qua; Việc cần làm: danh sách cập nhật `resume.json` khi từng project chuyển `building`/`shipped`, link bài Medium thứ 5, xác nhận bullet MQTT/Cana) và `HANDOFF.md` (ghi mới theo `git log`). Viết "Hùng Duy" trong chữ tiếng Việt.
- [ ] **Step 4: Đề xuất commit** (`docs: CLAUDE.md và ghi chú agent cho bản Astro`).

---

## Self-review (đã chạy)

- **Phủ spec:** Giao diện Stanford/font/dark không có: Task 8, 9, Global Constraints. Dữ liệu và `x-status`: Task 2–5. Endpoint, llms, robots, sitemap, JSON-LD: Task 6, 7, 1 (sitemap). `/cv` + PDF: Task 9, 10. Deploy: 11. Xóa Flutter + tag: 1. Kiểm tra hoàn thành: 12. CLAUDE.md/agent notes: 13.
- **Nhất quán tên:** `loadResume`, `validateResume`, `findPlaceholders`, `visibleProjects`, `formatRange`, `toMarkdown`, `toLlmsTxt`, `toJsonLd`, `PublicResume`, `VisibleProject`, `ResumeDocument`, `Entry` dùng thống nhất.
- **Tỷ lệ:** plan chỉ ghi chữ ký, tên test, giá trị cố định; thân hàm do người build viết.
- **Chỗ chưa chắc, đã gắn bước kiểm:** `additionalProperties` của schema (Task 2 Step 1), cú pháp Fonts API và Node engines (Task 1 Step 1), `peaceiris` phiên bản mới (Task 11), content-type `.md` trên GitHub Pages (Task 12 Step 5).
