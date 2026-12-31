import { setTimeout as sleep } from "node:timers/promises";
export async function tideDay({ browser, base, check, errors, click }) {
  for (const mobile of [true, false]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1024, height: 720 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(9500);
    p.on("pageerror", (e) => errors.push(e.message));
    try {
      await p.goto(base + "#town");
      await click(p, "Meet residents");
      for (let i = 0; i < 2; i++) await click(p, "Meet next resident");
      await click(p, "Dress rehearsal");
      await sleep(mobile ? 400 : 1500);
      await click(p, "Stamp ticket");
      for (const name of ["Hop", "Spin", "Wave"]) await click(p, name);
      if (!mobile) {
        await sleep(590);
        await check(p, "tide-hop");
      }
      await p
        .getByRole("button", { name: "Change beat 2 from Spin to Wave" })
        .waitFor();
      await p.getByRole("button", { name: "Encore", exact: true }).waitFor();
      await sleep(460);
      await check(p, mobile ? "tide-phone" : "tide-town");
      const beat = p.getByRole("button", {
        name: "Change beat 2 from Spin to Wave",
      });
      await beat.focus();
      await p.keyboard.press("Enter");
      await p
        .getByRole("button", { name: "Change beat 2 from Wave to Hop" })
        .waitFor();
      await p.getByRole("button", { name: "Encore", exact: true }).waitFor();
      if (
        !(await p.locator(".rehearsal-stars button:nth-child(2):focus").count())
      )
        throw Error("Lost beat focus");
      if (mobile) {
        for (const [width, height] of [
          [740, 360],
          [320, 568],
        ]) {
          await p.setViewportSize({ width, height });
          await sleep(600);
          await check(p, "tide-" + width);
        }
      }
      await click(p, "New show");
      await p.getByRole("button", { name: "Stamp ticket" }).waitFor();
      console.log("PASS tide rehearsal", mobile);
    } catch (e) {
      console.log((await p.locator("body").innerText()).slice(-360));
      throw e;
    } finally {
      await p.close();
    }
  }
}
