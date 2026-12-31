import { test } from "node:test";
import assert from "node:assert/strict";
import { act, view, seed, tick, discordReady } from "./server";
import type { Context, Member } from "../contract";
function context() {
  const m = (name: string): Member => ({
    id: name,
    name,
    role: "member",
    shell: "Original",
    badges: [],
  });
  const users = { a: m("a"), b: m("b"), host: m("host") };
  const ctx = (me: Member): Context => ({
    me,
    users,
    can: () => me === users.host,
    demo: false,
    ai: async () => null,
  });
  return { a: ctx(users.a), b: ctx(users.b), host: ctx(users.host) };
}
function data() {
  const start = Date.now() - 1000;
  return {
    title: "Live",
    place: "Discord",
    url: "https://example.com/room",
    start,
    end: start + 3600000,
    capacity: 1,
    published: true,
    remind: 60,
    checkIn: true,
    badge: "Pioneer meetup",
    description: "Private event",
  };
}
test("Capacity, guest privacy, attendance and award review", async () => {
  const s = seed(false),
    { a, b, host } = context();
  await assert.rejects(act(s, a, "save", data()));
  const { id } = await act(s, host, "save", data());
  await act(s, a, "rsvp", { id });
  await act(s, a, "rsvp", { id });
  await assert.rejects(act(s, b, "rsvp", { id }));
  await act(s, a, "withdraw", { id });
  await act(s, b, "rsvp", { id });
  await act(s, host, "code", { id });
  const { code } = view(s, host).items[0];
  assert.ok(code);
  assert.equal(view(s, a).items[0].code, undefined);
  assert.equal(view(s, a).items[0].url, undefined);
  assert.equal(view(s, a).items[0].participants, undefined);
  await assert.rejects(act(s, b, "check", { id, code: "xyz" }));
  await act(s, b, "check", { id, code });
  assert.equal(view(s, host).items[0].participants[0].eligible, false);
  await assert.rejects(act(s, b, "verify", { id, member: "b" }));
  b.me!.discordMember = true;
  await act(s, host, "verify", { id, member: "b" });
  assert.deepEqual(b.me?.badges, ["Pioneer meetup"]);
  assert.equal(view(s, host).items[0].participants[0].eligible, true);
});
test("Discord outbox claims jobs before dispatch, edits existing records and suppresses duplicate sends", async () => {
  const s = seed(false),
    { host } = context();
  const d = {
    ...data(),
    sync: true,
    start: Date.now() + 7200000,
    end: Date.now() + 10800000,
  };
  const { id } = await act(s, host, "save", d);
  const execute = () => tick(async (fn) => fn(s));
  const before = process.env,
    real = globalThis.fetch;
  const calls: string[] = [];
  const fakeID = "123456789012345678";
  try {
    globalThis.fetch = async (url, opt) => {
      assert.ok(s.items[0].jobs.some((j) => j.status === "sending"));
      calls.push(opt!.method + " " + String(url));
      return Response.json({ id: fakeID });
    };
    process.env = {
      NODE_ENV: "test",
      HUB_DEMO: "0",
      HUB_PUBLIC_URL: "https://example.com",
      TOFU_DISCORD_GUILD_ID: fakeID,
      TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID: fakeID,
      TOFU_DISCORD_BOT_TOKEN: "test",
    };
    await execute();
    assert.equal(calls.length, 0);
    process.env.HUB_DISCORD_SEND = "1";
    await execute();
    await execute();
    await execute();
    assert.equal(calls.length, 2);
    assert.equal(
      s.items[0].jobs.filter((j) => j.status === "waiting").length,
      1,
    );
    await act(s, host, "save", { id, ...d, title: "Edit" });
    await execute();
    await execute();
    assert.match(calls[2], /^PATCH /);
    assert.match(calls[3], /^PATCH /);
    await act(s, host, "cancel", { id });
    await execute();
    await execute();
    assert.equal(
      s.items[0].jobs.filter((j) => j.status === "waiting").length,
      0,
    );
  } finally {
    globalThis.fetch = real;
    process.env = before;
  }
});

