import assert from "node:assert/strict";
import { chromium } from "playwright";

const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  await page.route("**/api/hub*", async (route) => {
    const response = await route.fetch();
    const data = await response.json();
    if (data.content) data.sharedPreview = true;
    await route.fulfill({ response, json: data });
  });
  await page.goto("http://127.0.0.1:3210", { waitUntil: "domcontentloaded" });
  const guest = page.locator(".top .right").getByText("Guest preview", { exact: true });
  await guest.waitFor({ timeout: 12000 });
  await page.evaluate(() => document.fonts.ready);
  for (const width of [1280, 390, 320]) {
    await page.setViewportSize({ width, height: 800 });
    const metrics = await guest.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const discord = el.parentElement.querySelector(".discord").getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(el);
      const text = range.getBoundingClientRect();
      return {
        offset: (text.top + text.bottom - box.top - box.bottom) / 2,
        inset: Math.min(text.left - box.left, box.right - text.right),
        height: box.height, discordHeight: discord.height, right: box.right,
      };
    });
    console.log(width, metrics);
    assert.ok(Math.abs(metrics.offset) <= 2);
    assert.ok(metrics.inset >= 7);
    assert.equal(metrics.height, metrics.discordHeight);
    assert.ok(metrics.right <= width);
  }
} finally {
  await browser.close();
}
