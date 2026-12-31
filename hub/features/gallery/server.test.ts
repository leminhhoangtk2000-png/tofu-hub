import assert from "node:assert/strict";
import test from "node:test";
import { act, seed, view } from "./server";
import type { Context, Member } from "../contract";
import { period, phase } from "./types";
function actor(
  id: string,
  role: Member["role"] = "member",
  discordMember = false,
): Context {
  const me: Member = {
    id,
    role,
    name: id,
    shell: "Original",
    badges: [],
    discordMember,
  };
  return {
    me: id ? me : null,
    users: { [id]: me },
    demo: true,
    can: (p) =>
      role === "owner" ||
      (p === "stats" && role !== "member") ||
      (role === "moderator" && p === "moderate") ||
      (role === "marketing" && p === "draft"),
    ai: async () => null,
  };
}
const owner = actor("o", "owner"),
  moderator = actor("mod", "moderator"),
  marketing = actor("mk", "marketing"),
  guest = actor(""),
  alice = actor("a"),
  bob = actor("b");
const entry = {
  title: "My cozy setup",
  category: "Desk",
  consent: true,
  url: "https://x.com/example/status/1",
};
function fixture() {
  const c = seed(true).campaigns[0];
  c.kind = "social";
  c.needsUrl = true;
  c.needsImage = false;
  c.visibility = "end";
  return c;
}
test("draft, publish, social entry, review, revision, report and moderation", async () => {
  const s = seed(false);
  const c = fixture();
  const draft = await act(s, marketing, "campaign", {
    ...c,
    id: undefined,
    live: false,
  });
  assert.equal(view(s, guest).campaigns.length, 0);
  await assert.rejects(
    act(s, marketing, "campaign", { ...c, id: draft.id }),
    /access/,
  );
  await act(s, owner, "campaign", { ...c, id: draft.id });
  const body = { ...entry, campaign: draft.id };
  await assert.rejects(act(s, guest, "submit", body), /Sign in/);
  await assert.rejects(
    act(s, alice, "submit", { ...body, url: "javascript:alert(1)" }),
    /HTTPS/,
  );
  await assert.rejects(
    act(s, alice, "submit", { ...body, consent: false }),
    /Confirm/,
  );
  const id = (await act(s, alice, "submit", body)).id;
  assert.equal(view(s, guest).entries.length, 0);
  assert.equal(view(s, marketing).entries.length, 0);
  assert.equal(view(s, moderator).entries[0].status, "pending");
  await assert.rejects(act(s, alice, "review", { id, status: "published" }));
  await act(s, moderator, "review", {
    id,
    status: "changes",
    note: "Fix caption",
  });
  await act(s, alice, "submit", { ...body, id, caption: "Test" });
  await act(s, owner, "review", { id, status: "published", featured: true });
  assert.equal(view(s, guest).entries[0].caption, "Test");
  await act(s, bob, "report", { id, reason: "Example" });
  assert.equal(view(s, guest).entries[0].reports, undefined);
  assert.deepEqual(view(s, moderator).entries[0].reports, ["Example"]);
  await act(s, moderator, "review", { id, status: "rejected", note: "Test" });
  assert.equal(view(s, guest).entries.length, 0);
});
test("likes independent of votes; enforce per-member caps and confidential counts, daily resets", async () => {
  const s = seed(false);
  const c = fixture();
  c.limit = 1;
  c.mode = "daily";
  s.campaigns = [c];
  const first = await act(s, alice, "submit", { ...entry, campaign: c.id });
  const second = await act(s, bob, "submit", { ...entry, campaign: c.id });
  for (const item of [first, second])
    await act(s, owner, "review", { id: item.id, status: "published" });
  await assert.rejects(act(s, alice, "vote", first), /own/);
  await act(s, alice, "like", second);
  await act(s, alice, "vote", second);
  assert.equal(view(s, guest).entries[0].votes, null);
  assert.equal(view(s, guest).entries[0].likes, 1);
  await act(s, alice, "vote", second);
  assert.equal(view(s, owner).entries[0].votes, 0);
  await act(s, moderator, "vote", first);
  await assert.rejects(act(s, moderator, "vote", second), /No votes/);
  const v = s.votes[0];
  await act(s, owner, "invalidate", {
    id: first.id,
    vote: v.id,
    reason: "Review",
  });
  assert.equal(view(s, owner).stats.totalVotes, 0);
  v.day--;
  await act(s, moderator, "vote", second);
  assert.equal(view(s, owner).stats.totalVotes, 1);
  assert.equal(
    period({ ...c, resetHour: 2 }, Date.UTC(2027, 0, 1, 1, 59)) + 1,
    period({ ...c, resetHour: 2 }, Date.UTC(2027, 0, 1, 2, 0)),
  );
});
test("results require review and highest valid score, freeze after publication", async () => {
  const s = seed(true);
  const c = s.campaigns[0];
  const [p, q] = s.entries;
  await act(s, alice, "vote", { id: p.id });
  const result = { id: c.id, winners: [[p.id]] };
  await assert.rejects(act(s, owner, "awards", result));
  c.ends = c.voteUntil = Date.now() - 1;
  await assert.rejects(act(s, bob, "vote", { id: q.id }));
  await assert.rejects(
    act(s, owner, "awards", { ...result, winners: [[q.id]] }),
  );
  await act(s, owner, "awards", result);
  assert.equal(phase(c), "Results");
  assert.deepEqual(view(s, guest).campaigns[0].awards[0].winners, [p.id]);
  await assert.rejects(act(s, owner, "campaign", c));
});