test("Open event attendance and Discord reward eligibility are independent", async () => {
  const { host, a } = context(),
    s = seed(false);
  const { id } = await act(s, host, "save", data());
  await act(s, a, "rsvp", { id });
  await act(s, host, "verify", { id, member: "a" });
  const eligible = () => view(s, host).items[0].participants![0].eligible;
  assert.ok(view(s, a).items[0].mine?.verified);
  assert.equal(eligible(), false);
  a.me!.discordMember = true;
  assert.equal(eligible(), true);
  Object.assign(a.me!, { blocked: true });
  assert.equal(eligible(), false);
  Object.assign(a.me!, { blocked: false });
  await act(s, host, "cancel", { id });
  assert.equal(eligible(), false);
});

test("Uncertain Discord sends cannot be retried blindly, while explicit refusal can be retried once", async () => {
  const before = process.env,
    real = globalThis.fetch;
  const fake = "123456789012345678";
  let deliveries = 0;
  try {
    process.env = {
      NODE_ENV: "test",
      HUB_DEMO: "0",
      HUB_DISCORD_SEND: "1",
      HUB_PUBLIC_URL: "https://example.test",
      TOFU_DISCORD_GUILD_ID: fake,
      TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID: fake,
      TOFU_DISCORD_BOT_TOKEN: "fixture",
    };
    assert.equal(discordReady(), true);
    process.env.TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID = "invalid";
    assert.equal(discordReady(), false);
    process.env.TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID = fake;
    process.env.HUB_DEMO = "1";
    assert.equal(discordReady(), false);
    process.env.HUB_DEMO = "0";
    const { host, a } = context();
    for (const uncertain of [true, false]) {
      const s = seed(false);
      const { id } = await act(s, host, "save", {
        ...data(),
        sync: true,
        remind: 0,
      });
      const execute = () => tick(async (fn) => fn(s));
      const initial = deliveries;
      globalThis.fetch = async () => {
        deliveries++;
        if (uncertain) throw Error("connection lost");
        return new Response(null, { status: 403 });
      };
      await execute();
      const job = s.items[0].jobs.find((j) => j.kind === "announcement");
      assert.equal(job.status, uncertain ? "unknown" : "failed");
      await execute();
      assert.equal(deliveries, initial + 1);
      const args = { id, job: job.id };
      await assert.rejects(act(s, a, "retry", args));
      if (uncertain) {
        await assert.rejects(act(s, host, "retry", args));
        continue;
      }
      await act(s, host, "retry", args);
      globalThis.fetch = async () => {
        deliveries++;
        return Response.json({ id: fake });
      };
      await execute();
      await execute();
      assert.equal(job.status, "sent");
      assert.equal(deliveries, initial + 2);
    }
  } finally {
    globalThis.fetch = real;
    process.env = before;
  }
});

import { stopAt } from "./program";
test("Gallery Walk enforces five different visible stops, preserves timing and drops removed works", async () => {
  const s = seed(false),
    { a, b, host } = context(),
    catalogue = {
      art: Array.from({ length: 5 }, (_, i) => ({
        id: "a" + i,
        name: "Art " + i,
      })),
      cups: [],
    };
  a.catalogue = b.catalogue = host.catalogue = catalogue;
  const input = {
    ...data(),
    programType: "walk",
    art0: "a0",
    art1: "a1",
    art2: "a2",
    art3: "a3",
    art4: "a4",
  };
  await assert.rejects(act(s, host, "save", { ...input, art1: "a0" }));
  await assert.rejects(act(s, host, "save", { ...input, art1: "hidden" }));
  const { id } = await act(s, host, "save", input);
  assert.equal(view(s, b).items[0].program.stops, undefined);
  await act(s, a, "rsvp", { id });
  assert.deepEqual(view(s, a).items[0].program.stops, [
    "a0",
    "a1",
    "a2",
    "a3",
    "a4",
  ]);
  await assert.rejects(
    act(s, host, "save", { ...input, id, programType: "standard" }),
    /locked/,
  );
  catalogue.art.splice(2, 1);
  assert.deepEqual(view(s, a).items[0].program.stops, [
    "a0",
    "a1",
    null,
    "a3",
    "a4",
  ]);
  assert.equal(stopAt(10, 110, 50, 5), 2);
  assert.equal(stopAt(10, 110, 109, 5), 4);
  await act(s, host, "cancel", { id });
  assert.equal(view(s, a).items[0].program.stops, undefined);
  await assert.rejects(act(s, a, "join", { id, activity: true }));
});
test("Watch Party requires a real Cup and a reservation, joining does not grant attendance", async () => {
  const s = seed(false),
    { a, host } = context(),
    catalogue = { art: [], cups: [{ id: "spring", name: "Spring Cup" }] };
  a.catalogue = host.catalogue = catalogue;
  const input = { ...data(), programType: "watch", cup: "spring" };
  await assert.rejects(act(s, host, "save", { ...input, cup: "exhibition" }));
  const { id } = await act(s, host, "save", input);
  await assert.rejects(act(s, a, "join", { id, activity: true }));
  await act(s, a, "rsvp", { id });
  await act(s, a, "join", { id, activity: true });
  assert.equal(view(s, a).items[0].mine.verified, undefined);
  assert.equal(view(s, a).items[0].mine.checked, undefined);
  catalogue.cups.length = 0;
  await assert.rejects(
    act(s, a, "join", { id, activity: true }),
    /no longer available/,
  );
});

