import { setTimeout as sleep } from "node:timers/promises";
import assert from "node:assert/strict";
export async function pawDay({ browser, base, check, errors, click }) {
  for (const mobile of [true, false]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1090, height: 748 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(6200);
    p.on("pageerror", (e) => errors.push(e.message));
    await p.addInitScript((muted) => {
      localStorage.setItem("tofu.music.muted", muted ? "1" : "0");
      window.bellStrikes = 0;
      const start = OscillatorNode.prototype.start;
      OscillatorNode.prototype.start = function (...args) {
        if (this.frequency.value === 924) window.bellStrikes++;
        return start.apply(this, args);
      };
    }, mobile);
    await p.goto(base + "#town");
    await click(p, "Meet residents");
    const bell = p.locator("[data-paw-bell]");
    for (let i = 0; i < 3; i++) {
      if (i) for (let j = 0; j < 2; j++) await click(p, "Meet next resident");
      await bell.waitFor();
      await sleep(mobile ? 430 : 1750);
      const name = "paw-" + (mobile ? "phone" : "wide") + i;
      if (i === 0) await check(p, name + "-start");
      if (i === 1) {
        await bell.focus();
        await p.keyboard.press("Enter");
      } else {
        const r = await bell.boundingBox();
        await p.mouse.move(r.x + r.width / 2, r.y + r.height / 2);
        await p.mouse.down();
        await p.mouse.move(r.x + r.width / 2, r.y + r.height + 70, {
          steps: 6,
        });
        await p.mouse.up();
      }
      await p.locator("[data-five]").waitFor();
      await sleep(mobile ? 290 : 810);
      assert.equal(
        await p.evaluate(() => window.bellStrikes),
        mobile ? 0 : i + 1,
      );
      await check(p, name);
      if (!mobile) {
        await sleep(390);
        await check(p, name + "-burst");
      }
      await p.locator(".outing-choices button").first().click();
      await p.locator("[data-five]").waitFor({ state: "hidden" });
      assert.equal(await bell.count(), 1);
    }
    await click(p, "Play catch");
    await bell.waitFor({ state: "hidden" });
    await sleep(800);
    await check(p, "paw-catch-" + mobile);
    await p.close();
  }
  console.log("PASS three paw pairs and transition to bridge");
}
