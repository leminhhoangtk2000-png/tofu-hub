import { createHash, randomBytes, randomUUID } from "node:crypto";
import type { NextApiRequest, NextApiResponse } from "next";
import { act, context } from "./core";
import { shells } from "./shared";
import { transaction } from "./store";
import { seed, demo } from "./workspace";

export const interactive = demo && process.env.HUB_INTERACTIVE === "1";
const origin = process.env.HUB_PUBLIC_URL;
const client = process.env.DISCORD_CLIENT_ID;
const callback = origin + "/api/discord";
const sessionName = "__Host-tofuDemo";
const random = () => randomBytes(32).toString("base64url");
const digest = (value: string) => createHash("sha256").update(value).digest("base64url");
const cookie = (key: string, value: string, age: number) =>
  key + "=" + value + "; Secure; HttpOnly; SameSite=Lax; Path=/; Max-Age=" + age;

type Session = { id: string; expires: number };
type DemoState = { sessions?: Record<string, Session>; owner?: string };
function sessions(state: DemoState) {
  return state.sessions ??= {};
}
export function demoUser(state: DemoState, req: NextApiRequest) {
  const entry = sessions(state)[digest(req.cookies[sessionName] || "")];
  return entry?.expires > Date.now() ? entry.id : undefined;
}
export function closeSession(state: DemoState, req: NextApiRequest) {
  delete sessions(state)[digest(req.cookies[sessionName] || "")];
  return cookie(sessionName, "", 0);
}
function signIn(state: DemoState, id: string) {
  const token = random();
  const entries = sessions(state);
  for (const [key, entry] of Object.entries(entries))
    if (entry.expires <= Date.now()) delete entries[key];
  entries[digest(token)] = { id, expires: Date.now() + 30 * 86400000 };
  return cookie(sessionName, token, 30 * 86400);
}
async function createMember(state: any, name: string, owner = false, source = "") {
  const id = randomUUID();
  await act(state, context(state, id, true), "profile", { name, source }, { id, localAdmin: owner });
  const user = state.users[id];
  user.grants = shells.slice(1).map(shell => ({ shell, source: "demo", expires: 0 }));
  return user;
}
export async function startProfile(state: any, body: any) {
  if (body.ownerKey) {
    if (!process.env.HUB_DEMO_OWNER_KEY || body.ownerKey !== process.env.HUB_DEMO_OWNER_KEY)
      throw Error("Invalid demo owner key.");
    if (!state.owner) state.owner = (await createMember(state, body.name, true)).id;
    return signIn(state, state.owner);
  }
  return signIn(state, (await createMember(state, body.name, false, body.source)).id);
}
export function checkOrigin(req: NextApiRequest) {
  return !!origin && origin === "https://" + req.headers.host &&
    (req.method === "GET" || req.headers.origin === origin);
}
export function discordReady() {
  return !!client && process.env.HUB_DISCORD_LOGIN === "1";
}
const api = "https://discord.com/api/v10";
export async function discordLogin(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Referrer-Policy", "no-referrer");
  if (!discordReady()) return res.redirect(303, "/?signin=unavailable#town");
  const stateCookie = "__Host-tofuState";
  const verifierCookie = "__Host-tofuVerifier";
  if (req.query.discord === "start") {
    const verifier = random();
    const state = random();
    res.setHeader("Set-Cookie", [cookie(stateCookie, state, 600), cookie(verifierCookie, verifier, 600)]);
    const params = new URLSearchParams({
      client_id: client, redirect_uri: callback, response_type: "code",
      scope: "identify guilds.members.read", state,
      code_challenge: digest(verifier), code_challenge_method: "S256",
    });
    return res.redirect(303, "https://discord.com/oauth2/authorize?" + params);
  }
  const clear = [cookie(stateCookie, "", 0), cookie(verifierCookie, "", 0)];
  res.setHeader("Set-Cookie", clear);
  const verifier = req.cookies[verifierCookie];
  if (!verifier || !req.query.state || req.query.state !== req.cookies[stateCookie] ||
      typeof req.query.code !== "string" || (req.query.iss && req.query.iss !== "https://discord.com"))
    return res.redirect(303, "/?signin=cancelled#town");
  try {
    const token = await fetch(api + "/oauth2/token", {
      method: "POST", signal: AbortSignal.timeout(10000),
      body: new URLSearchParams({ client_id: client, code: req.query.code,
        code_verifier: verifier, grant_type: "authorization_code", redirect_uri: callback }),
    });
    if (!token.ok) throw Error("Exchange failed");
    const { access_token } = await token.json();
    const get = (path: string) => fetch(api + path, {
      headers: { Authorization: "Bearer " + access_token }, signal: AbortSignal.timeout(10000),
    });
    const identity = await get("/users/@me");
    if (!identity.ok) throw Error("Identity unavailable");
    const user = await identity.json();
    if (!/^\d{15,22}$/.test(user.id)) throw Error("Missing identity");
    const membership = await get("/users/@me/guilds/1577173146841124924/member");
    if (!membership.ok && membership.status !== 404) throw Error("Membership unavailable");
    const session = await transaction(seed, true, async ({ core }) => {
      const current = core.users[demoUser(core, req)];
      let member = Object.values(core.users).find((u: any) => u.discordId === user.id) as any;
      if (current && (current.role !== "member" || (member && member !== current) ||
          (current.discordId && current.discordId !== user.id))) throw Error("Account conflict");
      member ??= current ?? await createMember(core, user.global_name || user.username);
      if (member.blocked) throw Error("Account unavailable");
      member.discordId = user.id;
      member.discordMember = membership.ok;
      member.checkedAt = Date.now();
      closeSession(core, req);
      return signIn(core, member.id);
    });
    res.setHeader("Set-Cookie", [...clear, session]);
    return res.redirect(303, "/#profile");
  } catch {
    return res.redirect(303, "/?signin=failed#town");
  }
}
