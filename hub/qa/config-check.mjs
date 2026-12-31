import assert from "node:assert/strict";
export async function configCheck({
  browser,
  base,
  errors,
  check,
  field,
  click,
  see,
}) {
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  p.setDefaultTimeout(12000);
  p.on("pageerror", (e) => errors.push(e.message));
  const guest = await browser.newPage({
    viewport: { width: 390, height: 830 },
  });
  guest.setDefaultTimeout(12000);
  guest.on("pageerror", (e) => errors.push(e.message));
  const get = async (page) => (await page.request.get(base + "api/hub")).json();
  const write = async (page, area, op, body = {}) => {
    const response = await page.request.post(base + "api/hub", {
      data: { area, op, ...body },
    });
    assert.ok(
      response.ok(),
      op +
        " " +
        (await response
          .text()
          .then((x) => (response.ok() ? "" : x.slice(0, 200)))),
    );
    return (await response.json()).result;
  };
  await write(p, "core", "profile", { localAdmin: true, name: "Config QA" });
  const owner = await get(p);
  const url = base + "admin#admin/";
  const navigate = async (id) => {
    await p.goto(url + id);
    await p.locator('[data-admin="' + id + '"]').waitFor();
  };
  const editor = (key) => p.locator('[data-config="' + key + '"]');
  async function save(key, button = "Áp dụng") {
    const old = (await get(p)).admin.editor[key].version;
    const request = p.waitForResponse(
      (r) => r.request().method() === "POST" && r.url().endsWith("/api/hub"),
    );
    await click(editor(key), button);
    const res = await request;
    assert.equal(res.status(), 200, await res.text());
    await p
      .locator('[aria-busy="false"] [data-config="' + key + '"]')
      .waitFor();
    assert.equal((await get(p)).admin.editor[key].version, old + 1);
  }
  await navigate("town");
  await click(p, "Bản tin Town");
  const news = editor("news");
  await click(news, "+ Thêm");
  await news.getByLabel("Tên", { exact: true }).fill("January");
  await news.getByLabel("Tiêu đề", { exact: true }).fill("Ask our founder");
  await news.getByLabel("Nhãn nút").fill("Reserve my seat");
  const target = owner.events.items.find(
    (e) => e.published && !e.cancelled && e.end > Date.now(),
  );
  await news.getByLabel("Đích đến").selectOption("event/" + target.id);
  await click(news, "Xem trước");
  await see(news, "Ask our founder");
  await check(p, "config-preview");
  await save("news", "Lưu nháp");
  assert.equal((await get(guest)).content.news.length, 0);
  await p.reload();
  await click(p, /Bản tin Town/);
  await see(news, "Đang sửa bản nháp");
  assert.equal(
    await news.getByLabel("Tiêu đề", { exact: true }).inputValue(),
    "Ask our founder",
  );
  await save("news");
  await guest.goto(base + "#town");
  await guest.locator("footer").waitFor({ state: "attached" });
  await click(guest, "Town news");
  await see(guest, "Ask our founder");
  await guest.getByRole("link", { name: /Reserve my seat/ }).click();
  await guest.waitForURL("**/#events/" + target.id);
  await guest
    .getByText(target.title, { exact: false })
    .filter({ visible: true })
    .first()
    .waitFor();
  await news.locator("summary").click();
  p.once("dialog", (d) => d.accept());
  await save("news", "Khôi phục");
  assert.equal((await get(guest)).content.news.length, 0);
  console.log(
    "PASS scheduled content editor, private draft, preview, publish, guest CTA and restore",
  );
  await navigate("waitlist");
  await field(p, "utm_source").fill("reddit");
  await field(p, "utm_campaign").fill("Launch");
  await click(p, "Tạo liên kết");
  assert.match(
    await p.locator("output").innerText(),
    /utm_source=reddit.*utm_campaign=Launch#town/,
  );
  await navigate("settings");
  await click(p, "Liên kết công khai");
  await editor("links")
    .getByLabel("Trang chính")
    .fill("https://example.com/product");
  await save("links");
  await guest.goto(base + "#town");
  await guest.reload();
  await guest.locator("footer").waitFor({ state: "attached" });
  await click(guest, "Town guide");
  await guest
    .locator('a[href="https://example.com/product"]:visible')
    .first()
    .waitFor();
  await navigate("gallery");
  await click(p, "Mẫu chiến dịch");
  await click(editor("campaigns"), "+ Thêm");
  await editor("campaigns")
    .getByLabel("Tên", { exact: true })
    .fill("New campaign template");
  await editor("campaigns").getByLabel("Bài mỗi người").fill("3");
  await save("campaigns");
  await click(p, "Tạo chiến dịch");
  await p
    .getByLabel("Template", { exact: true })
    .selectOption({ label: "New campaign template" });
  assert.equal(await field(p, "maxEntries").inputValue(), "3");
  await navigate("events");
  await click(p, "Tạo sự kiện");
  await field(p, "title").fill("QA event");
  await field(p, "description").fill("A preview");
  await field(p, "url").fill("https://example.com");
  await field(p, "reminders").fill("1440,60,10");
  await field(p, "codeMinutes").fill("5");
  await click(p, "Xem trước thông báo");
  await see(p, "Reminder · QA event");
  await click(p, "Lưu nháp");
  await see(p, "Đã lưu sự kiện");
  const event = (await get(p)).events.items.find((e) => e.title === "QA event");
  assert.deepEqual(event.offsets, [1440, 60, 10]);
  assert.equal(event.codeMinutes, 5);
  console.log(
    "PASS tracking, shared links, campaign template, event preview and reminders",
  );
  await navigate("shells");
  await field(p, "name").fill("QA batch");
  await click(p, "Tạo mã");
  await see(p, "QA batch");
  await field(p, "mode").selectOption("activation");
  await click(p, "Mở đợt");
  await see(p, "ngày từ lúc nhận");
  await navigate("arena");
  await field(p, "name").fill("QA tournament");
  await click(p, "Mở đăng ký");
  await see(p, "QA tournament");
  await navigate("ai");
  await click(p, "Phong cách và hạn mức");
  await editor("coaching").getByLabel("Số trận tham chiếu").fill("6");
  await save("coaching");
  assert.equal((await get(p)).admin.editor.coaching.live.recent, 6);
  console.log(
    "PASS code batch, activation trial, cup and AI configuration without live calls",
  );
  await p.setViewportSize({ width: 320, height: 840 });
  const pages = {
    overview: ["Chỉ tiêu và bộ lọc"],
    town: [
      "Bản tin Town",
      "Ghim trong Town",
      "Hướng dẫn và phòng",
      "Chủ đề theo mùa",
    ],
    settings: [
      "Quyền theo tính năng",
      "Liên kết công khai",
      "Liên kết bổ sung",
    ],
    members: ["Huy hiệu", "Nhóm thử nghiệm"],
    shells: ["Bộ sưu tập Shell"],
    gallery: ["Danh mục", "Trưng bày", "Mẫu chiến dịch"],
    events: ["Mẫu sự kiện", "Đích Discord đã duyệt", "Mẫu tin Discord"],
    arena: ["Bảng xếp hạng", "Mẫu giải đấu"],
    ai: ["Phong cách và hạn mức"],
    waitlist: ["Nội dung đăng ký"],
  };
  const seen = new Set();
  for (const [id, names] of Object.entries(pages)) {
    await navigate(id);
    for (const name of names) {
      const button = p.getByRole("button", { name, exact: true }).first();
      if ((await button.getAttribute("aria-expanded")) !== "true")
        await button.click();
      const current = p.locator("[data-config]");
      await current.waitFor();
      const key = await current.getAttribute("data-config");
      seen.add(key);
      if (await current.getByText("+ Thêm", { exact: true }).count())
        await click(current, "+ Thêm");
      await check(p, "config-320-" + key);
    }
  }
  assert.deepEqual([...seen].sort(), Object.keys(owner.admin.editor).sort());
  console.log("PASS all configuration editors at 320px", seen.size);
  const { publicSync } = await import("./public-sync.mjs");
  await publicSync({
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
  });
  await guest.close();
  await p.close();
}
