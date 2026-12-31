# Event Plaza và Discord

Tại `/#events`, khách có thể xem lịch theo giờ máy, sao chép liên kết, tải tệp .ics hoặc xem recap. Thành viên chọn RSVP để giữ chỗ và thấy lịch trong My Tofu. Đến giờ, nút Join xuất hiện cho người đã RSVP. Việc tham gia sự kiện độc lập với đăng ký waitlist.

## Vận hành

1. Vào Events trong Admin. Marketing được lưu nháp. Admin và Owner duyệt nội dung, nhập đường dẫn HTTPS, thời gian theo giờ địa phương, địa điểm, số chỗ (0 nếu không giới hạn), tên huy hiệu tùy chọn và quy định Discord. Duyệt nội dung xem trước trước khi bật gửi thông báo.
2. Khi có người đăng ký, quy tắc Discord, check-in và huy hiệu được khóa. Một tài khoản chỉ giữ một chỗ. Có thể hủy RSVP trước khi check-in hoặc được xác nhận. Khi hủy cả sự kiện, Hub vẫn hiển thị trạng thái hủy và dừng nhận đăng ký.
3. Khi sự kiện diễn ra, người điều phối mở bảng sự kiện và tạo mã 6 chữ số. Mã có hiệu lực tối đa 10 phút, hết hiệu lực khi đổi mã, đóng điểm danh hoặc kết thúc sự kiện. Người dùng nhập mã trong trang sự kiện. Có thể chia sẻ mã cho người vắng mặt nên kết quả chỉ ghi nhận check-in.
4. Nếu đường dẫn tham gia có dạng `https://discord.com/channels/GUILD_ID/CHANNEL_ID` trỏ đến đúng phòng thoại hoặc Stage của server đã cấu hình, thành viên đã liên kết Discord có thể chủ động yêu cầu ghi nhận họ đang ở đúng phòng. Hub kiểm tra trạng thái qua [Discord Voice](https://docs.discord.com/developers/resources/voice). Bằng chứng này chỉ phản ánh thời điểm kiểm tra, không đo thời lượng nghe.
5. Admin kiểm tra bằng chứng rồi xác nhận từng người trong mục Điểm danh. Xác nhận tham dự có thể cấp huy hiệu sự kiện. Để được xét thưởng, thành viên còn phải có trạng thái Discord đã xác minh trên Hub, tài khoản đang hoạt động và sự kiện chưa bị hủy. Quy tắc này áp dụng cả khi sự kiện mở cho người chưa liên kết Discord. Cần xác minh lại thành viên trên Discord trước khi trao quà. Chưa có tự động quay thưởng, thanh toán hay gửi quà. Xuất CSV điểm danh từ bảng này để đối soát theo ID thành viên, không kèm email.
6. Sau sự kiện, Admin có thể nhập recap. Phân biệt RSVP, lượt nhấn Join, check-in bằng mã, xác nhận ở phòng thoại và quyết định cuối cùng của host. Không dùng danh sách khách RSVP thay cho số người thực sự tham gia.

## Xác minh chỉ đọc · 29/12/2026

Discord Toolkit hiện có trong thư mục discord đã đọc được đúng guild Tofu và danh sách kênh, gồm #announcements và #club-meetups. Chưa chọn kênh đích. Chưa tạo sự kiện, gửi tin nhắn hoặc cấp role. Đây là cấu hình riêng của Toolkit. Hub chưa có cấu hình bot trong môi trường staging. Dev cần cấp bot với quyền phù hợp cho Hub bằng secret của môi trường đích, giữ HUB_DISCORD_SEND=0 cho tới khi có kênh thử và nội dung được duyệt.

## Kết nối thật

Giữ chế độ gửi bên ngoài tắt trong môi trường phát triển. Dữ liệu mẫu không được đồng bộ. Cấu hình riêng cho worker và ứng dụng thông qua biến môi trường, không dùng khóa public.

| Biến | Vai trò |
|---|---|
| TOFU_DISCORD_GUILD_ID | Server dùng chung cho xác thực thành viên và sự kiện |
| TOFU_DISCORD_BOT_TOKEN | Token của bot có quyền cần thiết |
| TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID | Kênh nhận thông báo và nhắc lịch |
| TOFU_DISCORD_EVENT_ROLE_ID | Vai trò tùy chọn, chỉ cấp cho người đã xác nhận và đã liên kết khi Admin bật tùy chọn trong sự kiện |
| HUB_PUBLIC_URL | Origin HTTPS của Hub, không có đường dẫn phụ |
| HUB_DISCORD_SEND | Chỉ đặt thành 1 sau khi team duyệt kênh, bot, quyền và nội dung hàng chờ |
| HUB_DEMO | Giá trị 1 luôn ngăn gửi |

Worker gọi `tick` trong `hub/features/events/server.ts`. Mỗi lượt chọn tối đa một tác vụ đến hạn, ghi nhận đang gửi trước khi gọi Discord rồi ghi kết quả. Tác vụ gửi khi bật đồng bộ trên sự kiện đã phát hành gồm [lịch Discord dạng external](https://docs.discord.com/developers/resources/guild-scheduled-event) trỏ về Hub, [thông báo kênh](https://docs.discord.com/developers/resources/message) tắt mentions, nhắc trước 10 phút, 1 giờ hoặc 24 giờ nếu chọn. Các chỉnh sửa sử dụng ID từ Discord để cập nhật đúng lịch và thông báo. Trường hợp Discord trả lỗi xác định, xử lý nguyên nhân rồi chọn Retry trước hạn. Trạng thái unknown hoặc sending kéo dài cần kiểm tra Discord và đối soát tác vụ với Dev trước khi gửi lại để tránh tạo trùng. Chưa có màn hình đối soát thủ công.

## Kiểm thử

Hai unit test trong `hub/features/events/events.test.ts` kiểm tra phân quyền, giới hạn chỗ, bảo vệ mã và URL, xác nhận điểm danh, cấp badge, hàng chờ, cập nhật, hủy và tránh gửi trùng với Discord giả lập. Đã chạy cục bộ. Chưa xác minh bằng bot, kênh, server, vai trò hoặc người tham dự thật. Trước pilot, dùng một sự kiện riêng được phép gửi để kiểm tra tạo lịch, sửa, hủy, nhắc và đối soát ID trả về. Chưa triển khai phân loại theo thời lượng Voice, nhắc riêng từng người hoặc đồng bộ ngược từ thao tác trực tiếp trên Discord.
