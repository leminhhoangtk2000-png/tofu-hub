# Bàn giao Dev · Tofu Hub Community Core

**Mục tiêu** — Dựng staging độc lập, chạy thử bằng tài khoản nội bộ rồi mới quyết định mở pilot tại `hub.tofuchan.ai`. Giữ nguyên Netlify cho demo. Dữ liệu, mã Shell, tài khoản, quyền Owner và lượt đăng ký ở đó không được nhập vào pilot.

## 1. Hạ tầng và phát hành · Platform

- Chuẩn bị origin HTTPS riêng cho staging. Reverse proxy giữ Host, chuyển tới web cổng 3210. Tắt buffering và cache cho luồng SSE `/api/hub?live=stream`, kiểm tra kết nối lại sau khi tab ngủ hoặc mất mạng. Bắt đầu với một web và một worker. Khi nhân bản web, dùng PostgreSQL hỗ trợ kết nối phiên, bật `HUB_REALTIME_PG=1` trên các bản sao, dùng chung kho media và kiểm tra đồng bộ giữa hai máy.
- Trong `hub/`, tham khảo [.env.example](../../hub/.env.example) và [Compose](../../hub/compose.yaml). Tạo secret trong môi trường đích. Dùng PostgreSQL 16 riêng, volume bền vững cho DB và media. Compose dùng `POSTGRES_PASSWORD` ngẫu nhiên dài chỉ gồm chữ và số. Nếu dùng DB có sẵn, thay cấu hình Compose cho web và worker, cung cấp `DATABASE_URL` và đặt `HUB_DATA_DIR` trỏ tới volume ghi được. Giữ kín DB, thư mục upload và bản sao lưu.
- Đặt `HUB_PUBLIC_URL` đúng origin, `HUB_DEMO=0`, `HUB_INTERACTIVE=0`, `HUB_SHARED_PREVIEW=0`. Không chạy seed demo. Tắt gửi ra ngoài trong bước khởi tạo. Không đưa khóa bí mật vào NEXT_PUBLIC, Git hoặc chat.
- Sau khi điền biến cho sandbox, chạy lệnh dưới đây từ thư mục hub trên máy staging với Node 22. Preflight chỉ kiểm tra hình thức cấu hình. Build lại khi đổi các biến NEXT_PUBLIC. Dùng quy trình build của CI hoặc hàng đợi nếu chạy trên Mac dùng chung.

```sh
node --env-file=.env ops/preflight.mjs --community
docker compose config --quiet
docker compose build web
docker compose up -d db web worker
curl --fail http://127.0.0.1:3210/api/ready
```

- Chỉ đưa web vào phục vụ khi readiness trả 200. Nếu 503, kiểm tra cấu hình auth, quyền ghi media, bốn module trong DB và heartbeat worker dưới 180 giây. Dùng readiness cho cân bằng tải. Theo dõi riêng lỗi worker, độ trễ CRM, số yêu cầu hủy chờ gửi, lỗi bot, dung lượng media và kết nối DB. Chạy thử tải theo số người đồng thời dự kiến trước khi mở campaign.
- Lập lịch backup cả DB lẫn media và diễn tập restore vào đích trống với dịch vụ gửi tắt theo [quy trình khôi phục](15_DEPLOYMENT.md). Trước phát hành lưu image cũ, cấu hình và snapshot. Khi có lỗi đóng nhận bài hoặc lead, dừng gửi, quay lại image đã kiểm chứng và đối soát job trước khi bật lại. Tránh gửi lại thư hoặc thông báo đã giao.

## 2. Danh tính · Backend và Owner

