import { batches, trialAvailable } from "./config/rewards";
import { settings, gates } from "./config/schema";
import { configure, editorState, publicConfig } from "./config/server";
import { randomUUID, randomBytes, createHash } from "node:crypto";
import {
  adminLimits,
  visibilityLevels,
  access,
  enabled,
  modules,
  rights,
  roles,
  shells,
} from "./shared";
import { gateway, provider } from "./ai";
import type { Context } from "./contract";
export function initial(demo: boolean) {
  return {
    users: {} as Record<
      string,
      import("./contract").Member & {
        source?: string;
        grants: { shell: string; source: string; expires: number }[];
      }
    >,
    leads: [],
    codes: [],
    audit: [],
    usage: [],
    trials: [],
    ai: {
      active: false,
      training: true,
      analysis: true,
      banter: false,
      monthly: 0,
      daily: 0,
    },
    flags: {
      gallery: "public",
      events: "public",
      arena: demo ? "public" : "internal",
      collection: demo ? "public" : "internal",
      waitlist: "public",
    },
    banner: "",
    store: "",
  };
}
const hash = (code: string) =>
  createHash("sha256").update(code.trim().toUpperCase()).digest("hex");
export const clean = (x: any, n = 60) =>
  typeof x === "string" ? x.trim().slice(0, n) : "";
