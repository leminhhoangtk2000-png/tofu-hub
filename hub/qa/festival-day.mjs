import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function festivalDay({ browser, base, check, errors, click }) {
  const host = await browser.newContext(),
    p = await browser.newPage({
      viewport: { width: 390, height: 844 },
      reducedMotion: "reduce",
    });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(16000);
  const api = base + "api/hub";
  async function post(area, op, body) {
    const r = await host.request.post(api, { data: { area, op, ...body } });
    const json = await r.json();
    assert.equal(r.status(), 200, op + " " + json.error);
    return json.result;
  }
  async function save(type, minutes) {
    return (
      await post("events", "save", {
        programType: type,
        title: "Mint " + type,
        place: "Town",
        description: "Meet by the fountain",
        url: "https://example.com/room",
        start: Date.now() - 3000,
        end: Date.now() + minutes * 60000,
        capacity: 4,
        published: true,
        sync: false,
        remind: 0,
        checkIn: true,
      })
    ).id;
  }
  async function guide() {
    await click(p, "Meet residents");
    for (let j = 0; j < 2; j++) await click(p, "Meet next resident");
    await click(p, "Show me");
    await p
      .getByRole("button", { name: "Enter Event Plaza", exact: true })
      .waitFor();
    await sleep(950);
  }
  try {
    await post("core", "profile", { name: "Host", localAdmin: true });
    const hunt = await save("hunt", 8),
      focus = await save("focus", 15);
    await p.goto(base + "#town");
    await guide();
    await check(p, "fair-hunt");
    await p.locator("button[data-festival=hunt]").waitFor();
    await post("events", "cancel", { id: hunt });
    const ticket = p.locator("button[data-festival=focus]");
    await ticket.waitFor();
    await sleep(500);
    await check(p, "fair-focus");
    await ticket.click();
    await p.waitForURL(base + "#events/" + focus);
    await sleep(950);
    await check(p, "fair-ticket");
    assert.equal(
      (await (await p.request.get(api)).json()).events.items.find(
        (e) => e.id === focus,
      ).going,
      0,
    );
    await save("ama", 6);
    await p.setViewportSize({ width: 1130, height: 745 });
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.goto(base + "#town");
    await p.reload();
    await guide();
    await p.locator("button[data-festival=ama]").waitFor();
    await sleep(1300);
    await check(p, "fair-ama");
    await save("hunt",4);
    await p.locator("button[data-festival=hunt]").waitFor();
    await sleep(340);
    await check(p,"fair-turn");
    await sleep(990);
    await check(p,"fair-wide");
    await click(p, "Enter Event Plaza");
    await p.waitForURL(base + "#events/room");
    console.log(
      "PASS festival roof, live switch, ticket without RSVP and normal door",
    );
  } finally {
    await p.close();
    await host.close();
  }
}
