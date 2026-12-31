import { isSlice, leaders, slices, type WheelResult } from "./wheel";
import {moderate,postLetter,session,type Letter} from "./ama";
import { stamp } from "./trail";
import { visibleStops, programFor, type Program } from "./program";
import { reminders, message } from "./notifications";
import { gates } from "../config/schema";
import { randomUUID, randomInt } from "node:crypto";
import type { Context } from "../contract";

const minute = 60000;
type Reservation = {
  id: string;
  at: number;
  choice?: number;
  letter?:Letter;
  stamps?: number;
  postcard?: number;
  clicked?: number;
  checked?: number;
  voiceAt?: number;
  verified?: number;
  verifiedBy?: string;
};
type Task = {
  kind: "calendar" | "announcement" | "reminder" | "role";
  id: string;
  at: number;
  until: number;
  status: "waiting" | "sending" | "sent" | "failed" | "unknown" | "expired";
  error?: string;
  remote?: string;
  user?: string;
};
type Activity = {
  keepsake?: {art:string;image:string;quote:string};
  decision?:WheelResult;
  program?: Program;
  offsets?: number[];
  codeMinutes?: number;
  target?: { id: string; channel: string; role: string; name: string };
  messages?: Record<string, string>;
  id: string;
  title: string;
  description: string;
  place: string;
  url: string;
  start: number;
  end: number;
  capacity: number;
  published: boolean;
  cancelled: boolean;
  discord: boolean;
  checkIn: boolean;
  recap: string;
  badge: string;
  code?: string;
  expires?: number;
  people: Reservation[];
  jobs: Task[];
  sync: boolean;
  grantRole?: boolean;
  remind: number;
  calendarId?: string;
  messageId?: string;
  sample?: boolean;
};
type State = { items: Activity[] };
function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw Error(message);
}
function clean(text: unknown, max = 120) {
  return typeof text === "string" ? text.trim().slice(0, max) : "";
}
function address(value: unknown) {
  const url = clean(value, 500);
  check(
    URL.canParse(url) &&
      new URL(url).protocol === "https:" &&
      !new URL(url).username &&
      !new URL(url).password,
    "Use a secure https event link.",
  );
  return new URL(url).href;
}
function defaults(): Activity {
  return {
    id: randomUUID(),
    title: "",
    description: "",
    start: 0,
    end: 0,
    capacity: 0,
    place: "Discord",
    url: "",
    published: false,
    cancelled: false,
    discord: false,
    checkIn: true,
    recap: "",
    badge: "",
    people: [],
    jobs: [],
    sync: false,
    remind: 60,
  };
}
export function seed(demo: boolean): State {
  if (!demo) return { items: [] };
  const now = Date.now();
  return {
    items: [
      [
        "Focus Friday",
        "Bring your current project. Join a quiet work session with the community and share your progress at the end.",
        now + 2 * 86400000,
      ],
      [
        "Shell sketch night",
        "Sketch a dream shell for Tofu. Share the first draft with the group, then bring your final concept to the gallery.",
        now + 5 * 86400000,
      ],
      [
        "Pioneer meetup",
        "Say hello to your neighbors, tour the town and share feedback. Try checking in with the sample host code 202612.",
        now - 10 * minute,
      ],
    ].map(([title, description, start], i) => ({
      ...defaults(),
      id: "sample-" + i,
      title: String(title),
      description: String(description),
      start: Number(start),
      end: Number(start) + 60 * minute,
      published: true,
      sample: true,
      url: "https://discord.com/channels/1577173146841124924",
      badge: "Event Pioneer",
      ...(i === 2
        ? { code: "202612", expires: Number(start) + 60 * minute }
        : {}),
    })),
  };
}
function eligible(p: Reservation, a: Activity, c: Context) {
  return (
    !!p.verified &&
    !a.cancelled &&
    !!c.users[p.id]?.discordMember &&
    !c.users[p.id].blocked
  );
}
function wheelCounts(e:Activity,c:Context){
  const counts=Array<number>(slices).fill(0);
  for(const row of e.people){
    const user=c.users[row.id];
    if(user && !user.blocked && (!e.discord || user.discordMember) && isSlice(row.choice))counts[row.choice]++;
  }
  return counts;
}
export function view(s: State, c: Context) {
  const manage = c.can("manage");
  const staff = c.can("moderate");
  const now = Date.now();
  return {
    manage,
    staff,
    canDraft: c.can("draft"),
    memorySample: c.demo ? c.catalogue?.art.find(a=>a.sample && a.image) : undefined,
    huntOpen: !!c.catalogue?.hunt,
    catalogue: c.can("draft") ? c.catalogue : undefined,
    now,
    permit: gates(c.config, c.me),
    templates: c.can("draft") ? c.config?.eventTemplates : undefined,
    targets: manage
      ? c.config?.destinations?.map(({ id, name }) => ({ id, name }))
      : undefined,
    messages: manage ? c.config?.messages : undefined,
    configured: discordReady() && !c.demo,
    total: s.items.filter((e) => e.published && !e.cancelled).length,
    items: s.items
      .filter((e) => e.published || c.can("draft"))
      .map((e) => {
        const {
          decision, program, keepsake, recap,
          jobs,
          people,
          code,
          calendarId,
          messageId,
          target,
          messages,
          ...info
        } = e;
        const past = e.published && !e.cancelled && now >= e.end;
        const allowed = past && keepsake && c.catalogue?.art.some(a =>
          a.id === keepsake.art && a.image === keepsake.image && !a.sample);
        const mine = people.find((p) => p.id === c.me?.id);
        return {
          ...info,
          recap: past || c.can("draft") ? recap : "",
          keepsake: allowed ? keepsake : undefined,
          hasKeepsake: manage ? !!keepsake : undefined,
          wheel: program?.type==="wheel" && !e.cancelled && e.published && now>=e.start && (manage || (mine && !c.me?.blocked && (!e.discord || c.me?.discordMember))) ? {
            choice:mine?.choice,decision,counts:manage && !decision ? wheelCounts(e,c):undefined,
            recap:past && decision && decision.pick!==null ? program.stops[decision.pick]:undefined,
          }:undefined,
          ama: program?.type==="ama"?session(e,c,now):undefined,
          program: program
            ? {
                type: program.type,
                stops: c.can("draft")
                  ? visibleStops(program, c.catalogue)
                  : !e.cancelled &&
                      mine &&
                      (!e.discord || c.me?.discordMember) &&
                      now >= e.start &&
                      now < e.end
                    ? visibleStops(program, c.catalogue)
                    : undefined,
              }
            : undefined,
          ...(manage ? { destination: target?.id, messages } : {}),
          url:
            c.can("draft") || (mine && (!e.discord || c.me?.discordMember))
              ? e.url
              : undefined,
          voiceEnabled:
            !c.demo &&
            !!c.me?.discordMember &&
            !!process.env.TOFU_DISCORD_BOT_TOKEN &&
            !!voiceChannel(e),
          going: people.length,
          open: !!code && Number(e.expires) > now,
          mine: mine
            ? {
                at: mine.at,
                stamps: mine.stamps,
                postcard: mine.postcard,
                voiceAt: mine.voiceAt,
                checked: mine.checked,
                verified: mine.verified,
              }
            : null,
          ...(staff
            ? {
                code: now < Number(e.expires) ? code : undefined,
                participants: people.map((p) => ({
                  id: p.id,
                  name: c.users[p.id]?.name || "—",
                  at: p.at,
                  clicked: p.clicked,
                  voiceAt: p.voiceAt,
                  checked: p.checked,
                  verified: p.verified,
                  eligible: eligible(p, e, c),
                })),
              }
            : {}),
          ...(manage ? { jobs: jobs.map(({ user, ...rest }) => rest) } : {}),
        };
      })
      .sort((a, b) => a.start - b.start),
  };
}
function add(
  a: Activity,
  kind: Task["kind"],
  at: number,
  until: number,
  user?: string,
) {
  a.jobs.push({ id: randomUUID(), kind, at, until, status: "waiting", user });
}
function schedule(e: Activity) {
  const now = Date.now();
  e.jobs = e.jobs.filter((j) => j.kind === "role" || j.status === "sent");
  if (!e.sync || !e.published || now >= e.end || e.sample) return;
  if ((e.start > now && !e.cancelled) || (e.cancelled && e.calendarId))
    add(e, "calendar", now, e.cancelled ? e.end : e.start);
  if (!e.cancelled || e.messageId) add(e, "announcement", now, e.end);
  if (!e.cancelled)
    for (const offset of e.offsets ?? [e.remind]) {
      const at = e.start - offset * minute;
      if (
        offset > 0 &&
        at > now &&
        !e.jobs.some(
          (j) => j.kind === "reminder" && j.status === "sent" && j.at === at,
        )
      )
        add(e, "reminder", at, e.start);
    }
}
export async function act(s: State, c: Context, op: string, b: any) {
  const me = c.me;
  check(me, "Please sign in.");
  const now = Date.now();
  const old = s.items.find((e) => e.id === b.id);
  if (op === "keepsake") {
    check(c.can("manage") && old, "Event manager access required.");
    if (b.remove === true) {
      delete old.keepsake;
      return { id: old.id };
    }
    check(old.published && !old.cancelled && now >= old.end, "Choose a finished event.");
    const art = c.catalogue?.art.find(a => a.id === b.art && !a.sample);
    check(art?.image && art.image === b.image, "Choose an available public print again.");
    const quote = clean(b.quote, 161);
    check(quote && quote.length <= 160 && b.approved === true, "Confirm permission for this image and quote.");
    old.keepsake = {art:art.id,image:art.image,quote};
    return { id: old.id };
  }
  if (op === "save") {
    check(c.can("draft"), "Only event editors can save.");
    check(!b.id || old, "Unknown event.");
    const e = old || defaults();
    check(!e.cancelled, "Cancelled events are final.");
    check(!e.sync || c.can("manage"), "Only admins can edit Discord settings.");
    check(
      !e.published || c.can("manage"),
      "An admin must edit published events.",
    );
    check(
      !e.jobs.some((j) => j.status === "sending" || j.status === "unknown"),
      "Reconcile open Discord requests before editing.",
    );
    const sameMinute = (t: number, old: number) =>
      Math.floor(t / 60000) === Math.floor(old / 60000) ? old : t;
    const start = sameMinute(Number(b.start), e.start),
      end = sameMinute(Number(b.end), e.end),
      capacity = Number(b.capacity),
      remind = Number(b.remind);
    check(
      Number.isSafeInteger(start) &&
        Number.isSafeInteger(end) &&
        start > 0 &&
        end > start &&
        end < 4102444800000,
      "Check start and end times.",
    );
    check(
      Number.isInteger(capacity) &&
        capacity >= 0 &&
        (!capacity || capacity >= e.people.length),
      "Capacity cannot be below confirmed RSVPs.",
    );
    check([0, 10, 60, 1440].includes(remind), "Select a reminder interval.");
    const offsets = reminders(b.reminders ?? remind);
    const codeMinutes = Number(b.codeMinutes ?? 10);
    check(
      Number.isInteger(codeMinutes) && codeMinutes > 0 && codeMinutes <= 60,
      "Invalid check-in duration",
    );
    const destination = b.destination || "";
    const lockedTarget = e.messageId || e.people.length || e.calendarId;
    const target =
      lockedTarget && destination === (e.target?.id || "")
        ? e.target
        : destination
          ? c.config?.destinations?.find((x) => x.id === destination)
          : undefined;
    check(
      !destination || (c.can("manage") && target),
      "Choose an approved Discord target",
    );
    if (lockedTarget)
      check(
        destination === (e.target?.id || "") &&
          target?.channel === e.target?.channel &&
          target?.role === e.target?.role,
        "Discord target is locked",
      );
    const messages = e.messages || c.config?.messages;
    const title = clean(b.title, 90),
      description = clean(b.description, 900),
      place = clean(b.place, 80);
    check(
      title.length > 1 && description && place,
      "Add an event title, description and venue.",
    );
    const published = !!b.published;
    check(
      (!published || c.can("manage")) && (!e.published || published),
      "Only admins can publish. Cancel published events instead of unpublishing.",
    );
    if (e.people.length)
      check(
        e.discord === !!b.discord &&
          e.checkIn === !!b.checkIn &&
          e.badge === clean(b.badge, 40),
        "Access and badge rules are locked after the first RSVP.",
      );
    const sync = !!b.sync;
    check(
      !sync || (!e.sample && c.can("manage")),
      "Only admins can configure Discord for real events.",
    );
    check(
      !e.sync || sync || (!e.calendarId && !e.messageId),
      "Cancel the scheduled event instead of disabling its sync.",
    );
    const program = programFor(b, c.catalogue, e.program);
    if(program?.type==="jam"){
      const q=c.catalogue?.quests?.find(q=>q.id===program.stops[0]);
      check(q&&start>=q.starts&&end<=q.ends,"The jam must fit within the quest submission window.");
    }
    if (e.people.length || e.decision)
      check(
        JSON.stringify(program) === JSON.stringify(e.program),
        "The event route is locked after the first RSVP.",
      );
    const url = address(b.url);
    const changed =
      JSON.stringify([
        e.title,
        e.description,
        e.start,
        e.end,
        e.place,
        e.url,
        e.remind,
        e.offsets,
        e.target?.id,
        e.sync,
        e.published,
      ]) !==
      JSON.stringify([
        title,
        description,
        start,
        end,
        place,
        url,
        remind,
        offsets,
        target?.id,
        sync,
        published,
      ]);
    if (e.published && now >= e.start && (e.people.length || e.decision)) {
      check(
        e.start === start && e.end === end,
        "Times are locked after a registered event starts.",
      );
    }
    if (e.start !== start || e.end !== end) {
      delete e.code;
      delete e.expires;
    }
    Object.assign(e, {
      program,
      title,
      description,
      start,
      end,
      capacity,
      place,
      url,
      published,
      discord: !!b.discord,
      checkIn: !!b.checkIn,
      recap: clean(b.recap, 1200),
      badge: clean(b.badge, 40),
      sync,
      grantRole: sync && !!b.grantRole,
      remind,
      offsets,
      codeMinutes,
      target,
      messages,
    });
    if (changed) schedule(e);
    if (!old) s.items.push(e);
    return { id: e.id };
  }
  const e = old;
  check(e && e.published, "Event unavailable.");
  if (op === "rsvp" || op === "check")
    check(gates(c.config, me)[op], "Action closed");
  if (op === "retry") {
    check(c.can("manage"), "Admin required.");
    const task = e.jobs.find((j) => j.id === b.job);
    check(
      task && task.status === "failed" && task.until > now,
      "Task cannot be retried.",
    );
    task.status = "waiting";
    delete task.error;
    return;
  }
  check(!e.cancelled, "This event was cancelled.");
  const live = now >= e.start && now < e.end;
  if(op==="publishWheel"){
    check(c.can("manage") && !me.blocked && live && e.program?.type==="wheel" && !e.decision,"Wheel unavailable or already closed.");
    const counts=wheelCounts(e,c);
    check(JSON.stringify(b.counts)===JSON.stringify(counts),"Choices changed. Refresh before publishing.");
    check(b.pick===null || (isSlice(b.pick) && leaders(counts).includes(b.pick)),"Choose one of the leading prompts or skip.");
    e.decision={pick:b.pick,counts,at:now};
    return {id:e.id};
  }
  if(op==="hostLetter"){
    check(e.program?.type==="ama","Not a Q&A event.");
    moderate(e,c,b,now);
    return;
  }
  if (op === "cancel") {
    check(c.can("manage") && now < e.end, "Cannot cancel this event.");
    check(
      !e.jobs.some((j) => ["sending", "unknown"].includes(j.status)),
      "Check pending Discord requests first.",
    );
    e.cancelled = true;
    delete e.code;
    delete e.expires;
    e.jobs = e.jobs.filter((j) => j.status === "sent");
    schedule(e);
    return;
  }
  if (op === "code") {
    check(
      c.can("moderate") && e.checkIn && live,
      "Only hosts can open check-in during a live event.",
    );
    e.code = b.close ? undefined : String(randomInt(100000, 1000000));
    e.expires = b.close
      ? undefined
      : Math.min(e.end, now + (e.codeMinutes || 10) * minute);
    return;
  }
  if (op === "verify") {
    check(
      c.can("manage") && now >= e.start,
      "An admin can confirm attendance after the event starts.",
    );
    const p = e.people.find((p) => p.id === b.member);
    check(
      p && c.users[p.id] && !p.verified,
      "Unknown or already confirmed participant.",
    );
    if (e.discord)
      check(
        c.users[p.id].discordMember,
        "Member has not linked and verified Discord.",
      );
    p.verified = now;
    p.verifiedBy = me.id;
    const user = c.users[p.id];
    if (e.badge && !user.badges.includes(e.badge)) user.badges.push(e.badge);
    if (
      e.sync &&
      e.grantRole &&
      !e.sample &&
      user.discordMember &&
      user.discordId &&
      (e.target ? e.target.role : process.env.TOFU_DISCORD_EVENT_ROLE_ID)
    )
      add(e, "role", now, now + 1440 * minute, user.discordId);
    return;
  }
  const p = e.people.find((p) => p.id === me.id);
  check(now < e.end, "This event has ended.");
  if (op === "withdraw") {
    check(
      p && !p.checked && !p.verified,
      "Checked-in members cannot withdraw.",
    );
    e.people = e.people.filter((row) => row.id !== me.id);
    return;
  }
  if (e.discord)
    check(me.discordMember, "Link Discord and join the Tofu server to attend.");
  if (op === "rsvp") {
    if (p) return;
    check(!e.capacity || e.people.length < e.capacity, "This event is full.");
    e.people.push({ id: me.id, at: now });
    return;
  }
  check(live && p, "RSVP and wait for the event to begin.");
  if(op==="wheelChoice"){
    check(e.program?.type==="wheel" && !e.decision && !me.blocked && (b.pick===null || isSlice(b.pick)),"Choose an available prompt before the host closes the wheel.");
    if(b.pick===null)delete p.choice;
    else p.choice=b.pick;
    return {id:e.id};
  }
  if(op==="ask"){
    check(e.program?.type==="ama","Not a Q&A event.");
    postLetter(p,b.text,now);
    return;
  }
  if(op==="stamp"){
    check(e.program?.type==="hunt" && c.catalogue?.hunt, "The trail is closed.");
    p.stamps=stamp(p.stamps||0,b.step,b.pick);
    p.clicked ??= now;
    if(p.stamps===3)p.postcard ??= now;
    return {stamps:p.stamps,postcard:p.postcard};
  }
  if (op === "voice") {
    const channel = voiceChannel(e),
      token = process.env.TOFU_DISCORD_BOT_TOKEN;
    check(
      !c.demo &&
        channel &&
        token &&
        me.discordMember &&
        /^\d{15,22}$/.test(me.discordId || ""),
      "Link Discord to verify attendance.",
    );
    const res = await fetch(
      "https://discord.com/api/v10/guilds/" +
        process.env.TOFU_DISCORD_GUILD_ID +
        "/voice-states/" +
        me.discordId,
      {
        headers: { Authorization: "Bot " + token },
        signal: AbortSignal.timeout(4000),
        redirect: "error",
      },
    );
    check(
      res.ok && (await res.json()).channel_id === channel,
      "Could not confirm presence in this event channel. Contact your host.",
    );
    p.voiceAt ??= now;
    return;
  }
  if (op === "join") {
    if (e.program && b.activity)
      check(
        visibleStops(e.program, c.catalogue).some(Boolean),
        "This activity is no longer available.",
      );
    p.clicked ??= now;
    return;
  }
  if (op === "check") {
    check(
      e.checkIn &&
        e.code &&
        Number(e.expires) > now &&
        e.code === clean(b.code, 12),
      "Code incorrect or expired. Ask your host for a fresh code.",
    );
    p.checked ??= now;
    return;
  }
  throw Error("Unknown event action.");
}

