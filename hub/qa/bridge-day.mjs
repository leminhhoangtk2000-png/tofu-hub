import { setTimeout as sleep } from "node:timers/promises";
export async function bridgeDay({ browser, base, check, errors }) {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1090, height: 748 },
    });
    p.on("pageerror", (e) => errors.push(e.message));
    await p.goto(base + "#town");
    const btn = p.locator("[data-bridge-practice]");
    await btn.waitFor({ timeout: 21000 });
    await sleep(2800);
    await check(p, mobile ? "bridge-phone" : "bridge-wide");
    if (mobile) await btn.click({ timeout: 3500 });
    else await btn.press("Enter");
    await p.locator("[data-choice]").first().waitFor({ timeout: 4500 });
    await sleep(1350);
    await check(p, mobile ? "bridge-enter-phone" : "bridge-enter");
    await p.close();
  }
}
