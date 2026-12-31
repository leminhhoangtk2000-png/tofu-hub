import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function scoreDay({ browser, base, check, errors, click }) {
  for (const mobile of [false, true]) {
    const width = mobile ? 390 : 1040,
      height = mobile ? 844 : 720;
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(7500);
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(base + "#arena");
    await p.waitForSelector("[data-arena-clock]");
    assert.equal(
      await p
        .locator(".score-strip")
        .evaluate((e) => getComputedStyle(e).clipPath),
      "inset(50%)",
    );
    const view = mobile ? "phone" : "wide";
    const x = width / 2,
      y = Math.max(96, height * 0.128);
    const bar = p.locator('[aria-label="Seek replay"]');
    for (const game of ["chess", "battle"]) {
      await sleep(1700);
      await p.waitForSelector("[data-film-controls]");
      await check(p, "score-" + view + "-" + game);
      if (game === "battle" && !mobile && process.argv.includes("--poses")) {
        for (let n = 0; n < 9; n++) {
          await sleep(185);
          await check(p, "score-wide-pose-" + n);
        }
      }
      await p.mouse.click(x, y);
      await sleep(300);
      const paused = await bar.inputValue();
      await sleep(1300);
      assert.equal(await bar.inputValue(), paused);
      await p.mouse.move(x, y);
      await p.mouse.down();
      await p.mouse.move(x + width * 0.23, y, { steps: 7 });
      await p.mouse.up();
      await sleep(400);
      assert.ok(Number(await bar.inputValue()) > Number(paused));
      await check(p, "score-" + view + "-" + game + "-seek");
      await p.mouse.click(x, y);
      await p.getByRole("button", { name: "Pause", exact: true }).waitFor();
      if (game === "chess") {
        await click(p, "Chess");
      } else {
        await click(p, "Result");
        await sleep(500);
        await check(p, "score-" + view + "-result");
        await click(p, "Replay");
        await click(p, "1×");
        await click(p, "2×");
        await click(p, "4×");
        await click(p, "Pause");
        const prior = Number(await bar.inputValue());
        await bar.focus();
        await p.keyboard.press("ArrowRight");
        await sleep(200);
        assert.equal(Number(await bar.inputValue()), prior + 1);
        assert.equal(await p.locator("[data-film-controls]").count(), 0);
        await bar.blur();
        await p.waitForSelector("[data-film-controls]");
        const flagX = mobile ? 122 : 129;
        const flagY = mobile ? 244 : 143;
        await p.mouse.move(flagX, flagY);
        await p.mouse.down();
        await p.mouse.move(flagX, flagY - 33, { steps: 4 });
        await p.mouse.up();
        await sleep(343);
        await check(p, "score-" + view + "-ringside");
        assert.equal(await p.locator(".seat-view").count(), 0);
        await sleep(966);
        await p.mouse.click(mobile ? 156 : 173, mobile ? 282 : 190);
        const status = p.locator(".seat-view [role=status]");
        await status.waitFor();
        assert.match(await status.innerText(), /Zig · seat 2/);
        await click(p, "Fan camera");
        await p.getByRole("button", { name: "Greet Zig" }).click();
        await sleep(850);
        await check(p, "score-" + view + "-zig");
        await click(p, "Board view");
        await sleep(890);
        assert.equal(Number(await bar.inputValue()), prior + 1);
        await p.mouse.click(mobile ? 311 : 903, mobile ? 318 : 306);
        await status.waitFor();
        assert.match(await status.innerText(), /Yuki · seat 5/);
        await click(p, "Board view");
        await p.setViewportSize({ width: 844, height: 390 });
        await p.waitForSelector("[data-arena-clock]", { state: "detached" });
        assert.equal(
          await p
            .locator(".score-strip")
            .evaluate((e) => getComputedStyle(e).clipPath),
          "none",
        );
      }
    }
    await p.close();
  }
  console.log("PASS 3D score and replay gestures");
}
