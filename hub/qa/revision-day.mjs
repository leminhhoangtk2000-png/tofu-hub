import assert from "node:assert/strict";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
export async function revisionDay({
  browser,
  base,
  check,
  errors,
  field,
  click,
  see,
}) {
  const api = base + "api/hub",
    host = await browser.newContext(),
    guest = await browser.newContext();
  const author = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  author.setDefaultTimeout(10000);
  author.on("pageerror", (e) => errors.push(e.message));
  async function post(c, data) {
    const r = await c.request.post(api, { data });
    const j = await r.json();
    assert.equal(r.status(), 200, j.error);
    return j.result;
  }
  const image = (name) =>
    "data:image/webp;base64," +
    readFileSync(resolve("public/" + name + ".webp")).toString("base64");
  const gallery = async (c) =>
    (await (await c.request.get(api)).json()).gallery;
  const title = "Fern by the river";
  const note = "Try a portrait crop for this scene";
  try {
    await post(host, {
      area: "core",
      op: "profile",
      name: "Host",
      localAdmin: true,
    });
    await post(author, { area: "core", op: "profile", name: "Fern" });
    const { id } = await post(author, {
      area: "gallery",
      op: "submit",
      campaign: "desk",
      category: "Desk",
      title,
      caption: "From my window",
      image: image("a"),
      consent: true,
    });
    const entry = async () =>
      (await gallery(author)).entries.find((e) => e.id === id);
    const first = await entry();
    await post(host, {
      area: "gallery",
      op: "review",
      id,
      status: "changes",
      note,
    });
    assert.ok(!(await gallery(guest)).entries.some((e) => e.id === id));
    await author.goto(base + "#profile/mail");
    await click(author, title + " →");
    await see(author, note);
    assert.ok(author.url().endsWith("revise/" + id));
    assert.equal(await field(author, "title").inputValue(), title);
    await click(author, "Framing desk →");
    const input = field(author, "image");
    await input.setInputFiles(resolve("public/b.webp"));
    await click(author, "Keep original photo");
    assert.equal(await input.inputValue(), "");
    await input.setInputFiles(resolve("public/mobile.webp"));
    await click(author, "Fit my frame");
    await see(author, "New photo");
    await sleep(1150);
    await check(author, "revision-new");
    await author.mouse.click(238, 235);
    await see(author, "Original · Walnut");
    await sleep(210);
    await check(author, "revision-turn");
    await sleep(600);
    await check(author, "revision-original");
    await author.setViewportSize({ width: 1050, height: 740 });
    await sleep(1000);
    await check(author, "revision-large");
    await author.mouse.move(415, 266);
    await author.mouse.down();
    await author.mouse.move(626, 266, { steps: 12 });
    await author.mouse.up();
    await see(author, "New photo");
    await author.emulateMedia({ reducedMotion: "reduce" });
    await click(author, "View original");
    await click(author, "Back to draft");
    assert.match(await input.inputValue(), /mobile.webp/);
    await click(author, "The story →");
    assert.equal(await field(author, "caption").inputValue(), "From my window");
    await click(author, "Final check →");
    await field(author, "consent").check();
    const sent = author.waitForRequest(
      (r) =>
        r.url() === api &&
        r.method() === "POST" &&
        r.postDataJSON().op === "submit",
    );
    await click(author, "Submit for review");
    await see(author, "Sent for review");
    const body = (await sent).postDataJSON();
    assert.equal(body.id, id);
    assert.ok(body.image === image("mobile"));
    assert.notEqual((await entry()).image, first.image);
    assert.equal((await entry()).status, "pending");
    assert.ok(!(await gallery(guest)).entries.some((e) => e.id === id));
    await author.reload();
    assert.equal((await entry()).id, id);
    console.log(
      "PASS revision mailbox, restore, compare, swipe, pending replacement with same ID",
    );
  } catch (e) {
    console.error(
      author.url(),
      (await author.locator("body").innerText()).slice(-520),
    );
    throw e;
  } finally {
    await host.close();
    await guest.close();
    await author.close();
  }
}