test("Hunt needs a live reservation, open rooms and ordered stamps. A postcard never awards a badge or attendance", async () => {
  const { a, b, host } = context(),
    s = seed(false);
  const form = { ...data(), programType: "hunt", capacity: 2 };
  await assert.rejects(act(s, host, "save", form), /Quest House/);
  a.catalogue =
    b.catalogue =
    host.catalogue =
      { art: [], cups: [], hunt: true };
  const { id } = await act(s, host, "save", form);
  const hit = (step: number, pick: number) =>
    act(s, a, "stamp", { id, step, pick });
  await assert.rejects(hit(0, 1), /RSVP/);
  await act(s, a, "rsvp", { id });
  await act(s, b, "rsvp", { id });
  await assert.rejects(hit(1, 2), /in order/);
  await assert.rejects(hit(0, 2), /another/);
  await hit(0, 1);
  await hit(0, 1);
  assert.equal(view(s, a).items[0].mine.stamps, 1);
  a.catalogue.hunt = false;
  await assert.rejects(hit(1, 2), /closed/);
  a.catalogue.hunt = true;
  await hit(1, 2);
  await hit(2, 0);
  const card = view(s, a).items[0].mine.postcard;
  assert.ok(card);
  await hit(2, 0);
  assert.equal(view(s, a).items[0].mine.postcard, card);
  assert.equal(view(s, b).items[0].mine.postcard, undefined);
  assert.equal(view(s, a).items[0].mine.checked, undefined);
  assert.equal(view(s, a).items[0].mine.verified, undefined);
  assert.deepEqual(a.me.badges, []);
  s.items[0].end = Date.now() - 1;
  await assert.rejects(hit(2, 0), /ended/);
  assert.equal(view(s, a).items[0].mine.postcard, card);
});
test("Hunt respects membership, cancellation and reservation withdrawal", async () => {
  const { a, host } = context(),
    s = seed(false);
  a.catalogue = host.catalogue = { art: [], cups: [], hunt: true };
  const { id } = await act(s, host, "save", {
    ...data(),
    programType: "hunt",
    discord: true,
  });
  a.me.discordMember = true;
  await act(s, a, "rsvp", { id });
  const hit = () => act(s, a, "stamp", { id, step: 0, pick: 1 });
  a.me.discordMember = false;
  await assert.rejects(hit(), /Discord/);
  a.me.discordMember = true;
  await hit();
  await act(s, a, "withdraw", { id });
  await act(s, a, "rsvp", { id });
  assert.equal(view(s, a).items[0].mine.stamps, undefined);
  await act(s, host, "cancel", { id });
  await assert.rejects(hit(), /cancelled/);
});

