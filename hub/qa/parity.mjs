import assert from "node:assert/strict";

// Use the same HTTP API as the editor. Every test owns its demo accounts.
export async function parity({ browser, base, errors, click, field, check }) {
  const [admin, m, other] = await Promise.all(
    [1280, 1280, 390].map((width) =>
      browser.newPage({ viewport: { width, height: 900 } }),
    ),
  );
  for (const page of [admin, m, other]) {
    page.setDefaultTimeout(9000);
    page.on("pageerror", (e) => errors.push(e.message));
  }
  const api = base + "api/hub";
  const get = async (page) => (await page.request.get(api)).json();
  async function post(page, area, op, body = {}, reject = false) {
    const r = await page.request.post(api, { data: { area, op, ...body } });
    const json = await r.json();
    assert.equal(
      r.status(),
      reject ? 400 : 200,
      op + " " + (json.error || r.status()),
    );
    return json.result;
  }
  const owner = (op, b) => post(admin, "core", op, b);
  await owner("profile", { name: "Parity owner", localAdmin: true });
  await post(m, "core", "profile", { name: "Poppy" });
  await post(other, "core", "profile", { name: "Clover" });
  const id = (await get(m)).me.id;
  const initial = (await get(admin)).admin.editor;
  const saved = new Set();
  async function publish(key, value) {
    const state = (await get(admin)).admin.editor[key];
    await owner("configure", {
      key,
      value,
      action: "publish",
      version: state.version,
    });
    const after = (await get(admin)).admin.editor[key];
    assert.equal(after.version, state.version + 1, key);
    saved.add(key);
  }
  async function open(p, path) {
    const loaded = p.waitForResponse(
      (r) => r.url() === api && r.request().method() === "GET",
    );
    await p.goto(base + path.replace("#", "?parity=" + Date.now() + "#"));
    assert.equal((await loaded).status(), 200);
    await p
      .locator(".staffView,footer,.closet-label,.room-title")
      .first()
      .waitFor({ state: "attached" });
  }
  const btn = (page, name) =>
    page.getByRole("button", { name, exact: typeof name === "string" }).first();
  const visible = (page, text) =>
    page
      .getByText(text, { exact: false })
      .filter({ visible: true })
      .first()
      .waitFor();
  const template = (name, values) => [
    { id: "preset", name, isDefault: true, ...values },
  ];
  await publish("groups", [{ id: "early", name: "Early", people: [id] }]);
  await publish("guide", {
    gallery: "Print Studio",
    intro: "Step inside",
    help: "https://example.test/help",
    galleryAction0: "Open first print",
  });
  await publish("links", {
    website: "https://example.test/",
    discord: "https://discord.gg/tofu",
    discordLabel: "Community chat",
    storeLabel: "Find a shell",
  });
  await publish("extraLinks", [
    { id: "extra", name: "Club rules", url: "https://example.test/club" },
  ]);
  await publish("themes", {
    weather: "Rain",
    light: "Night",
    character: "Ember",
    greeting: "Hello night owl",
  });
  await publish("news", [
    {
      id: "test",
      name: "For cohort",
      title: "Early access",
      destination: "gallery",
      button: "Browse prints",
      audience: "early",
      priority: 5,
    },
    { id: "fallback", name: "Fallback", title: "Other members" },
  ]);
  await publish("pins", { quest: "desk", event: "sample-0" });
  await publish("exhibitions", [
    { id: "p", art: "sample-3", placement: "News" },
  ]);
  await publish("gates", { galleryRoom: "early", questRoom: "early" });
  await open(m, "#town");
  await m
    .locator('[data-site="2"]')
    .filter({ hasText: "Print Studio" })
    .waitFor({ state: "attached" });
  await m
    .getByRole("link", { name: "Community chat" })
    .waitFor({ state: "attached" });
  await click(m, "Town news");
  await visible(m, "Early access");
  await m
    .locator('.strip a:first-child[href="#gallery/sample-3"]')
    .waitFor({ state: "attached" });
  await m.getByRole("link", { name: /Browse prints/ }).click();
  await m.waitForURL((url) => url.hash === "#gallery");
  await open(other, "#town");
  await other
    .locator('[data-site="2"]:disabled')
    .waitFor({ state: "attached" });
  await click(other, "Town news");
  await visible(other, "Other members");
  assert.ok(
    !(await get(other)).content.news.some((x) => x.title === "Early access"),
  );
  assert.equal((await get(m)).content.theme.greeting, "Hello night owl");
  console.log(
    "PASS cohort, custom Town, Discord, placements, news order and CTA",
  );
  await publish(
    "categories",
    initial.categories.live.map((x) =>
      x.id === "Desk" ? { ...x, name: "Workspace", submit: false } : x,
    ),
  );
  await publish("gates", {
    galleryBrowse: "off",
    vote: "off",
    like: "off",
    report: "off",
    ranking: "off",
  });
  const questOnly = await get(m);
  assert.ok(questOnly.gallery.entries.every((x) => x.campaign));
  assert.equal(questOnly.gallery.campaigns[0].leaderboard, false);
  await open(m, "#challenges/desk");
  await m.locator("[data-quest-reading]").waitFor();
  assert.equal(await btn(m, "Submit entry").count(), 0);
  await open(m, "#gallery/sample-0");
  await visible(m, "Sunlit studio");
  await visible(m, "Workspace");
  assert.ok(await btn(m, "Like Sunlit studio").isDisabled());
  assert.equal(await btn(m, /^Vote\b/).count(), 0);
  assert.equal(await btn(m, "Gallery").count(), 0);
  for (const op of ["like", "report", "vote"])
    await post(m, "gallery", op, { id: "sample-0", reason: "Review" }, true);
  await publish("gates", { questBrowse: "off", galleryPost: "off" });
  await open(m, "#challenges/desk");
  await visible(m, "This area is closed");
  assert.equal((await get(m)).gallery.campaigns.length, 0);
  await publish("gates", {});
  await post(m, "gallery", "like", { id: "sample-0" });
  await post(m, "gallery", "vote", { id: "sample-0" });
  const art = (await get(m)).gallery.entries.find((x) => x.id === "sample-0");
  assert.ok(art.liked && art.voted);
  console.log(
    "PASS separate Quest and Gallery access, renamed and closed category, vote, rank, report, like",
  );
  await publish(
    "campaigns",
    template("Photo rules", {
      category: "Shell",
      maxEntries: 4,
      mode: "daily",
      limit: 2,
      platforms: ["TikTok"],
      needsUrl: true,
    }),
  );
  await open(admin, "admin#admin/gallery");
  await click(admin, "Tạo chiến dịch");
  for (const [key, value] of Object.entries({
    category: "Shell",
    maxEntries: "4",
    mode: "daily",
    limit: "2",
  }))
    assert.equal(await field(admin, key).inputValue(), value);
  assert.ok(
    await admin.locator('[name="platforms"][value="TikTok"]').isChecked(),
  );
  await publish(
    "eventTemplates",
    template("Club event", {
      place: "Tofu club",
      duration: 75,
      reminders: "120,20",
      codeMinutes: 7,
      capacity: 17,
    }),
  );
  await publish("messages", { reminder: "Bring a friend · {title} · {place}" });
  await publish("destinations", [
    { id: "host", name: "Test venue", channel: "123456789012345678" },
  ]);
  await open(admin, "admin#admin/events");
  await click(admin, "Tạo sự kiện");
  for (const [key, value] of Object.entries({
    place: "Tofu club",
    reminders: "120,20",
    codeMinutes: "7",
    capacity: "17",
  }))
    assert.equal(await field(admin, key).inputValue(), value);
  await field(admin, "destination").selectOption("host");
  await field(admin, "title").fill("Coffee");
  await field(admin, "description").fill("Meet up");
  await field(admin, "url").fill("https://example.test/");
  await click(admin, "Xem trước thông báo");
  await visible(admin, "Bring a friend · Coffee · Tofu club");
  assert.ok(!JSON.stringify(await get(m)).includes("123456789012345678"));
  await publish(
    "cups",
    template("Friendly", {
      game: "Shell Battle",
      limit: "8",
      minutes: "5",
      prize: "Medal",
      auto: false,
    }),
  );
  await open(admin, "admin#admin/arena");
  for (const [key, value] of Object.entries({
    game: "Shell Battle",
    limit: "8",
    minutes: "5",
    prize: "Medal",
  }))
    assert.equal(await field(admin, key).inputValue(), value);
  assert.equal(await admin.locator('[name="automatic"]:checked').count(), 0);
  console.log(
    "PASS campaign, event, approved target, reminder tokens and cup form defaults",
  );
  await publish(
    "catalog",
    initial.catalog.live.map((x) =>
      x.id === "Ember"
        ? {
            ...x,
            name: "Firelight",
            url: "https://example.test/fire",
            featured: true,
          }
        : x,
    ),
  );
  await owner("trial", {
    shell: "Ember",
    days: 4,
    cap: 1,
    mode: "activation",
    audience: "early",
  });
  const trial = (await get(m)).trials[0];
  assert.ok(trial);
  assert.equal((await get(other)).trials.length, 0);
  await open(m, "#profile/shells");
  await click(m, /Browse all/);
  await click(m, "Firelight locked");
  await click(m, /Claim trial/);
  await btn(m, "Equip Firelight").waitFor();
  await click(m, "Equip Firelight");
  await btn(m, "Equipped").waitFor();
  await open(m, "#profile");
  await visible(m, "MY TOFU · FIRELIGHT");
  await owner("revoke", { shell: "Ember", target: id });
  assert.equal((await get(m)).me.shell, "Original");
  assert.equal((await get(m)).trials.length, 0);
  const [code] = await owner("codes", { shell: "Ember", days: 3, count: 1 });
  await publish("gates", { redeem: "off", equip: "off", claim: "off" });
  await post(m, "core", "redeem", { code }, true);
  await publish("gates", {});
  await post(m, "core", "redeem", { code });
  await post(m, "core", "equip", { shell: "Ember" });
  assert.equal((await get(m)).me.shell, "Ember");
  await post(other, "core", "redeem", { code }, true);
  console.log(
    "PASS catalog display, cohort claim, equip, revoke, quota, code gate and single redemption",
  );
  await publish("board", {
    name: "Spring rankings",
    mode: "Friends",
    period: "Week",
    count: 5,
  });
  await publish("coaching", { tone: "Encouraging", recent: 3, training: 2 });
  await publish(
    "badges",
    initial.badges.live.map((x, i) => (i ? x : { ...x, name: "Arena debut" })),
  );
  await publish("gates", {
    chess: "off",
    battle: "off",
    friend: "off",
    practice: "off",
    quick: "off",
    cup: "off",
    rsvp: "off",
    check: "off",
    registration: "off",
  });
  await open(m, "#arena/coach");
  await visible(m, "Training is unavailable");
  await open(m, "#arena");
  await click(m, "Play");
  for (const name of ["Practice · Chili", "Quick match", "Create invite"])
    assert.ok(await btn(m, name).isDisabled(), name);
  await open(m, "#arena/podium/wins/chess");
  await visible(m, "Spring rankings");
  await open(m, "#events/sample-0");
  assert.ok(await btn(m, "RSVP").isDisabled());
  await post(m, "events", "rsvp", { id: "sample-0" }, true);
  await post(m, "arena", "practice", { game: "Chess", rival: "Chili" }, true);
  await publish("gates", {});
  await post(m, "arena", "practice", { game: "Chess", rival: "Chili" });
  await open(m, "#profile");
  await visible(m, "Arena debut");
  const items = (await get(m)).shelf.items;
  assert.equal(
    items.find((it) => it.id === "badge:First battle").title,
    "Arena debut",
  );
  assert.equal(items.find((it) => it.id === "figure:Ember").title, "Firelight");
  await publish("wait", {
    campaign: "Spring",
    title: "Spring news",
    after: true,
  });
  await other.setViewportSize({ width: 320, height: 640 });
  await open(other, "#events");
  const placement = other.locator(".activity-waitlist button");
  await placement.waitFor();
  assert.equal(await placement.getAttribute("aria-label"), "Spring news");
  await check(other, "waitlist-events-320");
  await placement.click();
  await other.getByRole("heading", { name: "Spring news" }).waitFor();
  console.log("PASS Waitlist from Events at 320px");
  await post(m, "core", "lead", {
    email: "poppy@example.test",
    consent: true,
    signupSource: JSON.stringify(["club", "Spring"]),
  });
  await publish("goals", { profiles: 42, campaign: "Spring", source: "club" });
  const result = (await get(admin)).admin;
  assert.equal(result.report.totals.submitted, 1);
  assert.equal(result.report.targets.profiles, 42);
  assert.equal(result.health.ai.find((x) => x.key === "training").limit, 2);
  await post(m, "core", "export", {}, true);
  for (const key of Object.keys(result.flags)) {
    await owner("flags", { key, value: "internal" });
    assert.equal((await get(m)).flags[key], false, key);
    assert.equal((await get(admin)).flags[key], true, key);
    await owner("flags", { key, value: "public" });
  }
  assert.deepEqual([...saved].sort(), Object.keys(initial).sort());
  console.log(
    "PASS game and event gates, board, badge, lead, scoped KPI, AI limits, staff boundary, module flags",
  );
  console.log(
    "PASS published and verified all",
    saved.size,
    "sections across separate sessions",
  );
  await Promise.all([admin, m, other].map((p) => p.close()));
}
