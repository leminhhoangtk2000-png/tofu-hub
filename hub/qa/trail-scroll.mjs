import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function trailScroll({ browser, base, check, errors, click }) {
  for (const [width, height] of [
    [390, 844],
    [1040, 700],
    [320, 568],
    [812, 375],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: width === 1040 ? "no-preference" : "reduce",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(10500);
    await p.goto(base + "#town");
    await click(p, "Meet residents");
    await click(p, "Meet next resident");
    await click(p, "Show me");
    const pack = p.locator("[data-satchel]"),
      pin = p.locator("[data-scroll-pin]"),
      read = p.locator("[data-scroll-read]");
    await pack.waitFor();
    await sleep(420);
    await check(p, "satchel-" + width);
    await pack.click();
    await pin.waitFor();
    await sleep(280);
    await check(p, "scroll-" + width);
    const title = await read.getAttribute("aria-label");
    assert.ok(title.includes("Open for entries"));
    const track = p.locator("[data-scroll-path]");
    if (width === 320) {
      await track.focus();
      await p.keyboard.press("End");
    } else {
      const rect = await track.boundingBox();
      await p.mouse.move(rect.x + 4, rect.y + rect.height / 2);
      await p.mouse.down();
      await p.mouse.move(rect.x + rect.width - 2, rect.y + rect.height / 2, {
        steps: 8,
      });
      await p.mouse.up();
    }
    assert.equal(await track.inputValue(), "100");
    await pin.click();
    await p.locator("[data-scroll-pin][aria-pressed=true]").waitFor();
    await sleep(600);
    await check(p, "seal-" + width);
    await click(p, "Roll up quest map");
    await pack.waitFor();
    if (width === 390) {
      await p.reload();
      await p.locator("[data-quest-trail]").waitFor();
      await click(p, "Meet residents");
      await click(p, "Meet next resident");
      await click(p, "Show me");
    }
    await pack.click();
    await p.locator("[data-scroll-pin][aria-pressed=true]").waitFor();
    await pin.click();
    await p.locator("[data-scroll-pin][aria-pressed=false]").waitFor();
    assert.equal(await read.getAttribute("aria-label"), title);
    await read.click();
    await p.waitForURL("**#challenges/desk");
    await sleep(1200);
    await check(p, "brief-" + width);
    console.log("PASS", width, title, p.url());
    await p.close();
  }
}