test("AMA letters stay private until selection. Only one mic and reviewed answers persist", async () => {
  const { host, a, b } = context(),
    s = seed(false);
  const { id } = await act(s, host, "save", {
    ...data(),
    capacity: 2,
    programType: "ama",
  });
  const ask = (c: Context, text: string) => act(s, c, "ask", { id, text });
  await assert.rejects(ask(a, "test"), /RSVP/);
  await act(s, a, "rsvp", { id });
  await act(s, b, "rsvp", { id });
  await assert.rejects(ask(a, "  "), /Enter/);
  await assert.rejects(ask(a, "x".repeat(141)), /Enter/);
  await ask(a, "Private letter A");
  await ask(b, "Private letter B");
  await assert.rejects(ask(a, "duplicate"), /already/);
  const read = (c: Context) => view(s, c).items[0].ama;
  const mod = { ...b, can: (k: string) => k === "moderate" };
  assert.equal(
    JSON.stringify(view(s, mod)).includes("Private letter A"),
    false,
  );
  assert.equal(read(a).queue, undefined);
  assert.equal(read(a).mine.text, "Private letter A");
  const key = read(a).mine.key,
    second = read(b).mine.key;
  const select = { id, key, state: "waiting", action: "select" };
  await assert.rejects(act(s, mod, "hostLetter", select), /Host/);
  await act(s, host, "hostLetter", select);
  assert.equal(read(b).current.text, "Private letter A");
  assert.equal("id" in read(b).current, false);
  assert.equal(read(b).book.length, 0);
  const outsider = { ...a, me: null };
  assert.equal(read(outsider), undefined);
  await assert.rejects(
    act(s, host, "hostLetter", { ...select, key: second }),
    /current/,
  );
  await assert.rejects(
    act(s, host, "hostLetter", { ...select, action: "remove" }),
    /changed/,
  );
  const reply = {
    id,
    key,
    state: "mic",
    action: "reply",
    answer: "Here is our reply.",
  };
  await assert.rejects(
    act(s, host, "hostLetter", { ...reply, answer: "a".repeat(281) }),
    /Enter/,
  );
  await act(s, host, "hostLetter", reply);
  assert.equal(read(b).current, undefined);
  assert.equal(read(b).book[0].answer, reply.answer);
  await assert.rejects(act(s, host, "hostLetter", reply), /changed/);
  await act(s, host, "hostLetter", { ...select, key: second });
  s.items[0].end = Date.now() - 1;
  assert.equal(read(a).current, undefined);
  assert.equal(read(a).book.length, 1);
  assert.equal(read(outsider), undefined);
  await assert.rejects(
    act(s, host, "hostLetter", { ...reply, key: second }),
    /unavailable/,
  );
  await act(s, host, "hostLetter", {
    id,
    key,
    state: "answered",
    action: "remove",
  });
  assert.equal(read(b).book.length, 0);
  assert.equal(read(a).mine, undefined);
});
test("AMA drops ineligible speakers and withdrawn tickets without duplicating the mic", async () => {
  const { host, a, b } = context(),
    s = seed(false);
  const { id } = await act(s, host, "save", {
    ...data(),
    capacity: 2,
    programType: "ama",
    discord: true,
  });
  for (const c of [a, b]) {
    c.me.discordMember = true;
    await act(s, c, "rsvp", { id });
    await act(s, c, "ask", { id, text: "Question " + c.me.name });
  }
  const read = (c: Context) => view(s, c).items[0].ama;
  const pick = (guest: Context) =>
    act(s, host, "hostLetter", {
      id,
      key: read(guest).mine.key,
      state: "waiting",
      action: "select",
    });
  await pick(a);
  a.me.discordMember = false;
  assert.equal(read(a), undefined);
  assert.equal(read(b).current, undefined);
  await pick(b);
  a.me.discordMember = true;
  assert.equal(read(host).queue.filter((x) => x.state === "mic").length, 1);
  assert.equal(read(a).mine.state, "waiting");
  assert.equal(read(a).current.text, "Question b");
  await act(s, b, "withdraw", { id });
  assert.equal(read(a).current, undefined);
  assert.equal(read(b), undefined);
  await act(s, host, "cancel", { id });
  assert.equal(read(host), undefined);
  await assert.rejects(act(s, a, "ask", { id, text: "new" }), /cancelled/);
});

