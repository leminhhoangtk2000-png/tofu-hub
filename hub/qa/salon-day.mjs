import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function salonDay({ browser, base, check, errors, click }) {
  for (const phone of [false, true]) {
    const p = await browser.newPage({
      viewport: phone
        ? { width: 390, height: 844 }
        : { width: 1080, height: 743 },
      reducedMotion: phone ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(7000);
    p.on("pageerror", (e) => errors.push(String(e)));
    const prefix = "salon-" + (phone ? "phone" : "wide");
    await p.goto(base + "#gallery/room");
    await sleep(2500);
    await check(p, prefix + "-entry");
    const cart = p.locator("[data-paint-cart]"),
      moth = p.locator("[data-butterfly]");
    await cart.click();
    if (!phone) {
      await sleep(690);
      await check(p, prefix + "-flight");
    }
    await moth.waitFor();
    const first = await moth.getAttribute("title");
    await check(p, prefix + "-perch");
    await cart.click();
    await p.waitForFunction((first) => {
      const el = document.querySelector("[data-butterfly]");
      return el && !el.hidden && el.title !== first;
    }, first);
    const selected = await moth.getAttribute("title");
    if (phone) {
      await p.setViewportSize({ width: 844, height: 390 });
      await sleep(750);
      assert.equal(await moth.getAttribute("title"), selected);
      await moth.focus();
      await p.keyboard.press("Enter");
    } else await moth.click();
    await p.waitForSelector(".art-caption h2");
    assert.equal(
      "View " + (await p.locator(".art-caption h2").innerText()),
      selected,
    );
    await cart.waitFor({ state: "hidden" });
    if (phone) await p.setViewportSize({ width: 390, height: 844 });
    await p.goto(base + "#gallery/room");
    await p.reload();
    await cart.waitFor();
    await sleep(1850);
    const labels = p.locator("[data-signature]");
    assert.equal(await labels.count(), 3);
    if (!phone) {
      for (const x of [793, 925, 1047]) {
        await p.mouse.move(x, 193);
        await sleep(120);
        await p.mouse.click(x, 193);
        await sleep(220);
        assert.equal(await p.locator(".art-caption").count(), 0);
      }
    }
    const book = phone ? [306, 579] : [857, 578];
    await p.mouse.move(...book);
    await sleep(490);
    await check(p, prefix + "-book");
    await p.mouse.click(...book);
    await p.getByRole("button", { name: "Back to easels" }).waitFor();
    await sleep(960);
    await check(p, prefix + "-wall");
    await p.keyboard.press("ArrowRight");
    await click(p, "Back to easels");
    await sleep(1150);
    const tag = labels.nth(2);
    const bounds = await tag.boundingBox();
    assert.ok(bounds.height >= 44);
    await p.mouse.click(
      bounds.x + bounds.width / 2,
      bounds.y + bounds.height / 2,
    );
    await p.waitForSelector(".art-caption");
    await sleep(1600);
    await check(p, prefix + "-print");
    await click(p, "Next artwork");
    await sleep(1400);
    await check(p, prefix + "-next");
    await click(p, "Lens");
    await p.keyboard.press("ArrowRight");
    await sleep(600);
    await check(p, prefix + "-lens");
    await click(p, "Return lens");
    await click(p, "Zoom in");
    await sleep(700);
    await check(p, prefix + "-zoom");
    await click(p, "Fit artwork");
    await click(p, "Previous artwork");
    await sleep(1100);
    assert.equal(
      await p.locator(".art-caption h2").innerText(),
      "Sunlit studio",
    );
    if (phone) {
      await p.route("**/b.webp", (route) =>
        route.fulfill({
          contentType: "image/svg+xml",
          body: '<svg xmlns="http://www.w3.org/2000/svg" width="216" height="120"><rect width="100%" height="100%" fill="teal"/></svg>',
        }),
      );
      await p.reload();
      await p.waitForSelector(".pick-lens:enabled");
      await click(p, "Next artwork");
      await p.waitForFunction(
        () => document.querySelector(".flat-print")?.naturalWidth === 216,
      );
      await sleep(480);
      assert.ok(await p.locator(".pick-lens").isDisabled());
      await click(p, "Zoom in");
      await click(p, "Fit artwork");
      await click(p, "Previous artwork");
      await p.waitForSelector(".pick-lens:enabled");
    }
    await p.close();
  }
  console.log("PASS Salon walkthrough");
}