test("image input validation, Discord gate and frozen rules", async () => {
  const s = seed(false);
  const c = { ...fixture(), discord: true };
  s.campaigns.push(c);
  const submitted = { ...entry, campaign: c.id };
  await assert.rejects(
    act(s, alice, "submit", {
      ...entry,
      image: "data:image/svg+xml;base64,dGVzdA==",
    }),
    /JPEG/,
  );
  await assert.rejects(
    act(s, alice, "submit", {
      ...entry,
      image: "data:image/jpeg;base64,dGVzdA==",
    }),
    /still JPG/,
  );
  await assert.rejects(act(s, alice, "submit", submitted), /Link Discord/);
  const member = actor("z", "member", true);
  await act(s, member, "submit", submitted);
  await assert.rejects(act(s, member, "submit", submitted), /One entry/);
  await assert.rejects(
    act(s, owner, "campaign", { ...c, discord: false }),
    /lock/,
  );
});
test("Mixed awards are atomic, ties are selectable, and Discord eligibility is checked at publication", async () => {
  const s = seed(false),
    camp = fixture();
  camp.discord = true;
  camp.awards.push({
    name: "Jury",
    method: "admin",
    count: 1,
    prize: "Badge",
    winners: [],
  });
  s.campaigns.push(camp);
  const members = ["one", "two", "three"].map((id) =>
    actor(id, "member", true),
  );
  const host = actor("host", "owner");
  const ids: string[] = [];
  for (const member of members) {
    Object.assign(host.users, member.users);
    const p = await act(s, member, "submit", {
      ...entry,
      title: member.me.name,
      campaign: camp.id,
    });
    await act(s, host, "review", { id: p.id, status: "published" });
    ids.push(p.id);
  }
  await act(s, alice, "vote", { id: ids[0] });
  await act(s, bob, "vote", { id: ids[1] });
  camp.ends = camp.voteUntil = Date.now() - 1;
  const winners = [[ids[1]], [ids[2]]];
  const publish = () => act(s, host, "awards", { id: camp.id, winners });
  host.users.three.discordMember = false;
  await assert.rejects(publish(), /Discord/);
  assert.deepEqual(
    camp.awards.map((a) => a.winners),
    [[], []],
  );
  host.users.three.discordMember = true;
  host.users.two.blocked = true;
  await assert.rejects(publish(), /suspended/);
  host.users.two.blocked = false;
  await publish();
  assert.deepEqual(
    view(s, guest).campaigns[0].awards.map((a) => a.winners),
    winners,
  );
  await assert.rejects(publish());
});
test("A lost response can be reconciled privately, even after moderation and revision", async () => {
  const s = seed(false);
  const { id: campaign } = await act(s, owner, "campaign", {
    ...fixture(),
    id: undefined,
    live: true,
  });
  const submissionKey = "11111111-1111-4111-8111-111111111111";
  const body = { ...entry, campaign, submissionKey };
  const lookup = (user: Context) => act(s, user, "receipt", { submissionKey });
  assert.equal((await lookup(alice)).id, "");
  const { id } = await act(s, alice, "submit", body);
  assert.equal((await lookup(bob)).id, "");
  assert.equal((await lookup(alice)).id, id);
  assert.equal((await act(s, alice, "submit", body)).id, id);
  assert.equal(s.entries.length, 1);
  await act(s, moderator, "review", {
    id,
    status: "changes",
    note: "Add a story",
  });
  await act(s, alice, "submit", body);
  assert.equal(s.entries[0].status, "changes");
  const revised = {
    ...body,
    id,
    submissionKey: "22222222-2222-4222-8222-222222222222",
    caption: "Morning light",
  };
  await assert.rejects(act(s, bob, "submit", revised));
  assert.equal((await act(s, alice, "submit", revised)).id, id);
  assert.equal(s.entries.length, 1);
  assert.equal(s.entries[0].status, "pending");
  assert.ok(!s.entries[0].note);
  assert.equal((await lookup(alice)).id, id);
  await act(s, owner, "review", { id, status: "published" });
  for (const who of [guest, alice, moderator])
    assert.ok(!JSON.stringify(view(s, who)).includes(submissionKey));
});
test("A ballot requests a choice for one voting period. Retrying never flips it", async () => {
  const s = seed(true),
    c = s.campaigns[0];
  c.mode = "daily";
  const b = {
    id: s.entries[0].id,
    cast: true,
    day: period(c),
    change: c.voteChange,
  };
  await assert.rejects(
    act(s, alice, "vote", { ...b, day: b.day - 1 }),
    /period/,
  );
  await assert.rejects(act(s, alice, "vote", { ...b, change: false }), /rules/);
  for (const cast of [true, true, false, false]) {
    await act(s, alice, "vote", { ...b, cast });
    assert.equal(s.votes.length, Number(cast));
    assert.equal(view(s, alice).entries.find((e) => e.id === b.id).voted, cast);
  }
  c.voteChange = false;
  await act(s, alice, "vote", { ...b, change: false });
  await assert.rejects(
    act(s, alice, "vote", { ...b, cast: false, change: false }),
    /unavailable/,
  );
  assert.equal(s.votes.length, 1);
});
test("Private album survives a snapshot, deduplicates and leaves a removable blank after withdrawal", async () => {
  const s = seed(true);
  const id = s.entries[0].id;
  await assert.rejects(act(s, guest, "clip", { id }));
  await act(s, alice, "clip", { id });
  await act(s, alice, "clip", { id });
  const saved = JSON.parse(JSON.stringify(s));
  const list = view(saved, alice).album;
  assert.equal(list.length, 1);
  assert.equal(list[0].id, id);
  assert.deepEqual(view(saved, bob).album, []);
  assert.deepEqual(view(saved, owner).album, []);
  await act(saved, bob, "unclip", { key: list[0].key });
  assert.deepEqual(view(saved, alice).album, list);
  saved.entries[0].status = "rejected";
  await assert.rejects(act(saved, bob, "clip", { id }));
  assert.deepEqual(view(saved, alice).album, [{ key: list[0].key, id: "" }]);
  await act(saved, alice, "unclip", { key: list[0].key });
  assert.deepEqual(view(saved, alice).album, []);
});

