<!-- Ghi đè mỗi lần dừng, khoảng 40 dòng, không phải nhật ký. Đối chiếu git log trước khi tin file này. -->

Ngày: 2026-12-21 · branch: main · commit: 0ecc2ee (site Astro đã deploy) + 1 commit cập nhật ghi chú

## Đã xong

- Site Astro 7 đã lên https://cat1m.github.io (push 0ecc2ee, workflow "Deploy Astro Portfolio" và pages-build đều xanh). Đã kiểm bản live: `/`, `/cv/`, `/cv.md` (text/markdown), `/resume.json`, `/llms.txt`, `/robots.txt`, sitemap trả 200; `/nope` trả 404.
- Code Flutter đã xóa khỏi main, còn nguyên ở tag `flutter-v1` (đã push tag). Branch local `astro-migration` đã xóa.
- `npm test` 52/52, `npm run check` sạch; `/cv` in ra 2 trang A4 (`npm run cv:pdf`), không tràn ngang ở 375px.
- `resume.json`: user đã duyệt; 5 app Hùng Duy, 4 project mới đều `planned` (ẩn), 4 bài Medium. Số điện thoại và email hiện công khai: user đồng ý.
- Lighthouse 13.6.0 trên https://cat1m.github.io (Mobile, tab ẩn danh): Performance, Accessibility, Best Practices, SEO, Agentic Browsing đều 100. FCP/LCP 1.0s, TBT 0ms, CLS 0. WebMCP và ARD "không áp dụng", không cần thêm. Chạy ngoài ẩn danh thì extension làm TBT lên 340ms (Performance 93).
- Màn rộng (≥ 900px, chỉ `@media screen`): nền xám `--desk`, CV là "tờ giấy" trắng có viền, chữ vẫn rộng 760px; mobile và PDF không đổi. Test ở `tests/pages/layout.test.ts` (56/56). Chưa commit/push; sau deploy cần chạy lại Lighthouse ẩn danh. Plan ở `.agent_chien/plans/`.
- Không sửa được (GitHub Pages): font cache 10 phút, thiếu header CSP/HSTS/COOP; đều không tính điểm.

## Đang dở

- Còn mở trong `GOAL.md`: bullet MQTT/Cana và Claude Code/Cursor, link bài "Sealed Classes", ngày bài "The Confession".

## Bước tiếp

- Khi một project của lộ trình thực sự bắt đầu: đổi `x-status` trong `src/data/resume.json` thành `building`, push lên `main`; xong và có repo + README + demo thì `shipped`.

## Đã thử mà không được

- Playwright mới cần Chromium bản 1260, máy chỉ có tới 1255: `scripts/cv-pdf.mjs` dùng Chrome cài sẵn làm phương án dự phòng.
