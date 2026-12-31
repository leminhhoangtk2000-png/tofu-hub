# Bàn giao staging

## Full Interactive Demo trên Netlify Free

- Link chia sẻ [Tofu Town](https://tofu-town-hub.netlify.app/#town). Cấu hình Discord dùng https://tofu-town-hub.netlify.app/api/discord. Chrome đã xác minh đăng nhập, trạng thái thành viên và phiên sau khi tải lại.
- Netlify Functions xử lý API. Netlify Blobs lưu dữ liệu và ảnh riêng cho site. Bản này dùng dữ liệu mẫu mới, không chuyển tài khoản từ máy Mac. Đã dừng tunnel cũ. Kiểm tra hạn mức Free trong [Netlify](https://app.netlify.com/projects/tofu-town-hub). Chưa thử trên điện thoại thật.
- [Hướng dẫn đóng gói](../../hub/ops/cloud/README.md). Giữ nguyên site khi cập nhật. Bản deploy thủ công không tự đồng bộ các thay đổi local.

## Full Interactive Demo cục bộ

- Dùng bản build Next.js riêng có đủ `features`, `pages`, `public`, `ops`, CSS và cấu hình. Đặt `HUB_DEMO=1`, `HUB_INTERACTIVE=1`, `HUB_PUBLIC_URL` là origin HTTPS không kèm dấu / cuối, `HUB_DATA_DIR` là thư mục riêng và để trống `DATABASE_URL`. Chỉ chạy một tiến trình web trên thư mục này. Trước lần chạy đầu, dùng `node --import tsx ops/seed-interactive.ts` với các biến trên để tạo hoạt động mẫu. Giữ lại thư mục dữ liệu khi đổi bản build.
- Đặt `HUB_DEMO_OWNER_KEY` ngẫu nhiên trong môi trường máy chủ. Mở `/admin` trong cửa sổ riêng, chọn Sign in và nhập tên cùng khóa để vào tài khoản chủ demo. Người dùng thường tạo hồ sơ bằng biệt danh hoặc Discord. Cookie phiên tồn tại tối đa 30 ngày. Đăng xuất khỏi hồ sơ chưa liên kết Discord sẽ mất quyền truy cập hồ sơ đó.
- Đăng ký `<HUB_PUBLIC_URL>/api/discord` trong Discord Developer Portal, đặt `DISCORD_CLIENT_ID` và `HUB_DISCORD_LOGIN=1`. OAuth2 dùng PKCE và các scope `identify`, `guilds.members.read`. Khi thay tunnel, gỡ redirect cũ và cập nhật cả hai phía. Nút Community mở server. Sign in → Continue with Discord đăng nhập Hub. Connect Discord liên kết hồ sơ đang dùng.
- Bản demo dùng PGlite và ảnh riêng, mở bảy shell và kiểm tra phiên bản nội dung mỗi 8 giây khi tab đang hiển thị. Chỉ dùng địa chỉ thử cho waitlist. AI dùng logic demo. Không chạy worker gửi tin, đồng bộ CRM hay trao thưởng.

## Preview để gửi người xem

- Build Hub từ bản sao chỉ có mã nguồn và assets. Dùng `npm run build` qua hàng đợi trên máy dùng chung. Chạy bản đã build với `HUB_DEMO=1 HUB_SHARED_PREVIEW=1`, bind loopback trên một cổng riêng bằng `node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 3220`.
- Chế độ này chỉ trả dữ liệu mẫu cho khách, kể cả khi request có cookie hoặc thông tin đăng nhập. API lấy mẫu trực tiếp từ mã nguồn. Các thao tác ghi, đăng nhập, waitlist và luồng cập nhật trực tiếp không hoạt động trên link này. Tương tác 3D trong trình duyệt vẫn dùng được.
- Có thể dùng Cloudflare Quick Tunnel trỏ vào cổng preview riêng để lấy URL HTTPS tạm. Link có hiệu lực khi bản preview và tunnel cùng chạy. Dừng hai tiến trình khi kết thúc lượt review.

## Staging Community Core

1. Dùng thư mục sạch, sao chép hub/.env.example thành .env. Dùng mật khẩu PostgreSQL dài ngẫu nhiên chỉ chữ và số với Compose. Cấu hình public URL, Supabase URL và anonymous key, UUID Owner, redirect HTTPS và provider Google, email, Discord. Bật identity linking nếu dùng. Chỉ đưa biến NEXT_PUBLIC vào client. Thay các biến này cần build lại.
2. Kiểm tra docker compose config --quiet. Build web qua hàng đợi máy dùng chung. Sau khi có image tofu-hub:pilot, trên staging chạy docker compose up -d db web worker. Chỉ một worker. Web bind loopback 3210, cần reverse proxy HTTPS giữ Host. Nếu dùng PostgreSQL chung, cung cấp DATABASE_URL cho web và worker thay cấu hình db nội bộ, gắn volume HUB_DATA_DIR cho web.
3. Xác nhận không có mẫu, thử đăng nhập và tạo Owner. Chạy checklist 16. Để Discord, CRM và AI tắt cho tới khi có cấu hình thử đã duyệt. Kiểm tra invite thật, token và quyền bot theo mục 08.
4. Chụp bản sao DB và media trước thay đổi. Khi lỗi, đóng module, dừng worker liên quan, quay về image đã kiểm chứng, đối chiếu job đã gửi trước khi bật lại. Phục hồi thử bản sao riêng trước khi cân nhắc ghi đè dữ liệu. DNS hub.tofuchan.ai còn chờ Dev.

## Kiểm tra trước staging

Từ thư mục hub với Node 22, chạy `node --env-file=.env ops/preflight.mjs` cho cấu hình cơ bản. Dùng `node --env-file=.env ops/preflight.mjs --community` trước pilot để yêu cầu cả CRM và Discord, cho phép tắt AI. Kiểm tra `GET /api/ready` theo [bàn giao Dev](30_DEV_HANDOFF.md). Thêm `--full` để kiểm tra cả Discord delivery, CRM và AI. Nếu dùng Compose, kiểm tra POSTGRES_PASSWORD trước khi tạo container. Khi dùng PostgreSQL riêng, cung cấp DATABASE_URL và HUB_DATA_DIR thay thế. Chương trình chỉ kiểm tra cấu hình tại máy, không xác minh hiệu lực của khóa, kết nối hay quyền. Không gửi .env qua chat hoặc đưa vào source.

## Sao lưu và phục hồi dữ liệu Hub

- Chạy bằng tài khoản hệ thống có quyền đọc media và database. Đưa ứng dụng về chế độ bảo trì, dừng ghi và dừng worker trước khi lấy bản sao để đảm bảo tính nhất quán.
- Dùng `node ops/snapshot.mjs backup /mnt/backup/tofu-YYYYMMDD` với DATABASE_URL và HUB_DATA_DIR của bản pilot. Cần đường dẫn mới bên ngoài thư mục media. Công cụ ghi JSON của bốn module và các ảnh được tham chiếu. Chỉ snapshot.json được ghi cuối mới cho biết đã sao chép đủ các tệp. Thư mục chứa thông tin thành viên và email, lưu trong kho backup riêng có mã hóa và hạn chế truy cập.
- Khởi tạo database đích riêng, HUB_DATA_DIR mới và không có thư mục uploads. Tắt gửi Discord, CRM và AI. Chạy `node ops/snapshot.mjs restore /mnt/backup/tofu-YYYYMMDD`. Không ghi đè hệ thống đang chạy. Lệnh từ chối nếu database đích đã có dữ liệu pilot hoặc thư mục uploads đã tồn tại. Kiểm tra dung lượng, quyền ghi và kết nối trước khi chạy. Nếu mất kết nối lúc COMMIT, kiểm tra trạng thái đích và dùng một đích trống mới để thử lại.
- Đối chiếu số hồ sơ, entry, phiếu, bài mẫu, giải đấu, ảnh và các job gửi đi trước chuyển hướng. Xác minh nhà cung cấp danh tính vẫn có đúng UUID cũ. Đây là snapshot ứng dụng, chưa bao gồm Supabase Auth, secret, nội dung Discord ngoài Hub hoặc cấu hình hạ tầng. Vẫn giữ backup PostgreSQL của team Dev.
