import { setTimeout as sleep } from "node:timers/promises";
export async function duetDay({ browser, base, check, errors, click }) {
  for (const mobile of [true, false]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1070, height: 760 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(7500);
    await p.goto(base + "#town");
    await click(p, "Meet residents");
    await click(p, "Butterfly garden");
    for (let j = 0; j < 3; j++) {
      if (j) await click(p, "Next pair");
      await sleep(mobile ? 350 : 1450);
      for (let i = 0; i < 3; i++) {
        await click(p, "Send a heart");
        await sleep(mobile ? 220 : i === 2 ? 1640 : 1470);
      }
      await p.getByRole("button", { name: "Encore", exact: true }).waitFor();
      await check(p, "duet-" + (mobile ? "phone" : "town") + j);
      if (mobile) {
        await p.mouse.click([100, 107, 103][j], [304, 320, 309][j]);
        await sleep(350);
        await check(p, "duet-encore" + j);
      }
    }
    await click(p, "Visit");
    await p.close();
  }
  console.log("PASS 3 pairs, three exchanges, motion and reduced motion");
}