- Cấp project Supabase riêng, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, UUID của người phụ trách vào `HUB_OWNER_ID`. Bật email magic link, Google, Discord và liên kết danh tính nếu sử dụng. Cấu hình callback provider theo Supabase, cho phép quay về đúng origin Hub. Route `/api/discord` trên Netlify thuộc bản demo.
- Kiểm thử với Owner, moderator và hai thành viên thật trong sandbox. Xác nhận đăng nhập, tải lại, đăng xuất, đăng nhập lại, email đã xác minh, liên kết Discord, rời guild và điều kiện thưởng. Kiểm tra quyền riêng cho export, cấp Shell và quản trị. Không dùng tài khoản Owner để nghiệm thu giao diện thành viên.

## 3. Discord · Backend và Community

- Cấp invite `NEXT_PUBLIC_DISCORD_INVITE`, `TOFU_DISCORD_GUILD_ID`, `TOFU_DISCORD_BOT_TOKEN`, `TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID` của **guild thử**. Chỉ dùng `TOFU_DISCORD_EVENT_ROLE_ID` khi cần. Cấp quyền tối thiểu theo [Event Plaza](08_EVENTS_DISCORD.md), kiểm tra quyền xem và gửi ở kênh thử, thứ tự role, khả năng kiểm tra thành viên và phòng thoại.
- Bật `HUB_DISCORD_SEND=1` riêng cho môi trường đã duyệt. Thử tạo, đổi lịch, hủy, nhắc lịch, RSVP, mã check-in, xác nhận của host. Đối chiếu số tin và người nhận trong Discord, thử lỗi rồi phục hồi. Không gửi tới guild cộng đồng trong bài test.

## 4. Waitlist · CRM và Backend

Cấp `HUB_CRM_URL` HTTPS, `HUB_CRM_KEY` qua secret manager, bật `HUB_CRM_ENABLE=1` ở sandbox. Đối tác cần xác nhận [hợp đồng API](06_API_CONTRACTS.md) trước khi mở form công khai.

| Ca nghiệm thu | Kết quả cần đối chiếu trên cả Hub và CRM |
|---|---|
| Email đã xác minh, không tick đồng ý | Không tạo lead |
| Có đồng ý, gửi hai lần | Một contact theo id ổn định, đúng nguồn hồ sơ và nguồn đăng ký, campaign, phiên bản đồng ý |
| Chưa bấm email xác nhận | CRM trả pending, Hub giữ submitted, chưa tính KPI |
| Bấm xác nhận | Lần kiểm tra kế tiếp nhận confirmed cùng id và revision, Admin và CSV cập nhật |
| Hủy lúc CRM lỗi | Hub ghi hủy ngay, Admin hiển thị lượt hủy chờ gửi, CRM ngừng gửi sau khi nhận revision mới |
| Đăng ký lại, thay địa chỉ, phản hồi đến sai thứ tự | Dùng đồng ý mới, vô hiệu địa chỉ đã thay, bỏ qua revision cũ, không gửi trùng |

Thống nhất người phụ trách xử lý yêu cầu xóa dữ liệu, thời hạn lưu, nội dung đồng ý, cách nhận hủy từ link trong email và đối soát hai chiều. Adapter hiện gửi trạng thái từ Hub và đọc biên nhận. Chưa có webhook hủy từ CRM về Hub.

## 5. Điều kiện mở pilot · QA và Community

Gửi lại đường dẫn staging, phiên bản image, thời điểm backup và restore thử, kết quả smoke test đã ẩn thông tin cá nhân. Thử iOS Safari, Android Chrome và WebView của app với `?embed=app#town`. Kiểm tra safe area, bàn phím, chọn ảnh camera, phát âm thanh sau tương tác, tải lại, đăng nhập quay về Hub, đồng bộ hai máy, xác nhận email và tắt mở quyền. Chốt nội dung campaign, kênh nhận phản hồi và người trực xử lý lỗi.

AI trả phí giữ `HUB_AI_ENABLE=0` trong P0. Nếu mở sau, cần endpoint, model, khóa, giới hạn chi phí và nghiệm thu riêng. Không tính SSO app, tự giao Shell theo đơn hàng, phát thưởng tự động hay tạo phim bằng mô hình bên ngoài vào nghiệm thu Community Core.
