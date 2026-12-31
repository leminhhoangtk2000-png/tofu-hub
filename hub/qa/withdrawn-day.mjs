import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function withdrawnDay({ browser, base, check, errors }) {
  const host = await browser.newContext();
  async function post(data) {
    const res = await host.request.post(base + "api/hub", { data });
    assert.equal(res.status(), 200);
  }
  await post({ area: "core", op: "profile", name: "Host", localAdmin: true });
  const withdraw = (id) =>
    post({
      area: "gallery",
      op: "review",
      id,
      status: "changes",
      note: "Adjust",
    });
  for (const [i, width] of [1080, 390, 812].entries()) {
    const p = await browser.newPage({
      viewport: { width, height: [740, 844, 375][i] },
      reducedMotion: i ? "reduce" : "no-preference",
    });
    p.setDefaultTimeout(10500);
    p.on("pageerror", (e) => errors.push(e.message));
    const id = "sample-" + [1, 3, 5][i];
    await p.goto(base + "#gallery/" + id);
    const title = p.locator(".art-caption h2");
    await title.waitFor();
    const old = await title.innerText();
    await sleep(1000);
    if (i === 0) await p.locator("[data-zoom]").click();
    if (i === 1) await p.locator(".pick-lens").click();
    await sleep(450);
    await withdraw(id);
    const pull = p.locator("[data-tag-pull]");
    await pull.waitFor();
    await sleep(1150);
    assert.equal(
      await p
        .locator(".art-caption,.flat-print,.pick-lens,[data-zoom]")
        .count(),
      0,
    );
    assert.ok(!(await p.locator("body").innerText()).includes(old));
    await check(p, "vacant-" + width);
    const next = p.locator("[data-next-art]");
    assert.equal(
      await next.innerText(),
      "View " + ["Dumpling Tofu", "Forest friend", "Toast buddy"][i],
    );
    if (i === 1) {
      assert.ok(await next.evaluate((b) => b === document.activeElement));
      await p.keyboard.press("Enter");
    } else await pull.click();
    await title.waitFor();
    assert.equal(
      await title.innerText(),
      ["Dumpling Tofu", "Forest friend", "Toast buddy"][i],
    );
    await sleep(900);
    await check(p, "restored-" + width);
    await p.close();
  }
  const last = await browser.newPage({ viewport: { width: 390, height: 844 } });
  last.setDefaultTimeout(9000);
  last.on("pageerror", (e) => errors.push(e.message));
  await last.goto(base + "#gallery");
  await last.locator(".art-caption h2").waitFor();
  await withdraw("sample-0");
  await last.locator("[data-vacant-hook] .hook-guide").waitFor();
  for (const i of [2, 4, 6]) await withdraw("sample-" + i);
  await last
    .getByRole("button", { name: "Back to Gallery", exact: true })
    .waitFor();
  await last.reload();
  await last.goto(base + "#gallery/sample-6");
  await last
    .getByRole("button", { name: "Back to Gallery", exact: true })
    .click();
  await last.locator("[data-first-frame]").waitFor();
  await last.close();
  console.log("PASS alias, final removal, stale URL and empty workshop");
  await host.close();
  console.log("PASS live withdrawal, zoom, lens, projected tag and keyboard");
}
