import assert from "node:assert/strict";
export async function ambience({
  browser,
  base,
  errors,
  click,
  check,
  allowed = false,
}) {
  for (const width of allowed ? [390, 1440] : [390, 1440, 320]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 320 ? 680 : 880 },
      isMobile: width < 600,
      hasTouch: width < 600,
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.setDefaultTimeout(13000);
    let loads = 0;
    p.on("request", (r) => {
      if (r.url().endsWith("window-seat.m4a")) loads++;
    });
    await p.addInitScript((allowed) => {
      let activated = allowed;
      for (const event of ["touchend", "keydown", "click"])
        window.addEventListener(
          event,
          (e) => {
            if (e.isTrusted) activated = true;
          },
          true,
        );
      const Native = window.Audio;
      window.Audio = class extends Native {
        constructor(...args) {
          super(...args);
          window.track = this;
        }
        play() {
          if (!activated) {
            window.denied = true;
            return Promise.reject(
              new DOMException("Gesture required", "NotAllowedError"),
            );
          }
          return super.play();
        }
      };
      window.sparks = [];
      new MutationObserver((records) =>
        records.forEach((record) =>
          record.addedNodes.forEach((n) => {
            if (n.dataset?.burst) window.sparks.push(n.dataset.burst);
          }),
        ),
      ).observe(document, { subtree: true, childList: true });
    }, allowed);
    const button = p.getByRole("button", {
      name: /^(Play|Pause|Retry) music$/,
    });
    const reachable = async () => {
      assert.equal(await button.count(), 1);
      assert.ok(
        await button.evaluate((el) => {
          const r = el.getBoundingClientRect();
          return el.contains(
            document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2),
          );
        }),
      );
    };
    if (width === 390)
      assert.ok(
        (
          await p.request.post(base + "api/hub", {
            data: { area: "core", op: "profile", name: "Music QA" },
          })
        ).ok(),
      );
    await p.goto(base + "#town");
    await button.waitFor();
    await reachable();
    await p.waitForFunction(() =>
      window.track?.src.endsWith("/window-seat.m4a"),
    );
    if (!allowed) {
      await p.waitForFunction(() => window.denied);
      assert.ok(await p.evaluate(() => track.paused));
      if (width === 390)
        await p.getByRole("button", { name: "Town news" }).tap();
      else if (width === 320) await click(p, "Play music");
      else await p.keyboard.press("a");
    }
    await p.waitForFunction(
      () => window.track.currentTime > 0.25 && !window.track.paused,
    );
    assert.ok(
      await p.evaluate(() => track.loop && Math.abs(track.duration - 96) < 0.2),
    );
    await p.getByRole("button", { name: "Pause music" }).waitFor();
    if (allowed) {
      console.log("PASS", width, "automatic playback before interaction");
      await p.close();
      continue;
    }
    if (width === 390) {
      await click(p, "Back");
      await p.locator("section.mission").waitFor({ state: "hidden" });
    }
    await check(p, "music-town-" + width);
    await click(p, "Town news");
    await p.locator("section.mission").waitFor();
    await reachable();
    assert.equal(await p.evaluate(() => track.paused), false);
    assert.ok(await p.evaluate(() => sparks.includes("tap")));
    await click(p, "Back");
    await p.locator("section.mission").waitFor({ state: "hidden" });
    if (width === 390) {
      await p.locator("footer button").first().click();
      const panel = p.locator("section.mission");
      await panel.locator("input[type=email]").fill("music@example.test");
      await panel.locator("input[type=checkbox]").check();
      await panel.locator("form button.primary").click();
      await p.waitForFunction(() => sparks.includes("reward"));
      await click(p, "Back");
      await panel.waitFor({ state: "hidden" });
      console.log("PASS waitlist celebration");
    }
    await p.locator('[data-site="3"]').click();
    await p.waitForFunction(() => sparks.includes("travel"));
    await p.locator(".room-title").waitFor();
    await reachable();
    await p.evaluate(() => {
      location.hash = "events";
    });
    await p.locator(".play-bar").waitFor();
    await reachable();
    await check(p, "music-events-" + width);
    await p.evaluate(() => dispatchEvent(new Event("pagehide")));
    await p.waitForFunction(() => track.paused);
    await p.evaluate(() => dispatchEvent(new Event("pageshow")));
    await p.waitForFunction(() => !track.paused);
    await p.evaluate(() => {
      track.currentTime = 95.7;
    });
    await p.waitForFunction(() => track.currentTime < 2 && !track.paused);
    await click(p, "Pause music");
    assert.ok(await p.evaluate(() => track.paused));
    await p.waitForTimeout(700);
    assert.equal(await p.locator("[data-burst]").count(), 0);
    const before = loads;
    await p.reload();
    await button.waitFor();
    await p.keyboard.press("a");
    await p.waitForTimeout(350);
    assert.ok(await p.evaluate(() => track.paused && !track.src));
    assert.equal(loads, before);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.evaluate(() => (sparks.length = 0));
    await click(p, "Play music");
    await p.waitForFunction(() => !track.paused);
    assert.deepEqual(await p.evaluate(() => sparks), []);
    await p.evaluate(() => {
      location.hash = "admin";
    });
    await p.waitForFunction(() => track.paused && !track.getAttribute("src"));
    assert.equal(await button.count(), 0);
    console.log(
      "PASS",
      width,
      "autoplay fallback, remembered mute, loop, room navigation, pause, resume, tap VFX, reduced motion, Admin cleanup",
    );
    await p.close();
  }
}
