import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, context, view, act } from "../core";
import { defaults, settings, sections } from "./schema";
import { validate, configure } from "./server";
import { resolveContent, attribution } from "./content";
export async function setup() {
  const s: any = initial(true);
  for (const id of ["a", "b", "c"])
    await act(
      s,
      context(s, id, true),
      "profile",
      { name: id },
      { id, localAdmin: id === "a" },
    );
  const ctx = (id = "a") => context(s, id, true);
  const update = (key, value, version = 0, action = "publish") =>
    configure(s, ctx(), { key, action, value, version });
  return { s, ctx, update };
}
test("legacy state, draft isolation, validation, rollback, stale and unauthorized writes", async () => {
  const { s, ctx, update } = await setup();
  for (const k of Object.keys(sections))
    assert.deepEqual(validate(k, defaults(k)), defaults(k));
  const links = defaults("links");
  links.website = "https://new.test";
  update("links", links, 0, "draft");
  const guest = view(s, ctx(""));
  assert.ok(!guest.admin && !JSON.stringify(guest).includes("new.test"));
  assert.throws(() => update("links", links));
  assert.throws(() =>
    configure(s, ctx("b"), {
      key: "links",
      value: links,
      action: "publish",
      version: 1,
    }),
  );
  assert.throws(() => update("links", { website: "javascript:bad" }, 1));
  update("links", links, 1);
  assert.equal(view(s, ctx("b")).content.links.website, links.website);
  configure(s, ctx(), {
    key: "links",
    version: 2,
    action: "restore",
    restore: 1,
  });
  assert.equal(settings(s).links.website, defaults("links").website);
});
test("AMA CTA wins over open quest, schedule, audience and removal fallback, ordered art", async () => {
  const { s, ctx, update } = await setup();
  update("news", [
    {
      id: "m",
      name: "AMA",
      title: "Hello",
      destination: "event/e",
      audience: "members",
    },
  ]);
  const cfg = view(s, ctx("b")).content;
  assert.equal(view(s, ctx("")).content.news.length, 0);
  const gallery = {
    campaigns: [{ id: "q", live: true, starts: 1, ends: 50 }],
    entries: ["1", "2", "3"].map((id) => ({
      id,
      image: id,
      showGallery: true,
      status: id === "1" ? "pending" : "published",
    })),
  };
  const data = {
    gallery,
    events: { items: [{ id: "e", published: true, end: 30 }] },
  };
  assert.equal(resolveContent(cfg, data, 20).news.href, "#events/e");
  assert.equal(resolveContent(cfg, data, 30).news, undefined);
  assert.equal(resolveContent(cfg, data, 30).featured.id, "q");
  cfg.exhibitions = [
    { art: "1", placement: "Both" },
    { art: "3", placement: "Room", end: 31 },
  ];
  assert.deepEqual(
    resolveContent(cfg, data, 30).pictures.map((x) => x.id),
    ["3", "2"],
  );
  assert.equal(resolveContent(cfg, data, 31).pictures[0].id, "2");
  assert.equal(
    attribution("?utm_source=x&utm_campaign=A&utm_medium=y&utm_content=z"),
    '["x","A","y","z"]',
  );
});
import * as gallery from "../gallery/server";
import * as arena from "../arena/server";
import * as events from "../events/server";
import { metrics, diagnostics } from "./report";
import { collection } from "../town/inventory";
test("category, campaign cap and platform locked after first entry; member gates enforced", async () => {
  const { ctx, update } = await setup();
  update("categories", [
    ...defaults("categories"),
    { id: "fan", name: "Fan art" },
  ]);
  const state = gallery.seed(false);
  const body = {
    ...gallery.seed(true).campaigns[0],
    id: undefined,
    kind: "social",
    category: "fan",
    needsImage: false,
    needsUrl: true,
    needsCaption: false,
    discord: false,
    platforms: ["Instagram"],
    maxEntries: 2,
  };
  const { id } = await gallery.act(state, ctx(), "campaign", body);
  const post = {
    title: "My idea",
    consent: true,
    category: "fan",
    campaign: id,
    url: "https://instagram.com/p/123",
  };
  const send = () => gallery.act(state, ctx("b"), "submit", post);
  await assert.rejects(
    gallery.act(state, ctx("b"), "submit", {
      ...post,
      url: "https://x.com/example/1",
    }),
  );
  await send();
  state.entries[0].created -= 5000;
  await assert.rejects(
    gallery.act(state, ctx(), "campaign", { ...body, id, maxEntries: 3 }),
    /locked/,
  );
  await send();
  state.entries[0].created -= 5000;
  await assert.rejects(send(), /limit/);
  update("gates", { questPost: "off" });
  await assert.rejects(gallery.act(state, ctx("c"), "submit", post), /closed/);
});
test("event reminders are unique, targets are approved and private, check-in capped at end", async () => {
  const { ctx, update } = await setup();
  const s = events.seed(false);
  const target = { id: "ops", channel: "123456789012345678", name: "Launch" };
  update("destinations", [target]);
  const d = {
    title: "Launch",
    start: Date.now() + 2 * 86400000,
    end: Date.now() + 3 * 86400000,
    place: "Discord",
    url: "https://example.com/event",
    description: "New shell",
    capacity: 5,
    checkIn: true,
    codeMinutes: 2,
    reminders: "10,60,1440,60",
    remind: 0,
    published: true,
    sync: true,
    destination: "ops",
  };
  await assert.rejects(
    events.act(s, ctx(), "save", { ...d, destination: "unapproved" }),
  );
  const { id } = await events.act(s, ctx(), "save", d);
  assert.equal(s.items[0].jobs.filter((j) => j.kind === "reminder").length, 3);
  assert.ok(!JSON.stringify(events.view(s, ctx("b"))).includes(target.channel));
  const j = s.items[0].jobs.find((j) => j.kind === "reminder");
  j.status = "sent";
  await events.act(s, ctx(), "save", { ...d, id, title: "Update" });
  assert.equal(s.items[0].jobs.filter((j) => j.kind === "reminder").length, 3);
  s.items[0].start = Date.now() - 1;
  await events.act(s, ctx(), "code", { id });
  assert.ok(s.items[0].expires - Date.now() <= 120000);
});
test("activation trials, audience, pause and batch revocation preserve ownership", async () => {
  const { s, ctx, update } = await setup();
  const call = (id, op, b) => act(s, ctx(id), op, b, {});
  update("groups", [{ id: "vip", name: "VIP", people: ["b"] }]);
  await call("a", "trial", {
    days: 3,
    shell: "Ember",
    mode: "activation",
    until: new Date(Date.now() + 60000).toISOString(),
    audience: "vip",
    cap: 1,
  });
  const id = s.trials[0].id;
  assert.equal(view(s, ctx("c")).trials.length, 0);
  await assert.rejects(call("c", "claim", { id }));
  await call("a", "pauseTrial", { id, paused: true });
  await assert.rejects(call("b", "claim", { id }));
  await call("a", "pauseTrial", { id, paused: false });
  await call("b", "claim", { id });
  assert.ok(s.users.b.grants[0].expires > Date.now() + 2 * 86400000);
  const [code, left] = await call("a", "codes", {
    name: "New",
    shell: "Frost",
    count: 2,
    days: 2,
  });
  await call("c", "redeem", { code });
  await call("a", "stopBatch", { batch: s.codes[0].batch });
  await assert.rejects(call("b", "redeem", { code: left }));
  assert.ok(s.users.c.grants[0].expires > Date.now());
  const catalog = defaults("catalog");
  catalog.find((x) => x.id === "Frost").status = "Archived";
  update("catalog", catalog);
  assert.ok(
    collection(s.users.c.grants, [], Date.now(), catalog).some(
      (x) => x.shell === "Frost" && x.owned,
    ),
  );
  assert.ok(!JSON.stringify(view(s, ctx("b"))).includes(left));
});
test("cup registration and mode restrictions, staff-only reporting and old state", async () => {
  const { s, ctx, update } = await setup();
  const state = arena.seed(false);
  update("gates", { cup: "off", quick: "off" });
  await arena.act(state, ctx(), "create", {
    name: "Cup",
    game: "Chess",
    minutes: 1,
    limit: 2,
    deadline: new Date(Date.now() + 3600000).toISOString(),
  });
  const id = state.cups[0].id;
  await assert.rejects(arena.act(state, ctx("b"), "join", { id }));
  await assert.rejects(arena.act(state, ctx("b"), "quick", { game: "Chess" }));
  update("gates", {}, 1);
  await arena.act(state, ctx("b"), "join", { id });
  state.cups[0].deadline = 1;
  await assert.rejects(arena.act(state, ctx("c"), "join", { id }));
  await arena.act(state, ctx(), "extend", {
    id,
    deadline: new Date(Date.now() + 3600000).toISOString(),
  });
  await arena.act(state, ctx("c"), "join", { id });
  const workspace = {
    core: s,
    arena: state,
    events: events.seed(false),
    gallery: gallery.seed(false),
  };
  update("goals", { exclude: ["c"] });
  assert.equal(metrics(workspace, ctx()).totals.profiles, 1);
  assert.equal(metrics(workspace, ctx()).totals.seats, 1);
  assert.equal(
    diagnostics(workspace, ctx()).ai[0].reasons.includes("AI off"),
    true,
  );
  assert.equal(view(s, ctx("b")).admin, null);
});
import { galleryAccess } from "../gallery/access";
import { standings } from "../arena/standings";
test("room visibility, reads, submissions and interactions are independent", async () => {
  const { ctx, update } = await setup();
  const state = gallery.seed(true);
  update("gates", { galleryRoom: "off", galleryPost: "off" });
  assert.equal(
    gallery.view(state, ctx("b")).entries.length,
    state.entries.length,
  );
  update("gates", { galleryBrowse: "off" }, 1);
  const questOnly = gallery.view(state, ctx("b"));
  assert.equal(questOnly.entries.length, 2);
  assert.ok(questOnly.entries.every((x) => !x.showGallery));
  const free = state.entries[2];
  assert.equal(!!galleryAccess(ctx("b"), state.campaigns).canRead(free), false);
  await assert.rejects(
    gallery.act(state, ctx("b"), "like", { id: free.id }),
    /closed/,
  );
  assert.equal(
    gallery.view(state, ctx("a")).entries.length,
    state.entries.length,
  );
  update("gates", { questBrowse: "off" }, 2);
  assert.equal(gallery.view(state, ctx("b")).campaigns.length, 0);
  await assert.rejects(
    gallery.act(state, ctx("b"), "vote", { id: state.entries[0].id }),
    /closed/,
  );
  state.campaigns[0].showGallery = false;
  assert.equal(
    gallery.view(state, ctx("")).entries.length,
    state.entries.length - 2,
  );
});
test("template defaults, archives and cohort validity", async () => {
  const { s, ctx, update } = await setup();
  const a = { name: "Test", id: "one", isDefault: true };
  for (const key of ["campaigns", "cups", "eventTemplates"]) {
    assert.throws(() => update(key, [a, { ...a, id: "two" }]), /default/);
    update(key, [a]);
    assert.equal(ctx().config[key][0].isDefault, true);
  }
  assert.throws(() => update("groups", [{ ...a, id: "staff" }]));
  assert.throws(() => update("gates", { like: "missing" }));
  update("categories", [...defaults("categories"), a]);
  configure(s, ctx(), {
    key: "categories",
    version: 1,
    action: "restore",
    restore: 0,
  });
  assert.equal(
    ctx().config.categories.find((x) => x.id === "one").active,
    false,
  );
});
test("custom board counts completed eligible games within [start,end), retaining ties", () => {
  const pair = ["a", "b"].map((id) => ({ id, name: id, shell: "Original" }));
  const match = (at: number, winner: number, mode = "quick") => ({
    id: String(at),
    at,
    winner,
    frames: [1],
    rate: 1,
    mode,
    reason: "",
    game: "Chess" as const,
    pair,
  });
  const games = [
    match(9, 0),
    match(10, 1),
    match(11, 1, "cup"),
    match(12, 1, "practice"),
    match(19, 0),
    match(8, 1),
  ];
  const top = standings(games, "Chess", 30, null, "a", () => false, {
    start: 10,
    end: 20,
    mode: "Quick",
    cups: new Set(["cup"]),
  });
  assert.deepEqual(
    top.map((x) => [x.name, x.rank, x.wins]),
    [
      ["a", 1, 1],
      ["b", 1, 1],
    ],
  );
});
test("signup attribution never borrows profile tags and dated reports skip unknown confirmation times", async () => {
  const { s, ctx, update } = await setup();
  const data = {
    core: s,
    events: events.seed(false),
    arena: arena.seed(false),
    gallery: gallery.seed(false),
  };
  s.users.b.source = attribution("?utm_source=first");
  const lead = (id, signupSource) =>
    act(
      s,
      ctx(id),
      "lead",
      { email: id + "@example.test", consent: true, signupSource },
      {},
    );
  await lead("b", attribution("?utm_source=last&utm_campaign=launch"));
  await lead("c", "");
  s.leads[1].source = s.users.b.source;
  delete s.leads[1].signupSource;
  update("goals", { source: "first" });
  assert.equal(metrics(data, ctx()).totals.submitted, 0);
  update("goals", { source: "last", period: "7 days" }, 1);
  assert.equal(metrics(data, ctx()).totals.submitted, 1);
  s.leads[0].status = "confirmed";
  assert.equal(metrics(data, ctx()).totals.confirmed, 0);
  s.leads[0].confirmedAt = Date.now();
  assert.equal(metrics(data, ctx()).totals.confirmed, 1);
  update("gates", { registration: "off" });
  await assert.rejects(lead("c", ""));
  await act(s, ctx("b"), "unsubscribe", {}, {});
  assert.equal(metrics(data, ctx()).totals.unsubscribed, 1);
});
test("AI preferences constrain the gateway and keep the global cap with mocked fetch", async () => {
  const { s, ctx, update } = await setup();
  const before = process.env,
    original = globalThis.fetch;
  let requests = 0,
    instruction = "";
  try {
    process.env = {
      ...before,
      HUB_AI_ENABLE: "1",
      HUB_DEMO: "0",
      HUB_AI_ENDPOINT: "https://provider.invalid",
      HUB_AI_KEY: "fixture",
      HUB_AI_MODEL: "mock",
      HUB_AI_MAX_REQUEST_USD: "1",
      HUB_AI_MONTHLY_USD: "5",
    };
    globalThis.fetch = async (_, options) => {
      requests++;
      instruction = JSON.parse(String(options.body)).messages[0].content;
      return Response.json({ choices: [{ message: { content: "ok" } }] });
    };
    Object.assign(s.ai, { active: true, monthly: 2, daily: 5 });
    update("coaching", { tone: "Concise", training: 1, analysis: 4 });
    const run = (k) => ctx("b").ai(k, "Plan", "input");
    assert.equal(await run("training"), "ok");
    assert.match(instruction, /Tone: Concise/);
    assert.equal(await run("training"), null);
    assert.equal(await run("analysis"), "ok");
    assert.equal(await run("analysis"), null);
    assert.equal(requests, 2);
  } finally {
    process.env = before;
    globalThis.fetch = original;
  }
});

