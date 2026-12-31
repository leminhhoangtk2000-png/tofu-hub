import assert from "node:assert/strict";
import { resolve } from "node:path";
import { readFileSync } from "node:fs";
import { setTimeout as sleep } from "node:timers/promises";
export async function deadlineDay({
  browser,
  base,
  check,
  errors,
  field,
  click,
  see,
}) {
  const api = base + "api/hub",
    host = await browser.newContext();
  const author = await browser.newPage({
    viewport: { width: 390, height: 844 },
  });
  author.setDefaultTimeout(10000);
  author.on("pageerror", (e) => errors.push(e.message));
  async function post(c, data) {
    const r = await c.request.post(api, { data });
    const j = await r.json();
    assert.equal(r.status(), 200, j.error);
    return j.result;
  }
  try {
    await post(host, {
      area: "core",
      op: "profile",
      name: "Host",
      localAdmin: true,
    });
    await post(author, { area: "core", op: "profile", name: "Fern" });
    const spec = {
      area: "gallery",
      op: "campaign",
      title: "Twilight post",
      about: "One garden at sunset",
      rules: "A photo",
      kind: "creative",
      category: "Desk",
      needsImage: true,
      showGallery: true,
      mode: "off",
      awards: [],
      visibility: "public",
      live: true,
      starts: Date.now() - 60000,
    };
    const { id } = await post(host, { ...spec, ends: Date.now() + 55000 });
    const setEnd = (ends) => post(host, { ...spec, id, ends });
    const title = "A violet evening";
    const entries = async () =>
      (await (await author.request.get(api)).json()).gallery.entries.filter(
        (e) => e.title === title,
      );
    await author.goto(base + "#challenges/" + id);
    await click(author, "Submit entry");
    await field(author, "title").fill(title);
    await click(author, "Framing desk →");
    const file = field(author, "image");
    await file.setInputFiles(resolve("public/a.webp"));
    await click(author, "Fit my frame");
    await setEnd(Date.now() + 3400);
    const closed = author.locator(".closed-draft");
    await closed.waitFor();
    await sleep(850);
    await check(author, "deadline-closed");
    assert.match(await file.inputValue(), /a.webp/);
    const [download] = await Promise.all([
      author.waitForEvent("download"),
      click(author, "Save text"),
    ]);
    assert.equal(readFileSync(await download.path(), "utf8"), title);
    const [photo] = await Promise.all([
      author.waitForEvent("download"),
      author.getByText("Save photo", { exact: true }).click(),
    ]);
    assert.deepEqual(
      readFileSync(await photo.path()),
      readFileSync(resolve("public/a.webp")),
    );
    await setEnd(Date.now() + 55000);
    await closed.waitFor({ state: "hidden" });
    await click(author, "The story →");
    await field(author, "caption").fill("Waiting for fireflies");
    await click(author, "Final check →");
    await field(author, "consent").check();
    await sleep(1100);
    await check(author, "deadline-open");
    let sends = 0;
    await author.route(api, async (route) => {
      const req = route.request();
      if (req.method() !== "POST" || req.postDataJSON().op !== "submit")
        return route.continue();
      if (++sends === 1) {
        await setEnd(Date.now() - 5);
        return route.continue();
      }
      const response = await route.fetch();
      assert.ok(response.ok());
      await setEnd(Date.now() - 5);
      await route.abort("failed");
    });
    await click(author, "Submit for review");
    await closed.waitFor();
    assert.equal((await entries()).length, 0);
    assert.match(await file.inputValue(), /a.webp/);
    assert.equal(
      await field(author, "caption").inputValue(),
      "Waiting for fireflies",
    );
    await setEnd(Date.now() + 55000);
    await closed.waitFor({ state: "hidden" });
    await click(author, "Submit for review");
    await click(author, "Check receipt");
    await see(author, "Sent for review");
    assert.equal(sends, 2);
    assert.equal((await entries()).length, 1);
    const [entry] = await entries();
    await author.unroute(api);
    await setEnd(Date.now() + 55000);
    await post(host, {
      area: "gallery",
      op: "review",
      id: entry.id,
      status: "changes",
      note: "Try a portrait crop",
    });
    await author.goto(base + "#challenges/revise/" + entry.id);
    await author.reload();
    await click(author, "Framing desk →");
    await file.setInputFiles(resolve("public/mobile.webp"));
    await click(author, "Fit my frame");
    await click(author, "View original");
    await see(author, "Original · Walnut");
    await setEnd(Date.now() - 5);
    await closed.waitFor();
    assert.match(await file.inputValue(), /mobile.webp/);
    assert.equal((await entries())[0].image, entry.image);
    await setEnd(Date.now() + 55000);
    await closed.waitFor({ state: "hidden" });
    await click(author, "Fit my frame");
    await see(author, "New photo");
    assert.match(await file.inputValue(), /mobile.webp/);
    console.log("PASS revision expires on original and resumes on replacement");
    console.log(
      "PASS deadline preserves draft and downloads, rejects late stamp, verifies lost reply once",
    );
  } finally {
    await author.close();
    await host.close();
  }
}
