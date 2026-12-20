<!-- Ghi đè mỗi lần dừng, khoảng 40 dòng, không phải nhật ký. Đối chiếu git log trước khi tin file này. -->

Ngày: 2026-12-20 · branch: astro-migration · commit: chưa commit (base ae324b3, tag flutter-v1)

## Đã xong

- Plan `docs/superpowers/plans/2026-12-20-astro-portfolio.md` làm đủ 13 task, trừ phần chờ user (bên dưới). Chưa commit gì (luật của user: chỉ commit khi được bảo).
- `src/lib/resume/*` (schema, placeholder, lọc project, markdown, llms, JSON-LD) có test; `npm test` 52/52, `npm run check` sạch, `npm run build` ra 3 trang.
- Trang `/` và `/cv` theo Stanford, font Source Serif 4 (latin + vietnamese), `/cv` in ra 2 trang A4 (`npm run cv:pdf`), không tràn ngang ở 375px.
- Workflow `.github/workflows/deploy.yml` đã viết lại cho Astro (chưa chạy vì chưa push).
- `resume.json` soạn từ CV 2027: 5 app Hùng Duy theo mô tả của user, 4 project mới đều `planned` (ẩn), 4 bài Medium.

## Đang dở

- Code Flutter (`lib/`, `web/`, `assets/`, `test/`, `pubspec.*`, `analysis_options.yaml`, `.metadata`, `devtools_options.yaml`) CHƯA xóa: cần user đồng ý. Còn nguyên ở tag `flutter-v1`.
- Chưa push, chưa merge, chưa đẩy tag.
- Chưa chạy Lighthouse (cần cài công cụ), chưa kiểm content-type `.md` trên GitHub Pages thật.

## Bước tiếp

- User duyệt `resume.json`; xóa Flutter; commit; push branch và mở PR; kiểm deploy trên GitHub Pages.
- Điền `x-status` mỗi khi một project của lộ trình thực sự bắt đầu.

## Đã thử mà không được

- Playwright mới cần Chromium bản 1260, máy chỉ có tới 1255: `scripts/cv-pdf.mjs` dùng Chrome cài sẵn làm phương án dự phòng.
