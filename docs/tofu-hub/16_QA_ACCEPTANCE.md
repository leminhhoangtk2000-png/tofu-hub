**Cập nhật P0** — [Kết quả hiện tại](29_P0_READINESS.md) · [Bàn giao Dev](30_DEV_HANDOFF.md). Bảng bên dưới ghi nhận đợt trước.

# Nghiệm thu Tofu Hub · 29/12/2026

**Đạt phạm vi review local.** Xem ảnh theo kích thước · 36 kiểm thử logic · 14 nhóm Chrome · Build production

Các luồng Chrome chạy trên bản dev riêng tại loopback với dữ liệu PGlite tạm, ảnh thử, nhiều phiên cookie. Sau khi chạy, xóa dữ liệu tạm và dừng tiến trình QA. Tài khoản, số liệu và ảnh test không thuộc campaign thật. Build production là lần kiểm tra riêng. Chưa chạy luồng trình duyệt trên staging.

## Vòng kiểm thử logic mới nhất

36/36 đạt, gồm 22 bài nghiệp vụ và cấu hình, 14 bài mô hình Town. Bổ sung kiểm tra quyền xét thưởng sự kiện mở, hạng mục giải kết hợp, lỗi Discord và xử lý CRM khi người dùng hủy đăng ký. Test Town kiểm tra chuyển động trên mặt đất qua chu kỳ 16 giây ở hai bố cục. Kết quả Chrome, ảnh, build và PostgreSQL dưới đây đến từ vòng trước thay đổi này và trước giao diện Town 3D mới. Cần chạy lại riêng cho giao diện mới.

## Kết quả vòng trước

| Phạm vi | Bằng chứng đạt |
|---|---|
| Desktop và mobile | Chrome 320, 390, 768, 1440 px trên 13 trang mỗi cỡ. Kiểm tra tràn ngang, lỗi ảnh tải trực tiếp, vị trí năm nhãn trên bản đồ. Kiểm tra Admin 375 px và 1366 px. Có phiên cảm ứng giả lập 360, 375, 390 px. Xem ảnh đại diện bằng mắt. |
| Khách | Truy cập bằng link, bố cục embed, mở đăng bài rồi tạo hồ sơ, quay lại form, đăng xuất và tiếp tục ý định waitlist. |
| My Tofu | Đổi tên và tải lại, mô phỏng Discord, nhập email giả, xác nhận đồng ý, kiểm tra sau reload, hủy đăng ký, đọc CSV Admin. |
| Quest và Gallery | Tạo nháp, công bố, upload WebP, che bài chờ duyệt với phiên khác, trả bài, sửa, duyệt, like, vote, bỏ vote, vote lại, cấm tự vote, báo cáo, đưa lên nổi bật. Đăng độc lập, từ chối có lý do và kiểm tra quyền xem. |
| Bình chọn | Ảnh entry.png ghi nhận 1 like, Voted 1, 2 votes left. Kiểm tra bằng nút đúng tên và aria-pressed sau reload. Điểm kín, phiếu không hợp lệ, daily reset và khóa kết quả được kiểm tra ở mức logic. |
| Sự kiện | RSVP, hủy, đặt lại, mã sai và mã đúng, host duyệt, kiểm tra lại từ người tham dự. Tạo, công bố, hủy sự kiện và tải tệp lịch có VEVENT. |
| Quản trị | Tìm thành viên, Pioneer, khóa tài khoản và mở lại, chuyển beta/public và đối chiếu quyền hai người, CMS, điều hướng mobile, tiếng Anh và tiếng Việt. Ma trận quyền kiểm tra ở mức logic. |
| Arena | Coach preview và apply, Chess, Shell Battle, replay. Cấp mã, đổi, trang bị, tải lại, từ chối mã đã dùng. Cup hai người qua Chrome đến khi công bố. Cả hai thể thức bốn người, lời mời và Quick Match kiểm tra logic. |
| Kỹ thuật | npm test đạt 36/36. Ở vòng trước, npm run build qua TypeScript và Next.js không còn cảnh báo tracing. docker compose config --quiet hợp lệ với giá trị giả. |

## M7 · PostgreSQL và worker

Đã chạy server Next production trên loopback, HUB_DEMO=0 và PostgreSQL 16.16 cục bộ. Sáu nhóm kiểm thử API đạt. Supabase Auth và AI dùng phản hồi mô phỏng. Xem [cách tái hiện](../../hub/qa/postgres/README.md).

1. Khởi tạo pilot trống, tạo 13 hồ sơ đồng thời, kiểm tra quyền Owner.
2. 12 tài khoản tranh một chỗ cuối và hai tài khoản đổi cùng mã. Mỗi trường hợp chỉ ghi nhận một lần thành công.
3. Ảnh riêng tư trước duyệt, tải được sau duyệt, xuất đúng email đã xác thực.
4. Chấp nhận chiến thuật từ AI giả lập, chặn lần gọi vượt mức dự toán.
5. Khởi động lại worker khi Cup đang chạy, worker tự chuyển vòng cuối sang chờ duyệt, host công bố.
6. Sao lưu bốn module và ảnh, từ chối ghi đè database có sẵn, phục hồi sang database trống và kiểm tra lại dữ liệu cùng nội dung ảnh theo byte.

Bộ 14 nhóm Chrome vẫn là bằng chứng vòng giao diện trước thay đổi khởi tạo database. Lần M7 kiểm tra API của bản build mới. Chưa thử tải kéo dài hoặc kết nối dịch vụ thật.

## Chạy lại trên máy dùng chung

Từ hub, chạy npm test. Hai lệnh sau phải qua hàng đợi. Chỉ chạy một bản QA tại một thời điểm. Dùng Chrome cài trên máy và cổng 3217 trống. Ảnh mới ghi vào hub/.data/review.

```sh
~/.local/share/prosio/heavy build "Codex app: Tofu release" -- npm run build
~/.local/share/prosio/heavy run "Codex app: Tofu flows" -- node qa/flows.mjs
```

## Điều kiện còn mở trước khi phát hành

- Dev cấp staging, PostgreSQL, volume media, Supabase và redirect. Chạy lại test trên môi trường Dev, xác minh giám sát và tải thực tế. Chưa triển khai Docker.
- Thử thiết bị thật Safari iOS, Android, WebView Tofu App và OAuth quay về đúng trang. Chưa có đặc tả SSO.
- Dùng guild thử đã cho phép để kiểm tra invite, bot, lịch, nhắc, quyền và xác minh thành viên. CRM cần URL, khóa và xác nhận hợp đồng đồng bộ. Các phản hồi dịch vụ trong unit test là giả lập.
- Ban tổ chức duyệt nội dung, thể lệ, xử lý hòa, đối soát Discord trước trao giải. Xác nhận mẫu Shell, cấu hình API AI, chi phí và bộ lọc thoại trước mở Arena. Chưa kiểm thử với AI thật.
