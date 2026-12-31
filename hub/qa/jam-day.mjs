import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
export async function jamDay({ browser, base, check, errors, click, see }) {
  const p = await browser.newPage({ viewport: { width: 1024, height: 720 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(9500);
  const paper = () => p.locator(".jam canvas").evaluate((c) => c.toDataURL());
  await p.goto(base + "#events/jam/preview");
  await see(p, "Open pencil case");
  await sleep(1300);
  await check(p, "jam-case");
  await p.mouse.click(512, 358);
  await see(p, "Tofu stamp");
  await sleep(1200);
  await click(p, "Tofu stamp");
  await sleep(700);
  const stamp = await paper();
  const line = async (points, shot) => {
    await p.mouse.move(...points[0]);
    await p.mouse.down();
    for (const point of points.slice(1))
      await p.mouse.move(...point, { steps: 3 });
    if (shot) {
      await sleep(160);
      await check(p, shot);
    }
    await p.mouse.up();
  };
  await p.mouse.click(153, 300);
  await see(p, "Coral");
  await line(
    [
      [390, 312],
      [434, 292],
      [454, 231],
      [510, 257],
      [587, 226],
      [598, 288],
      [634, 312],
      [390, 312],
    ],
    "jam-pencil",
  );
  await p.mouse.click(182, 300);
  await see(p, "Honey");
  await line([
    [458, 278],
    [596, 268],
  ]);
  await line([
    [658, 358],
    [664, 377],
    [683, 383],
    [664, 389],
    [658, 408],
    [652, 389],
    [633, 383],
    [652, 377],
    [658, 358],
  ]);
  const original = await paper();
  assert.ok(original !== stamp);
  await check(p, "jam-desk");
  await p.mouse.click(839, 166);
  await see(p, "Back to sketch");
  await sleep(1600);
  await check(p, "jam-back");
  await p.mouse.click(512, 360);
  await sleep(1000);
  await check(p, "jam-front");
  await click(p, "Try Boba");
  await sleep(850);
  await check(p, "jam-boba");
  await line([
    [450, 355],
    [600, 355],
    [770, 355],
  ]);
  await sleep(380);
  await check(p, "jam-spin");
  await click(p, "Try Lumi");
  await sleep(950);
  await p.setViewportSize({ width: 390, height: 844 });
  await sleep(950);
  await check(p, "jam-phone");
  await click(p, "Flip");
  await sleep(1100);
  await check(p, "jam-flip");
  const download = p.waitForEvent("download");
  await click(p, "Save PNG");
  const file = await download;
  assert.equal(file.suggestedFilename(), "Tofu-shell.png");
  const png = await readFile(await file.path());
  assert.equal(png.readUInt32BE(16), 1024);
  assert.equal(png.readUInt32BE(20), 1024);
  assert.ok(png.equals(Buffer.from(original.split(",")[1], "base64")));
  await click(p, "Back to sketch");
  await sleep(1200);
  assert.ok((await paper()) === original);
  await click(p, "Undo");
  assert.ok((await paper()) !== original);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize({ width: 320, height: 568 });
  await sleep(650);
  await check(p, "jam-small");
  await click(p, "Try on shell");
  await sleep(500);
  await check(p, "jam-small-fit");
  await p.setViewportSize({ width: 844, height: 390 });
  await sleep(550);
  await check(p, "jam-wide");
  await p.close();
  console.log("PASS Jam desk, fitting, PNG and undo");
  const host = await browser.newContext(),
    guest = await browser.newPage({ viewport: { width: 390, height: 844 } });
  guest.setDefaultTimeout(9000);
  guest.on("pageerror", (e) => errors.push(e.message));
  const api = base + "api/hub";
  const post = async (c, area, op, body) => {
    const r = await c.request.post(api, { data: { area, op, ...body } });
    const data = await r.json();
    assert.equal(r.status(), 200, op + " " + data.error);
    return data.result;
  };
  await post(host, "core", "profile", { name: "Host", localAdmin: true });
  await post(guest, "core", "profile", { name: "Mallow" });
  const start = Date.now() - 5000;
  await post(host, "gallery", "campaign", {
    title: "Cloud cap",
    about: "Sketch a rainy day shell",
    rules: "One drawing",
    kind: "creative",
    category: "Shell",
    mode: "off",
    awards: [],
    visibility: "public",
    live: true,
    needsImage: true,
    showGallery: true,
    starts: start - 20000,
    ends: start + 7200000,
  });
  const gallery = async () =>
    (await (await guest.request.get(api)).json()).gallery;
  const quest = (await gallery()).campaigns.find(
    (q) => q.title === "Cloud cap",
  ).id;
  const { id } = await post(host, "events", "save", {
    title: "Cloud sketch",
    description: "Rainy workshop",
    place: "Town",
    url: "https://example.com/room",
    programType: "jam",
    quest,
    start,
    end: start + 3600000,
    capacity: 4,
    published: true,
    sync: false,
    remind: 0,
    checkIn: true,
  });
  await post(guest, "events", "rsvp", { id });
  await guest.goto(base + "#events/" + id);
  await click(guest, "Open sketchbook");
  await click(guest, "Open pencil case");
  await click(guest, "Tofu stamp");
  await sleep(1250);
  await check(guest, "jam-scheduled");
  const drawing = await guest
    .locator(".jam canvas")
    .evaluate((c) => c.toDataURL());
  await click(guest, "Try on shell");
  await sleep(800);
  await click(guest, "Back to sketch");
  await click(guest, "Take to Quest");
  await guest.waitForSelector("input[name=image]", { state: "attached" });
  const draft = await guest
    .locator("input[name=image]")
    .first()
    .evaluate(async (input) => {
      const reader = new FileReader();
      const done = new Promise(
        (resolve) => (reader.onload = () => resolve(reader.result)),
      );
      reader.readAsDataURL(input.files[0]);
      return done;
    });
  assert.ok(draft === drawing);
  assert.equal(
    (await gallery()).entries.filter((e) => e.campaign === quest).length,
    0,
  );
  await sleep(800);
  await check(guest, "jam-draft");
  await guest.close();
  await host.close();
  console.log(
    "PASS Scheduled jam carries identical PNG into private quest draft",
  );
}
