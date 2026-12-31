import assert from "node:assert/strict";
import { setTimeout as sleep } from "node:timers/promises";
export async function tryOn({ browser, base, check, errors, click }) {
  const page = await browser.newPage({ viewport: { width: 980, height: 740 } });
  page.on("pageerror", (e) => errors.push(e.message));
  page.setDefaultTimeout(12000);
  const api = base + "api/hub";
  const profile = await page.request.post(api, {
    data: { area: "core", op: "profile", name: "Fern" },
  });
  assert.ok(profile.ok());
  const get = async () => (await (await page.request.get(api)).json()).me;
  await page.goto(base + "#profile/shells");
  await click(page, /Browse all/);
  const figure = (name) => page.locator('[data-figure="' + name + '"]');
  const selected = page.locator("[data-figure][aria-pressed=true]");
  await sleep(1300);
  for (const name of [
    "Ember",
    "Sprout",
    "Volt",
    "Frost",
    "Original",
    "Bubble",
    "Lunar",
  ]) {
    if (name === "Bubble")
      await page.setViewportSize({ width: 390, height: 844 });
    await figure(name).click();
    await sleep(925);
    await check(page, "try-" + name);
    assert.equal(await selected.getAttribute("data-figure"), name);
    if (name !== "Original")
      assert.match(await page.locator(".look-status").innerText(), /Locked/);
  }
  await sleep(1000);
  await check(page, "try-rest");
  const a = await figure("Lunar").boundingBox(),
    b = await figure("Ember").boundingBox();
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2, { steps: 9 });
  await page.mouse.up();
  await sleep(1900);
  assert.equal(await selected.getAttribute("data-figure"), "Ember");
  await click(page, "Pin look");
  await figure("Frost").click();
  await sleep(990);
  await check(page, "try-pair");
  await click(page, "Pet");
  await sleep(310);
  await check(page, "try-pet");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 568 });
  await figure("Sprout").click();
  await sleep(490);
  await check(page, "try-still");
  assert.equal((await get()).shell, "Original");
  await page.setViewportSize({ width: 812, height: 375 });
  await sleep(570);
  await check(page, "try-landscape");
  for(const side of ["prev","next"]){
    const arrow=await page.locator(".turn-shell."+side+" svg").boundingBox();
    const tag=await page.locator(".cloth-tag").boundingBox();
    assert.ok(arrow.width>=18&&arrow.x+arrow.width<tag.x);
  }
  await page.reload();
  await figure("Original").waitFor();
  assert.equal(await selected.getAttribute("data-figure"), "Original");
  assert.equal(await page.locator("[data-figure]").count(), 1);
  console.log(
    "PASS seven previews, rapid drag, pair, reduced motion and ownership after reload",
  );
  const host = await browser.newContext();
  const target = (await get()).id;
  async function admin(op, body) {
    const r = await host.request.post(api, {
      data: { area: "core", op, ...body },
    });
    assert.ok(r.ok(), await r.text());
  }
  await admin("profile", { name: "Host", localAdmin: true });
  await admin("grant", {
    target,
    shell: "Frost",
    days: 1,
    reason: "Local wardrobe",
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await figure("Frost").waitFor();
  await figure("Frost").click();
  assert.equal((await get()).shell, "Original");
  await check(page, "try-grant");
  await click(page, "Equip Frost");
  await page.getByRole("button", { name: "Equipped", exact: true }).waitFor();
  assert.equal((await get()).shell, "Frost");
  await page.reload();
  await page.locator("[data-figure=Frost][aria-pressed=true]").waitFor();
  await sleep(800);
  await check(page, "try-equipped");
  await admin("revoke", { target, shell: "Frost" });
  await page.locator("[data-figure=Original][aria-pressed=true]").waitFor();
  await page.getByText(/Frost no longer available/).waitFor();
  await sleep(690);
  await check(page, "try-revoked");
  assert.equal(await page.locator("[data-figure]").count(), 1);
  await page.reload();
  await page.locator("[data-figure=Original][aria-pressed=true]").waitFor();
  console.log(
    "PASS grant, preview before equip, equip reload and live revocation",
  );
  await host.close();
  await page.close();
}
