import test from "node:test";
import assert from "node:assert/strict";
import { syncLead } from "./crm";
import { initial, context, act } from "./core";
const env: NodeJS.ProcessEnv = {
  NODE_ENV: "test",
  HUB_CRM_ENABLE: "1",
  HUB_CRM_URL: "https://crm.test",
  HUB_CRM_KEY: "fixture",
};
const fixture = (id: string) => ({
  id,
  user: id,
  status: "submitted",
  email: id + "@example.test",
  revision: 0,
  retryAt: 0,
});
test("failed CRM records do not starve fresh signups or withdrawals", async () => {
  const s = {
    leads: [
      { ...fixture("failure"), retryAt: 1 },
      fixture("new"),
      { ...fixture("optout"), status: "unsubscribed", revision: 1 },
    ],
  };
  const sent: string[] = [];
  const run = async (fn) => fn(s);
  for (let i = 0; i < 3; i++)
    await syncLead(run, env, async (_, opts) => {
      sent.push(JSON.parse(String(opts.body)).id);
      return new Response(null, { status: 503 });
    });
  assert.deepEqual(sent, ["optout", "new", "failure"]);
});
test("withdrawal during delivery is sent immediately with a new key and stale success is ignored", async () => {
  const s: any = initial(true);
  const call = (op: string, b: any = {}) =>
    act(s, context(s, "a", true), op, b, { id: "a" });
  await call("profile", { name: "Ada" });
  await call("lead", { email: "ada@example.test", consent: true });
  const run = async (fn) => fn(s);
  const sent: string[] = [];
  const send: typeof fetch = async (_, opts) => {
    const { id, revision, status } = JSON.parse(String(opts.body));
    sent.push(new Headers(opts.headers).get("Idempotency-Key")!);
    if (!revision) await call("unsubscribe");
    return Response.json({
      id,
      revision,
      status: status === "submitted" ? "confirmed" : "unsubscribed",
    });
  };
  await syncLead(run, env, send);
  assert.equal(s.leads[0].status, "unsubscribed");
  await syncLead(run, env, send);
  await syncLead(run, env, send);
  assert.deepEqual(sent, [s.leads[0].id + "-0", s.leads[0].id + "-1"]);
  assert.equal(s.leads[0].synced, 1);
});

test("CRM timeout retries reuse the same key, ignore malformed responses and stop after acknowledgement", async () => {
  const lead = { ...fixture("signup"), synced: undefined };
  const run = async (fn) => fn({ leads: [lead] });
  const keys: string[] = [];
  const send: typeof fetch = async (_, opts) => {
    keys.push(new Headers(opts.headers).get("Idempotency-Key"));
    if (keys.length === 1) throw new Error("network timeout");
    if (keys.length === 2)
      return Response.json({ id: lead.id, revision: 1, status: "confirmed" });
    return Response.json({ id: lead.id, revision: 0, status: "confirmed" });
  };
  await assert.rejects(syncLead(run, env, send), /timeout/);
  await syncLead(run, env, send);
  assert.equal(keys.length, 1);
  lead.retryAt = 0;
  await syncLead(run, env, send);
  assert.equal(lead.status, "submitted");
  lead.retryAt = 0;
  await syncLead(run, env, send);
  await syncLead(run, env, send);
  assert.equal(lead.status, "confirmed");
  assert.deepEqual(keys, ["signup-0", "signup-0", "signup-0"]);
});

test("pending opt-in keeps campaign and consent, retries without claiming success and clears delivery errors", async () => {
  const lead: any = {
    ...fixture("real"),
    signupSource: '["discord","dec","post","a"]',
    campaign: "winter",
    consentVersion: 1,
    consent: 1234,
  };
  const run = async (fn) => fn({ leads: [lead] });
  await syncLead(run, env, async () => new Response(null, { status: 503 }));
  assert.equal(lead.failure, "HTTP 503");
  lead.retryAt = 0;
  await syncLead(run, env, async (_, opts) => {
    const data = JSON.parse(String(opts.body));
    assert.equal(data.signupSource, lead.signupSource);
    assert.equal(data.consentVersion, 1);
    assert.equal(data.campaign, "winter");
    return Response.json({ id: "real", revision: 0, status: "pending" });
  });
  assert.equal(lead.status, "submitted");
  assert.equal(lead.synced, undefined);
  assert.ok(lead.awaitingOptIn && !lead.failure);
  lead.retryAt = 0;
  await syncLead(run, env, async () =>
    Response.json({ id: "real", revision: 0, status: "confirmed" }),
  );
  assert.equal(lead.status, "confirmed");
  assert.equal(lead.synced, 0);
  assert.ok(!lead.awaitingOptIn && !lead.retryAt);
});
test("rejoining clears stale withdrawal and retry markers", async () => {
  const s: any = initial(true);
  const call = (op: string, b: any = {}) =>
    act(s, context(s, "a", true), op, b, { id: "a" });
  await call("profile", { name: "Ada" });
  const body = { email: "ada@example.test", consent: true };
  await call("lead", body);
  await call("unsubscribe");
  Object.assign(s.leads[0], { attempts: 5, failure: "network" });
  await call("lead", body);
  assert.equal(s.leads[0].revision, 2);
  assert.ok(
    !s.leads[0].withdrawnAt && !s.leads[0].failure && !s.leads[0].attempts,
  );
});
