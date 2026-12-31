// Test real room transitions after minification. Never publish content or modify profiles.
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({ channel: "chrome" });
const base = "https://tofu-town-hub.netlify.app/";
const errors = [];
try {
  for (const width of [1440, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: width > 600 ? 900 : 844 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    p.setDefaultTimeout(15000);
    p.on("pageerror", (e) => errors.push(e.name));
    await p.goto(base + "#town");
    await p.locator(".map.live").waitFor();
    const tap = async (l) => (width < 600 ? l.tap() : l.click());
    for (let i = 0; i < 5; i++) {
      await p
        .locator(".map.live:not([data-crossing]):not([data-inside])")
        .waitFor();
      await tap(p.locator('[data-site="' + i + '"]'));
      await p.locator(".map.live[data-inside]:not([data-crossing])").waitFor();
      assert.ok(p.url().endsWith("/room"));
      console.log("PASS", width, p.url().split("#")[1]);
      await p.goto(base + "#town");
    }
    await p
      .locator(".map.live:not([data-crossing]):not([data-inside])")
      .waitFor();
    await tap(p.getByRole("button", { name: "Town news", exact: true }));
    await p.locator(".map.live[data-framed]").waitFor();
    const btn = p.locator(".mission .news :is(button,a)").first();
    await btn.click({ trial: true });
    await tap(btn);
    await p.locator(".mission .news").waitFor({ state: "hidden" });
    console.log("PASS", width, "Town News action");
    await p.close();
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
