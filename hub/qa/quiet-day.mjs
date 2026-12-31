import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function quietDay({ browser, base, check, errors }) {
  const p = await browser.newPage({ viewport: { width: 980, height: 680 } });
  p.on("pageerror", (e) => errors.push(String(e)));
  p.setDefaultTimeout(8000);
  await p.goto(base + "#events/focus/preview");
  await p.waitForSelector("[data-turn-glass]");
  await sleep(1600);
  await check(p, "quiet-library");
  await p.mouse.click(490, 340);
  await p.waitForSelector("[role=timer]");
  await sleep(1300);
  await check(p, "quiet-writing");
  await p.setViewportSize({ width: 390, height: 844 });
  await sleep(850);
  await check(p, "quiet-phone");
  await p
    .getByText("Stretch break", { exact: true })
    .waitFor({ timeout: 32000 });
  await check(p, "quiet-break");
  await p.waitForSelector("[data-study-shutter]");
  await check(p, "quiet-finish");
  await p.mouse.click(96, 428);
  await p.waitForSelector('[data-pose-study="0"][aria-label*="Sing"]');
  await p.mouse.click(294, 428);
  await p.mouse.click(294, 428);
  await p.waitForSelector('[data-pose-study="1"][aria-label*="Nap"]');
  await sleep(320);
  await check(p, "quiet-poses");
  await p.mouse.click(195, 507);
  await p.waitForSelector("[data-save-study]");
  await sleep(1050);
  await check(p, "quiet-print");
  const url = await p.locator("[data-save-study]").getAttribute("href");
  assert.ok(url.startsWith("data:image/png;base64,") && url.length > 90000);
  const download = p.waitForEvent("download");
  await p.mouse.click(195, 410);
  const png = await download;
  assert.equal(png.suggestedFilename(), "tofu-focus-friday.png");
  await png.saveAs(".data/review/quiet-souvenir.png");
  await p.setViewportSize({ width: 980, height: 680 });
  await sleep(700);
  await check(p, "quiet-wide-print");
  const again = p.waitForEvent("download");
  await p.mouse.click(490, 320);
  assert.equal((await again).suggestedFilename(), png.suggestedFilename());
  await p.getByText("Put away", { exact: true }).click();
  await p.emulateMedia({ reducedMotion: "reduce" });
  await sleep(550);
  await check(p, "quiet-wide-done");
  await p.locator("[data-study-shutter]").click();
  await p.waitForSelector("[data-save-study]");
  await p.locator("[data-turn-glass]").click();
  await p.waitForSelector("[role=timer]");
  assert.equal(await p.locator("[data-save-study]").count(), 0);
  await p.close();
  console.log("PASS Focus Friday");
}

export async function scheduledFocus({ browser, base, check, errors }) {
  const host = await browser.newContext();
  const member = await browser.newPage({
    viewport: { width: 940, height: 655 },
  });
  member.setDefaultTimeout(14000);
  member.on("pageerror", (e) => errors.push(String(e)));
  async function post(c, area, op, body) {
    const r = await c.request.post(base + "api/hub", {
      data: { area, op, ...body },
    });
    const data = await r.json();
    assert.equal(r.status(), 200, op + " " + data.error);
    return data.result;
  }
  try {
    await post(host, "core", "profile", { name: "Host", localAdmin: true });
    await post(member, "core", "profile", { name: "Mint" });
    const now = Date.now();
    const { id } = await post(host, "events", "save", {
      programType: "focus",
      title: "Moon study",
      place: "Town",
      description: "Study with two friends",
      url: "https://example.com/room",
      start: now - 1510000,
      end: now + 11000,
      capacity: 4,
      published: true,
      sync: false,
      remind: 0,
      checkIn: true,
    });
    await post(member, "events", "rsvp", { id });
    await member.goto(base + "#events/" + id);
    await member.getByRole("button", { name: "Join quiet time" }).click();
    await member.getByText("Stretch break", { exact: true }).waitFor();
    await member.waitForSelector("[data-study-shutter]");
    await member.locator("[data-study-shutter]").click();
    await member.waitForSelector("[data-save-study]");
    await sleep(6500);
    const data = await (await member.request.get(base + "api/hub")).json();
    const e = data.events.items.find((item) => item.id === id);
    assert.equal(e.program.stops, undefined);
    assert.ok(!e.mine.checked && !e.mine.verified);
    assert.equal(await member.locator("[data-save-study]").count(), 1);
    await check(member, "quiet-after-end");
    await member.reload();
    await member.getByText("Session closed", { exact: true }).waitFor();
    assert.equal(
      await member.locator("[data-save-study],[data-study-shutter]").count(),
      0,
    );
    console.log(
      "PASS Scheduled Focus local keepsake survives expiry only in current visit",
    );
  } finally {
    await host.close();
    await member.close();
  }
}
