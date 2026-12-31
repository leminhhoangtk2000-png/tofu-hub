import { setTimeout as sleep } from "node:timers/promises";
export async function porches({ browser, base, check, errors, click }) {
  const p = await browser.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(6500);
  p.on("pageerror", (e) => errors.push(e.message));
  for (const [i, title] of [
    "Gallery",
    "Quest House",
    "Event Plaza",
    "Arena",
  ].entries()) {
    await p.goto(base + "#town");
    if (i) await p.reload();
    await click(p, "Meet residents");
    for (let j = 0; j < i; j++) await click(p, "Meet next resident");
    await click(p, "Show me");
    await p
      .getByRole("button", { name: "Enter " + title, exact: true })
      .waitFor();
    await sleep(800);
    await check(p, "porch-" + i);
    await click(p, "Enter " + title);
    await sleep(950);
    await check(p, "foyer-" + i);
    if (i === 2) {
      await click(p, "Cheer");
      await sleep(320);
      await check(p, "velvet-mobile");
      await click(p, "Tickets");
      await sleep(630);
      await check(p, "velvet-ticket");
    }
  }
  await p.close();
  const d = await browser.newPage({ viewport: { width: 1130, height: 745 } });
  d.on("pageerror", (e) => errors.push(e.message));
  d.setDefaultTimeout(6800);
  await d.goto(base + "#events/room");
  await d.getByRole("button", { name: "Cheer", exact: true }).waitFor();
  await sleep(1350);
  await check(d, "velvet-room");
  await d.mouse.click(338, 569);
  await d.locator("[data-cheering]").waitFor({ timeout: 1500 });
  await sleep(1330);
  await check(d, "velvet-wide");
  await d.setViewportSize({ width: 812, height: 375 });
  await sleep(800);
  await click(d, "Cheer");
  await sleep(1350);
  await check(d, "velvet-short");
  await d.setViewportSize({ width: 320, height: 650 });
  await sleep(1000);
  await click(d, "Cheer");
  await sleep(1250);
  await check(d, "velvet-tiny");
  await d.close();
  console.log("PASS four guide visits");
}
