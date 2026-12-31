# Tofu Hub

Không gian cộng đồng 3D của Tofu, người bạn đồng hành AI. Bản bàn giao gồm mã nguồn web, API, worker, tài nguyên giao diện, kiểm thử và tài liệu triển khai.

[Thử Tofu Town](https://tofu-town-hub.netlify.app/#town) · [Bàn giao cho Dev](docs/tofu-hub/30_DEV_HANDOFF.md) · [Kết quả kiểm tra Netlify](docs/tofu-hub/31_NETLIFY_REVIEW.md)

## Chạy bản demo trên máy

Dùng Node.js 22 và npm trên macOS, Linux hoặc WSL. Từ thư mục gốc của repo chạy

```sh
cd hub
npm ci
npm run dev
```

Mở [Tofu Town trên máy](http://127.0.0.1:3210/#town). Không cần khóa Discord hoặc PostgreSQL để thử bản local. Dữ liệu demo lưu trong `.data/`. Chỉ dùng chế độ Owner local trên máy cá nhân.

## Kiểm tra nhanh

Từ Town, lần lượt bấm My Tofu, Quest House, Gallery, Event Plaza và Arena. Kiểm tra nội thất và các nút tương tác rồi bấm Town để quay lại sau mỗi lượt. Khi kiểm tra bản build production, giữ hiệu ứng chuyển cảnh và không tải lại giữa các phòng.

Từ thư mục `hub/`, chạy `npm test` để kiểm tra logic và `node --test ops/cloud/persistence.test.mjs` để kiểm tra cơ chế lưu demo. Xem thêm [QA](docs/tofu-hub/16_QA_ACCEPTANCE.md) và [kiểm thử PostgreSQL](hub/qa/postgres/README.md).

## Cấu trúc

| Đường dẫn | Nội dung |
| --- | --- |
| [hub/pages](hub/pages) | Giao diện chính, Admin, API và kiểm tra trạng thái |
| [hub/features](hub/features) | Town, Gallery, Studio, nhiệm vụ, sự kiện, Arena và tài khoản |
| [hub/public](hub/public) | Tài nguyên tĩnh |
| [hub/worker.ts](hub/worker.ts) | Tác vụ nền cho môi trường có tích hợp |
| [hub/ops](hub/ops) | Kiểm tra cấu hình, dữ liệu mẫu, sao lưu và đóng gói |
| [hub/qa](hub/qa) | Các kịch bản kiểm thử trình duyệt và PostgreSQL |

## Triển khai

Repo là bản chụp mã nguồn khi bàn giao. Push lên GitHub không tự cập nhật [demo Netlify](hub/ops/cloud/README.md). Demo dùng Functions và Blobs với dữ liệu riêng.

Để dựng staging, đọc [hướng dẫn triển khai](docs/tofu-hub/15_DEPLOYMENT.md), [cấu hình mẫu](hub/.env.example) và [điều kiện mở pilot](docs/tofu-hub/29_P0_READINESS.md). Dùng thông tin xác thực riêng cho staging. Không đưa khóa, phiên đăng nhập hoặc dữ liệu người dùng vào Git. Giữ các tính năng gửi Discord, CRM và AI tắt trong lúc thiết lập.
