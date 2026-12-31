import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
import { readFileSync, writeFileSync } from "node:fs";
export function seedLeague(tmp) {
  const f = tmp + "/features/arena/server.ts";
  const src = readFileSync(f, "utf8");
  const fixture = `const pair=[{id:"pip",name:"Pip",shell:"Ember"},{id:"zig",name:"Zig",shell:"Volt"}];
 return {coaches:{Chess:{},"Shell Battle":{}},dynamic:false,
 matches:[{id:"tea",at:mondayUTC(Date.now())-3600000,rate:300,frames:[],game:"Chess",pair,mode:"cup",winner:1,reason:"Mate",cheers:[]}],
 cups:[{id:"cup",name:"Tea",game:"Chess",round:"Published",seats:pair,pairs:[],points:{},advancers:[],updated:[],automatic:[],pending:[],limit:2,champion:"zig"}]} as unknown as State;`;
  writeFileSync(
    f,
    src.replace(
      /export function seed\(demo: boolean\): State \{[^]*?\n\}/,
      "export function seed(demo:boolean): State {" + fixture + "}",
    ),
  );
}
export async function leagueDay({ browser, base, check, errors }) {
  const host = await browser.newPage(),
    guest = await browser.newPage({ viewport: { width: 390, height: 844 } });
  for (const p of [host, guest]) {
    p.setDefaultTimeout(12000);
    p.on("pageerror", (e) => errors.push(e.message));
  }
  const api = base + "api/hub";
  assert.ok(
    (
      await host.request.post(api, {
        data: { area: "core", op: "profile", name: "Host", localAdmin: true },
      })
    ).ok(),
  );
  await guest.goto(base + "#arena/podium/previous/chess/0");
  await guest
    .getByText(/Unofficial/)
    .first()
    .waitFor();
  await guest.getByRole("button", { name: "Rank book" }).click();
  await host.goto(base + "#admin/arena");
  await host
    .locator("summary")
    .filter({ hasText: /Chess ·/ })
    .first()
    .click();
  await host
    .locator("summary")
    .filter({ hasText: /Scored matches|Trận tính điểm/ })
    .first()
    .click();
  await host
    .getByText(/Pip 0 – 3 Zig/)
    .first()
    .waitFor();
  const form = host
    .locator("form")
    .filter({ hasText: /Proposed standings|Kết quả đề xuất/ });
  const publish = form.getByRole("button", {
    name: /Publish final standings|Chốt bảng điểm/,
  });
  await publish.click();
  assert.ok(
    !(await (await host.request.get(api)).json()).arena.leagueSeal.Chess,
  );
  await form.getByRole("checkbox").check();
  await publish.click();
  await guest
    .getByText(/Last week · Final/)
    .first()
    .waitFor({ state: "attached" });
  await sleep(1200);
  await check(guest, "league-seal");
  await guest.reload();
  await guest
    .getByText(/Previous week .*Final/)
    .first()
    .waitFor();
  await guest.setViewportSize({ width: 1180, height: 780 });
  await guest.getByRole("button", { name: "Rank book" }).click();
  await sleep(1500);
  await check(guest, "league-seal-wide");
  const state = (await (await guest.request.get(api)).json()).arena;
  assert.equal(state.leagueSeal.Chess.number, 1);
  assert.ok(!state.leagueReview);
  console.log("PASS admin validation, live guest, seal, reload");
  await guest.close();
  await host.close();
}
