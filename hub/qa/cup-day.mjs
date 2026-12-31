import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";

export async function cupDay({ browser, base, check, errors, click, see }) {
  const api = base + "api/hub";
  async function post(client, op, body = {}) {
    const r = await client.request.post(api, {
      data: { area: ["profile", "grant", "equip"].includes(op) ? "core" : "arena", op, ...body },
    });
    const json = await r.json();
    assert.equal(r.status(), 200, op + " " + json.error);
    return json.result;
  }
  async function session(name, localAdmin = false) {
    const context = await browser.newContext();
    await post(context, "profile", { name, localAdmin });
    return context;
  }
  const host = await session("Host", true);
  const audience = await session("Maple");
  const page = await audience.newPage();
  page.setDefaultTimeout(14000);
  page.on("pageerror", error => errors.push(error.message));
  await page.setViewportSize({ width: 960, height: 660 });
  const state = async () => (await (await audience.request.get(api)).json()).arena;
  const cup = async () => (await state()).cups[0];
  await post(host, "create", { name: "Tea Garden Cup", game: "Shell Battle", limit: 4, minutes: 0 });
  const { id } = await cup();
  const path = base + "#arena/cups/" + id;
  const command = op => post(host, op, { id });
  async function settle(stage) {
    for (let i = 0; i < 65; i++) {
      await post(host, "tick");
      const t = await cup();
      if (t.round === stage) return t;
      await sleep(850);
    }
    throw Error("Round timed out before " + stage);
  }
  const button = name => page.getByRole("button", { name, exact: true });
  try {
    const shells = process.argv.includes("--long-names")
      ? {"Lily of the Spring Pond":"Frost","Moss in the Meadow":"Sprout","Fern under the Moon":"Lunar","Bean from the Harbour":"Bubble"}
      : { Lily: "Frost", Moss: "Sprout", Fern: "Lunar", Bean: "Bubble" };
    for (const [name, shell] of Object.entries(shells)) {
      const player = await session(name);
      const target = (await (await player.request.get(api)).json()).me.id;
      await post(host, "grant", { target, shell, days: 1, reason: "Local Cup rehearsal" });
      await post(player, "equip", { shell });
      if (name.startsWith("Lily")) {
        const seat = await player.newPage();
        await seat.goto(path);
        await click(seat, "Enter with current build");
        await seat.getByRole("button", { name: "Withdraw" }).waitFor();
        await seat.close();
      } else await post(player, "join", { id });
    }
    assert.equal((await cup()).seats.length, 4);
    await command("start");
    await page.goto(path + "/0/0");
    await see(page, "Semifinals");
    await command("advance");
    const live = await cup();
    assert.equal(live.rounds.length, 2);
    assert.ok(live.rounds.every(r => r.winner === -2 && r.live && !r.lots));
    await page.reload();
    await click(page, "Watch live");
    await see(page.locator(".round-call"), "● LIVE");
    await page.waitForSelector("[data-arena-clock]");
    assert.equal(await page.locator("[data-film-controls], .transport").count(),0);
    const long=process.argv.includes("--long-names");
    if(long)await page.setViewportSize({width:390,height:844});
    await sleep(400);
    await check(page,long?"score-live-names":"score-live-cup");
    if(long)await page.setViewportSize({width:960,height:660});
    await click(page, "Cheer · 0");
    await button("Cheer · 1").waitFor();
    assert.ok(await button("Cheer · 1").isDisabled());
    await audience.setOffline(true);
    await see(page, "Reconnecting");
    await audience.setOffline(false);
    await page.getByText(/Reconnecting/).waitFor({state:"hidden"});
    const next = await settle("Final");
    assert.equal(next.nextPairs[0].length, 2);
    assert.deepEqual(next.nextPairs[0].map(x => x.name), next.rounds.map(r => r.players[r.winner].name));
    console.log("PASS seats, concealed broadcast, cheer and reconnect");
    await command("advance");
    const review = await settle("Under review");
    assert.equal(review.gold, -1);
    assert.equal(review.champion, undefined);
    await page.goto(path + "/award");
    await page.reload();
    await see(page, "Under review");
    assert.equal(await button("Lift trophy").count(), 0);
    assert.equal(await button("Celebrate again").count(), 0);
    await command("confirm");
    const published = await cup();
    const final = published.rounds.find(r => r.stage === "Final");
    for (const chip of final.players) assert.equal(chip.shell, shells[chip.name]);
    assert.equal(published.champion, final.players[final.winner].name);
    await page.goto(path + "/0/2");
    await page.reload();
    await click(page, "Lift trophy");
    await see(page, "Champion · " + published.champion);
    await see(page, "Finalist · " + final.players[1-final.winner].name);
    await click(page, "Celebrate again");
    await sleep(2600);
    await check(page, "cup-day");
    await page.setViewportSize({width:390,height:844});
    await sleep(650);
    await check(page, "cup-day-phone");
    await click(page, "Replay final");
    await see(page.locator(".round-call"), "REPLAY");
    assert.ok(page.url().includes("#arena/" + final.id + "/from/"));
    await click(page, "Back to ceremony");
    await click(page, "Back to bracket");
    assert.equal(page.url(), path + "/0/2");
    console.log("PASS review, publication, finalists, encore, replay and return");
  } catch (e) {
    console.error(page.url(), (await page.locator("body").innerText()).slice(-650));
    throw e;
  }
}
