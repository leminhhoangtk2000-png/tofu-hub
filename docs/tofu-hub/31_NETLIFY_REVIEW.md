# Tofu Hub · Nghiệm thu bản Netlify

[Mở bản đồ](https://tofu-town-hub.netlify.app/#town) · [Admin](https://tofu-town-hub.netlify.app/admin) · [Tofu’s Space](https://discord.gg/jcx4StbtNR) · [Bản phát hành](https://app.netlify.com/projects/tofu-town-hub/deploys/6b3533c2e10561af6cc29ed0)

Bản kiểm tra ngày 30/12/2026 có build ID `bjH5_j65Vubfyi4vDCOeu`. Site dùng Netlify Functions và Blobs, giữ nguyên tên miền, cấu hình đăng nhập, mã ứng dụng Discord và kho dữ liệu. Đây là Full Interactive Demo. Dùng dữ liệu thử để nghiệm thu.

## Đã xác minh trực tiếp trên link chính

- Kiểm tra HTML của Town và Admin khớp bản build, đường dẫn Community khớp invite không giới hạn thời gian tới kênh welcome-and-start của Tofu’s Space.
- Làm mới xác minh qua ứng dụng Tofu trên Discord bằng tài khoản đã liên kết. Callback về hồ sơ hiển thị Discord membership verified. Kiểm tra lại sau khi tải lại và sau bản sửa. Đã thử cả nhánh hủy đăng nhập. Không cấp quyền gửi tin hoặc thay đổi role.
- Dùng Chrome ở 1440 và 390 px để đi từ bản đồ vào My Tofu, Quest House, Gallery, Event Plaza và Arena. Kiểm tra Town News, CTA, Waitlist cho khách, Studio, màn hình chiếu và giải đấu.
- Đăng nhập Owner trong phiên riêng. Tải lại và mở đủ Overview, Town, Waitlist, Gallery, Events, Arena, Members, Shells, AI và Settings ở 1440, 390, 320 và 768 px. Kiểm tra chỉ số mới rồi đăng xuất. Không xuất email hay thay đổi nội dung công khai để thử.
- Kiểm tra khoảng trống của huy hiệu Netlify, camera và Fast Travel trên Town và ba phòng ở 1369×756, 390×844, 320×568 và 740×360.

## Lỗi chuyển cảnh và cách kiểm tra lại

Khi tối ưu JavaScript, biểu thức kiểm tra lần đầu mở phòng bị đưa xuống sau lệnh ghi thời gian. Cảnh không được khởi tạo khi đi từ Town vào phòng và nút của tin tức có thể không bấm được. Đã tách rõ khung hình đầu tiên trong `features/town/passage.ts`. Có kiểm tra riêng khi hai lần vẽ trùng thời điểm. Cần mở phòng bằng thao tác từ Town khi kiểm thử bản đóng gói. Chỉ mở URL phòng trực tiếp có thể bỏ sót lỗi này.

## Kiểm tra thay đổi dữ liệu

Các bài Chrome sử dụng HTML, CSS và JS của bản phát hành, API chạy ở máy với dữ liệu tách riêng. Có bài riêng cho Netlify Function với kho Blobs mô phỏng. Không dùng các bản ghi công khai để thử hủy sự kiện, từ chối bài viết, khóa tài khoản, cấp mã, xuất CSV hay ghi lead. Phiên local kiểm tra SSE. Netlify dùng kiểm tra phiên bản định kỳ và không giữ kết nối SSE dài hạn.

## Phạm vi chưa xác nhận

Chưa thử trên thiết bị vật lý, chưa chạy CRM thật, bot thông báo cộng đồng, worker liên tục hay AI tính phí. Nghiệm thu công khai cần hạ tầng riêng theo [bàn giao Dev](30_DEV_HANDOFF.md). Không nhập dữ liệu demo vào danh sách marketing.

## Kết quả kiểm tra riêng sau phát hành

489/489 bài logic đạt. 42/42 nhóm Chrome trả về `REPORT []`. 14 hành trình liên thông nằm trong nhóm journeys. 21 nhóm cấu hình nằm trong nhóm parity.

### admin · Đạt

- ten sections 1440
- ten sections 390
- ten sections 768
- ten sections 320
- staff boundary, export, bilingual switch, member persistence, settings persistence, campaign draft, event editor, audit and town

### ama-day · Đạt

- AMA rehearsal, mic drag, swipe and audience
- AMA closed event ticket and maximum length entry
- AMA private queue, concurrent host selection, published answer and removal

### ambience · Đạt

- 390 automatic playback before interaction
- 1440 automatic playback before interaction
- waitlist celebration
- 390 autoplay fallback, remembered mute, loop, room navigation, pause, resume, tap VFX, reduced motion, Admin cleanup
- 1440 autoplay fallback, remembered mute, loop, room navigation, pause, resume, tap VFX, reduced motion, Admin cleanup
- 320 autoplay fallback, remembered mute, loop, room navigation, pause, resume, tap VFX, reduced motion, Admin cleanup

### bridge-day · Đạt

`REPORT []`

### castle-day · Đạt

- live 18cadab1-9fa3-4078-b80c-b18e68b78bd8
- podium, public champion and ceremony Moss
- landscape door

### cinema-day · Đạt

- Cup booth

### config · Đạt

- scheduled content editor, private draft, preview, publish, guest CTA and restore
- tracking, shared links, campaign template, event preview and reminders
- code batch, activation trial, cup and AI configuration without live calls
- all configuration editors at 320px 21
- 3D theme controls
- guide, room name, help, extra links, event pin opens selected meetup and theme data
- waitlist private draft, placements on/off, login return, consent, pending reload, attribution, CSV, unsubscribe, rejoin and closed registration
- event draft hidden, publish, member RSVP, 5-minute code, check-in, host count and cancellation
- private challenge draft and public challenge detail
- trial pause and resume in member view, disable unused batch
- Arena member signup, withdrawal, host cancellation

### contribution · Đạt

- lost reply recovered by author alone
- revised entry keeps original receipt
- vote, withdrawal and recast persisted across reload

### cord-day · Đạt

- portrait photo links
- Mosaic and trail charms
- Quest cord

### cup-day · Đạt

- seats, concealed broadcast, cheer and reconnect
- review, publication, finalists, encore, replay and return

### deadline-day · Đạt

- revision expires on original and resumes on replacement
- deadline preserves draft and downloads, rejects late stamp, verifies lost reply once

### duet-day · Đạt

- 3 pairs, three exchanges, motion and reduced motion

### fan-day · Đạt

- Fan camera

### festival-day · Đạt

- festival roof, live switch, ticket without RSVP and normal door

### first-frame · Đạt

- empty Gallery, handoff, gift, one, two and seven prints

### garden-day · Đạt

- Garden exchange

### hunt-day · Đạt

- Hunt three 3D discoveries
- Reserved trail reload and separate tickets

### jam-day · Đạt

- Jam desk, fitting, PNG and undo
- Scheduled jam carries identical PNG into private quest draft

### journeys · Đạt

- profile, discord, waitlist, persistence and export
- campaign draft and publish
- upload, private moderation, changes, approval, likes and votes
- RSVP, cancellation, check in, host review and reload
- create event, publish and cancel
- training and both games
- member search, Pioneer, suspended account recovery, public flags
- guest entry intent, public browsing and embed
- Shell redemption, equip, persistence and duplicate refusal
- Cup creation, registration and result confirmation
- open gallery, photo rejection, admin report and moderation
- Town announcement, profile edit and event calendar
- mobile admin navigation and desktop tabs
- responsive screens

### keep-day · Đạt

`REPORT []`

### lamplight · Đạt

- town day sunset night pond

### league-day · Đạt

- admin validation, live guest, seal, reload

### letter-day · Đạt

- Quest letter

### live · Đạt

- idle and draft zero snapshot reads, one stream per tab
- Town 390 click to observed change ms 340
- Town 1440 click to observed change ms 341
- open Waitlist retains input, focus and consent
- restore and mobile reconnect
- close/reopen signups, no page reload or fallback probes
- failed publish silent, guest fallback after 30s, healthy clients never probe
- live theme and announcement in already open Town news
- fullscreen events Waitlist placement on, clickable and off

### parity · Đạt

- cohort, custom Town, Discord, placements, news order and CTA
- separate Quest and Gallery access, renamed and closed category, vote, rank, report, like
- campaign, event, approved target, reminder tokens and cup form defaults
- catalog display, cohort claim, equip, revoke, quota, code gate and single redemption
- Waitlist from Events at 320px
- game and event gates, board, badge, lead, scoped KPI, AI limits, staff boundary, module flags
- published and verified all 21 sections across separate sessions

### paw-day · Đạt

- three paw pairs and transition to bridge

### plaza-day · Đạt

- two reserved guests, late arrival, inspection held across scheduled change, physical lantern catch-up
- reserved walk, frame, artist note, detour, catch-up and cancellation
- projector, correct cup, no automatic check-in and revoked ticket

### porch-print · Đạt

- 390 sample-1 sample-2
- 1070 sample-1 sample-2
- 320 sample-1 sample-2
- withdrawn sample-1
- 812 sample-2 sample-0

### porches · Đạt

- four guide visits

### quiet-day · Đạt

- Focus Friday

### quiet-schedule · Đạt

- Scheduled Focus local keepsake survives expiry only in current visit

### revision-day · Đạt

- revision mailbox, restore, compare, swipe, pending replacement with same ID

### salon-day · Đạt

- Salon walkthrough

### score-day · Đạt

- 3D score and replay gestures

### shelf-day · Đạt

- published trophy, saved slots, artwork, mirror and return
- explicit equip, persistence and live fallback to Original
- shell revoke, withdrawn print and album cleanup

### studio · Đạt

- download tofu.png
- download tofu.wav
- download tofu-film.webm
- saved draft and review privacy
- realtime approval, gallery playback, removal and revision

### tide-day · Đạt

- tide rehearsal true
- tide rehearsal false

### trail-scroll · Đạt

- 390 Read quest · Make room for Tofu! · Open for entries · 13d left http://127.0.0.1:3217/#challenges/desk
- 1040 Read quest · Make room for Tofu! · Open for entries · 13d left http://127.0.0.1:3217/#challenges/desk
- 320 Read quest · Make room for Tofu! · Open for entries · 13d left http://127.0.0.1:3217/#challenges/desk
- 812 Read quest · Make room for Tofu! · Open for entries · 13d left http://127.0.0.1:3217/#challenges/desk

### try-on · Đạt

- seven previews, rapid drag, pair, reduced motion and ownership after reload
- grant, preview before equip, equip reload and live revocation

### wheel-day · Đạt

- wheel charms, paw, ticket zoom, resize and flick
- wheel scheduled two tickets, tie, publication, reload, skip

### withdrawn-day · Đạt

- alias, final removal, stale URL and empty workshop
- live withdrawal, zoom, lens, projected tag and keyboard

### woven-day · Đạt

- 7 shells
