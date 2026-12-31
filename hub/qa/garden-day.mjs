import { setTimeout as sleep } from "node:timers/promises";
export async function gardenDay({ browser, base, check, errors, click }) {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 960, height: 660 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    await p.goto(base + "#town");
    await click(p, "Meet residents");
    await click(p, "Butterfly garden");
    await sleep(1400);
    await click(p, "Give flowers");
    await sleep(mobile ? 450 : 2350);
    await check(p, mobile ? "garden-mobile" : "garden-pair");
    if (mobile) await p.mouse.click(216, 449);
    else await p.mouse.click(503, 383);
    await sleep(mobile ? 400 : 2400);
    await check(p, mobile ? "garden-return-mobile" : "garden-return");
    await click(p, "Next pair");
    await click(p, "Visit");
    await p.close();
  }
  console.log("PASS Garden exchange");
}
