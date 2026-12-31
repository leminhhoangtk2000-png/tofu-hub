import assert from "node:assert/strict";
export async function adminCheck({
  browser,
  base,
  errors,
  check,
  field,
  click,
  see,
}) {
  async function login(name, owner) {
    const p = await browser.newPage({ viewport: { width: 1440, height: 940 } });
    p.setDefaultTimeout(10000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base + "admin");
    await see(p, "Staff access");
    await p.locator("main").getByRole("button", { name: "Sign in" }).click();
    await field(p, "name").fill(name);
    if (owner) await field(p, "owner").check();
    await click(p, "Create profile");
    await p
      .locator(owner ? "[data-admin]" : "main")
      .waitFor({ state: "visible" });
    if (!owner) await see(p, "This profile has no staff permissions.");
    return p;
  }
  const m = await login("Neighbor", false);
  assert.equal(await m.locator("[data-admin]").count(), 0);
  const p = await login("Owner", true);
  const sections = [
    "overview",
    "town",
    "waitlist",
    "gallery",
    "events",
    "arena",
    "members",
    "shells",
    "ai",
    "settings",
  ];
  async function navigate(key) {
    const picker = p.getByRole("combobox", { name: "Khu vực quản trị" });
    if (await picker.isVisible()) await picker.selectOption(key);
    else
      await p
        .getByRole("navigation")
        .getByRole("button", {
          name: await p
            .locator('[data-admin] option[value="' + key + '"]')
            .first()
            .textContent(),
          exact: true,
        })
        .click();
    await p.locator('[data-admin="' + key + '"]').waitFor();
    assert.equal(await p.locator("main h1").count(), 1);
    assert.equal(await p.locator("header.top,footer").count(), 0);
  }
  for (const width of [1440, 390, 768, 320]) {
    await p.setViewportSize({ width, height: width > 800 ? 940 : 844 });
    for (const key of sections) {
      await navigate(key);
      if (key === "overview") await p.locator("[data-cohort]").waitFor();
      if (["waitlist", "settings"].includes(key))
        await p.locator("[data-crm-status]").waitFor();
      await check(p, width + "-ops-" + key);
      const issues = await p.evaluate(() => {
        const logo = document.querySelector('aside a[href="#admin"]');
        const mark = logo.querySelector("small");
        const problems = [];
        if (logo.scrollWidth > logo.clientWidth + 1 || mark.offsetHeight > 30)
          problems.push("logo");
        const select = document.querySelector(
          "[data-admin] select[aria-label]",
        );
        if (select.offsetWidth) {
          const style = getComputedStyle(select);
          const ctx = document.createElement("canvas").getContext("2d");
          ctx.font =
            style.fontWeight + " " + style.fontSize + " " + style.fontFamily;
          if (
            ctx.measureText(select.selectedOptions[0].text).width +
              parseFloat(style.paddingLeft) +
              24 >
            select.clientWidth
          )
            problems.push("clipped option");
        }
        return problems;
      });
      if (issues.length) errors.push({ width, key, issues });
    }
    console.log("PASS ten sections", width);
  }
  await navigate("overview");
  await click(p, "English");
  await see(p, "New profile funnel");
  await see(p, "Confirmed leads");
  const [csv] = await Promise.all([
    p.waitForEvent("download"),
    click(p, /Export waitlist/),
  ]);
  assert.equal(csv.suggestedFilename(), "waitlist.csv");
  await click(p, "Tiếng Việt");
  await navigate("members");
  const search = p.getByRole("searchbox");
  await search.fill("absent-xyz");
  await see(p, "Không có kết quả");
  await search.fill("Neighbor");
  await p.locator("details summary").click();
  await check(p, "320-ops-member-form");
  const rights = p.locator('input[name="permissions"]');
  assert.equal(await rights.count(), 0);
  await field(p, "role").selectOption("viewer");
  await rights.first().waitFor();
  await check(p, "320-ops-staff-permissions");
  await field(p, "role").selectOption("member");
  assert.equal(await rights.count(), 0);
  await field(p, "pioneer").check();
  await click(p, "Lưu");
  await p.locator("summary").filter({ hasText: "Pioneer" }).waitFor();
  await p.reload();
  await p.locator("summary").filter({ hasText: "Neighbor" }).click();
  assert.ok(await field(p, "pioneer").isChecked());
  await navigate("settings");
  const gallery = p.locator("select[name=gallery]");
  const previous = await gallery.inputValue();
  const next = previous === "beta" ? "public" : "beta";
  await gallery.selectOption(next);
  await see(p, "Đã cập nhật quyền truy cập");
  await p.reload();
  assert.equal(await gallery.inputValue(), next);
  await gallery.selectOption(previous);
  await see(p, "Đã cập nhật quyền truy cập");
  await field(p, "banner").fill("Admin QA");
  await click(p, "Lưu");
  await see(p, "Đã lưu");
  await p.reload();
  assert.equal(await field(p, "banner").inputValue(), "Admin QA");
  await navigate("gallery");
  await click(p, "Tạo chiến dịch");
  for (const [k, v] of Object.entries({
    title: "QA Showcase",
    about: "Show your desk",
    rules: "One photo per member",
  }))
    await field(p, k).fill(v);
  await check(p, "320-ops-campaign");
  await click(p, "Lưu nháp");
  await see(p, "QA Showcase");
  await navigate("events");
  await click(p, "Tạo sự kiện");
  await check(p, "320-ops-event");
  await p.setViewportSize({ width: 1440, height: 940 });
  await check(p, "1440-ops-event");
  await navigate("overview");
  await p.locator("details summary").click();
  await check(p, "1440-ops-log");
  await p.locator('aside a[href="#town"]').click();
  await p.locator(".world").waitFor();
  console.log(
    "PASS staff boundary, export, bilingual switch, member persistence, settings persistence, campaign draft, event editor, audit and town",
  );
}
