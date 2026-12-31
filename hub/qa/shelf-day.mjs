import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";

export async function shelfDay({ browser, base, check, errors, click, see }) {
  const api = base + "api/hub";
  const get = async c => (await c.request.get(api)).json();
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
  const host = await account("Host", true);
  const players = { Lily: await account("Lily"), Moss: await account("Moss") };
  await post(host, "arena", "create", {game:"Shell Battle",limit:2,minutes:0,name:"Willow Cup"});
  const {id} = (await get(host)).arena.cups[0];
  for (const player of Object.values(players)) await post(player,"arena","join",{id});
  for (const action of ["start","advance"]) await post(host,"arena",action,{id});
  for (let n=0;n<55;n++) {
    await post(host,"arena","tick");
    if ((await get(host)).arena.cups[0].round === "Under review") break;
    await sleep(800);
  }
  const before = (await get(host)).arena.cups[0];
  const winner = players[before.champion];
  assert.ok(winner);
  assert.ok(!(await get(winner)).shelf.items.some(x=>x.type==="cup"));
  await post(host,"arena","confirm",{id});
  const target = (await get(winner)).me.id;
  await post(host,"core","grant",{target,shell:"Frost",days:1,reason:"QA shelf"});
  await post(winner,"gallery","clip",{id:"sample-0"});
  const page = await winner.newPage(), other = await winner.newPage();
  for (const p of [page,other]) {
    p.on("pageerror", e=>errors.push(e.message));
    p.setDefaultTimeout(15000);
  }
  const shelf = base+"#profile/shelf";
  const back = () => page.locator(".play-bar button").first().click();
  const slot = (p,n) => p.getByRole("button",{name:new RegExp("^Slot "+n+" ·")}).press("Enter");
  async function place(name, spot) {
    const button = page.locator(".keepsakes .hall-actions .primary");
    for (let i=0; i<10 && !(await button.innerText()).startsWith(name); i++)
      await click(page,"Next keepsake");
    assert.ok((await button.innerText()).startsWith(name));
    await button.click();
    await click(page,spot);
  }
  try {
    await page.setViewportSize({width:960,height:660});
    await other.setViewportSize({width:390,height:844});
    await page.goto(shelf);
    await other.goto(shelf);
    await see(other,"Undo");
    await place("Willow Cup","Left");
    await place("Sunlit studio","Middle");
    await place("Frost","Right");
    await click(page,"Save shelf");
    await see(page,"Shelf saved");
    await see(other,"Shelf updated");
    await slot(other,3);
    await click(other,"Inspect");
    await click(other,"Turn right");
    await sleep(1600);
    await check(other,"shelf-figure");
    await page.reload();
    await slot(page,1);
    await click(page,"Inspect");
    await sleep(1400);
    await check(page,"shelf-trophy");
    await click(page,"Trophy ceremony");
    await see(page.locator(".cup-theatre"),"Champion · "+before.champion);
    await back();
    await page.waitForURL(shelf);
    await click(page,"Return to shelf");
    await slot(page,1);
    await slot(page,2);
    await click(page,"Inspect");
    await sleep(900);
    await check(page,"shelf-print");
    await page.mouse.move(390,340);
    await page.mouse.down();
    await page.mouse.move(665,340,{steps:10});
    await page.mouse.up();
    await sleep(650);
    await check(page,"shelf-reverse");
    await click(page,"Visit artwork");
    await see(page.locator(".art-tour"),"Artist notes");
    await back();
    await click(page,"Return to shelf");
    await slot(page,2);
    await slot(page,3);
    await click(page,"Inspect");
    await click(page,"Try in mirror");
    await see(page,"Equip Frost");
    assert.equal((await get(page)).me.shell,"Original");
    await back();
    await see(page,"Return to shelf");
    console.log("PASS published trophy, saved slots, artwork, mirror and return");
    await click(page,"Try in mirror");
    await click(page,"Equip Frost");
    await see(page,"Equipped");
    await page.reload();
    await see(page,"Equipped");
    assert.equal((await get(other)).me.shell,"Frost");
    await post(host,"core","revoke",{target,shell:"Frost"});
    await see(other,"Load latest");
    await see(page.locator(".closet-label"),"Original");
    assert.equal((await get(other)).me.shell,"Original");
    console.log("PASS explicit equip, persistence and live fallback to Original");
    await other.reload();
    await see(other,"Undo");
    assert.equal(await other.getByRole("button",{name:/^Slot 3/}).count(),0);
    await page.goto(base+"#profile/album/0");
    await page.reload();
    await see(page,"Left · Sunlit studio");
    await post(host,"gallery","review",{id:"sample-0",status:"changes",note:"Retouch"});
    await see(page,"No longer available");
    assert.equal(await page.locator("[data-open-print]").isDisabled(),true);
    await click(page,"Unclip unavailable print");
    await page.reload();
    await see(page,"Clip a picture");
    await other.reload();
    await see(other,"Undo");
    const saved = (await get(other)).shelf;
    assert.deepEqual(saved.slots,["cup:"+id,"",""]);
    console.log("PASS shell revoke, withdrawn print and album cleanup");
  } catch(e) {
    console.error(errors);
    for(const p of [page,other]) console.error(p.url(),(await p.locator("body").innerText()).slice(-450));
    throw e;
  }
}
