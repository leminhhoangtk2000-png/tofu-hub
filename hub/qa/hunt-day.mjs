import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function huntDay({ browser, base, check, errors, click, see }) {
  const p = await browser.newPage({ viewport: { width: 1024, height: 720 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(6000);
  await p.goto(base + "#events/hunt/preview/0");
  const shot = async (n, ms = 1000) => {
    await sleep(ms);
    await check(p, "hunt-" + n);
  };
  const drag = async (x, y, dx, dy) => {
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x + dx, y + dy, { steps: 9 });
    await p.mouse.up();
  };
  await see(p, "Brush leaves");
  await shot("forest", 1500);
  await drag(512, 335, 121, 0);
  await see(p, "Acorn");
  await click(p, "Left");
  await click(p, "Bell");
  await see(p, "Try another");
  await click(p, "Hint");
  await shot("hint");
  await p.mouse.click(512, 340);
  await see(p, "Visit Gallery");
  await shot("stamp");
  await p.mouse.click(512, 482);
  await see(p, "Fold a painting");
  await shot("gallery", 1550);
  await drag(692, 322, 0, 119);
  await see(p, "Brush");
  await shot("open");
  await click(p, "Brush");
  await click(p, "Visit Event Plaza");
  await p.setViewportSize({ width: 390, height: 844 });
  await see(p, "Pull a tassel");
  await shot("plaza", 1600);
  await drag(88, 396, 0, 90);
  await see(p, "Lantern");
  await shot("lantern");
  await click(p, "Lantern");
  await click(p, "Open postcard");
  await see(p, "Turn over");
  await shot("card", 1700);
  await drag(195, 415, 112, 0);
  await shot("seals");
  await click(p, "Play again");
  await see(p, "Brush leaves");
  await shot("reset", 1350);
  await p.close();
  console.log("PASS Hunt three 3D discoveries");
  const host = await browser.newContext(),
    guest = await browser.newPage({ viewport: { width: 320, height: 568 } }),
    other = await browser.newContext();
  guest.setDefaultTimeout(8500);
  await guest.emulateMedia({ reducedMotion: "reduce" });
  guest.on("pageerror", (e) => errors.push(e.message));
  const api = base + "api/hub";
  const post = async (c, area, op, body) => {
    const r = await c.request.post(api, { data: { area, op, ...body } });
    const data = await r.json();
    assert.equal(r.status(), 200, op + " " + data.error);
    return data.result;
  };
  await post(host, "core", "profile", { name: "Host", localAdmin: true });
  await post(guest, "core", "profile", { name: "Pine" });
  await post(other, "core", "profile", { name: "Cloud" });
  const start = Date.now() - 5000;
  const { id } = await post(host, "events", "save", {
    title: "Forest Trail",
    description: "Find the keepsakes",
    place: "Town",
    url: "https://example.com/room",
    programType: "hunt",
    start,
    end: start + 3600000,
    capacity: 4,
    published: true,
    sync: false,
    remind: 0,
    checkIn: true,
  });
  const mine = async (client) =>
    (await (await client.request.get(api)).json()).events.items.find(
      (e) => e.id === id,
    ).mine;
  for (const client of [guest, other])
    await post(client, "events", "rsvp", { id });
  await guest.goto(base + "#events/" + id);
  await click(guest, /Find stamps/);
  await see(guest, "Brush leaves");
  await sleep(900);
  await check(guest, "hunt-small");
  assert.ok(
    await guest
      .locator(".play-bar b")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await guest
    .getByRole("button", { name: "Middle", exact: true })
    .press("Enter");
  await see(guest, "Acorn");
  assert.equal((await mine(guest)).stamps || 0, 0);
  await click(guest, "Acorn");
  await see(guest, "Visit Gallery");
  await guest.reload();
  await see(guest, "Visit Gallery");
  await click(guest, "Visit Gallery");
  await see(guest, "Fold a painting");
  await guest.setViewportSize({ width: 740, height: 360 });
  await sleep(1100);
  await check(guest, "hunt-wide");
  await click(guest, "Right");
  await click(guest, "Brush");
  await click(guest, "Visit Event Plaza");
  await click(guest, "Left");
  await click(guest, "Lantern");
  await click(guest, "Open postcard");
  await see(guest, "Turn over");
  const ticket = await mine(guest);
  assert.equal(ticket.stamps, 3);
  assert.ok(ticket.postcard);
  assert.ok(!ticket.verified);
  assert.equal((await mine(other)).stamps || 0, 0);
  assert.ok(!(await mine(other)).postcard);
  await guest.reload();
  await see(guest, "Turn over");
  await click(guest, "Turn over");
  await sleep(850);
  await check(guest, "hunt-saved");
  await guest.close();
  await other.close();
  await host.close();
  console.log("PASS Reserved trail reload and separate tickets");
}
