import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function liveCheck({ browser, base, errors, click, check, see }) {
  const api = base + "api/hub";
  const make = async (width) => {
    const p = await browser.newPage({
      viewport: { width, height: width < 600 ? 844 : 900 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    p.setDefaultTimeout(14000);
    p.on("pageerror", (e) => errors.push(e.message));
    return p;
  };
  const admin = await make(1280);
  async function write(p, op, params) {
    const r = await p.request.post(api, {
      data: { area: "core", op, ...params },
    });
    assert.ok(r.ok(), await r.text());
  }
  await write(admin, "profile", { localAdmin: true, name: "Owner Live" });
  await admin.goto(base + "admin#admin/town");
  await click(admin, "Hướng dẫn và phòng");
  const users = [];
  for (const width of [1440, 390]) {
    const p = await make(width);
    const u = { width, p, reads: 0, streams: 0, probes: 0 };
    users.push(u);
    p.on("request", (r) => {
      if (r.method() === "GET" && r.url() === api) u.reads++;
      if (r.url() === api + "?live=stream") u.streams++;
      if (r.url() === api + "?live=version") u.probes++;
    });
    await write(p, "profile", { name: "Player " + width });
    await p.goto(base + "#town");
    await p.locator("main footer span").first().waitFor({ state: "attached" });
    u.start = await p.evaluate(() => performance.timeOrigin);
  }
  const both = (fn) => Promise.all(users.map((u) => fn(u.p, u)));
  const save = async (key, button = "Áp dụng") => {
    const response = admin.waitForResponse(
      (r) => r.url() === api && r.request().method() === "POST",
    );
    await click(admin.locator('[data-config="' + key + '"]'), button);
    const r = await response;
    assert.ok(r.ok(), await r.text());
    await admin
      .locator('[aria-busy="false"] [data-config="' + key + '"]')
      .waitFor();
  };
  const label = (key, name) =>
    admin
      .locator('[data-config="' + key + '"]')
      .getByLabel(name, { exact: true });
  const counts = () => users.map((u) => u.reads);
  await sleep(600);
  const idle = counts();
  await label("guide", "Gallery").fill("Realtime studio");
  await save("guide", "Lưu nháp");
  await sleep(2200);
  assert.deepEqual(counts(), idle);
  assert.deepEqual(
    users.map((u) => u.streams),
    [1, 1],
  );
  console.log("PASS idle and draft zero snapshot reads, one stream per tab");
  const start = Date.now();
  await save("guide");
  await both(async (p, u) => {
    await p
      .locator('[data-site="2"][title="Realtime studio"]')
      .waitFor({ state: "attached" });
    console.log(
      "PASS Town",
      u.width,
      "click to observed change ms",
      Date.now() - start,
    );
    await check(p, "live-town-" + u.width);
  });
  await admin.goto(base + "admin#admin/waitlist");
  await click(admin, "Nội dung đăng ký");
  await label("wait", "Tiêu đề").fill("Live club");
  await save("wait");
  const panel = (p) => p.locator("section.mission");
  const email = (p) => panel(p).locator("input[name=email]");
  const box = (p) => panel(p).locator("input[type=checkbox]");
  await both(async (p, u) => {
    await click(p.locator("footer"), "Live club");
    await email(p).fill("live" + u.width + "@example.test");
    await box(p).check();
    await email(p).focus();
  });
  await label("wait", "Tiêu đề").fill("New club");
  await label("wait", "Nút đăng ký").fill("Reserve now");
  await save("wait");
  await both(async (p, u) => {
    await see(panel(p), "Reserve now");
    assert.equal(
      await email(p).inputValue(),
      "live" + u.width + "@example.test",
    );
    assert.ok(await box(p).isChecked());
    assert.ok(await email(p).evaluate((e) => document.activeElement === e));
    await check(p, "live-wait-" + u.width);
  });
  console.log("PASS open Waitlist retains input, focus and consent");
  const editor = async (key) =>
    (await (await admin.request.get(api)).json()).admin.editor[key];
  const change = (key, version, value) =>
    write(admin, "configure", { key, action: "publish", version, value });
  const wait = await editor("wait");
  const before = counts();
  for (let i = 0; i < 5; i++)
    await change("wait", wait.version + i, {
      ...wait.live,
      title: "Batch " + i,
    });
  await both((p) => see(panel(p), "Batch 4"));
  await sleep(500);
  const reads = counts().map((x, i) => x - before[i]);
  console.log("INFO reads for 5 publishes", reads);
  assert.ok(reads.every((x) => x > 0 && x <= 2));
  await write(admin, "configure", {
    key: "wait",
    action: "restore",
    version: wait.version + 5,
    restore: wait.version,
  });
  await both((p) => see(panel(p), "New club"));
  const mobile = users[1].p;
  await mobile.context().setOffline(true);
  await mobile.waitForFunction(() => !navigator.onLine);
  await change("wait", wait.version + 6, {
    ...wait.live,
    title: "Reconnected",
  });
  await see(panel(users[0].p), "Reconnected");
  await see(panel(mobile), "New club");
  await mobile.context().setOffline(false);
  await see(panel(mobile), "Reconnected");
  console.log("PASS restore and mobile reconnect");
  const gates = await editor("gates");
  await change("gates", gates.version, { ...gates.live, registration: "off" });
  await both((p) => see(panel(p), "Registration is closed."));
  await change("gates", gates.version + 1, gates.live || {});
  await both(async (p, u) => {
    await email(p).waitFor();
    assert.equal(await p.evaluate(() => performance.timeOrigin), u.start);
    assert.equal(u.probes, 0);
  });
  console.log("PASS close/reopen signups, no page reload or fallback probes");
  const guest = await make(360);
  await guest.addInitScript(() => {
    Object.defineProperty(window, "EventSource", { value: undefined });
  });
  let probes = 0,
    guestReads = 0;
  guest.on("request", (r) => {
    if (r.url() === api + "?live=version") probes++;
    if (r.url() === api && r.method() === "GET") guestReads++;
  });
  await guest.goto(base + "#town");
  const footer = guest.locator("footer");
  await see(footer, "Reconnected");
  const initial = guestReads;
  const revision = async () =>
    (await (await admin.request.get(api + "?live=version")).json()).revision;
  const prior = await revision();
  const stale = await admin.request.post(api, {
    data: {
      area: "core",
      op: "configure",
      action: "publish",
      key: "wait",
      version: wait.version,
      value: wait.live,
    },
  });
  assert.equal(stale.status(), 400);
  assert.equal(await revision(), prior);
  await change("wait", wait.version + 7, { ...wait.live, title: "Guest club" });
  await footer.getByText("Guest club").waitFor({ timeout: 40000 });
  assert.equal(probes, 1);
  assert.equal(guestReads - initial, 1);
  assert.deepEqual(
    users.map((u) => u.probes),
    [0, 0],
  );
  console.log(
    "PASS failed publish silent, guest fallback after 30s, healthy clients never probe",
  );

  await guest.close();
  await both(async (p) => {
    await click(p, "Back");
    await panel(p).waitFor({ state: "hidden" });
  });
  const theme = await editor("themes");
  await change("themes", theme.version, {
    ...theme.live,
    weather: "Snow",
    light: "Night",
  });
  await both(async (p) => {
    await p
      .getByRole("button", { name: "Night · switch to dawn" })
      .waitFor({ state: "attached" });
    await click(p, "Town news");
    await see(panel(p), "Town news");
  });
  const news = await editor("news");
  await change("news", news.version, [
    {
      id: "join",
      name: "signup",
      title: "Live announcement",
      priority: 8,
      destination: "wait",
    },
  ]);
  await both(async (p) => {
    await see(panel(p), "Live announcement");
    await click(p, "Back");
    await panel(p).waitFor({ state: "hidden" });
    await p.evaluate(() => {
      location.hash = "events";
    });
    await p.locator(".play-bar").waitFor();
  });
  console.log("PASS live theme and announcement in already open Town news");
  const latest = await editor("wait");
  const cta = (p) => p.locator(".activity-waitlist button");
  await change("wait", latest.version, {
    ...latest.live,
    after: true,
    title: "Get updates",
  });
  await both(async (p) => {
    await p.getByRole("button", { name: "Get updates", exact: true }).waitFor();
    await cta(p).click();
    await see(panel(p), "Get updates");
    await click(p, "Back");
    await cta(p).waitFor();
  });
  await change("wait", latest.version + 1, { ...latest.live, after: false });
  await both(async (p, u) => {
    await cta(p).waitFor({ state: "detached" });
    assert.equal(await p.evaluate(() => performance.timeOrigin), u.start);
  });
  console.log(
    "PASS fullscreen events Waitlist placement on, clickable and off",
  );
}
