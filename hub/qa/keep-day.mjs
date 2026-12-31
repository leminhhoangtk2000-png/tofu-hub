import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
export async function keepDay({ browser, base, check, errors, click }) {
  for (const mobile of [true, false]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1180, height: 755 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(8500);
    await p.goto(base + "#arena/room");
    const face = p.locator('[data-opening="1"]');
    await face.waitFor();
    await sleep(1450);
    await check(p, mobile ? "keep-phone" : "keep-wide");
    if (mobile) {
      await click(p, "Next move");
      await p.locator('[data-opening][title*="1/6"]').waitFor();
      await face.click();
      await p.locator('[data-opening][title*="2/6"]').waitFor();
      await click(p, "Previous move");
      await p.locator('[data-opening][title*="1/6"]').waitFor();
      await check(p, "keep-step");
      await p.setViewportSize({ width: 812, height: 375 });
      await sleep(900);
      assert.match(await face.getAttribute("title"), /1\/6/);
      await check(p, "keep-short");
      await face.click();
      await p.locator('[data-opening][title*="2/6"]').waitFor();
      await click(p, "Podium");
    } else {
      await p.locator('[data-opening][title*="1/6"]').waitFor();
      await face.click();
      await p.locator('[data-opening][title*="Play"]').waitFor();
      await sleep(1800);
      await check(p, "keep-pause");
      await click(p, "Watch & play");
    }
    await face.waitFor({ state: "hidden" });
    await sleep(1400);
    await check(p, mobile ? "keep-podium" : "keep-arena");
    await p.close();
  }
}