test("all editor sections keep drafts private, publish, discard and restore", async () => {
  const { s, ctx } = await setup();
  for (const key of Object.keys(sections)) {
    const before = settings(s)[key];
    const changes = {
      goals: { source: "qa-campaign" },
      board: { name: "QA leaderboard" },
      coaching: { recent: 6 },
      themes: { weather: "Rain" },
      gates: { galleryRoom: "members" },
      messages: { cancel: "QA cancelled {title}" },
      links: { website: "https://example.test/qa" },
      pins: { event: "sample-1" },
      guide: { intro: "QA tour" },
      wait: { intro: "QA inbox" },
      groups: { people: ["b"] },
      destinations: { channel: "123456789012345678" },
      extraLinks: { url: "https://example.test/extra" },
      news: { title: "QA bulletin" },
      exhibitions: { art: "sample-1" },
    };
    const candidate = structuredClone(before);
    if (Array.isArray(candidate)) {
      if (!candidate.length) candidate.push({ id: "qa" });
      Object.assign(candidate[0], { name: "QA " + key }, changes[key]);
    } else Object.assign(candidate, changes[key]);
    const next = validate(key, candidate);
    assert.notDeepEqual(next, before, key);
    const change = (action, version, extra = {}) =>
      configure(s, ctx(), { key, action, version, value: next, ...extra });
    change("draft", 0);
    assert.deepEqual(s.configuration[key].draft, next, key);
    assert.deepEqual(settings(s)[key], before, key);
    change("discard", 1);
    assert.equal(s.configuration[key].draft, undefined, key);
    change("publish", 2);
    assert.deepEqual(settings(s)[key], next, key);
    const saved = s.configuration[key].history[0];
    change("restore", 3, { restore: saved.version });
    assert.deepEqual(settings(s)[key], before, key);
  }
});
test("Town schedule boundaries, pin fallback, disabled destinations and private audience", async () => {
  const { s, ctx, update } = await setup();
  const now = Date.now();
  update("pins", { event: "e2", start: now - 100, end: now + 60000 });
  update("themes", {
    weather: "Snow",
    light: "Night",
    start: now - 100,
    end: now + 60000,
  });
  update("news", [
    {
      id: "join",
      name: "signup",
      title: "Join",
      priority: 8,
      destination: "wait",
    },
    {
      id: "help",
      name: "guide",
      title: "Help",
      priority: 1,
      destination: "guide",
    },
  ]);
  const guest = view(s, ctx(""));
  assert.equal(guest.content.theme.weather, "Snow");
  assert.equal(guest.content.next, now + 60000);
  const events = {
    items: ["e1", "e2"].map((id, i) => ({
      id,
      start: now + 100 * i,
      end: now + 100000,
      published: true,
    })),
  };
  const resolve = (data, t = now) =>
    resolveContent(data.content, { ...data, events }, t);
  assert.equal(resolve(guest).event.id, "e2");
  assert.equal(resolve(guest).pinnedEvent.id, "e2");
  assert.equal(resolve(guest, now + 60000).pinnedEvent, undefined);
  assert.equal(resolve(guest, now + 60000).event.id, "e1");
  assert.equal(resolve(guest).news.href, "wait");
  update("gates", { registration: "members" });
  assert.equal(resolve(view(s, ctx(""))).news.href, "guide");
  assert.equal(resolve(view(s, ctx("b"))).news.href, "wait");
  assert.throws(() => validate("wait", { title: "  " }));
  assert.throws(() => validate("wait", { button: "" }));
});
test("UTM field positions stay distinct, exported registration and rejoin track the new campaign", async () => {
  const { s, ctx, update } = await setup();
  const data = {
    core: s,
    events: events.seed(false),
    arena: arena.seed(false),
    gallery: gallery.seed(false),
  };
  update("wait", { campaign: "Default" });
  const signup = (id: string, query: string) =>
    act(
      s,
      ctx(id),
      "lead",
      {
        email: id + "@example.test",
        consent: true,
        signupSource: attribution(query),
        touch: "town",
      },
      {},
    );
  await signup("b", "?utm_source=ig&utm_medium=ad");
  await signup("c", "?utm_source=ig&utm_content=ad");
  const report = metrics(data, ctx());
  assert.deepEqual(report.sources.map((x) => x.label).sort(), [
    "ig · Default · ad · —",
    "ig · Default · — · ad",
  ]);
  await act(s, ctx("b"), "unsubscribe", {}, {});
  update("wait", { campaign: "Second" }, 1);
  await signup("b", "?utm_source=reddit&utm_campaign=Launch");
  const rows = await act(s, ctx(), "export", {}, {});
  assert.equal(rows.length, 2);
  assert.deepEqual(rows[0].slice(5, 7), [
    '["reddit","Launch","",""]',
    "Second",
  ]);
  assert.equal(view(s, ctx("b")).lead, "submitted");
  assert.equal(
    metrics(data, ctx()).sources.find((x) => x.label.startsWith("reddit"))
      .submitted,
    1,
  );
});

