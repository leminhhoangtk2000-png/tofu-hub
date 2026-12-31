import { setTimeout as sleep } from "node:timers/promises";
export async function lamplight({ browser, base, check, errors, click }) {
  for (const phone of [false, true]) {
    const page = await browser.newPage({
      viewport: phone
        ? { width: 390, height: 844 }
        : { width: 1170, height: 784 },
      reducedMotion: phone ? "reduce" : "no-preference",
    });
    page.setDefaultTimeout(8000);
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 320));
    });
    await page.goto(base + "#town");
    const shot = async (n) => {
      await sleep(phone ? 500 : 1900);
      await check(page, "lamps-" + (phone ? "small-" : "") + n);
    };
    await page.getByRole("button", { name: /switch to sunset/ }).waitFor();
    await shot("day");
    await click(page, /switch to sunset/);
    await shot("sunset");
    await click(page, /switch to night/);
    await shot("night");
    await click(page, "Koi brook");
    await shot("pond");
    await click(page, "Float a boat");
    await click(page, "Ripples");
    await sleep(phone ? 390 : 1030);
    await check(page, phone ? "lamps-small-wake" : "lamps-wake");
    await click(page, "Change flower");
    await shot("boat");
    await page.close();
  }
  console.log("PASS town day sunset night pond");
}
