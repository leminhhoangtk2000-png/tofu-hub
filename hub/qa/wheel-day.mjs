import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function wheelDay({ browser, base, check, errors, click, see }) {
  const p = await browser.newPage({ viewport: { width: 960, height: 660 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(8500);
  await p.goto(base + "#events/wheel/preview");
  const shot = async (n, ms = 1050) => {
    await sleep(ms);
    await check(p, "wheel-" + n);
  };
  const flick = async (page) => {
    await page.mouse.move(355, 180);
    await page.mouse.down();
    for (const [x, y] of [
      [450, 222],
      [520, 320],
      [508, 420],
    ])
      await page.mouse.move(x, y);
    await page.mouse.up();
  };
  await see(p, "Spin to pick");
  await shot("stage", 1500);
  await p.mouse.click(458, 419);
  await see(p, "3 · Tell");
  await sleep(570);
  await p.mouse.click(355, 355);
  await see(p, "Try another");
  await shot("print", 2890);
  await shot("printed", 1020);
  await p.mouse.click(355, 480);
  await see(p, "Lower ticket");
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("close");
  await p.mouse.click(195, 420);
  await see(p, "Read ticket");
  await shot("result");
  await p.setViewportSize({ width: 844, height: 390 });
  await shot("wide");
  await p.setViewportSize({ width: 320, height: 568 });
  await shot("small");
  await click(p, "Try another");
  await p.setViewportSize({ width: 960, height: 660 });
  await sleep(1150);
  await flick(p);
  await see(p, "Try another");
  await shot("flick", 550);
  await shot("finish", 3700);
  await p.close();
  console.log("PASS wheel charms, paw, ticket zoom, resize and flick");
  const host = await browser.newContext(),
    other = await browser.newContext(),
    guest = await browser.newPage({ viewport: { width: 960, height: 660 } });
  guest.on("pageerror", (e) => errors.push(e.message));
  guest.setDefaultTimeout(13000);
  const api = base + "api/hub";
  const post = async (c, area, op, body) => {
    const r = await c.request.post(api, { data: { area, op, ...body } });
    const json = await r.json();
    assert.equal(r.status(), 200, op + " " + json.error);
    return json.result;
  };
  for (const [c, name] of [
    [host, "Host"],
    [guest, "Pine"],
    [other, "Cloud"],
  ])
    await post(c, "core", "profile", { name, localAdmin: c === host });
  const start = Date.now() - 5000;
  const schedule = {
    title: "Tiny craft",
    description: "Pick a sketch",
    place: "Town",
    url: "https://example.com/room",
    programType: "wheel",
    start,
    end: start + 3600000,
    capacity: 4,
    published: true,
    sync: false,
    remind: 0,
    checkIn: true,
    ...Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [
        "prompt" + i,
        i === 4
          ? "Vẽ ngôi nhà trên cây của Mochi dưới ánh trăng"
          : "Sketch " + (i + 1),
      ]),
    ),
  };
  const { id } = await post(host, "events", "save", schedule);
  const read = async (c) =>
    (await (await c.request.get(api)).json()).events.items.find(
      (e) => e.id === id,
    ).wheel;
  assert.equal(await read(other), undefined);
  for (const client of [guest, other])
    await post(client, "events", "rsvp", { id });
  await guest.goto(base + "#events/" + id);
  await click(guest, "Visit the wheel");
  await see(guest, "Send pick");
  await sleep(1350);
  await flick(guest);
  await sleep(720);
  assert.equal((await read(guest)).choice, undefined);
  await see(guest, "5 · Vẽ");
  await guest.mouse.click(458, 419);
  await see(guest, "1 · Sketch 1");
  await sleep(580);
  await click(guest, "Send pick");
  await see(guest, "Withdraw pick");
  await click(guest, "Withdraw pick");
  await see(guest, "Send pick");
  assert.equal((await read(guest)).choice, undefined);
  await click(guest, "Next prompt");
  await click(guest, "Send pick");
  await see(guest, "Withdraw pick");
  await click(guest, "Next prompt");
  await sleep(770);
  await check(guest, "wheel-pin");
  await click(guest, "Change pick");
  await see(guest, "Withdraw pick");
  const mine = await read(guest);
  assert.equal(mine.counts, undefined);
  assert.equal(mine.choice, 2);
  await post(other, "events", "wheelChoice", { id, pick: 4 });
  const counts = (await read(host)).counts;
  assert.deepEqual(counts, [0, 0, 1, 0, 1, 0]);
  const admin = await host.newPage();
  admin.setDefaultTimeout(9000);
  admin.on("pageerror", (e) => errors.push(e.message));
  await admin.goto(base + "#admin/events");
  const booth = admin
    .locator("article")
    .filter({
      has: admin.getByRole("heading", { name: "Tiny craft", exact: true }),
    });
  await booth
    .locator("summary")
    .filter({ hasText: /Bánh xe thử thách|Challenge Wheel/ })
    .click();
  const options = booth.getByRole("button", {
    name: /Công bố đề|Publish prompt/,
  });
  assert.equal(await options.count(), 2);
  await booth
    .getByRole("button", { name: /Công bố đề 5|Publish prompt 5/ })
    .click();
  await options.first().waitFor({ state: "hidden" });
  await admin.close();
  await see(guest, "Host’s choice");
  assert.match(
    await guest.locator(".wheel-label span").textContent(),
    /5 · Vẽ/,
  );
  await sleep(3930);
  await check(guest, "wheel-live");
  assert.equal((await read(other)).decision.pick, 4);
  await guest.reload();
  await see(guest, "Host’s choice");
  assert.match(
    await guest.locator(".wheel-label span").textContent(),
    /5 · Vẽ/,
  );
  await click(guest, "Read ticket");
  await sleep(1020);
  await check(guest, "wheel-reload");
  await guest.emulateMedia({ reducedMotion: "reduce" });
  const skipped = await post(host, "events", "save", {
    ...schedule,
    title: "Second wheel",
  });
  await post(guest, "events", "rsvp", skipped);
  await post(host, "events", "publishWheel", {
    id: skipped.id,
    pick: null,
    counts: Array(6).fill(0),
  });
  await guest.goto(base + "#events/wheel/" + skipped.id);
  await see(guest, "Host skipped");
  await sleep(850);
  await check(guest, "wheel-skip");
  assert.equal(await guest.locator("[data-wheel-ticket]").count(), 0);
  await guest.close();
  await host.close();
  await other.close();
  console.log(
    "PASS wheel scheduled two tickets, tie, publication, reload, skip",
  );
}
