import { enabled } from "../shared";
import { reminders } from "../events/notifications";
import {
  sections,
  settings,
  defaults,
  socialHosts,
  type Field,
} from "./schema";
import type { Context } from "../contract";
export function allowed(c: Context, key: string) {
  if (!Object.hasOwn(sections, key)) return false;
  const p = sections[key].permission;
  return p === "owner" ? c.me?.role === "owner" : c.can(p || "manage");
}
function check(ok: any, error = "Invalid configuration") {
  if (!ok) throw Error(error);
}
function value(f: Field, v: any) {
  const bad = "Check " + f.label[1];
  if (f.type === "checkbox") {
    check(typeof v === "boolean", bad);
    return v;
  }
  if (f.type === "number" || f.type === "date") {
    check(
      Number.isSafeInteger(v) &&
        v >= (f.min ?? 0) &&
        v <= (f.max ?? 4102444800000),
      bad,
    );
    return v;
  }
  if (f.type === "multi") {
    check(
      Array.isArray(v) &&
        v.length <= 500 &&
        v.every((x) => typeof x === "string" && /^[\w.-]{1,100}$/.test(x)),
      bad,
    );
    return [...new Set(v)];
  }
  check(typeof v === "string" && v.length <= (f.max ?? 160), bad);
  v = v.trim();
  check((!f.required || v) && (!f.choices || f.choices.includes(v)), bad);
  if (v && (f.type === "url" || f.type === "invite")) {
    let u: URL;
    try {
      u = new URL(v);
    } catch {
      throw Error(bad);
    }
    check(u.protocol === "https:" && !u.username && !u.password, bad);
    if (f.type === "invite")
      check(
        /^https:\/\/(discord\.gg\/|discord\.com\/invite\/)[\w-]+\/?$/.test(v),
        bad,
      );
  }
  return v;
}
export function validate(key: string, input: any) {
  const def = sections[key];
  check(def);
  const ids = new Set<string>();
  const row = (raw: any) => {
    check(raw && typeof raw === "object" && !Array.isArray(raw));
    const r: any = {};
    if (def.list) {
      check(
        typeof raw.id === "string" &&
          /^[a-zA-Z0-9-]{1,80}$/.test(raw.id) &&
          !ids.has(raw.id),
        "Check item ID",
      );
      ids.add(raw.id);
      r.id = raw.id;
    }
    for (const [k, f] of Object.entries(def.fields))
      r[k] = value(f, Object.hasOwn(raw, k) ? raw[k] : f.initial);
    check(!r.start || !r.end || r.start < r.end, "End must follow start");
    if (key === "news")
      check(
        (!r.destination || r.button) && (r.destination !== "external" || r.url),
        "Add a button label and check the link",
      );
    return r;
  };
  if (!def.list) {
    const r = row(input);
    if (r.period === "Custom") check(r.start && r.end, "Choose start and end");
    return r;
  }
  check(Array.isArray(input) && input.length <= def.list, "Too many items");
  const rows = input.map(row);
  if (["catalog", "badges"].includes(key))
    check(
      def.seed.every((x) => ids.has(x.id)),
      "Keep all items",
    );
  if (key === "categories")
    check(
      ["Desk", "Shell"].every((id) => ids.has(id)) &&
        new Set(rows.map((r) => r.name.toLowerCase())).size === rows.length &&
        !rows.some((r) => ["all", "featured"].includes(r.name.toLowerCase())),
      "Check category names",
    );
  if (["cups", "eventTemplates", "campaigns"].includes(key))
    check(
      rows.filter((x) => x.isDefault).length <= 1,
      "Choose only one default template",
    );
  if (key === "eventTemplates") for (const x of rows) reminders(x.reminders);
  if (key === "campaigns")
    check(
      rows.every(
        (x) =>
          (x.needsImage || x.needsUrl) &&
          x.platforms.every((k) => Object.hasOwn(socialHosts, k)),
      ),
      "Check platforms and entry requirements",
    );
  if (key === "groups")
    check(
      rows.every(
        (x) =>
          !["guest", "off", "members", "pioneer", "public", "staff"].includes(
            x.id,
          ),
      ),
      "Reserved group ID",
    );
  if (key === "cups")
    check(
      rows.every((x) => !x.group || x.limit !== "2"),
      "Group play needs at least four seats",
    );
  if (key === "destinations")
    check(
      rows.every(
        (r) =>
          /^\d{15,22}$/.test(r.channel) &&
          (!r.role || /^\d{15,22}$/.test(r.role)),
      ),
      "Invalid Discord ID",
    );
  return rows;
}
export function configure(s: any, c: Context, b: any) {
  const { key, action, version } = b;
  check(allowed(c, key), "Not allowed");
  const prev = s.configuration?.[key] ?? { version: 0, history: [] };
  check(version === prev.version, "Settings changed. Reload before saving.");
  check(["draft", "publish", "restore", "discard"].includes(action));
  const next = {
    ...prev,
    version: version + 1,
    by: c.me.id,
    at: Date.now(),
    action,
  };
  if (action === "discard") delete next.draft;
  else {
    const raw =
      action === "restore"
        ? prev.history.find((x) => x.version === b.restore)?.live
        : b.value;
    const clean = validate(key, raw);
    if (key === "categories" && action === "restore")
      for (const old of prev.live || [])
        if (!clean.some((x) => x.id === old.id))
          clean.push({ ...old, active: false });
    if (key === "categories")
      check(
        (prev.live || []).every((x) => clean.some((y) => y.id === x.id)),
        "Archive existing categories instead of deleting them",
      );
    if (key === "groups")
      check(
        clean.every((g) => g.people.every((id) => Object.hasOwn(s.users, id))),
        "Unknown member",
      );
    if (key === "groups" && action !== "draft") {
      const removed = (s.configuration?.groups?.live || []).filter(
        (g) => !clean.some((x) => x.id === g.id),
      );
      const refs = [
        ...Object.values(s.configuration?.gates?.live || {}),
        ...(s.configuration?.news?.live || []).map((x) => x.audience),
        ...(s.trials || [])
          .filter((x) => x.until > Date.now())
          .map((x) => x.audience),
      ];
      check(
        !removed.some((g) => refs.includes(g.id)),
        "Group in use. Update feature, news or trial settings first.",
      );
    }
    if (key === "news" || key === "gates") {
      const audiences = new Set([
        "",
        "public",
        "guest",
        "members",
        "off",
        "pioneer",
        "staff",
        ...(s.configuration?.groups?.live || []).map((g) => g.id),
      ]);
      check(
        (key === "news"
          ? clean.map((x) => x.audience)
          : Object.values(clean)
        ).every((v) => audiences.has(v)),
        "Unknown audience",
      );
    }
    if (action === "draft") next.draft = clean;
    else {
      next.history = [
        { version, live: prev.live ?? defaults(key), at: next.at, by: next.by },
        ...prev.history,
      ].slice(0, 10);
      next.live = clean;
      delete next.draft;
    }
  }
  (s.configuration ??= {})[key] = next;
}
export function editorState(s: any, c: Context, config = settings(s)) {
  return Object.fromEntries(
    Object.keys(sections)
      .filter((key) => allowed(c, key))
      .map((key) => {
        const {
          version = 0,
          draft,
          history = [],
          at,
          by,
        } = s.configuration?.[key] || {};
        return [
          key,
          {
            version,
            live: config[key],
            draft,
            at,
            by,
            history: history.map(({ version, at, by }) => ({
              version,
              at,
              by,
            })),
          },
        ];
      }),
  );
}
import { matchesAudience, inWindow, gates } from "./schema";
export function publicConfig(
  c: Context,
  trials: any[] = [],
  flags?: Record<string, string>,
) {
  const {
    links,
    extraLinks,
    guide,
    wait,
    news,
    pins,
    exhibitions,
    groups,
    catalog,
    themes,
    badges,
  } = c.config;
  const now = Date.now();
  const visible = (k: string) => !flags || enabled(flags[k], c.me);
  const permit = gates(
    c.config,
    c.me,
    Object.fromEntries(Object.keys(flags || {}).map((k) => [k, visible(k)])),
  );
  const scheduled = [
    ...news,
    pins,
    themes,
    ...catalog,
    ...exhibitions,
    ...trials.map((t) => ({ start: t.start, end: t.until })),
  ]
    .flatMap((row) => [row.start, row.end])
    .filter((v) => v > now);
  return {
    catalog: catalog.map((x) => ({
      ...x,
      url:
        links.showStore && x.start <= now && x.status === "Available"
          ? x.url
          : "",
    })),
    theme: inWindow(themes, now) ? themes : null,
    badges,
    gates: permit,
    links,
    extraLinks: extraLinks.filter((x) => x.visible),
    guide,
    wait,
    news: news
      .filter(
        (x) =>
          x.visible &&
          inWindow(x, now) &&
          matchesAudience(x.audience, c.me, groups),
      )
      .map(({ name, audience, ...x }) => x),
    pins: inWindow(pins, now)
      ? {
          start: pins.start,
          end: pins.end,
          ...(visible("gallery") && permit.questBrowse
            ? { quest: pins.quest }
            : {}),
          ...(visible("events") ? { event: pins.event } : {}),
          ...(visible("arena") ? { match: pins.match } : {}),
        }
      : {},
    exhibitions:
      visible("gallery") && permit.galleryBrowse
        ? exhibitions.filter((x) => inWindow(x, now))
        : [],
    next: scheduled.length ? Math.min(...scheduled) : 0,
  };
}
