import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";

export async function plazaDay({ browser, base, check, errors, click, see }) {
  const api = base + "api/hub";
  const host = await browser.newContext();
  const guest = await browser.newPage({ viewport: { width: 960, height: 660 } });
  const observer = await browser.newContext({ hasTouch: true });
  guest.setDefaultTimeout(20000);
  guest.on("pageerror", e => errors.push(e.message));
  const get = async c => (await c.request.get(api)).json();
  async function post(c, area, op, body) {
    const r = await c.request.post(api, { data: { area, op, ...body } });
    const json = await r.json();
    assert.equal(r.status(), 200, op + " " + json.error);
    return json.result;
  }
  const visit = async path => {
    await guest.goto(base + "#" + path);
    await guest.reload();
  };
  const event = async (c, id) => (await get(c)).events.items.find(e => e.id === id);
  async function schedule(type, extra) {
    const start = Date.now() - 3000;
    const { id } = await post(host, "events", "save", {
      programType: type, title: "Mint " + type, place: "Town",
      description: "Meet by the fountain", url: "https://example.com/room",
      start, end: start + 3600000, capacity: 4, published: true,
      sync: false, remind: 0, checkIn: true, ...extra,
    });
    await post(guest, "events", "rsvp", { id });
    assert.equal((await event(observer, id)).program.stops, undefined);
    await visit("events/" + id);
    return id;
  }
  async function cancel(id) {
    await post(host, "events", "cancel", { id });
    assert.equal((await event(guest, id)).program.stops, undefined);
  }
  try {
    await post(host, "core", "profile", { name: "Host", localAdmin: true });
    await post(guest, "core", "profile", { name: "Mint" });
    await post(observer, "core", "profile", { name: "Fern" });
    const late=await observer.newPage();
    late.on("pageerror",e=>errors.push(e.message));
    await late.setViewportSize({width:320,height:568});
    await late.emulateMedia({reducedMotion:"reduce"});
    const begin=Date.now()-21000;
    const synced=await schedule("walk",{
      ...Object.fromEntries([0,1,2,3,4].map(i=>["art"+i,"sample-"+i])),
      start:begin,end:begin+80000
    });
    await click(guest,"Follow the lantern");
    const guided=guest.locator("[data-walk]");
    await see(guided,"Following · 2/5");
    await click(guest,"Zoom in");
    await post(observer,"events","rsvp",{id:synced});
    await late.goto(base+"#events/"+synced);
    await click(late,"Follow the lantern");
    await late.waitForSelector('[data-tour-stop="1"][aria-current=step]');
    await sleep(650);
    await check(late,"plaza-small");
    const touch=await late.locator('[data-tour-stop="4"]').boundingBox();
    assert.ok(touch.width>=44 && touch.height>=44 && touch.x+touch.width<=320);
    await late.touchscreen.tap(62,446);
    await see(late,"Catch up · 2/5");
    await late.locator("[data-lantern]").tap();
    await see(late,"Following · 2/5");
    await late.waitForSelector('[data-tour-stop="2"][aria-current=step]',{timeout:16000});
    await see(guided,"Catch up · 3/5");
    await see(guided,"Fit artwork");
    await click(guest,"Fit artwork");
    await guest.waitForSelector('[data-tour-stop="1"][aria-current=step]');
    await guest.waitForSelector('[data-tour-stop="2"][data-leader]');
    await sleep(1000);
    await check(guest,"plaza-detour");
    await guided.locator("[data-lantern]").click();
    await guest.waitForSelector('[data-tour-stop="2"][aria-current=step]',{timeout:4500});
    await see(guided,"Following · 3/5");
    await cancel(synced);
    await late.close();
    console.log("PASS two reserved guests, late arrival, inspection held across scheduled change, physical lantern catch-up");
    const walk = await schedule("walk", Object.fromEntries([0,1,2,3,4].map(i => ["art"+i, "sample-"+i])));
    await click(guest, "Follow the lantern");
    const panel = guest.locator("[data-walk]");
    await see(panel, "Following · 1/5");
    const note = panel.locator("[data-read-note]");
    await sleep(765);
    await check(guest,"plaza-opening");
    await sleep(1380);
    await check(guest, "plaza-walk");
    const stops=panel.locator("[data-tour-stop]");
    assert.equal(await stops.count(),5);
    await stops.nth(4).click();
    await see(panel,"Catch up · 1/5");
    assert.equal(await stops.nth(4).getAttribute("aria-current"),"step");
    assert.ok(await stops.nth(0).getAttribute("data-leader"));
    await sleep(1050);
    await check(guest,"plaza-fifth");
    await panel.locator("[data-lantern]").click();
    await see(panel,"Following · 1/5");
    await sleep(1100);
    await guest.mouse.click(480,330);
    await see(panel, "Return to artwork");
    await sleep(800);
    await check(guest, "plaza-note");
    await note.click();
    await click(guest, "Next stop");
    await see(panel, "Midnight arcade");
    await guest.setViewportSize({ width:390, height:844 });
    await sleep(1400);
    await check(guest, "plaza-phone");
    await stops.nth(3).click();
    await stops.nth(1).focus();
    await guest.keyboard.press("Enter");
    await see(panel, "Midnight arcade");
    await click(guest, "Zoom in");
    assert.equal(await stops.count(),0);
    await click(guest, "Fit artwork");
    await click(guest, "Zoom in");
    const withdrawn=await panel.locator(".flat-print").getAttribute("src");
    await post(host, "gallery", "review", { id:"sample-1", status:"changes", note:"Replace this print" });
    await see(panel, "This frame is unavailable");
    assert.equal(await panel.locator(".flat-print,[data-zoom],[data-read-note]").count(), 0);
    assert.equal(await panel.locator('img[src="'+withdrawn+'"]').count(),0);
    assert.equal(await stops.nth(1).isDisabled(),true);
    await sleep(1000);
    await check(guest, "plaza-withdrawn");
    await click(guest, "Next stop");
    await see(panel, "Dumpling Tofu");
    await panel.locator("[data-lantern]").click();
    await see(panel, "Following · 1/5");
    await note.click();
    await see(panel, "Return to artwork");
    await cancel(walk);
    await see(panel, "This walk is not active");
    assert.equal(await note.count(), 0);
    assert.equal(await panel.locator("img").count(), 0);
    await guest.reload();
    await see(panel, "This walk is not active");
    console.log("PASS reserved walk, frame, artist note, detour, catch-up and cancellation");
    await post(host, "arena", "create", {game:"Shell Battle",limit:2,minutes:0,name:"Garden Cup"});
    const cup = (await get(host)).arena.cups[0].id;
    for (const c of [host, observer]) await post(c, "arena", "join", { id: cup });
    await post(host, "arena", "start", { id: cup });
    const watch = await schedule("watch", { cup });
    await post(host, "arena", "advance", { id:cup });
    await click(guest, "Watch in Arena");
    let admissions=0;
    await guest.route("**/api/hub",async route=>{
      const req=route.request();
      if(req.method()==="POST"&&req.postDataJSON()?.op==="join"){
        admissions++;
        await sleep(850);
      }
      await route.continue();
    });
    await guest.waitForSelector("[data-project][data-mounted]");
    await sleep(1250);
    await click(guest, "Insert ticket");
    await see(guest,"Checking ticket…");
    await guest.mouse.click(260,474);
    await check(guest,"cinema-pending");
    await see(guest.locator(".cup-theatre"), "Garden Cup");
    assert.ok(guest.url().endsWith("#arena/cups/"+cup));
    assert.equal(admissions,1);
    await guest.unroute("**/api/hub");
    assert.equal((await event(guest, watch)).mine.checked, undefined);
    await guest.locator(".cup-theatre").getByRole("button", {name:/^(Watch live|Replay)$/}).click();
    await see(guest, "Board view");
    await click(guest, "Next seat");
    await sleep(1200);
    await check(guest, "plaza-stands");
    await click(guest, "Board view");
    await click(guest, "Back to bracket");
    await click(guest, "Back to projector");
    await see(guest, "Insert ticket");
    await cancel(watch);
    await see(guest, "Screening unavailable");
    assert.equal(await guest.locator("[data-project]").count(), 0);
    console.log("PASS projector, correct cup, no automatic check-in and revoked ticket");
  } catch (e) {
    console.error(guest.url(), (await guest.locator("body").innerText()).slice(-640));
    throw e;
  }
}
