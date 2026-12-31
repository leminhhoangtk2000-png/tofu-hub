import test from "node:test";
import assert from "node:assert/strict";
import type { NextApiRequest } from "next";
import { initial, context, view } from "./core";
import { closeSession, demoUser, startProfile } from "./interactive";

function request(cookie: string) {
  const [name, value] = cookie.split(";")[0].split("=");
  return { cookies: { [name]: value } } as NextApiRequest;
}

test("demo members get separate browser sessions and no local owner shortcut", async () => {
  const state = initial(true) as ReturnType<typeof initial> & { sessions?: Record<string, { id: string; expires: number }> };
  const first = request(await startProfile(state, { name: "Pilot", source: "discord · winter", localAdmin: true }));
  const second = request(await startProfile(state, { name: "Pilot" }));
  const id = demoUser(state, first);
  assert.ok(id);
  assert.notEqual(demoUser(state, second), id);
  assert.equal(state.users[id].role, "member");
  assert.equal(state.users[id].source, "discord · winter");
  assert.equal(state.users[id].grants.length, 6);
  const publicView = view(state, context(state, id, true));
  assert.equal(publicView.admin, null);
  assert.equal("sessions" in publicView, false);
  assert.equal(demoUser(state, request("__Host-tofuDemo=" + id)), undefined);
  closeSession(state, first);
  assert.equal(demoUser(state, first), undefined);
  assert.ok(demoUser(state, second));
  for (const session of Object.values(state.sessions)) session.expires = 0;
  assert.equal(demoUser(state, second), undefined);
});
