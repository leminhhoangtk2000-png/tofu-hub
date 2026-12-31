import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function firstFrame({ browser, base, check, errors }) {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1120, height: 760 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(9000);
    const api = base + "api/hub";
    assert.ok(
      (
        await p.request.post(api, {
          data: { area: "core", op: "profile", name: "Fern" },
        })
      ).ok(),
    );
    let count = 0;
    await p.route(api, async (route) => {
      const res = await route.fetch(),
        json = await res.json();
      json.gallery.entries = json.gallery.entries.slice(0, count);
      await route.fulfill({ response: res, json });
    });
    await p.goto(base + "#gallery/room");
    const button = p.locator("[data-first-frame]");
    await button.waitFor();
    await sleep(1750);
    await check(p, mobile ? "frame-empty-phone" : "frame-empty");
    await button.click();
    await p.locator(".entry-book").waitFor();
    await p.locator(".entry-book [data-form-back]").first().click();
    await button.waitFor();
    await p.getByRole("button", { name: "Give flower" }).click();
    if (!mobile) await button.waitFor({ state: "hidden" });
    await button.waitFor();
    for (count of [1, 2, 7]) {
      await p.reload();
      const works = p.locator("[data-station][data-signature]");
      await works.first().waitFor();
      await sleep(1150);
      assert.equal(await works.count(), Math.min(3, count));
      assert.equal(await button.count(), 0);
      await check(p, "frame-" + count + (mobile ? "-phone" : ""));
      if (count === 1) {
        const center = await works.first().boundingBox();
        assert.ok(
          Math.abs(center.x + center.width / 2 - p.viewportSize().width / 2) <
            6,
        );
        await works.first().click();
        await p.locator(".art-caption h2").waitFor();
        await sleep(960);
        await check(p, mobile ? "frame-main-phone" : "frame-main");
        await p.goto(base + "#gallery/room");
      }
    }
    await p.close();
  }
  console.log("PASS empty Gallery, handoff, gift, one, two and seven prints");
}