test("member gates agree with all 21 feature switches and remain independent of staff roles", async () => {
  const { ctx, update, s } = await setup();
  update("groups", [{ id: "wave", name: "First wave", people: ["b"] }]);
  const keys = Object.keys(defaults("gates"));
  update("gates", Object.fromEntries(keys.map((k) => [k, "wave"])));
  for (const key of keys) {
    assert.equal(view(s, ctx("b")).content.gates[key], true, key);
    for (const user of ["c", ""])
      assert.equal(view(s, ctx(user)).content.gates[key], false, key);
  }
  assert.ok(!ctx("b").can("export") && !ctx("b").can("manage"));
  assert.throws(() => update("groups", [], 1), /in use/);
  const e = events.seed(true),
    arenaState = arena.seed(false),
    g = gallery.seed(true);
  const restricted = ctx("c");
  await assert.rejects(
    events.act(e, restricted, "rsvp", { id: "sample-2" }),
    /closed/,
  );
  await events.act(e, ctx("b"), "rsvp", { id: "sample-2" });
  await events.act(e, ctx("b"), "check", { id: "sample-2", code: "202612" });
  for (const op of [
    "train",
    "analysis",
    "invite",
    "quick",
    "practice",
    "offline",
  ])
    await assert.rejects(
      arena.act(arenaState, restricted, op, { game: "Chess" }),
      /closed/,
    );
  await assert.rejects(
    arena.act(arenaState, restricted, "practice", { game: "Shell Battle" }),
    /closed/,
  );
  for (const op of ["like", "vote", "report"])
    await assert.rejects(
      gallery.act(g, restricted, op, { id: "sample-1" }),
      /closed/,
    );
  await assert.rejects(
    gallery.act(g, restricted, "submit", { category: "Desk" }),
    /closed/,
  );
  for (const op of ["lead", "claim", "equip", "redeem"])
    await assert.rejects(act(s, restricted, op, {}, {}), /unavailable/);
  assert.equal(gallery.view(g, restricted).entries.length, 0);
});
test("hidden modules omit their pins and trial offers and preserve existing entitlements", async () => {
  const { s, ctx, update } = await setup();
  update("pins", { quest: "desk", event: "launch", match: "match1" });
  update("exhibitions", [{ id: "art", art: "sample-3" }]);
  await act(s, ctx(), "trial", { shell: "Ember", days: 3 }, {});
  await act(
    s,
    ctx(),
    "grant",
    { target: "b", shell: "Frost", days: 1, reason: "Demo" },
    {},
  );
  for (const key of ["gallery", "events", "arena", "collection", "waitlist"])
    await act(s, ctx(), "flags", { key, value: "internal" }, {});
  const blocked = view(s, ctx("b"));
  assert.deepEqual(blocked.trials, []);
  for (const key of Object.keys(defaults("gates")))
    assert.equal(blocked.content.gates[key], false, key);
  for (const key of ["event", "quest", "match"])
    assert.ok(!blocked.content.pins[key]);
  assert.deepEqual(blocked.content.exhibitions, []);
  assert.equal(blocked.me.grants[0].shell, "Frost");
  assert.equal(view(s, ctx()).trials.length, 1);
  const pins = view(s, ctx()).content.pins;
  assert.ok("quest" in pins);
  assert.equal(pins.quest, "desk");
});
test("revoking an activated trial cannot make the same offer available twice", async () => {
  const { s, ctx } = await setup();
  await act(
    s,
    ctx(),
    "trial",
    { shell: "Ember", days: 3, mode: "activation" },
    {},
  );
  const { id } = s.trials[0];
  await act(s, ctx("b"), "claim", { id }, {});
  await act(s, ctx(), "revoke", { target: "b", shell: "Ember" }, {});
  assert.equal(view(s, ctx("b")).trials.length, 0);
  assert.equal(view(s, ctx("c")).trials.length, 1);
  await assert.rejects(act(s, ctx("b"), "claim", { id }, {}), /unavailable/);
});

