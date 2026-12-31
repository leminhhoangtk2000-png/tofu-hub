# Tofu Hub · Nghiệm thu P0 Community Core

**Quyết định hiện tại — chuyển sang staging có kiểm soát. Chưa mở cho người dùng thật.** [Bàn giao Dev](30_DEV_HANDOFF.md) · [Kết quả theo từng kịch bản](qa/p0/results.md)

Bản [Netlify](https://tofu-town-hub.netlify.app/#town) trả `demo=true` và `interactive=true` khi kiểm tra. Bản nghiệm thu P0 đã được đưa lên Netlify. Xem [phạm vi kiểm tra sau triển khai](31_NETLIFY_REVIEW.md). Không chuyển lead, hồ sơ, mã Shell hoặc kết quả demo sang môi trường chạy thật.

## Phạm vi và điều kiện để phát hành

| Mục | Đã kiểm tra hoặc sửa tại máy | Cần xác nhận ở môi trường đích |
|---|---|---|
| 1. Phân tách dữ liệu | Tắt demo, khởi tạo sạch, kiểm tra quyền Owner và 12 thành viên. Preflight từ chối các chế độ thử khi cấu hình pilot | Staging độc lập, không seed và không dùng lại kho dữ liệu Netlify |
| 2. Độ bền | PostgreSQL 16.16, restart web và worker, khôi phục DB và kiểm tra byte của file ảnh | Volume, lịch backup, thử khôi phục và cảnh báo vận hành |
| 3. Đăng nhập, My Tofu, Shell | Phiên riêng, sửa tên, khóa và mở tài khoản, Pioneer, quyền nhạy cảm, cấp và thu hồi, dùng thử, đổi mã cạnh tranh | OAuth, magic link, đổi email, quyền Discord và danh sách mã phát hành |
| 4. Tofu Town | Giao diện, phòng, chủ đề, thời gian, chỉ dẫn, banner, tin tức. Đã sửa nút Event Plaza để ghim có hiệu lực dù sự kiện khác đang live. Biển ngoài Town vẫn ưu tiên live | Thiết bị thật, tải 3D, mạng di động và WebView |
| 5. Waitlist | Chỗ đặt nút, đóng mở, đồng ý, đăng ký lại, hủy, UTM, CSV. Dùng email xác minh từ phiên ở pilot. Giữ nguồn khi tạo biệt danh demo | Nội dung đồng ý, CRM theo id và revision, trạng thái hủy phát sinh ngoài Hub |
| 6. Gallery và Challenges | Tải ảnh, riêng tư, sửa và gửi lại, duyệt, báo cáo, bình chọn, rút và bỏ lại, hạn nộp, hồi phục khi mất phản hồi | Kiểm thử chọn ảnh điện thoại, dung lượng lưu trữ, nội dung và quy định giải |
| 7. Sự kiện và Discord | RSVP cạnh tranh, hủy, mã điểm danh, host xác nhận, lịch, cập nhật cấu hình. Tách lỗi tác vụ bot khỏi tác vụ CRM | Guild thử, quyền bot, nhận thông báo và nhắc lịch thật, voice và role nếu dùng |
| 8. Arena | Luồng Coach, đấu tập Chess và Shell Battle, giải, công bố kết quả, xem lại, worker chạy khi đóng trình duyệt | AI thật, độ trễ khi nhiều người chơi, nghiệm thu thể thức giải trước khi trao thưởng |
| 9. Studio, âm thanh và VFX | Tạo, tải PNG, WAV, WebM, khôi phục nháp, duyệt và trình chiếu. Chrome cho phép hoặc chặn autoplay, nhớ mute và giảm chuyển động | Studio hiện dùng quy tắc. Cần thử codec, tương tác đầu tiên và phát lại trên iOS và Android |
| 10. Admin | 10 khu vực ở 320, 390, 768 và 1440 px. Kiểm tra riêng 21 nhóm cấu hình qua nhiều phiên, phân quyền, bản nháp, khôi phục, VI và EN | Gán tài khoản thật, giới hạn quyền xuất và cấp mã, nghiệm thu người vận hành |
| 11. Realtime và số liệu | SSE, kết nối lại, giữ dữ liệu và focus khi cấu hình đổi. Lần đo Town tại máy từ bấm đến thấy thay đổi là 225 ms ở 1440 px và 479 ms ở 390 px | Reverse proxy, nhiều máy và mạng thật. Đây là hai quan sát đơn lẻ, chưa phải cam kết hiệu năng |
| 12. Vận hành | TypeScript, production build và kiểm tra cấu trúc Compose bằng biến thử. Readiness 503 trước worker và 200 sau khi có heartbeat cùng DB và media | Chạy container staging, TLS, kiểm tra tải, giám sát và diễn tập rollback |

## Cách đọc báo cáo

- Overview đếm từng hồ sơ trong kỳ theo nguồn tạo. Các bước sau là tập con của bước trước, gồm thành viên Discord đã xác minh, có hoạt động trong kỳ, đăng ký còn hiệu lực trong kỳ và xác nhận. Không suy diễn thứ tự thời gian giữa các hoạt động. Tổng guild nhập tay độc lập và số lead xác nhận toàn Hub có thể lớn hơn số cuối của nhóm này.
- Trong Waitlist và Settings, xem lượt chưa đồng bộ, chờ xác nhận email, lỗi đang thử lại, lượt hủy chưa gửi và lần thành công cuối. Các nhóm có thể giao nhau. CSV có thêm `consent_version`, `withdrawn_at` và `crm_status`. Chỉ dùng confirmed để báo KPI lead xác nhận.
- Adapter CRM gửi lại với cùng khóa khi lỗi và không ghi đè trạng thái bằng biên nhận cũ. Nếu chưa xác nhận, kiểm tra lại sau 15 phút. Khi đang mở form chờ ở pilot có CRM, tab đang hiển thị kiểm tra biên nhận mỗi 30 giây. Trạng thái cá nhân không phát công khai qua Town.
- Không đồng nhất đăng nhập Discord trên demo với OAuth của pilot hoặc quyền gửi bot. Không có cuộc gọi AI trả phí hay gửi CRM thật trong đợt này.

## Tái kiểm tra

Chạy ở `hub/` với Node 22 và Chrome. Bộ Chrome dùng máy chủ và dữ liệu tạm cho từng nhóm. Bài PostgreSQL chạy bản build riêng với xác thực và AI giả lập, CRM và bot tắt. Trên máy dùng chung, chạy lần lượt qua hàng đợi.

```sh
node --import tsx --test features/*/*.test.ts features/*.test.ts ops/cloud/persistence.test.mjs
~/.local/share/prosio/heavy build "Codex app: Tofu P0 build" -- sh -c 'node_modules/.bin/tsc --noEmit --incremental false && npm run build'
~/.local/share/prosio/heavy run "Codex app: Tofu P0 database" -- node qa/postgres/pilot.mjs
~/.local/share/prosio/heavy run "Codex app: Tofu P0 browser" -- node qa/p0-browser.mjs
```

Xem [hướng dẫn kiểm tra staging](30_DEV_HANDOFF.md) để kiểm tra các bước liên quan dịch vụ thật. Kết quả bên dưới chỉ áp dụng cho các thao tác nêu trong từng bài kiểm tra.