test("Past-event postcards need host approval for the exact print and can be withdrawn independently",async()=>{
 const {a,host}=context(),s=seed(false);
 const art={id:"print",name:"Drawing",image:"/one.webp"};
 host.catalogue=a.catalogue={art:[art],cups:[]};
 const {id}=await act(s,host,"save",{...data(),recap:"After the show"});
 const card={id,art:art.id,image:art.image,quote:"A lovely evening",approved:true};
 assert.equal(view(s,a).items[0].recap,"");
 await assert.rejects(act(s,host,"keepsake",card),/finished/);
 s.items[0].end=Date.now()-1;
 await assert.rejects(act(s,a,"keepsake",card),/manager/);
 await assert.rejects(act(s,host,"keepsake",{...card,approved:false}),/permission/);
 await assert.rejects(act(s,host,"keepsake",{...card,image:"/other.webp"}),/available/);
 await act(s,host,"keepsake",card);
 assert.deepEqual(view(s,a).items[0].keepsake,{art:"print",image:art.image,quote:card.quote});
 art.image="/two.webp";
 assert.equal(view(s,a).items[0].keepsake,undefined);
 a.catalogue.art=[];
 assert.ok(!JSON.stringify(view(s,a)).includes(card.quote));
 await act(s,host,"keepsake",{id,remove:true});
 assert.equal(view(s,host).items[0].hasKeepsake,false);
 assert.equal(view(s,a).items[0].recap,"After the show");
});

test("Focus Friday only admits current reservations and shuts down on cancellation",async()=>{
 const {a,b,host}=context(),s=seed(false);
 const {id}=await act(s,host,"save",{...data(),programType:"focus"});
 await act(s,a,"rsvp",{id});
 assert.equal(view(s,b).items[0].program.stops,undefined);
 assert.deepEqual(view(s,a).items[0].program.stops,["sand"]);
 await act(s,a,"join",{id,activity:true});
 assert.equal(view(s,a).items[0].mine.verified,undefined);
 await act(s,host,"cancel",{id});
 assert.equal(view(s,a).items[0].program.stops,undefined);
 await assert.rejects(act(s,a,"join",{id,activity:true}));
});

test("Sketch Jam requires a published creative brief covering the event and revokes the route when it disappears",async()=>{
 const {a,b,host}=context(),s=seed(false);
 const form={...data(),programType:"jam",quest:"rain"};
 const quest={id:"rain",name:"Rain gear",starts:form.start-60000,ends:form.end+60000};
 const catalogue={art:[],cups:[],quests:[quest]};
 a.catalogue=b.catalogue=host.catalogue=catalogue;
 await assert.rejects(act(s,host,"save",{...form,quest:"private"}),/creative Shell/);
 await assert.rejects(act(s,host,"save",{...form,end:quest.ends+20000}),/submission window/);
 const {id}=await act(s,host,"save",form);
 await act(s,a,"rsvp",{id});
 assert.equal(view(s,b).items[0].program.stops,undefined);
 assert.deepEqual(view(s,a).items[0].program.stops,["rain"]);
 await act(s,a,"join",{id,activity:true});
 assert.equal(view(s,a).items[0].mine.verified,undefined);
 catalogue.quests.length=0;
 assert.deepEqual(view(s,a).items[0].program.stops,[null]);
 await assert.rejects(act(s,a,"join",{id,activity:true}),/no longer available/);
});

