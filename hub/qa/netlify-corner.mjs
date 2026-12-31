import { chromium } from "playwright";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync } from "node:fs";
const browser = await chromium.launch({ channel: "chrome" });
const preview = process.argv.includes("--preview");
const out = ".data/review";
mkdirSync(out, { recursive: true });
try {
  const p = await browser.newPage({ viewport: { width: 1369, height: 756 } });
  p.setDefaultTimeout(12000);
  await p.goto("https://tofu-town-hub.netlify.app/#events/room", {
    waitUntil: "domcontentloaded",
  });
  const badge = p.locator("#nl-badge-frame[data-nl-ready]");
  await badge.waitFor();
  const toggle = p.locator(".travel-toggle");
  await toggle.waitFor();
  await p.waitForTimeout(1700);
  const capture = (name) =>
    p.screenshot({ path: out + "/corner-" + name + ".png" });
  for (const local of preview ? [false, true] : [false]) {
    if (local) {
      const css = readFileSync("style.css", "utf8");
      const pos = css.indexOf("/* Netlify's public badge");
      assert.ok(pos > 0);
      await p.addStyleTag({ content: css.slice(pos) });
    }
    const overlap = (a, b) =>
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y;
    for (const route of ["events/room", "town", "arena/room", "gallery/room"]) {
      await p.evaluate((r) => (location.hash = r), route);
      await p.waitForTimeout(1200);
      for (const [width, height] of [
        [1369, 756],
        [390, 844],
        [320, 568],
        [740, 360],
      ]) {
        await p.setViewportSize({ width, height });
        await p.waitForTimeout(450);
        const b = await badge.boundingBox(),
          t = await toggle.boundingBox();
        console.log(route, width, Math.round(t.x), Math.round(t.y), b);
        await capture(
          (local ? "preview-" : "live-") + route.split("/")[0] + width,
        );
        assert.ok(!overlap(b, t), "badge covers travel");
        const cam = await p.locator(".camera").first().boundingBox();
        if (cam)
          assert.ok(!overlap(cam, b) && !overlap(cam, t), "camera collision");
        await toggle.click();
        await p.locator("#fast-travel").waitFor();
        await toggle.click();
      }
    }
    console.log(
      "PASS badge, travel, camera and menu",
      local ? "preview" : "live",
    );
  }
} finally {
  await browser.close();
}