function ensure(ok: any, msg = "Not allowed") {
  if (!ok) throw Error(msg);
}
function numeric(v: any, max: number) {
  const n = Number(v);
  ensure(Number.isInteger(n) && n >= 0 && n <= max, "Check number range");
  return n;
}
function grant(user: any, shell: string, source: string, days: number) {
  ensure(
    user && shells.slice(1).includes(shell),
    "Choose a member and a shell",
  );
  user.grants.push({
    shell,
    source,
    expires: days ? Date.now() + days * 86400000 : 0,
  });
}
export function valid(u: any, shell: string) {
  return (
    shell === "Original" ||
    u.grants.some(
      (g) => g.shell === shell && (!g.expires || g.expires > Date.now()),
    )
  );
}
export function context(core: any, id: string, demo: boolean): Context {
  const me = core.users[id] || null;
  if (me?.blocked) throw Error("Account suspended");
  for (const u of Object.values(core.users) as any[])
    if (!valid(u, u.shell)) u.shell = "Original";
  return {
    config: settings(core),
    me,
    users: core.users,
    demo,
    can: (k) => !!access(me, k),
    ai: gateway(core, me),
  };
}
export function log(s: any, id: string, action: string) {
  s.audit.unshift({ at: Date.now(), id, action });
  s.audit.length = Math.min(500, s.audit.length);
}
export function view(s: any, c: Context) {
  const me: any = c.me,
    staff = c.can("stats"),
    manage = c.can("manage"),
    lead = me && s.leads.find((l) => l.user === me.id);
  const profiles = Object.values(s.users) as any[];
  return {
    me: me ? { ...me, discordId: undefined } : null,
    demo: c.demo,
    content: publicConfig(c, s.trials, s.flags),
    banner: s.banner,
    store: c.config.links.showStore ? s.store : "",
    flags: Object.fromEntries(modules.map((k) => [k, enabled(s.flags[k], me)])),
    lead: lead?.status || null,
    trials: (enabled(s.flags.collection, me) ? s.trials : [])
      .filter((t) => trialAvailable(t, c) && !t.claimants?.includes(me?.id))
      .map(({ id, shell, until, days, activation }) => ({
        id,
        shell,
        until,
        days,
        activation,
      })),
    admin: staff
      ? {
          audiences: manage
            ? c.config.groups.map(({ id, name }) => ({ id, name }))
            : undefined,
          savedStore: manage ? s.store : undefined,
          editor: editorState(s, c, c.config),
          stats: {
            profiles: profiles.length,
            submitted: s.leads.filter((l) => l.status === "submitted").length,
            confirmed: s.leads.filter((l) => l.status === "confirmed").length,
            discord: profiles.filter((u) => u.discordMember).length,
            ai: s.usage.length,
          },
          users: manage
            ? profiles.map(
                ({ id, name, role, pioneer, permissions, blocked, shell }) => ({
                  id,
                  name,
                  role,
                  pioneer,
                  permissions,
                  blocked,
                  shell,
                }),
              )
            : c.can("grant")
              ? profiles.map(({ id, name, shell }) => ({ id, name, shell }))
              : [],
          flags: s.flags,
          ai: c.can("ai") ? { ...s.ai, connected: provider() } : undefined,
          trials: manage ? s.trials : undefined,
          batches: c.can("codes") ? batches(s) : undefined,
          codes: c.can("codes")
            ? s.codes.map(({ shell, used }) => ({ shell, used: !!used }))
            : [],
          audit: manage ? s.audit.slice(0, 60) : [],
        }
      : null,
  };
}
export async function act(s: any, c: Context, op: string, b: any, auth: any) {
  const me: any = c.me,
    now = Date.now();
  if (op === "profile") {
    const name = clean(b.name, 24);
    ensure(auth.id && name, "Enter a display name");
    if (me) {
      me.name = name;
      return;
    }
    const owner = c.demo
      ? auth.localAdmin
      : process.env.HUB_OWNER_ID === auth.id;
    s.users[auth.id] = {
      id: auth.id,
      name,
      role: owner ? "owner" : "member",
      shell: "Original",
      source: clean(b.source, 300),
      created: now,
      grants: [],
      permissions: [],
      badges: [],
      email: auth.email,
    };
    return;
  }
  ensure(me, "Sign in first.");
  const admin = c.can("manage");
  const target = s.users[clean(b.target)];
  const permit = gates(c.config, me);
  if (["claim", "redeem", "equip", "lead"].includes(op))
    ensure(permit[op === "lead" ? "registration" : op], "Feature unavailable");
  switch (op) {
    case "configure":
      return configure(s, c, b);
    case "discord": {
      let did = auth.discord;
      if (c.demo) did = "preview-" + me.id;
      ensure(did, "Connect Discord first.");
      if (!c.demo) {
        const { TOFU_DISCORD_GUILD_ID: g, TOFU_DISCORD_BOT_TOKEN: t } =
          process.env;
        ensure(g && t, "Discord verification unavailable");
        const r = await fetch(
          "https://discord.com/api/v10/guilds/" + g + "/members/" + did,
          {
            headers: { Authorization: "Bot " + t },
            signal: AbortSignal.timeout(6000),
          },
        );
        ensure(r.ok || r.status === 404, "Could not verify Discord membership");
        me.discordMember = r.ok;
      } else me.discordMember = true;
      me.discordId = did;
      me.checkedAt = now;
      break;
    }
    case "lead": {
      ensure(
        enabled(s.flags.waitlist, me) && b.consent === true,
        "Opt in to join",
      );
      const email = clean(c.demo ? b.email : auth.email, 254).toLowerCase();
      ensure(/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email), "Check your email");
      const l = s.leads.find((l) => l.user === me.id);
      ensure(
        !s.leads.some((x) => x.email === email && x.user !== me.id),
        "This address is already registered",
      );
      if (!l)
        s.leads.push({
          id: randomUUID(),
          user: me.id,
          email,
          status: "submitted",
          consent: now,
          touch: clean(b.touch),
          signupSource: clean(b.signupSource, 300),
          campaign: c.config.wait.campaign,
          consentVersion: 1,
          confirmedAt: 0,
          source: me.source,
        });
      else if (l && l.status === "unsubscribed") {
        delete l.withdrawnAt;
        delete l.failure;
        delete l.attempts;
        delete l.awaitingOptIn;
        Object.assign(l, {
          email,
          status: "submitted",
          consent: now,
          retryAt: 0,
          touch: clean(b.touch),
          signupSource: clean(b.signupSource, 300),
          campaign: c.config.wait.campaign,
          consentVersion: 1,
          confirmedAt: 0,
          revision: (l.revision || 0) + 1,
        });
      }
      break;
    }
    case "unsubscribe": {
      const l = s.leads.find((l) => l.user === me.id);
      if (l && l.status !== "unsubscribed") {
        l.status = "unsubscribed";
        l.withdrawnAt = now;
        delete l.failure;
        delete l.attempts;
        delete l.awaitingOptIn;
        delete l.retryAt;
        l.revision = (l.revision || 0) + 1;
      }
      break;
    }
    case "redeem": {
      ensure(enabled(s.flags.collection, me));
      const item = s.codes.find(
        (x) => !x.used && x.hash === hash(clean(b.code)),
      );
      const look = c.config.catalog.find((x) => x.id === item?.shell);
      ensure(
        item &&
          !item.disabled &&
          (!item.deadline || item.deadline > now) &&
          look?.redeem &&
          look.start <= now &&
          look.status === "Available",
        "Code unavailable",
      );
      ensure(
        !me.grants.some((g) => g.shell === item.shell && !g.expires),
        "Already owned",
      );
      item.used = me.id;
      item.at = now;
      grant(me, item.shell, "Redeemed", item.days || 0);
      break;
    }
    case "equip":
      ensure(enabled(s.flags.collection, me) && valid(me, b.shell));
      me.shell = b.shell;
      break;
    case "claim": {
      const t = s.trials.find((t) => t.id === b.id && t.until > now);
      ensure(
        enabled(s.flags.collection, me) &&
          t &&
          trialAvailable(t, c) &&
          !t.claimants?.includes(me.id) &&
          !me.grants.some((g) => g.source === t.id),
        "Trial unavailable",
      );
      (t.claimants ??= []).push(me.id);
      t.claimed = (t.claimed || 0) + 1;
      me.grants.push({
        shell: t.shell,
        source: t.id,
        expires: t.activation ? now + t.days * 86400000 : t.until,
      });
      break;
    }
    case "grant": {
      const days = numeric(b.days, adminLimits.grantDays);
      ensure((admin && days > 0) || c.can("grant"));
      ensure(clean(b.reason), "Add a reason");
      grant(target, b.shell, clean(b.reason), days);
      break;
    }
    case "stopBatch": {
      ensure(c.can("codes") && b.batch);
      const unused = s.codes.filter(
        (x) =>
          (x.batch || "legacy-" + x.shell) === b.batch &&
          !x.used &&
          !x.disabled,
      );
      ensure(unused.length, "No unused codes");
      unused.forEach((x) => (x.disabled = true));
      break;
    }
    case "pauseTrial": {
      const trial = s.trials.find((t) => t.id === b.id);
      ensure(admin && trial && trial.until > now);
      trial.paused = !!b.paused;
      break;
    }
    case "codes": {
      ensure(c.can("codes") && shells.slice(1).includes(b.shell));
      const count = numeric(b.count, adminLimits.codeCount);
      ensure(count > 0, `Enter a quantity from 1 to ${adminLimits.codeCount}`);
      const batch = randomUUID(),
        deadline = b.deadline ? Date.parse(b.deadline) : 0,
        days = numeric(b.days || 0, adminLimits.grantDays);
      ensure(
        !b.deadline || deadline > now,
        "Choose a future redemption deadline",
      );
      ensure(
        c.config.catalog.find((x) => x.id === b.shell)?.redeem,
        "Codes disabled for this shell",
      );
      const codes = Array.from({ length: count }, () =>
        randomBytes(10).toString("hex").toUpperCase(),
      );
      s.codes.push(
        ...codes.map((code) => ({
          hash: hash(code),
          shell: b.shell,
          batch,
          name: clean(b.name),
          source: clean(b.source),
          deadline,
          days,
        })),
      );
      return codes;
    }
    case "trial": {
      ensure(
        admin &&
          shells.slice(1).includes(b.shell) &&
          numeric(b.days, adminLimits.trialDays) > 0,
      );
      const start = b.start ? Date.parse(b.start) : now,
        days = Number(b.days),
        activation = b.mode === "activation";
      const until = b.until ? Date.parse(b.until) : start + days * 86400000;
      ensure(
        until > now &&
          until > start &&
          until - start <= adminLimits.trialDays * 86400000,
        "Check trial dates",
      );
      ensure(
        c.config.catalog.find((x) => x.id === b.shell)?.trial,
        "Trial disabled for this shell",
      );
      ensure(
        !b.audience ||
          ["members", "pioneer", "staff"].includes(b.audience) ||
          c.config.groups.some((x) => x.id === b.audience),
        "Unknown audience",
      );
      s.trials.push({
        start,
        days,
        activation,
        cap: numeric(b.cap || 0, 100000),
        audience: clean(b.audience),
        id: randomUUID(),
        shell: b.shell,
        until,
      });
      break;
    }
    case "revoke":
      ensure(c.can("grant") && target);
      target.grants = target.grants.filter((g) => g.shell !== b.shell);
      break;
    case "access": {
      ensure(admin && target && target.id !== me.id && target.role !== "owner");
      if (me.role === "owner") {
        ensure(roles.slice(1).includes(b.role));
        target.role = b.role;
        target.permissions = rights.filter(
          (x) => b.permissions?.includes(x) && b.role !== "member",
        );
      } else ensure(target.role === "member");
      target.pioneer = !!b.pioneer;
      target.blocked = !!b.blocked;
      target.badges = target.badges.filter((x) => x !== "Pioneer");
      if (target.pioneer) target.badges.push("Pioneer");
      break;
    }
    case "flags":
      ensure(
        admin && modules.includes(b.key) && visibilityLevels.includes(b.value),
      );
      s.flags[b.key] = b.value;
      break;
    case "cms":
      ensure(admin);
      s.banner = clean(b.banner, adminLimits.banner);
      s.store = clean(b.store, adminLimits.store);
      ensure(
        !s.store ||
          (URL.canParse(s.store) &&
            new URL(s.store).protocol === "https:" &&
            !new URL(s.store).username &&
            !new URL(s.store).password),
        "Use HTTPS",
      );
      break;
    case "export":
      ensure(c.can("export"));
      return s.leads.map(
        ({
          email,
          source,
          touch,
          status,
          consent,
          signupSource,
          campaign,
          confirmedAt,
          consentVersion,
          withdrawnAt,
          synced,
          revision,
          failure,
          awaitingOptIn,
        }) => [
          email,
          source,
          touch,
          status,
          new Date(consent).toISOString(),
          signupSource || "",
          campaign || "",
          confirmedAt ? new Date(confirmedAt).toISOString() : "",
          consentVersion || "",
          withdrawnAt ? new Date(withdrawnAt).toISOString() : "",
          synced === (revision || 0)
            ? "synced"
            : failure
              ? "retrying"
              : awaitingOptIn
                ? "pending_opt_in"
                : "unsynced",
        ],
      );
    case "ai":
      ensure(c.can("ai"));
      s.ai = {
        active: !!b.active,
        training: !!b.training,
        analysis: !!b.analysis,
        banter: !!b.banter,
        monthly: numeric(b.monthly, adminLimits.monthly),
        daily: numeric(b.daily, adminLimits.daily),
      };
      break;
    default:
      throw Error("Unknown action");
  }
}
