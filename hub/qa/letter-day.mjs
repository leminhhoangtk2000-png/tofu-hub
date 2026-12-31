import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function letterDay({ browser, base, check, errors, click }) {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1040, height: 720 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    p.setDefaultTimeout(6500);
    const snap = (n) =>
      check(p, "letter-" + (mobile ? "phone" : "wide") + "-" + n);
    await p.goto(base + "#challenges");
    await p.waitForSelector("[data-quest-signs]");
    await sleep(1350);
    await snap("board");
    await p.mouse.click(mobile ? 195 : 520, mobile ? 620 : 547);
    await p.waitForURL("**#challenges/desk");
    await sleep(1400);
    await snap("front");
    const tray = async () => {
      const boxes = await p
        .locator("[data-stationery] [data-prop]:not([data-prop=board])")
        .evaluateAll((els) =>
          els.map((el) => el.getBoundingClientRect().toJSON()),
        );
      assert.equal(boxes.length, 5);
      const { width, height } = p.viewportSize();
      assert.ok(
        boxes.every(
          (b) =>
            Math.abs(b.bottom - boxes[0].bottom) < 2 &&
            b.left >= 0 &&
            b.right <= width &&
            b.bottom <= height &&
            b.width >= 44 &&
            b.height >= 44,
        ),
        JSON.stringify(boxes),
      );
    };
    await tray();
    const tie = p.locator("[data-prop=tie]");
    const dragStamp = async (hit) => {
      const bounds = await tie.boundingBox();
      await p.mouse.move(
        bounds.x + bounds.width / 2,
        bounds.y + bounds.height / 2,
      );
      await p.mouse.down();
      await p.mouse.move(mobile ? 175 : 538, mobile ? 465 : 315, { steps: 6 });
      await p.waitForSelector("[data-stamping=moving]");
      if (hit) {
        await p.mouse.move(mobile ? 338 : 736, mobile ? 229 : 123, {
          steps: 7,
        });
        await p.waitForSelector("[data-stamping=ready]");
        await snap("press");
      }
      await p.mouse.up();
      await sleep(280);
      assert.equal(await tie.getAttribute("aria-pressed"), String(hit));
    };
    await dragStamp(false);
    await dragStamp(true);
    await snap("sealed");
    await tie.focus();
    await p.keyboard.press("Enter");
    await p.waitForSelector("[data-prop=tie][aria-pressed=false]");
    await sleep(700);
    await tie.click();
    await p.waitForSelector("[data-prop=tie][aria-pressed=true]");
    await sleep(760);
    await snap("pinned");
    await p.locator("[data-turn-paper]").click();
    await sleep(820);
    await p.locator("[data-turn-paper]").click();
    await sleep(900);
    assert.equal(await tie.getAttribute("aria-pressed"), "true");
    await p.mouse.click(mobile ? 338 : 736, mobile ? 229 : 123);
    await p.waitForSelector("[data-prop=tie][aria-pressed=false]");
    if (mobile) {
      await p.setViewportSize({ width: 320, height: 568 });
      await sleep(600);
      await snap("small");
      const board = await p.locator("[data-prop=board]").boundingBox();
      assert.ok(board.y >= 395 && board.y + board.height <= 490);
      await tray();
      await p.setViewportSize({ width: 844, height: 390 });
      await sleep(600);
      await snap("landscape");
      assert.equal(await p.locator("[data-stationery]").count(), 0);
      await p.setViewportSize({ width: 390, height: 844 });
      await sleep(650);
      await tray();
    }
    await p.locator("[data-prop=basket]").click();
    await p.waitForSelector("[data-entries-open=yes] [data-open-entry]");
    await p.locator("[data-prop=basket]").click();
    await p.waitForSelector("[data-stationery]");
    await p.locator("[data-turn-paper]").click();
    await sleep(820);
    await snap("rules");
    await p.locator("[data-turn-paper]").click();
    await sleep(1150);
    await click(p, "All quests");
    if (!mobile) await p.waitForSelector("[data-rehang]");
    await sleep(230);
    await snap("return");
    if (!mobile) {
      await sleep(94);
      await snap("pin");
    }
    await sleep(1050);
    await p.waitForSelector("[data-quest-signs]");
    await snap("home");
    await p.close();
  }
  console.log("PASS Quest letter");
}
