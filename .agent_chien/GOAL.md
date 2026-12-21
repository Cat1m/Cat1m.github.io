<!-- Tối đa 1 trang. Việc cần làm: chỉ đánh dấu [x], không xóa hay viết lại item; đổi hướng thì sửa Mục tiêu và nói với user. -->

## Mục tiêu

Site CV/portfolio của Le Minh Chien chạy bằng Astro 7 (thay Flutter Web), theo CV quốc tế 2027 và phong cách Stanford CV. Một file `src/data/resume.json` sinh ra mọi đầu ra (trang chủ, `/cv`, `/cv.md`, `/resume.json`, `/llms.txt`). Phục vụ lộ trình tìm việc 12/2026 – 4/2027 (từ `docs/superpowers/specs/2026-12-20-astro-portfolio-design.md`).

## Không làm

- Không song ngữ, không chế độ tối, không Tailwind, không animation, không JS phía client (từ spec).
- Không hiện project hay con số chưa có thật (`x-status: planned` thì ẩn).

## Xong khi

- `npm test`, `npm run check`, `npm run build` xanh; `/cv` in ra PDF ≤ 2 trang, chữ chọn được; workflow deploy xanh sau khi user cho push; cat1m.github.io hiện bản mới (từ spec).

## Việc cần làm

- [x] User duyệt `src/data/resume.json` (đặc biệt 9 bullet Hùng Duy, danh sách skills)
- [ ] User xác nhận có đưa bullet MQTT/Cana (smart-room) và bullet Claude Code/Cursor vào CV không
- [ ] Đưa link Medium đúng cho bài "Sealed Classes" (site cũ gán nhầm link bài khác) và ngày thật của bài "The Confession"
- [x] User quyết định xóa code Flutter khỏi branch `astro-migration` (lib/, web/, assets/, pubspec.*, test/ ...; còn nguyên ở tag `flutter-v1`)
- [x] Chạy Lighthouse trên bản preview (chưa chạy: cần cài công cụ)
- [ ] Khi bắt đầu mỗi project của lộ trình: đổi `x-status` thành `building`; khi xong và có repo + README + demo: `shipped`
- [ ] Điền tên/số liệu thật vào các bullet từ Firebase Console/Crashlytics trước khi nghỉ Hùng Duy (4/2027), viết định lượng nếu có số