import { questTrail } from "./questTrail";
test("A host can publish a linear quest trail but cannot create loops or competing public successors", async () => {
  const s = seed(false),
    q = { ...fixture(), id: undefined };
  const a = await act(s, owner, "campaign", q);
  const b = await act(s, owner, "campaign", { ...q, follows: a.id });
  await assert.rejects(
    act(s, owner, "campaign", { ...q, id: a.id, follows: b.id }),
    /loop/,
  );
  await assert.rejects(
    act(s, owner, "campaign", { ...q, follows: a.id }),
    /next stop/,
  );
  await assert.rejects(
    act(s, owner, "campaign", { ...q, follows: b.id, stampsNeeded: 2 }),
    /Invalid number/,
  );
  await assert.rejects(
    act(s, owner, "campaign", { ...q, id: a.id, live: false }),
    /Unlink/,
  );
  const data = view(s, guest);
  assert.deepEqual(
    questTrail(data.campaigns, data.entries, b.id).map((x) => x.quest.id),
    [a.id, b.id],
  );
});
test("Only my approved, non-sample entries sew a continuous path. Re-review removes downstream stitching", async () => {
  const s = seed(false),
    q = { ...fixture(), id: undefined };
  const a = await act(s, owner, "campaign", q);
  const b = await act(s, owner, "campaign", { ...q, follows: a.id });
  const first = await act(s, alice, "submit", { ...entry, campaign: a.id });
  s.entries.find((e) => e.id === first.id)!.created -= 4000;
  const second = await act(s, alice, "submit", { ...entry, campaign: b.id });
  const path = (ctx: Context) => {
    const { campaigns, entries } = view(s, ctx);
    return questTrail(
      campaigns,
      [
        ...entries,
        { campaign: a.id, status: "published", mine: true, sample: true },
      ],
      b.id,
    ).map((x) => x.stitched);
  };
  await act(s, owner, "review", { id: second.id, status: "published" });
  assert.deepEqual(path(alice), [false, false]);
  await act(s, owner, "review", { id: first.id, status: "published" });
  assert.deepEqual(path(alice), [true, true]);
  assert.deepEqual(path(bob), [false, false]);
  await assert.rejects(
    act(s, owner, "campaign", { ...q, id: b.id, follows: "" }),
    /trail rules/,
  );
  await act(s, moderator, "review", {
    id: first.id,
    status: "changes",
    note: "Please revise",
  });
  assert.deepEqual(path(alice), [false, false]);
});

