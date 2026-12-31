import { test } from "node:test";
import assert from "node:assert/strict";
import { initial, context, act, view } from "./core";
test("verified ownership, roles, one code redeemed once, no email in counts", async () => {
  const s = initial(true);
  const call = (id: string, op: string, b: any = {}) =>
    act(s, context(s, id, true), op, b, { id, localAdmin: id === "a" });
  await call("a", "profile", { name: "A" });
  await call("b", "profile", { name: "B", localAdmin: true });
  await assert.rejects(() => call("b", "codes", { count: 1, shell: "Ember" }));
  const [code] = await call("a", "codes", { count: 1, shell: "Ember" });
  await call("b", "redeem", { code });
  await assert.rejects(() => call("a", "redeem", { code }));
  await call("b", "equip", { shell: "Ember" });
  assert.equal(s.users.b.shell, "Ember");
  await call("b", "lead", { consent: true, email: "abc@example.test" });
  assert.equal(view(s, context(s, "b", true)).lead, "submitted");
  assert.ok(!JSON.stringify(view(s, context(s, "a", true))).includes("abc@"));
  await assert.rejects(() => call("b", "export"));
  assert.deepEqual((await call("a", "export"))[0].slice(-3), [1, "", "unsynced"]);
  await call("b", "unsubscribe");
  const row = (await call("a", "export"))[0];
  assert.equal(row[3], "unsubscribed");
  assert.ok(Date.parse(row[9]));
  assert.equal(row[10], "unsynced");
});
test("trial expires, membership access scoped to Pioneer", async () => {
  const s = initial(true);
  for (const id of ["a", "b"])
    await act(
      s,
      context(s, id, true),
      "profile",
      { name: id },
      { id, localAdmin: id === "a" },
    );
  const a = context(s, "a", true),
    b = context(s, "b", true);
  await act(s, a, "trial", { shell: "Bubble", days: 1 }, {});
  await act(s, b, "claim", { id: s.trials[0].id }, {});
  await act(s, b, "equip", { shell: "Bubble" }, {});
  s.users.b.grants[0].expires = 1;
  context(s, "b", true);
  assert.equal(s.users.b.shell, "Original");
  await act(s, a, "flags", { key: "arena", value: "beta" }, {});
  assert.equal(!!view(s, b).flags.arena, false);
  await act(s, a, "access", { target: "b", role: "member", pioneer: true }, {});
  assert.equal(view(s, b).flags.arena, true);
});
import { syncLead } from "./crm";
test("off hides a module for owners too, and a lead needs a matching CRM acknowledgement", async () => {
  const s: any = initial(true);
  const call = (id: string, op: string, b: any = {}) =>
    act(s, context(s, id, true), op, b, { id, localAdmin: id === "a" });
  for (const id of ["a", "b"]) await call(id, "profile", { name: id });
  await call("a", "flags", { key: "events", value: "off" });
  assert.equal(view(s, context(s, "a", true)).flags.events, false);
  const body = { email: "test@example.test", consent: true };
  await call("a", "lead", body);
  await assert.rejects(() => call("b", "lead", body));
  const run = async (fn) => fn(s),
    env = {
      NODE_ENV: "test",
      HUB_CRM_ENABLE: "1",
      HUB_CRM_URL: "https://crm.test",
      HUB_CRM_KEY: "test",
    } as NodeJS.ProcessEnv;
  const ack = async () =>
    Response.json({ id: s.leads[0].id, revision: 0, status: "confirmed" });
  await syncLead(run, { ...env, HUB_DEMO: "1" }, ack);
  assert.equal(s.leads[0].status, "submitted");
  await syncLead(run, env, ack);
  assert.equal(s.leads[0].status, "confirmed");
  await call("a", "unsubscribe");
  await syncLead(run, env, ack);
  assert.equal(s.leads[0].status, "unsubscribed");
});
test("role transitions isolate members, sensitive grants, suspensions and export", async () => {
  const s = initial(true);
  const call = (id: string, op: string, b: any = {}) =>
    act(s, context(s, id, true), op, b, { id, localAdmin: id === "a" });
  for (const id of ["a", "b", "c"]) await call(id, "profile", { name: id });
  const grant = { target: "c", shell: "Sprout", days: 0, reason: "test" };
  for (const role of ["viewer", "moderator", "marketing", "admin"]) {
    await call("a", "access", { target: "b", role });
    await assert.rejects(() => call("b", "grant", grant));
    await assert.rejects(() => call("b", "export"));
    await assert.rejects(() =>
      call("b", "access", { target: "a", role: "member" }),
    );
    const ctx = context(s, "b", true);
    assert.equal(ctx.can("moderate"), role === "admin" || role === "moderator");
    assert.equal(ctx.can("draft"), role === "admin" || role === "marketing");
  }
  await call("a", "access", {
    target: "b",
    role: "marketing",
    permissions: ["grant"],
  });
  const people = view(s, context(s, "b", true)).admin.users;
  assert.deepEqual(Object.keys(people[0]).sort(), ["id", "name", "shell"]);
  await call("b", "grant", grant);
  await call("c", "equip", { shell: "Sprout" });
  await call("b", "revoke", grant);
  assert.equal(context(s, "c", true).me.shell, "Original");
  await call("a", "access", { target: "c", role: "member", blocked: true });
  assert.throws(() => context(s, "c", true), /suspended/);
  await call("a", "access", { target: "c", role: "member" });
  assert.equal(context(s, "c", true).me.name, "c");
  await assert.rejects(() => call("a", "codes", { count: 0, shell: "Sprout" }));
});
