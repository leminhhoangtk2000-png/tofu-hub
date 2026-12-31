import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function castleDay({ browser, base, check, errors, click }) {
  const api = base + "api/hub";
  const get = async (c) => (await c.request.get(api)).json();
  async function post(c, area, op, body) {
    const r = await c.request.post(api, { data: { area, op, ...body } });
    const json = await r.json();
    assert.equal(r.status(), 200, op + " " + json.error);
    return json.result;
  }
  async function account(name, localAdmin = false) {
    const c = await browser.newContext();
    await post(c, "core", "profile", { name, localAdmin });
    return c;
  }
  async function guide(width, height) {
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: width === 1040 ? "no-preference" : "reduce",
    });
    p.setDefaultTimeout(15000);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base + "#town");
    await click(p, "Meet residents");
    for (let i = 0; i < 3; i++) await click(p, "Meet next resident");
    await click(p, "Show me");
    await p.locator("[data-arena-medal]").waitFor();
    return p;
  }
  const host = await account("Host", true),
    a = await account("Lily"),
    b = await account("Moss");
  const wide = await guide(1040, 700);
  await sleep(660);
  await check(wide, "castle-wide");
  await click(wide, "Fox flag wave");
  await sleep(310);
  await check(wide, "castle-wave");
  await wide.locator("[data-arena-medal=ranks]").click();
  await wide.waitForURL("**#arena/podium");
  await wide.locator(".laurels").waitFor();
  await wide.close();
  const guest = await guide(390, 844);
  await check(guest, "castle-small");
  await post(host, "arena", "create", {
    game: "Shell Battle",
    limit: 2,
    minutes: 0,
    name: "Willow Cup",
  });
  const { id } = (await get(host)).arena.cups[0];
  for (const player of [a, b]) await post(player, "arena", "join", { id });
  for (const action of ["start", "advance"])
    await post(host, "arena", action, { id });
  const match = (await get(host)).arena.matches.find((m) => m.mode === id);
  assert.ok(match.live);
  const live = guest.locator("[data-arena-medal=live]");
  await live.waitFor();
  await sleep(200);
  await check(guest, "castle-live");
  await live.click();
  await guest.waitForURL("**#arena/" + match.id);
  await guest.waitForSelector("[data-arena-clock]");
  await sleep(480);
  await check(guest, "castle-duel");
  await guest.close();
  console.log("PASS live", match.id);
  const observer = await guide(320, 568);
  for (let i = 0; i < 55; i++) {
    await post(host, "arena", "tick");
    if ((await get(host)).arena.cups[0].round === "Under review") break;
    await sleep(800);
  }
  const cup = (await get(host)).arena.cups[0];
  assert.equal(cup.round, "Under review");
  await observer.locator("[data-arena-medal=ranks]").waitFor();
  assert.equal(await observer.locator("[data-arena-medal=gold]").count(), 0);
  await post(host, "arena", "confirm", { id });
  const gold = observer.locator("[data-arena-medal=gold]");
  await gold.waitFor();
  assert.equal(
    await gold.getAttribute("aria-label"),
    "Champion · " + cup.champion + " · Willow Cup",
  );
  await click(observer, "Bee flag wave");
  await sleep(190);
  await check(observer, "castle-gold");
  await gold.press("Enter");
  await observer.waitForURL("**#arena/cups/" + id + "/award");
  await observer.waitForSelector("[data-cup-encore]");
  await sleep(710);
  await check(observer, "castle-award");
  console.log("PASS podium, public champion and ceremony", cup.champion);
  const landscape = await guide(812, 375);
  await landscape.locator("[data-arena-medal=gold]").waitFor();
  await check(landscape, "castle-landscape");
  await click(landscape, "Enter Arena");
  await landscape.waitForURL("**#arena/room");
  console.log("PASS landscape door");
  for (const item of [landscape, observer, a, b, host]) await item.close();
}