test("artist cart groups only published Gallery prints by account, never by a matching name or sample author",()=>{
 const s=seed(true);
 const model=s.entries[0];
 s.entries=["photo","sibling","twin","review","hidden","sample","link"].map((id,i)=>({
 ...model,id,author:i===2?"second-private-key":"first-private-key",sample:i===5,
 campaign:i===4?"missing":"",image:i===6?"":"/a.webp",status:i===3?"pending":"published",
 }));
 const user={...alice.me!,name:"Artist"};
 const users={"first-private-key":user,"second-private-key":user};
 for(const base of [guest,owner]){
 const result=view(s,{...base,users});
 assert.deepEqual(result.artistLinks,{photo:["sibling"],sibling:["photo"],twin:[]});
 assert.doesNotMatch(JSON.stringify(result.artistLinks),/private-key/);
 }
 s.entries[1].status="rejected";
 assert.deepEqual(view(s,{...guest,users}).artistLinks.photo,[]);
});

test("Gallery puts a featured print first and rotates artists using publication time and account, never display name",()=>{
 const s=seed(true);
 const original=s.entries[0];
 s.entries=["new","hero","second","late","draft","link"].map((id,i)=>({
 ...original,id,author:i===2||i===3?"other-secret":"artist-secret",sample:false,
 campaign:"",image:i===5?"":"/a.webp",status:i===4?"pending":"published",
 featured:i===1,created:100-i,publishedAt:i===3?500:100-i,
 }));
 const result=view(s,owner);
 assert.deepEqual(result.roomOrder,["hero","late","new","second"]);
 assert.doesNotMatch(JSON.stringify(result.roomOrder),/secret/);
 s.entries[1].status="rejected";
 assert.deepEqual(view(s,guest).roomOrder,["late","new","second"]);
});