function wheelData() {
  return {
    ...data(),
    capacity: 3,
    programType: "wheel",
    ...Object.fromEntries(
      Array.from({ length: 6 }, (_, i) => [
        "prompt" + i,
        "Draw shell " + (i + 1),
      ]),
    ),
  };
}
test("Challenge wheel validates all six prompts, locks the route and excludes non-ticket holders", async () => {
  const s = seed(false),
    { a, b, host } = context();
  for (const prompt3 of ["", "  dRAW   shell 1 ", "x".repeat(49), 42])
    await assert.rejects(act(s, host, "save", { ...wheelData(), prompt3 }));
  const { id } = await act(s, host, "save", wheelData());
  await act(s, a, "rsvp", { id });
  await assert.rejects(
    act(s, host, "save", { ...wheelData(), id, prompt1: "Changed" }),
    /locked/,
  );
  assert.equal(view(s, b).items[0].program.stops, undefined);
  assert.equal(view(s, b).items[0].wheel, undefined);
  await assert.rejects(act(s, b, "wheelChoice", { id, pick: 1 }));
  for (const pick of ["2", -1, 6, 3.5, undefined])
    await assert.rejects(act(s, a, "wheelChoice", { id, pick }));
  await act(s, a, "wheelChoice", { id, pick: 1 });
  await act(s, a, "wheelChoice", { id, pick: 2 });
  assert.equal(view(s, a).items[0].wheel.choice, 2);
  assert.deepEqual(view(s, host).items[0].wheel.counts, [0, 0, 1, 0, 0, 0]);
  await act(s, a, "wheelChoice", { id, pick: null });
  assert.equal(view(s, a).items[0].wheel.choice, undefined);
  assert.ok(view(s, host).items[0].wheel.counts.every((n) => !n));
});
test("Prompt totals stay private until the host publishes a current leader, even after reload", async () => {
  const s = seed(false),
    { a, b, host } = context();
  const { id } = await act(s, host, "save", wheelData());
  for (const c of [a, b]) await act(s, c, "rsvp", { id });
  await act(s, a, "wheelChoice", { id, pick: 1 });
  const old = view(s, host).items[0].wheel.counts;
  await assert.rejects(act(s, a, "publishWheel", { id, pick: 1, counts: old }));
  await act(s, b, "wheelChoice", { id, pick: 4 });
  assert.equal(view(s, b).items[0].wheel.counts, undefined);
  assert.equal(view(s, b).items[0].wheel.choice, 4);
  await assert.rejects(
    act(s, host, "publishWheel", { id, pick: 1, counts: old }),
    /changed/,
  );
  const counts = view(s, host).items[0].wheel.counts;
  await assert.rejects(
    act(s, host, "publishWheel", { id, pick: 0, counts }),
    /leading/,
  );
  await act(s, host, "publishWheel", { id, pick: 4, counts });
  await assert.rejects(act(s, a, "wheelChoice", { id, pick: 5 }));
  await assert.rejects(act(s, host, "publishWheel", { id, pick: 1, counts }));
  const saved = JSON.parse(JSON.stringify(s));
  await act(saved, a, "withdraw", { id });
  assert.equal(view(saved, a).items[0].wheel, undefined);
  assert.equal(Object.hasOwn(view(saved, a).items[0], "decision"), false);
  saved.items[0].end = Date.now() - 1;
  const recap = view(saved, b).items[0];
  assert.equal(recap.wheel.decision.pick, 4);
  assert.deepEqual(recap.wheel.decision.counts, [0, 1, 0, 0, 1, 0]);
  assert.equal(recap.wheel.recap, "Draw shell 5");
  assert.equal(recap.program.stops, undefined);
  assert.ok(!recap.mine.checked && !recap.mine.verified && !b.me.badges.length);
});
test("A cancelled or ineligible ticket loses its choice. Hosts can skip even an empty round", async () => {
  const s = seed(false),
    { a, b, host } = context();
  a.me.discordMember = true;
  b.me.discordMember = true;
  const { id } = await act(s, host, "save", { ...wheelData(), discord: true });
  for (const c of [a, b]) {
    await act(s, c, "rsvp", { id });
    await act(s, c, "wheelChoice", { id, pick: 3 });
  }
  await act(s, a, "withdraw", { id });
  b.me.discordMember = false;
  assert.equal(view(s, b).items[0].wheel, undefined);
  await assert.rejects(act(s, b, "wheelChoice", { id, pick: 1 }));
  const counts = view(s, host).items[0].wheel.counts;
  assert.deepEqual(counts, [0, 0, 0, 0, 0, 0]);
  await assert.rejects(act(s, host, "publishWheel", { id, pick: 1, counts }));
  await act(s, host, "publishWheel", { id, pick: null, counts });
  assert.equal(view(s, host).items[0].wheel.decision.pick, null);
  await act(s, host, "cancel", { id });
  assert.equal(view(s, host).items[0].wheel, undefined);
});
test("The wheel stays closed before start and after expiry, even to a host", async () => {
  const s = seed(false),
    { a, host } = context();
  const { id } = await act(s, host, "save", {
    ...wheelData(),
    start: Date.now() + 600000,
  });
  await act(s, a, "rsvp", { id });
  for (const phase of ["before", "after"]) {
    if (phase === "after") {
      s.items[0].start = Date.now() - 120000;
      s.items[0].end = Date.now() - 1000;
    }
    assert.equal(view(s, a).items[0].program.stops, undefined);
    await assert.rejects(act(s, a, "wheelChoice", { id, pick: 2 }));
    await assert.rejects(
      act(s, host, "publishWheel", {
        id,
        pick: null,
        counts: [0, 0, 0, 0, 0, 0],
      }),
    );
  }
});
