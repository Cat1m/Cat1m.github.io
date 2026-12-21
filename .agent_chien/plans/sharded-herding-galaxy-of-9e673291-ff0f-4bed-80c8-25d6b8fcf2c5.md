# Plan: tờ giấy trên mặt bàn cho màn rộng

## Context

Ở màn rộng (ảnh user gửi, ~2000px), cột CV rộng 760px nằm giữa trang nền trắng nên hai bên trống hoàn toàn. User chọn hướng B: nền "bàn" xám nhạt, CV là một "tờ giấy" trắng có viền mảnh. Trống hai bên thành chủ đích (figure/ground), hợp phong cách Stanford CV. Không đụng chữ, bố cục bên trong, `resume.json`, `ResumeDocument.astro`.

Ràng buộc từ `GOAL.md`/spec: không JS, không dark mode, không animation, không Tailwind. `/cv` vẫn in đúng 2 trang A4. Mobile giữ nguyên nền trắng.

## Kỹ thuật (giải thích trước khi code)

- **Figure/ground**: tương phản giữa nền và vật thể làm vùng trống đọc như "mặt bàn", không như chỗ bỏ sót.
- **Media query `screen` + `min-width`**: chỉ áp dụng trên màn hình đủ rộng. `print.css` không bị ảnh hưởng nên PDF không đổi. Dưới 900px không có tờ giấy (viền và đệm sẽ tốn chỗ trên điện thoại).
- Giữ độ rộng chữ 760px (`--measure`): `.page` dùng `max-width: calc(var(--measure) + 2 * var(--sheet-pad))` vì `box-sizing: border-box` tính cả đệm.
- Cách khác đã loại: nới cột + tăng chữ (A) hai bên vẫn trắng; hai cột (C) phá luật một cột và rủi ro vỡ giới hạn 2 trang.

## Kịch bản (thành test)

1. Màn 1440px: nền xám (`--desk`), tờ giấy trắng giữa trang, chữ rộng vẫn 760px.
2. Màn 375px: nền trắng như cũ, không viền.
3. In/PDF: không có nền xám, viền, bóng; `.page` vẫn `max-width: none; padding: 0`.

## Thay đổi

- `src/styles/tokens.css`: thêm `--desk: #eef0f2`, `--sheet-edge: #d3d7dc`, `--sheet-pad: 3rem`.
- `src/styles/global.css`: thêm khối `@media screen and (min-width: 900px)`:
  - `body`: `background: var(--desk)`, đệm trên/dưới `var(--space-5)`.
  - `.page`: `background: var(--paper)`, `border: 1px solid var(--sheet-edge)`, `box-shadow: 0 1px 2px rgb(0 0 0 / 0.06)`, `padding: var(--space-5) var(--sheet-pad)`, `max-width: calc(var(--measure) + 2 * var(--sheet-pad))`.
- `src/styles/print.css`: không sửa (chỉ test khẳng định không dính `--desk`). Nếu chụp PDF thấy rò, thêm reset trong `@media print`.
- Comment: không, trừ 1 dòng "vì sao" nếu cần.

## Các bước (TDD)

1. Viết `tests/pages/layout.test.ts` (đọc source CSS bằng `readFileSync`):
   - `global.css` có khối `@media screen and (min-width: 900px)` chứa `--desk` và `.page`.
   - `body` ở ngoài khối đó vẫn `background: var(--paper)` (mobile trắng).
   - `print.css` không chứa `--desk`, `box-shadow`, `border` trên `.page`.
2. Chạy `npm test`, cho user thấy test fail đúng lý do (chưa có khối media).
3. Sửa `tokens.css` và `global.css` cho test xanh.
4. Refactor nếu cần; chạy lại cả bộ test.

## Kiểm tra cuối

- `npm test` (hiện 52/52, thêm test mới), `npm run check`, `npm run build` đều xanh.
- Chụp màn hình bằng Playwright ở 1920px, 1440px, 900px, 375px trên `npm run preview`: xám hai bên, tờ giấy không tràn, mobile trắng.
- `npm run cv:pdf`: vẫn ≤ 2 trang, không tràn ngang ở 375px; mở PDF kiểm không có nền xám.
- Chạy lại Lighthouse sau deploy (tab ẩn danh) để chắc vẫn 100, đặc biệt Accessibility (độ tương phản liên kết trên nền trắng không đổi).
- Cập nhật `HANDOFF.md`. Commit khi user đồng ý, không push nếu chưa được bảo.

## Ngoài phạm vi

Không đổi chữ, font, bố cục bên trong; không thêm dark mode hay animation.