test("Gallery pins precede the artist rotation and stale IDs cannot restore a withdrawn print",()=>{
 const entries=["a","b","c","gone"].map(id=>({id,image:"same",showGallery:true,status:id==="gone"?"rejected":"published"}));
 const data={gallery:{entries,roomOrder:["gone","b","c","a","b"]}};
 const cfg={exhibitions:[{art:"c",placement:"Room",end:31}]};
 assert.deepEqual(resolveContent(cfg,data,30).pictures.map(p=>p.id),["c","b","a"]);
 assert.deepEqual(resolveContent(cfg,data,31).pictures.map(p=>p.id),["b","c","a"]);
});

test("profile funnel uses distinct Discord members, real actions and current subscriptions",async()=>{
 const {s,ctx,update}=await setup();
 s.users.b.discordMember=true;
 s.users.c.discordMember=true;
 s.leads=[{user:"b",status:"confirmed",consent:Date.now()},{user:"c",status:"submitted",consent:Date.now()}];
 const data={core:s,gallery:{entries:[{author:"b",created:Date.now()},{author:"c",sample:true,created:Date.now()}]},events:{items:[{people:[{id:"b",checked:Date.now()}]}]},arena:{cups:[]}};
 update("goals",{excludeStaff:true,excludeSamples:true,period:"All"});
 assert.deepEqual(metrics(data,ctx()).cohort,{profiles:2,discord:2,active:1,joined:1,confirmed:1});
 s.leads[0].status="unsubscribed";
 assert.equal(metrics(data,ctx()).cohort.joined,0);
});
