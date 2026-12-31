import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function porchPrint({ browser, base, check, errors, click }) {
  for (const [width, height] of [
    [390, 844],
    [1070, 720],
    [320, 568],
    [812, 375],
  ]) {
    const p = await browser.newPage({
      viewport: { width, height },
      reducedMotion: width === 1070 ? "no-preference" : "reduce",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(9000);
    await p.goto(base + "#town");
    await click(p, "Meet residents");
    await click(p, "Show me");
    await p
      .getByRole("button", { name: "Enter Gallery", exact: true })
      .waitFor();
    await sleep(width === 1070 ? 2200 : 800);
    await check(p, "press-" + width);
    const frame = p.locator("[data-porch-print]"),
      turn = p.locator("[data-porch-turn]");
    await frame.waitFor();
    let first = await frame.getAttribute("data-porch-print");
    if (width === 812) {
      const host = await browser.newContext();
      for (const data of [
        { area: "core", op: "profile", name: "Host", localAdmin: true },
        {
          area: "gallery",
          op: "review",
          id: first,
          status: "changes",
          note: "Retouch",
        },
      ]) {
        const res = await host.request.post(base + "api/hub", { data });
        assert.equal(res.status(), 200);
      }
      await p.waitForFunction((id) => {
        const e = document.querySelector("[data-porch-print]");
        return e && !e.hidden && e.dataset.porchPrint !== id;
      }, first);
      console.log("PASS withdrawn", first);
      first = await frame.getAttribute("data-porch-print");
      await host.close();
    }
    if (width === 320) {
      await turn.focus();
      await p.keyboard.press("Enter");
    } else await turn.click();
    await p.waitForFunction((id) => {
      const e = document.querySelector("[data-porch-print]");
      return e && !e.hidden && e.dataset.porchPrint !== id;
    }, first);
    const second = await frame.getAttribute("data-porch-print");
    assert.ok(first && second && second !== first);
    await sleep(430);
    await check(p, "press-next-" + width);
    await frame.click();
    await p.waitForURL("**#gallery/" + second);
    await sleep(1250);
    await check(p, "press-art-" + width);
    console.log("PASS", width, first, second);
    await p.close();
  }
}
