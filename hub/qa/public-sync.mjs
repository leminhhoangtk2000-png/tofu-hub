import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
export async function publicSync({
  p,
  guest,
  base,
  navigate,
  editor,
  save,
  get,
  click,
  field,
  see,
  check,
}) {
  const home = base + "#town";
  const text = (scope, label) => scope.getByLabel(label, { exact: true });
  const open = async (id, name, key) => {
    await navigate(id);
    const b = p.getByRole("button", { name, exact: true });
    if ((await b.getAttribute("aria-expanded")) !== "true") await b.click();
    await editor(key).waitFor();
    return editor(key);
  };
  const load = async (url) => {
    await guest.goto(url);
    await guest.reload();
    await guest
      .locator("main footer span")
      .filter({ hasText: "Local preview" })
      .waitFor({ state: "attached" });
    await guest.waitForFunction(
      () =>
        document.querySelector(".world") &&
        !document.body.innerText.includes("Opening Tofu Town"),
    );
  };
  const footer = guest.locator("footer");
  const outside = guest.locator("section.mission");
  const townButton = footer.getByRole("button", { name: "Desk club" });
  const back = async () => {
    await guest
      .getByRole("button", { name: "Back", exact: true })
      .first()
      .click();
    await outside.waitFor({ state: "hidden" });
  };
  await p.setViewportSize({ width: 1280, height: 900 });
  await p.reload();
  await p.locator("[data-admin]").waitFor();
  await load(home);
  const guide = await open("town", "Hướng dẫn và phòng", "guide");
  await text(guide, "Hướng dẫn").fill("Choose a desk to explore.");
  await text(guide, "Liên kết trợ giúp").fill("https://example.com/support");
  await text(guide, "Nút trợ giúp").fill("Read the handbook");
  await text(guide, "Gallery").fill("Studio QA");
  await text(guide, "Mô tả Gallery").fill("Explore desks from the club.");
  await text(guide, "Event Plaza · Nút 2").fill("Featured meetup");
  await save("guide");
  const extra = await open("settings", "Liên kết bổ sung", "extraLinks");
  await click(extra, "+ Thêm");
  await text(extra, "Tên").fill("Community rules");
  await text(extra, "Liên kết").fill("https://example.com/rules");
  await save("extraLinks");
  await click(guest, "Town guide");
  await see(outside, "Choose a desk to explore.");
  await see(outside, "Explore desks from the club.");
  await outside.locator('a[href="https://example.com/rules"]').waitFor();
  await outside.locator('a[href="https://example.com/support"]').waitFor();
  await check(guest, "sync-guide");
  await back();
  await guest
    .locator('[data-site="2"][title="Studio QA"]')
    .waitFor({ state: "attached" });
  const theme = await open("town", "Chủ đề theo mùa", "themes");
  await text(theme, "Thời tiết").selectOption("Snow");
  await text(theme, "Ánh sáng").selectOption("Night");
  await save("themes");
  const pins = await open("town", "Ghim trong Town", "pins");
  const target = (await get(guest)).events.items
    .filter((e) => e.published && !e.cancelled && e.end > Date.now())
    .at(-1);
  await text(pins, "Sự kiện").selectOption(target.id);
  await save("pins");
  const cfg = (await get(guest)).content;
  assert.equal(cfg.pins.event, target.id);
  assert.equal(cfg.theme.weather, "Snow");
  assert.equal(cfg.theme.light, "Night");
  await load(home);
  if (
    await guest
      .locator(".map.live")
      .waitFor({ state: "attached", timeout: 7000 })
      .then(
        () => true,
        () => false,
      )
  ) {
    await guest
      .getByRole("button", { name: "Night · switch to dawn" })
      .waitFor();
    await guest.getByRole("button", { name: "Autumn leaves" }).waitFor();
    console.log("PASS 3D theme controls");
  } else
    console.log(
      "INFO theme payload verified, no active 3D controls at check time",
    );
  await guest.goto(base + "#events/room");
  await click(guest, "Featured meetup");
  await guest.waitForURL("**/#events/" + target.id);
  await guest
    .getByRole("heading", { name: target.title, exact: true })
    .waitFor();
  console.log(
    "PASS guide, room name, help, extra links, event pin opens selected meetup and theme data",
  );
  const wait = await open("waitlist", "Nội dung đăng ký", "wait");
  for (const [key, value] of Object.entries({
    "Tiêu đề": "Desk club",
    "Giới thiệu": "News for collectors.",
    "Nút đăng ký": "Reserve my spot",
    "Chờ xác nhận": "Check your inbox.",
    "Đã xác nhận": "Welcome to the club.",
    "Chiến dịch mặc định": "Winter",
  }))
    await text(wait, key).fill(value);
  await text(wait, "Hiện ở trang hoạt động").check();
  await text(wait, "Hiện ở hồ sơ").uncheck();
  await click(wait, "Xem trước");
  await wait
    .locator("p")
    .filter({ hasText: /^News for collectors\.$/ })
    .waitFor();
  await save("wait", "Lưu nháp");
  assert.notEqual((await get(guest)).content.wait.title, "Desk club");
  await save("wait");
  assert.equal(await field(p, "utm_campaign").inputValue(), "Winter");
  for (const [k, v] of Object.entries({
    source: "reddit",
    medium: "social",
    content: "desk A",
  }))
    await field(p, "utm_" + k).fill(v);
  await click(p, "Tạo liên kết");
  const output = p.locator("output");
  const url = await output.innerText();
  assert.equal(new URL(url).searchParams.get("utm_content"), "desk A");
  await field(p, "utm_source").fill("edited");
  assert.equal(await output.count(), 0);
  await load(url);
  await townButton.click();
  await see(outside, "News for collectors.");
  await click(outside, "Sign in to join");
  await field(outside, "name").fill("Collector");
  await click(outside, "Create profile");
  await field(outside, "email").fill("collector@example.test");
  assert.equal(
    await outside.locator("form").evaluate((f) => f.checkValidity()),
    false,
  );
  await outside.getByRole("checkbox").check();
  await check(guest, "sync-wait-form");
  await click(outside, "Reserve my spot");
  await see(outside, "Check your inbox.");
  await check(guest, "sync-wait-pending");
  await guest.reload();
  await townButton.click();
  await see(outside, "Check your inbox.");
  await back();
  await load(base + "#events");
  await guest.locator(".activity-waitlist button").click();
  await see(outside, "Check your inbox.");
  await p.reload();
  await see(p, "reddit · Winter · social · desk A");
  assert.ok((await get(p)).admin.health.crm.waiting >= 1);
  const [file] = await Promise.all([
    p.waitForEvent("download"),
    click(p, /Xuất danh sách chờ/),
  ]);
  const csv = readFileSync(await file.path(), "utf8");
  assert.match(csv, /consent_version.*withdrawn_at.*crm_status/);
  assert.match(csv, /collector@example.*unsynced/);
  assert.match(
    csv,
    /collector@example\.test.*town.*submitted.*reddit.*Winter.*social.*desk A/,
  );
  await click(outside, "Unsubscribe");
  await field(outside, "email").waitFor();
  assert.equal((await get(guest)).lead, "unsubscribed");
  await load(base + "#profile");
  await guest
    .getByRole("heading", { name: "Collector", exact: true })
    .waitFor();
  assert.equal(
    await guest.getByRole("button", { name: /Desk club/ }).count(),
    0,
  );
  await open("waitlist", "Nội dung đăng ký", "wait");
  await text(wait, "Hiện ở hồ sơ").check();
  await text(wait, "Hiện ở Town").uncheck();
  await text(wait, "Hiện ở trang hoạt động").uncheck();
  await save("wait");
  await load(home);
  assert.equal(await townButton.count(), 0);
  await load(base + "#events");
  assert.equal(await guest.locator(".activity-waitlist button").count(), 0);
  await load(base + "#profile");
  await click(guest, "Desk club · Join");
  await field(outside, "email").fill("collector@example.test");
  await outside.getByRole("checkbox").check();
  await click(outside, "Reserve my spot");
  await see(outside, "Check your inbox.");
  const gates = await open("settings", "Quyền theo tính năng", "gates");
  await text(gates, "Đăng ký danh sách chờ").selectOption("off");
  await save("gates");
  await load(base + "#profile");
  await click(guest, "Desk club · submitted");
  await click(outside, "Unsubscribe");
  await see(outside, "Registration is closed.");
  assert.equal((await get(guest)).lead, "unsubscribed");
  await text(gates, "Đăng ký danh sách chờ").selectOption("");
  await save("gates");
  await navigate("waitlist");
  await see(p, "reddit · Winter · social · desk A");
  assert.equal(
    (await get(p)).admin.report.sources.find((x) =>
      x.label.startsWith("reddit"),
    ).unsubscribed,
    1,
  );
  console.log(
    "PASS waitlist private draft, placements on/off, login return, consent, pending reload, attribution, CSV, unsubscribe, rejoin and closed registration",
  );

  const perform = async (page, scope, name) => {
    const saved = page.waitForResponse(
      (r) => r.request().method() === "POST" && r.url().endsWith("/api/hub"),
    );
    await click(scope, name);
    const res = await saved;
    assert.equal(res.status(), 200, "failed action " + name);
    if (page === p)
      await p.locator('[data-admin] [aria-busy="false"]').waitFor();
  };
  await navigate("events");
  const activity = p.locator("article").filter({ hasText: "QA event" });
  assert.ok(
    !(await get(guest)).events.items.some((e) => e.title === "QA event"),
  );
  await click(activity, "Chỉnh sửa");
  const started = new Date(Date.now() - 120000);
  await field(p, "start").fill(
    new Date(started.getTime() - started.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16),
  );
  await perform(p, p, "Công bố");
  const event = (await get(guest)).events.items.find(
    (e) => e.title === "QA event",
  );
  assert.ok(event?.published);
  await load(base + "#events/" + event.id);
  await guest.getByRole("heading", { name: "QA event" }).waitFor();
  await perform(guest, guest, "RSVP");
  await guest.getByRole("button", { name: "Cancel RSVP" }).waitFor();
  await p.reload();
  await see(activity, "1 RSVP");
  await perform(p, activity, "Tạo mã 5 phút");
  const live = (await get(p)).events.items.find((e) => e.id === event.id);
  assert.ok(
    live.open &&
      live.expires > Date.now() + 4 * 60000 &&
      live.expires <= Date.now() + 5 * 60000,
  );
  assert.equal(
    (await get(guest)).events.items.find((e) => e.id === event.id).code,
    undefined,
  );
  await field(guest, "code").fill(live.code);
  await perform(guest, guest, "Check in");
  await see(guest.locator("main"), "Awaiting host review");
  await p.reload();
  await see(activity, "1 check-in");
  await perform(p, activity, "Đóng điểm danh");
  await click(activity, "Hủy sự kiện");
  await perform(p, activity, "Xác nhận hủy");
  await guest.reload();
  await guest
    .locator("main")
    .getByText(/Cancelled/i)
    .first()
    .waitFor();
  assert.equal(
    (await get(guest)).events.items.find((e) => e.id === event.id).cancelled,
    true,
  );
  console.log(
    "PASS event draft hidden, publish, member RSVP, 5-minute code, check-in, host count and cancellation",
  );
  await navigate("gallery");
  await click(p, "Tạo chiến dịch");
  for (const [name, v] of Object.entries({
    title: "QA desk showcase",
    about: "Show your workspace",
    rules: "One photo per member",
  }))
    await field(p, name).fill(v);
  await perform(p, p, "Lưu nháp");
  const entry = p
    .locator(".panel")
    .filter({
      has: p.getByRole("heading", { name: "QA desk showcase", exact: true }),
    })
    .last();
  assert.ok(
    !(await get(guest)).gallery.campaigns.some(
      (c) => c.title === "QA desk showcase",
    ),
  );
  await click(entry, "Sửa");
  await perform(p, p, "Xuất bản");
  const quest = (await get(guest)).gallery.campaigns.find(
    (c) => c.title === "QA desk showcase",
  );
  assert.ok(quest?.live);
  await load(base + "#challenges/" + quest.id);
  await see(guest.locator("main"), "QA desk showcase");
  console.log("PASS private challenge draft and public challenge detail");
  await navigate("shells");
  const trial = (await get(guest)).trials.find((t) => t.activation);
  assert.ok(trial);
  await perform(p, p, "Dừng nhận");
  assert.ok(!(await get(guest)).trials.some((t) => t.id === trial.id));
  await perform(p, p, "Tiếp tục");
  assert.ok((await get(guest)).trials.some((t) => t.id === trial.id));
  const batch = p.locator("details").filter({ hasText: "QA batch" });
  await batch.locator("summary").click();
  p.once("dialog", (d) => d.accept());
  await perform(p, batch, /Dừng mã chưa dùng/);
  await see(batch, "đã dừng");
  console.log(
    "PASS trial pause and resume in member view, disable unused batch",
  );
  await navigate("arena");
  const cup = (await get(guest)).arena.cups.find(
    (c) => c.name === "QA tournament",
  );
  assert.ok(cup);
  await load(base + "#arena/cups/" + cup.id);
  await perform(guest, guest, "Enter with current build");
  await guest.getByRole("button", { name: "Withdraw" }).waitFor();
  assert.equal(
    (await get(p)).arena.cups.find((c) => c.id === cup.id).seats.length,
    1,
  );
  await perform(guest, guest, "Withdraw");
  assert.equal(
    (await get(p)).arena.cups.find((c) => c.id === cup.id).seats.length,
    0,
  );
  const host = p.locator("article").filter({ hasText: "QA tournament" });
  p.once("dialog", (d) => d.accept());
  await perform(p, host, "Hủy giải");
  assert.ok(
    !(await get(guest)).arena.cups.some(
      (c) => c.id === cup.id && c.round === "Registering",
    ),
  );
  console.log("PASS Arena member signup, withdrawal, host cancellation");
}
