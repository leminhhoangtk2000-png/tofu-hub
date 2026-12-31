import assert from "node:assert/strict";
import fs from "node:fs";
export async function studio({ browser, base, check, errors, click, see }) {
  const make = async (width) => {
    const p = await browser.newPage({
      viewport: { width, height: width < 600 ? 844 : 900 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    p.setDefaultTimeout(11500);
    p.on("pageerror", (e) => errors.push(e.message));
    return p;
  };
  const owner = await make(1400),
    artist = await make(390),
    guest = await make(1240);
  const api = base + "api/hub";
  async function post(p, area, op, body) {
    const r = await p.request.post(api, { data: { area, op, ...body } });
    assert.ok(r.ok(), await r.text());
    return (await r.json()).result;
  }
  await post(owner, "core", "profile", { name: "Host", localAdmin: true });
  await post(artist, "core", "profile", { name: "Peach" });
  await guest.goto(base + "#gallery/studio");
  await see(guest, "First flight");
  await check(guest, "studio-screen");
  await artist.goto(base + "#gallery/room");
  await artist.locator("[data-studio-door]").waitFor();
  await artist.waitForTimeout(1300);
  await check(artist, "studio-door");
  await artist.locator("[data-studio-door]").click();
  await click(artist, "Create");
  const canvas = artist.locator("[data-studio] canvas");
  await canvas.waitFor();
  await canvas.tap({ position: { x: 60, y: 60 } });
  await click(artist, "Create with Tofu");
  const save = async (name) => {
    const [d] = await Promise.all([
      artist.waitForEvent("download", { timeout: 20000 }),
      click(artist, name),
    ]);
    assert.ok(fs.statSync(await d.path()).size > 5000);
    if (name === "Save film") {
      const b = fs.readFileSync(await d.path());
      const dimensions = await artist.evaluate(async (encoded) => {
        const el = document.createElement("video");
        el.muted = true;
        el.playsInline = true;
        el.src = URL.createObjectURL(
          new Blob([Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0))]),
        );
        try {
          await el.play();
          return [el.videoWidth, el.videoHeight];
        } finally {
          el.pause();
          URL.revokeObjectURL(el.src);
        }
      }, b.toString("base64"));
      assert.deepEqual(dimensions, [960, 540]);
    }
    console.log("PASS download", d.suggestedFilename());
  };
  await save("Save PNG");
  await click(artist, "Music");
  for (const i of [1, 2, 2, 4, 5, 5, 7])
    await artist
      .getByRole("button", { name: new RegExp("^Beat " + i) })
      .click();
  await save("Save WAV");
  await click(artist, "Film");
  await click(artist, "Twilight");
  await click(artist, "✿ Bloom");
  await canvas.tap({ position: { x: 235, y: 100 } });
  await artist.getByLabel("Piece title").fill("Peach flight");
  await artist.reload();
  await artist.getByLabel("Piece title").waitFor();
  assert.equal(
    await artist.getByLabel("Piece title").inputValue(),
    "Peach flight",
  );
  await artist.locator("main").evaluate((m) => (m.scrollTop = 0));
  await check(artist, "studio-editor");
  await save("Save film");
  await artist.locator("[data-studio] input[type=checkbox]").check();
  await click(artist, "Send for review");
  await see(artist, "Awaiting moderation");
  const id = artist.url().split("/").at(-1);
  const entries = async (p) =>
    (await (await p.request.get(api)).json()).gallery.entries;
  assert.ok(!(await entries(guest)).some((x) => x.id === id));
  console.log("PASS saved draft and review privacy");
  await owner.goto(base + "admin#admin/gallery");
  await see(owner, "Peach flight");
  await click(owner, "Play · 8s");
  await click(owner, "Stop · Playing");
  await click(owner, "Duyệt");
  await see(guest, "Peach flight");
  await click(guest, "▶ Watch together");
  await see(guest, "Peach flight");
  await click(guest, "Listen together");
  await click(guest, "Mute screening");
  await click(guest, "All works");
  await guest.getByRole("button", { name: /Peach flight/ }).click();
  await guest.waitForURL("**/#gallery/studio/" + id);
  await click(guest, "Play · 8s");
  await see(guest, "Stop · Playing");
  await check(guest, "studio-watch");
  await click(guest, "Stop · Playing");
  await click(guest, "Gallery details");
  await check(guest,"studio-gallery");
  await click(guest, "Open Film");
  await see(guest, "All works");
  await post(owner, "gallery", "review", {
    id,
    status: "changes",
    note: "Please add stars.",
  });
  await see(guest, "This piece is unavailable.");
  await see(artist, "Revise piece");
  await click(artist, "Revise piece");
  await click(artist, "Try another take");
  await artist.locator("[data-studio] input[type=checkbox]").check();
  await click(artist, "Send for review");
  await see(artist, "Awaiting moderation");
  assert.equal((await entries(artist)).filter((x) => x.studio).length, 1);
  console.log("PASS realtime approval, gallery playback, removal and revision");
  await guest.setViewportSize({ width: 320, height: 680 });
  await guest.goto(base + "#gallery/room");
  await guest.locator("[data-studio-door]").click();
  await click(guest, "Create");
  await see(guest, "Sign in to exhibit");
  await check(guest, "studio-small");
}
