# API nội bộ

GET /api/hub trả trạng thái theo người xem. GET /api/media?id=… kiểm tra quyền ảnh. POST /api/hub nhận JSON với area, op và các trường của hành động. Ví dụ {"area":"core","op":"profile","name":"Mochi"}. Thành công trả result, client tải lại view. Lỗi trả error hoặc HTTP 403, 405, 429. Không tự gửi lại lệnh cấp mã.

Pilot dùng Bearer token từ Supabase. Bản thử dùng cookie hubLocal trên loopback.

### CRM · hợp đồng đề xuất cần xác nhận với Dev

Hub gửi POST HTTPS, Authorization Bearer, JSON gồm id, revision, email, consent (mili giây Unix), consentVersion, source, signupSource, campaign, touch, status và withdrawnAt khi hủy. Idempotency-Key ghép id, dấu gạch ngang và revision. Định danh contact bằng id, loại bỏ revision cũ và ngừng dùng email cũ khi thay địa chỉ. Cùng khóa phải cho phép đọc trạng thái hiện tại mà không gửi lại thư.

Trả 2xx kèm JSON có cùng id, revision kiểu số và status là pending hoặc confirmed cho đăng ký, unsubscribed cho hủy. Khi pending Hub kiểm tra lại sau 15 phút. Không ghi nhận xác nhận nếu thiếu biên nhận. Lỗi mạng, HTTP hay sai biên nhận được thử lại sau 1 phút, tăng gấp đôi tới tối đa 60 phút. Chưa nhận webhook thay đổi do CRM khởi tạo.

Ưu tiên yêu cầu hủy mới khi worker chọn bản ghi CRM. Thay đổi lựa chọn đồng ý nhận email tạo phiên bản mới mà không kế thừa thời gian chờ của lần gửi trước. Lỗi gửi cùng phiên bản giữ nguyên Idempotency-Key. Chỉ ghi nhận phản hồi khớp ID, phiên bản hiện tại và trạng thái yêu cầu.
