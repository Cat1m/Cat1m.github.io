<!-- Ghi đè mỗi lần dừng, khoảng 40 dòng, không phải nhật ký. Đối chiếu git log trước khi tin file này. -->

Ngày: 2026-12-21 · branch: main · commit: 0ecc2ee (site Astro đã deploy) + 1 commit cập nhật ghi chú

## Đã xong

- Site Astro 7 đã lên https://cat1m.github.io (push 0ecc2ee, workflow "Deploy Astro Portfolio" và pages-build đều xanh). Đã kiểm bản live: `/`, `/cv/`, `/cv.md` (text/markdown), `/resume.json`, `/llms.txt`, `/robots.txt`, sitemap trả 200; `/nope` trả 404.
- Code Flutter đã xóa khỏi main, còn nguyên ở tag `flutter-v1` (đã push tag). Branch local `astro-migration` đã xóa.
- `npm test` 52/52, `npm run check` sạch; `/cv` in ra 2 trang A4 (`npm run cv:pdf`), không tràn ngang ở 375px.
- `resume.json`: user đã duyệt; 5 app Hùng Duy, 4 project mới đều `planned` (ẩn), 4 bài Medium. Số điện thoại và email hiện công khai: user đồng ý.

## Đang dở

- Chưa chạy Lighthouse (cần cài công cụ); user muốn được hướng dẫn làm từng bước.
- Còn mở trong `GOAL.md`: bullet MQTT/Cana và Claude Code/Cursor, link bài "Sealed Classes", ngày bài "The Confession".

## Bước tiếp

- Chạy Lighthouse trên https://cat1m.github.io (Performance, SEO, Accessibility, Best Practices), sửa nếu dưới 95.
- Khi một project của lộ trình thực sự bắt đầu: đổi `x-status` trong `src/data/resume.json` thành `building`, push lên `main`; xong và có repo + README + demo thì `shipped`.

## Đã thử mà không được

- Playwright mới cần Chromium bản 1260, máy chỉ có tới 1255: `scripts/cv-pdf.mjs` dùng Chrome cài sẵn làm phương án dự phòng.
