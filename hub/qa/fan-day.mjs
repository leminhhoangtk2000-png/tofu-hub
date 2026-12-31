import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function fanDay({ browser, base, check, errors, click }) {
  for (const mobile of [false, true]) {
    const p = await browser.newPage({
      viewport: mobile
        ? { width: 390, height: 844 }
        : { width: 1040, height: 720 },
      reducedMotion: mobile ? "reduce" : "no-preference",
    });
    p.on("pageerror", (e) => errors.push(String(e)));
    p.setDefaultTimeout(8500);
    await p.goto(base + "#arena");
    await click(p, "Stands");
    await sleep(1200);
    const view = mobile ? "phone" : "wide";
    const cam = p.getByRole("button", { name: "Fan camera" });
    await click(p, "Fan camera");
    for (const name of ["Lumi", "Boba", "Yuki", "Mochi", "Pip"]) {
      if (name !== "Lumi") await click(p, "Next seat");
      await sleep(mobile ? 430 : 920);
      assert.match(
        await p.locator(".seat-view [role=status]").innerText(),
        new RegExp(name),
      );
      assert.equal(await cam.getAttribute("aria-pressed"), "true");
      if (name === "Lumi") {
        await p.mouse.click(mobile ? 195 : 520, mobile ? 326 : 233);
        await sleep(470);
      }
      if (name === "Yuki") {
        await click(p, "Greet Yuki");
        await sleep(402);
      }
      if (["Lumi", "Yuki"].includes(name))
        await check(p, "fan-" + view + "-" + name);
    }
    await click(p, "Wave flags");
    await sleep(310);
    await check(p, "fan-" + view + "-wave");
    await click(p, "Fan camera");
    assert.equal(await cam.getAttribute("aria-pressed"), "false");
    await click(p, "Board view");
    await click(p, "Chess");
    await click(p, "Stands");
    await click(p, "Fan camera");
    await sleep(1530);
    await check(p, "fan-" + view + "-battle");
    await p.mouse.click(mobile ? 195 : 520, mobile ? 450 : 405);
    await sleep(940);
    assert.equal(await cam.getAttribute("aria-pressed"), "false");
    await check(p, "fan-" + view + "-overview");
    await p.mouse.click(mobile ? 195 : 520, mobile ? 330 : 217);
    await sleep(900);
    assert.equal(await cam.getAttribute("aria-pressed"), "true");
    for (const name of ["Tofu", "Yuki", "Mochi", "Zig"]) {
      await click(p, "Next seat");
      await sleep(mobile ? 260 : 590);
      assert.match(
        await p.locator(".seat-view [role=status]").innerText(),
        new RegExp(name),
      );
    }
    await click(p, "Board view");
    await p.close();
  }
  console.log("PASS Fan camera");
}
