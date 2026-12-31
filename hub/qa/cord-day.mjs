import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function cordDay({ browser, base, check, errors, click }) {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 960, height: 660 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    p.setDefaultTimeout(8500);
    for (const route of ["mosaic", "trail"]) {
      await p.goto(base + "#challenges");
      await p.waitForSelector("[data-line-open]");
      await sleep(1750);
      const x =
        (mobile ? 195 : 480) +
        (route === "trail" ? 1 : -1) * (mobile ? 148 : 175);
      const y = mobile ? 532 : 443;
      await p.mouse.move(x, y);
      await sleep(205);
      if (route === "mosaic")
        await check(p, mobile ? "charm-mobile" : "charm-wide");
      await p.mouse.click(x, y);
      await p.waitForURL("**#challenges/" + route + "/desk");
    }
    if (mobile) {
      for (let i = 0; i < 2; i++) {
        await p.goto(base + "#challenges");
        await p.waitForSelector("[data-quest-signs]");
        await sleep(650);
        await p.mouse.click(i ? 344 : 45, 401);
        await p.waitForURL("**#gallery/sample-" + i);
      }
      console.log("PASS portrait photo links");
    }
    for (const route of ["gallery", "challenges/desk"]) {
      await p.goto(base + "#challenges");
      await p.waitForSelector("[data-quest-signs]");
      await sleep(1600);
      if (route === "gallery") {
        await p.mouse.click(mobile ? 280 : 555, mobile ? 222 : 155);
      } else {
        const x = mobile ? 195 : 480,
          y = mobile ? 298 : 221;
        await p.mouse.move(x, y);
        await p.mouse.down();
        await p.mouse.move(x, y + 145, { steps: 6 });
        await p.mouse.up();
        await p.waitForSelector("[data-pull-kit][aria-expanded=true]");
        await sleep(850);
        await check(p, mobile ? "kit-mobile" : "kit-wide");
        await p.mouse.click(x, mobile ? 580 : 481);
        await p.waitForSelector("[data-pull-kit][aria-expanded=false]");
        await p.waitForSelector("[data-quest-signs]");
        await sleep(850);
        await p.mouse.click(x, mobile ? 620 : 503);
      }
      await p.waitForURL("**#" + route);
    }
    await p.close();
  }
  console.log("PASS Mosaic and trail charms");
  const owner = await browser.newContext();
  const api = base + "api/hub";
  async function post(data) {
    const r = await owner.request.post(api, { data });
    const body = await r.json();
    assert.equal(r.status(), 200, body.error);
  }
  await post({ area: "core", op: "profile", name: "Host", localAdmin: true });
  const [quest] = (await (await owner.request.get(api)).json()).gallery
    .campaigns;
  for (const title of ["Tofu in bloom", "Our picnic"]) {
    await post({
      ...quest,
      id: "",
      cover: "",
      title,
      area: "gallery",
      op: "campaign",
      live: true,
    });
  }
  await owner.close();
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 960, height: 660 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(8000);
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(base + "#challenges");
    await p.waitForSelector("[data-line-next]");
    await sleep(2200);
    const label = mobile ? "cord-mobile" : "cord-wide";
    await check(p, label);
    const x = mobile ? 342 : 661,
      y = mobile ? 563 : 457;
    const read = p.locator("[data-line-open]");
    const title = () => read.getAttribute("aria-label");
    const initial = await title();
    async function drag(dy) {
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x, y + dy, { steps: 4 });
      await sleep(180);
      if (dy > 30) await check(p, label + "-pull");
      await p.mouse.up();
      await sleep(700);
    }
    await drag(14);
    assert.equal(await title(), initial);
    await drag(48);
    assert.match(await title(), /Tofu in bloom/);
    await p.mouse.click((mobile ? 390 : 960) - x, y);
    await sleep(600);
    assert.equal(await title(), initial);
    await p.locator("[data-line-prev]").focus();
    await p.keyboard.press("Enter");
    await sleep(600);
    assert.match(await title(), /Make room for Tofu/);
    await p.locator("[data-pull-kit]").focus();
    await p.keyboard.press("Enter");
    await sleep(850);
    assert.equal(
      await p.locator("[data-pull-kit]").getAttribute("aria-expanded"),
      "true",
    );
    await check(p, label + "-kit");
    await p.close();
  }
  console.log("PASS Quest cord");
}
