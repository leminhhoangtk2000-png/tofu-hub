# Tofu Hub · Bản thử nội bộ

Từ thư mục hub, dùng Node 22 mới, chạy `npm ci` khi cài lần đầu rồi `npm run dev`. Mở http://127.0.0.1:3210/ trên chính máy này. Khi bản thử đã chạy, chỉ cần mở URL. Không chia sẻ dev server qua tunnel.

- Chọn Sign in, đặt tên giả, bật Preview as local owner để vào #admin. Trong Chrome dùng cửa sổ riêng tư để xem như khách hoặc thành viên khác. Đăng xuất làm mất cookie truy cập hồ sơ thử.
- Chọn #challenges, #gallery, #events và #arena. Sự kiện mẫu chỉ cho check-in trong khung giờ hiển thị. Admin có thể tạo sự kiện thử mới. Thêm ?embed=app trước dấu # để xem bố cục nhúng.
- PGlite lưu tại .data/pg-local, ảnh tại .data/uploads. Tránh dùng cấu hình thật ở thư mục demo. SQLite đời trước chưa được chuyển. Bản lưu SQLite cũ không thuộc gói bàn giao.
- `npm test` chạy kiểm thử logic cục bộ. Xem ../docs/tofu-hub/16_QA_ACCEPTANCE.md trước khi mời người dùng.
- Đọc ../docs/tofu-hub/15_DEPLOYMENT.md để cấu hình PostgreSQL, xác thực và worker. Trên máy dùng chung, mọi build và kiểm thử trình duyệt tự động phải qua hàng đợi theo AGENTS.md.
