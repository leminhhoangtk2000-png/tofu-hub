import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function wovenDay({ browser, base, check, errors, click }) {
  const p = await browser.newPage({ viewport: { width: 1050, height: 760 } });
  p.on("pageerror", (e) => errors.push(e.message));
  p.setDefaultTimeout(8500);
  await p.request.post(base + "api/hub", {
    data: { area: "core", op: "profile", name: "Daisy" },
  });
  await p.goto(base + "#profile/shells");
  const shot = async (n, ms = 1050) => {
    await sleep(ms);
    await check(p, "woven-" + n);
  };
  await p.getByRole("button", { name: /Browse all/ }).waitFor();
  assert.equal(await p.locator("[data-figure]").count(), 1);
  await click(p, /Browse all/);
  for (const shell of [
    "Original",
    "Ember",
    "Bubble",
    "Sprout",
    "Frost",
    "Volt",
    "Lunar",
  ]) {
    await p.locator('[data-figure="' + shell + '"]').click();
    await shot(shell, 1600);
    if (shell === "Frost") {
      await p.mouse.click(475, 190);
      await shot("ear", 460);
    }
    if (shell === "Ember") {
      await p.getByRole("button", { name: "Touch", exact: true }).click();
      await shot("leaves", 480);
    }
  }
  await p.setViewportSize({ width: 390, height: 844 });
  await shot("phone");
  await p.mouse.click(195, 260);
  await shot("moon", 530);
  await p.getByRole("button", { name: "Turn", exact: true }).click();
  await shot("back", 1500);
  assert.equal(
    (await (await p.request.get(base + "api/hub")).json()).me.shell,
    "Original",
  );
  await p.close();
  console.log("PASS 7 shells");
}
