import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function amaDay({ browser, base, check, errors, click, see }) {
  const p = await browser.newPage({ viewport: { width: 1024, height: 720 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(8500);
  await p.goto(base + "#events/ama/preview");
  const shot = async (n, ms = 1100) => {
    await sleep(ms);
    await check(p, "ama-" + n);
  };
  const drag = async (x, y, x2, y2, name) => {
    await p.mouse.move(x, y);
    await p.mouse.down();
    await p.mouse.move(x2, y2, { steps: 8 });
    if (name) await shot(name, 160);
    await p.mouse.up();
  };
  const q = "Mochi thích đi đâu nhất vào buổi tối?",
    answer = "Mình cùng Boba đi thắp đèn bên suối nhé!";
  await see(p, "Write a letter");
  await shot("stage", 1550);
  await click(p, "Applaud");
  await shot("cheer", 840);
  await sleep(1750);
  await p.mouse.click(193, 481);
  await shot("pip", 610);
  await p.mouse.click(344, 372);
  await see(p, "Post letter");
  await shot("letter");
  await p.getByLabel("Your question").fill(q);
  await click(p, "Post letter");
  await shot("waiting");
  await drag(393, 309, 490, 301);
  await see(p, "Host · Pass mic");
  await sleep(500);
  await drag(393, 309, 287, 305, "passing");
  await see(p, "Host · Answer");
  await shot("speaking");
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("phone");
  await p.setViewportSize({ width: 740, height: 360 });
  await shot("wide");
  await p.setViewportSize({ width: 1024, height: 720 });
  await sleep(880);
  await drag(315, 305, 482, 306);
  await see(p, "Bind into book");
  await shot("host");
  await p.getByLabel("Practice answer").fill(answer);
  await click(p, "Bind into book");
  await see(p, "3 / 3");
  await shot("book");
  await drag(550, 345, 370, 340);
  await see(p, "1 / 3");
  await drag(370, 345, 550, 340);
  await see(p, "3 / 3");
  await click(p, "Stage");
  await p.close();
  console.log("PASS AMA rehearsal, mic drag, swipe and audience");
  const host = await browser.newContext(),
    other = await browser.newContext(),
    guest = await browser.newPage({ viewport: { width: 320, height: 568 } });
  guest.on("pageerror", (e) => errors.push(e.message));
  guest.setDefaultTimeout(13000);
  await guest.emulateMedia({ reducedMotion: "reduce" });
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
    title: "Tea time",
    description: "A chat with Tofu",
    place: "Town",
    url: "https://example.com/room",
    programType: "ama",
    start,
    end: start + 3600000,
    capacity: 4,
    published: true,
    sync: false,
    remind: 0,
    checkIn: true,
  };
  const { id } = await post(host, "events", "save", schedule);
  const ama = async (c) =>
    (await (await c.request.get(api)).json()).events.items.find(
      (e) => e.id === id,
    ).ama;
  for (const client of [guest, other])
    await post(client, "events", "rsvp", { id });
  await guest.goto(base + "#events/" + id);
  await click(guest, "Visit the stage");
  await click(guest, "Write a letter");
  await guest.getByLabel("Your question").fill(q);
  await click(guest, "Post letter");
  await see(guest, "waiting for review");
  await sleep(750);
  await check(guest, "ama-small");
  assert.ok(
    await guest
      .locator(".play-bar b")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  assert.ok(!JSON.stringify(await ama(other)).includes(q));
  await post(other, "events", "ask", { id, text: "Is Yuki joining us?" });
  const queue = (await ama(host)).queue;
  assert.equal(queue.length, 2);
  const decisions = await Promise.all(
    queue.map(({ key }) =>
      host.request.post(api, {
        data: {
          area: "events",
          op: "hostLetter",
          id,
          key,
          state: "waiting",
          action: "select",
        },
      }),
    ),
  );
  assert.equal(decisions.filter((d) => d.status() === 200).length, 1);
  const selected = (await ama(other)).current;
  assert.ok(!("id" in selected));
  await see(guest, selected.text);
  await check(guest, "ama-live");
  assert.equal(await guest.getByText("Host · Answer").count(), 0);
  await post(host, "events", "hostLetter", {
    id,
    key: selected.key,
    state: "mic",
    action: "reply",
    answer,
  });
  await click(guest, "Q&A book");
  await see(guest, "1 / 1");
  await sleep(650);
  assert.ok(
    (await guest.locator(".talk-reader").textContent()).includes(answer),
  );
  await check(guest, "ama-saved");
  await post(host, "events", "hostLetter", {
    id,
    key: selected.key,
    state: "answered",
    action: "remove",
  });
  await guest.locator(".talk-reader").waitFor({ state: "detached" });
  assert.equal((await ama(other)).book.length, 0);
  const end = Date.now() + 4800;
  const closed = await post(host, "events", "save", {
    ...schedule,
    title: "Moonlight radio",
    end,
  });
  await post(guest, "events", "rsvp", closed);
  const longQuestion = "M".repeat(140),
    longAnswer = "W".repeat(280);
  await post(guest, "events", "ask", { id: closed.id, text: longQuestion });
  const key = (await (await host.request.get(api)).json()).events.items.find(
    (e) => e.id === closed.id,
  ).ama.queue[0].key;
  await post(host, "events", "hostLetter", {
    id: closed.id,
    key,
    state: "waiting",
    action: "select",
  });
  await post(host, "events", "hostLetter", {
    id: closed.id,
    key,
    state: "mic",
    action: "reply",
    answer: longAnswer,
  });
  await sleep(Math.max(0, end - Date.now() + 450));
  await guest.goto(base + "#events/" + closed.id);
  await guest.reload();
  const archiveBook = guest
    .locator(".record-tools")
    .getByRole("button", { name: "Q&A book", exact: true });
  await archiveBook.waitFor({ state: "visible" });
  await guest.evaluate(() => document.fonts.ready);
  assert.ok(
    await guest
      .locator(".play-bar b")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  );
  await check(guest, "ama-ticket");
  await archiveBook.click();
  await see(guest, "1 / 1");
  await sleep(600);
  assert.ok(
    (await guest.locator(".talk-reader").textContent()).includes(longAnswer),
  );
  assert.equal(await guest.getByText("Write a letter").count(), 0);
  await check(guest, "ama-archive");
  console.log("PASS AMA closed event ticket and maximum length entry");
  await guest.close();
  await host.close();
  await other.close();
  console.log(
    "PASS AMA private queue, concurrent host selection, published answer and removal",
  );
}