function voiceChannel(e: Activity) {
  const guild = process.env.TOFU_DISCORD_GUILD_ID;
  const url = new URL(e.url);
  const [, base, gid, channel] = url.pathname.split("/");
  return url.hostname === "discord.com" &&
    base === "channels" &&
    gid === guild &&
    /^\d{15,22}$/.test(channel)
    ? channel
    : null;
}

export function discordReady() {
  const env = process.env;
  return (
    env.HUB_DEMO !== "1" &&
    env.HUB_DISCORD_SEND === "1" &&
    !!env.TOFU_DISCORD_BOT_TOKEN &&
    [env.TOFU_DISCORD_GUILD_ID, env.TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID].every(
      (s) => /^\d{15,22}$/.test(s || ""),
    ) &&
    /^https:\/\/[^/?#]+\/?$/.test(env.HUB_PUBLIC_URL || "")
  );
}

function payload(e: Activity, j: Task) {
  const env = process.env,
    guild = env.TOFU_DISCORD_GUILD_ID;
  const link = env.HUB_PUBLIC_URL!.replace(/\/$/, "") + "/#events/" + e.id;
  if (j.kind === "calendar") {
    const path = "/guilds/" + guild + "/scheduled-events";
    return {
      method: e.calendarId ? "PATCH" : "POST",
      path: e.calendarId ? path + "/" + e.calendarId : path,
      body: e.cancelled
        ? { status: e.start > Date.now() ? 4 : 3 }
        : {
            name: e.title,
            description: e.description,
            scheduled_start_time: new Date(e.start).toISOString(),
            scheduled_end_time: new Date(e.end).toISOString(),
            privacy_level: 2,
            entity_type: 3,
            channel_id: null,
            entity_metadata: { location: link },
          },
    };
  }
  if (j.kind === "role") {
    const role = e.target ? e.target.role : env.TOFU_DISCORD_EVENT_ROLE_ID;
    check(
      [j.user, role].every((id) => /^\d{15,22}$/.test(id || "")),
      "Invalid role settings",
    );
    return {
      method: "PUT",
      path: "/guilds/" + guild + "/members/" + j.user + "/roles/" + role,
      body: undefined,
    };
  }
  const edit = j.kind === "announcement" && e.messageId;
  const content = e.messages
    ? message(
        e.messages[e.cancelled ? "cancel" : j.kind],
        e,
        "<t:" + Math.floor(e.start / 1000) + ":F>",
        link,
      )
    : (e.cancelled
        ? "Cancelled · "
        : j.kind === "reminder"
          ? "Reminder · "
          : "") +
      e.title +
      "\n<t:" +
      Math.floor(e.start / 1000) +
      ":F> · " +
      e.place +
      "\n" +
      link;
  return {
    method: edit ? "PATCH" : "POST",
    path:
      "/channels/" +
      (e.target?.channel || env.TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID) +
      "/messages" +
      (edit ? "/" + edit : ""),
    body: {
      content,
      allowed_mentions: { parse: [] },
      ...(!edit && { nonce: j.id.slice(0, 24), enforce_nonce: true }),
    },
  };
}

// Commit the claim before contacting Discord. A crash or an ambiguous network
// response needs reconciliation, never a blind duplicate external POST.
export async function tick(
  transact: (fn: (state: State) => Promise<any>) => Promise<any>,
) {
  if (!discordReady()) return;
  const now = Date.now();
  const claim = await transact(async (s) => {
    for (const e of s.items) {
      if (!e.published || e.sample || !e.sync) continue;
      for (const job of e.jobs) {
        if (job.status === "sending") break;
        if (job.status !== "waiting" || job.at > now) continue;
        if (job.until <= now) {
          job.status = "expired";
          continue;
        }
        // Freeze the deployment default before the first outbound request.
        e.target ??= {
          id: "",
          name: "Server default",
          channel: process.env.TOFU_DISCORD_ANNOUNCEMENT_CHANNEL_ID!,
          role: process.env.TOFU_DISCORD_EVENT_ROLE_ID || "",
        };
        job.status = "sending";
        return { event: e, job };
      }
    }
  });
  if (!claim) return;
  const { event, job } = claim;
  let status: Task["status"] = "unknown",
    remote: string | undefined,
    error = "Check Discord before replaying this request.";
  try {
    const req = payload(event, job);
    const res = await fetch("https://discord.com/api/v10" + req.path, {
      method: req.method,
      signal: AbortSignal.timeout(8000),
      redirect: "error",
      headers: {
        Authorization: "Bot " + process.env.TOFU_DISCORD_BOT_TOKEN,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(req.body),
    });
    if (res.ok) {
      if (req.method !== "PUT") {
        const obj = await res.json();
        if (!/^\d{15,22}$/.test(obj.id)) throw Error();
        remote = obj.id;
      }
      status = "sent";
    } else if (res.status >= 400 && res.status < 500 && res.status !== 408) {
      status = "failed";
      error = "Discord HTTP " + res.status;
    }
  } catch {
    /* deliberately leave uncertain */
  }
  await transact(async (s) => {
    const e = s.items.find((e) => e.id === event.id);
    const task = e?.jobs.find((j) => j.id === job.id);
    if (!task || !e) return;
    Object.assign(task, {
      status,
      error: status === "sent" ? undefined : error,
      remote,
    });
    if (status === "sent") Object.assign(task, { sentAt: Date.now() });
    if (remote && job.kind === "calendar") e.calendarId = remote;
    if (remote && job.kind === "announcement") e.messageId = remote;
  });
}
