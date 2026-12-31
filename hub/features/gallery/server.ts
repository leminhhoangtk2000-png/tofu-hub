import { parseScore, ready } from "../studio/score";
import {artistLinks,roomOrder} from "./artistCart";
import {currentExhibition,scheduleShow,type Exhibition} from "./exhibitions";
import { galleryAccess } from "./access";
import { defaults, gates, socialHosts } from "../config/schema";
import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { put } from "../media";
import type { Context } from "../contract";
import { period, phase } from "./types";
import type { Campaign, Entry, Award } from "./types";

type Vote = {
  id: string;
  user: string;
  entry: string;
  campaign: string;
  day: number;
  at: number;
  invalid?: string;
};
type State = {
  exhibitions?:Exhibition[];
  clips?: {user:string;entry:string;key:string}[];
  entries: Entry[];
  campaigns: Campaign[];
  likes: { entry: string; user: string }[];
  votes: Vote[];
  reports: { entry: string; user: string; reason: string }[];
};
const DAY = 86400000;

export function seed(demo: boolean): State {
  const now = Date.now();
  const entries: Entry[] = demo
    ? [
        ["Sunlit studio", "Mochi", "Desk", "a.webp"],
        ["Midnight arcade", "Kai", "Desk", "b.webp"],
        ["Dumpling Tofu", "Luna", "Shell", "43.png"],
        ["Strawberry corner", "Mia", "Desk", "c.webp"],
        ["Forest friend", "Ren", "Shell", "44.png"],
        ["Quiet hours", "Ollie", "Desk", "d.webp"],
        ["Toast buddy", "Sunny", "Shell", "38.png"],
      ].map(([title, author, category, file], i) => ({
        id: "sample-" + i,
        title,
        author,
        category: category as Entry["category"],
        caption: "Illustrative concept · demo entry",
        image: "/" + file,
        url: "",
        campaign: i < 2 ? "desk" : "",
        status: "published",
        featured: i === 1 || i === 2,
        created: now - i * 1000,
        note: "",
        sample: true,
      }))
    : [];
  const campaigns: Campaign[] = demo
    ? [
        {
          id: "desk",
          title: "Make room for Tofu!",
          about:
            "Where would your little companion sit? Show us your favorite desk corner.",
          cover: "/hero.webp",
          kind: "creative",
          rules:
            "One original photo per member. Hide personal information. This is a local demonstration with no cash prizes.",
          category: "Desk",
          needsImage: true,
          needsUrl: false,
          needsCaption: false,
          discord: false,
          showGallery: true,
          starts: now - DAY,
          ends: now + 14 * DAY,
          voteFrom: now - DAY,
          voteUntil: now + 21 * DAY,
          mode: "multiple",
          limit: 3,
          resetHour: 0,
          voteSelf: false,
          voteChange: true,
          visibility: "public",
          leaderboard: true,
          awards: [
            {
              name: "Community favorite",
              prize: "Demo recognition",
              method: "votes",
              count: 1,
              winners: [],
            },
          ],
          live: true,
        },
      ]
    : [];
  return { entries, campaigns, votes: [], likes: [], reports: [] };
}

function check(ok: unknown, error: string): asserts ok {
  if (!ok) throw Error(error);
}
function clean(x: unknown, max: number, required = false) {
  const s = typeof x === "string" ? x.trim() : "";
  check(
    s.length <= max && (!required || s),
    "Check required fields and text length.",
  );
  return s;
}
function number(x: unknown, min: number, max: number) {
  const n = Number(x);
  check(
    Number.isSafeInteger(n) && n >= min && n <= max,
    "Invalid number or date.",
  );
  return n;
}
function choice<T extends string>(x: any, items: T[]): T {
  check(items.includes(x), "Invalid selection.");
  return x;
}
export const imageUrl = (s: string) =>
  !s || s.startsWith("/") ? s : "/api/media?id=" + encodeURIComponent(s);
async function upload(value: string) {
  if (!value) return "";
  check(
    typeof value === "string" &&
      value.length <= 8000000 &&
      /^data:image\/(?:jpeg|png|webp);base64,/.test(value),
    "Use a JPEG, PNG or WebP under 5 MB.",
  );
  let bytes: Buffer;
  try {
    const b = Buffer.from(value.split(",")[1], "base64");
    if (b.length > 5 * 1024 * 1024) throw Error();
    const image = sharp(b, { limitInputPixels: 25000000 });
    const meta = await image.metadata();
    if (!["jpeg", "png", "webp"].includes(meta.format) || meta.pages > 1)
      throw Error();
    bytes = await image
      .rotate()
      .resize({
        width: 1440,
        height: 1440,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85 })
      .toBuffer();
  } catch {
    throw Error(
      "Choose a still JPG, PNG or WebP image up to 5 MB and 25 megapixels.",
    );
  }
  return put(bytes);
}
function social(value: unknown, platforms: string[] = []) {
  const raw = clean(value, 800);
  if (!raw) return "";
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw Error("Use a valid social post URL.");
  }
  check(
    url &&
      url.protocol === "https:" &&
      !url.username &&
      !url.password &&
      !url.port &&
      url.pathname.length > 1 &&
      Object.entries(socialHosts).some(
        ([key, domains]) =>
          (!platforms.length || platforms.includes(key)) &&
          domains.some(
            (domain) =>
              url.hostname === domain || url.hostname.endsWith("." + domain),
          ),
      ),
    "Use an HTTPS post link from " + (platforms.length ? platforms : Object.keys(socialHosts)).join(", ") + ".",
  );
  return url.href;
}

const score = (s: State, id: string) =>
  s.votes.filter((v) => v.entry === id && !v.invalid).length;
const userVotes = (s: State, c: Campaign, user: string) =>
  s.votes.filter(
    (v) => v.campaign === c.id && v.user === user && v.day === period(c),
  );
const canDraft = (c: Context) => c.can("manage") || c.can("draft");
const canReview = (c: Context) => c.can("manage") || c.can("moderate");
export function view(s: State, c: Context) {
  const user = c.me?.id,
    manage = c.can("manage"),
    moderate = canReview(c),
    draft = canDraft(c);
  const { categories, permit, canRead, canReadQuest, inGallery } =
    galleryAccess(c, s.campaigns);
  const campaigns = s.campaigns.filter(canReadQuest).map((x) => ({
    ...x,
    follows: x.follows && s.campaigns.some(q => q.id === x.follows && canReadQuest(q)) ? x.follows : "",
    cover: imageUrl(x.cover),
    phase: phase(x),
    leaderboard: x.leaderboard && (manage || permit.ranking),
    used: user ? userVotes(s, x, user).length : 0,
    awards: x.awards.map((a) => ({
      ...a,
      winners: x.resultsAt || manage ? a.winners : [],
    })),
  }));
  const entries = s.entries.filter(canRead).map((p) => {
    const { author, note, submissionKeys, ...fields } = p;
    const camp = s.campaigns.find((x) => x.id === p.campaign);
    const liked = s.likes.filter((l) => l.entry === p.id);
    const votesVisible =
      camp &&
      (manage ||
        camp.visibility === "public" ||
        (camp.visibility === "end" && Date.now() >= camp.voteUntil));
    return {
      ...fields,
      name: p.sample ? p.author : c.users[p.author]?.name || "Neighbor",
      mine: author === user,
      categoryName:
        categories.find((x) => x.id === p.category)?.name || p.category,
      town: categories.some((x) => x.id === p.category && x.active && x.town),
      showGallery: inGallery(p),
      image: imageUrl(p.image),
      note: author === user || moderate ? note : undefined,
      likes: liked.length,
      liked: liked.some((l) => l.user === user),
      reports: moderate
        ? s.reports.filter((r) => r.entry === p.id).map((r) => r.reason)
        : undefined,
      voted:
        camp && user
          ? userVotes(s, camp, user).some((v) => v.entry === p.id && !v.invalid)
          : false,
      votes: votesVisible ? score(s, p.id) : null,
    };
  });
  const now=Date.now();
  const works=entries.filter(e=>e.status==="published"&&e.image&&e.showGallery);
  const schedule=s.exhibitions||[];
  const demoWorks=works.filter(e=>e.sample&&e.category==="Desk").map(e=>e.id);
  const demoShow:Exhibition|undefined=c.demo&&!schedule.length&&demoWorks.length>=3?
    {id:"tiny-desks",title:"Tiny desks",works:demoWorks,cover:demoWorks[0],start:0,end:8640000000000000,palette:"meadow",version:1,sample:true}:undefined;
  return {
    exhibition:currentExhibition(schedule,new Set(works.map(e=>e.id)),now)??demoShow,
    roomOrder:roomOrder(s.entries,new Set(works.filter(e=>e.town).map(e=>e.id))),
    artistLinks:artistLinks(s.entries,new Set(works.map(e=>e.id))),
    exhibitionClock:now,
    nextExhibition:schedule.find(x=>x.start>now)?.start,
    schedule:manage?schedule:undefined,
    album:user?(s.clips||[]).filter(x=>x.user===user).map(x=>({
      key:x.key,
      id:entries.some(e=>e.id===x.entry&&e.status==="published"&&e.showGallery&&e.image)?x.entry:""
    })):[],
    categories,
    permit,
    templates: draft ? c.config?.campaigns : undefined,
    entries,
    campaigns,
    manage,
    moderate,
    draft,
    votes: manage
      ? s.votes.map(({ user, ...v }) => ({
          ...v,
          voter: c.users[user]?.name || "Neighbor",
        }))
      : undefined,
    stats: c.can("stats")
      ? {
          pending: s.entries.filter((e) => e.status === "pending").length,
          published: s.entries.filter(
            (e) => e.status === "published" && !e.sample,
          ).length,
          totalVotes: s.votes.filter((v) => !v.invalid).length,
          flags: s.reports.length,
        }
      : undefined,
  };
}

async function saveCampaign(s: State, c: Context, b: any) {
  const prev = s.campaigns.find((x) => x.id === b.id);
  check(
    canDraft(c) && (!(prev?.live || b.live) || c.can("manage")),
    "Campaign editor access required.",
  );
  check(!b.id || prev, "Unknown campaign.");
  check(
    !prev?.resultsAt,
    "Results published. Duplicate this challenge to run it again.",
  );
  if (b.platforms !== undefined)
    check(
      Array.isArray(b.platforms) &&
        b.platforms.every(
          (k) => typeof k === "string" && Object.hasOwn(socialHosts, k),
        ),
      "Check platforms",
    );
  const mode = choice(b.mode, [
    "off",
    "single",
    "multiple",
    "unlimited",
    "daily",
  ]);
  const starts = number(b.starts, 1, 8640000000000000),
    ends = number(b.ends, starts + 1, 8640000000000000);
  const voteFrom =
    mode === "off" ? starts : number(b.voteFrom, starts, 8640000000000000);
  const voteUntil =
    mode === "off"
      ? ends
      : number(b.voteUntil, Math.max(ends, voteFrom + 1), 8640000000000000);
  check(
    Array.isArray(b.awards) && b.awards.length <= 20,
    "Add up to 20 awards.",
  );
  const awards: Award[] = b.awards.map((a: any) => ({
    name: clean(a.name, 80, true),
    prize: clean(a.prize, 140, true),
    method: choice(a.method, mode === "off" ? ["admin"] : ["admin", "votes"]),
    count: number(a.count, 1, 100),
    winners: [],
  }));
  const next: Campaign = {
    id: prev?.id || randomUUID(),
    title: clean(b.title, 100, true),
    about: clean(b.about, 1600, true),
    rules: clean(b.rules, 2400, true),
    kind: choice(b.kind, ["creative", "social"]),
    cover: prev?.cover || "/hero.webp",
    category: choice(b.category, [
      "Any",
      ...(c.config?.categories || defaults("categories"))
        .filter((x) => (x.active && x.submit) || x.id === prev?.category)
        .map((x) => x.id),
    ]),
    maxEntries: number(b.maxEntries ?? prev?.maxEntries ?? 1, 1, 20),
    platforms: Object.keys(socialHosts).filter((k) =>
      (b.platforms ?? prev?.platforms ?? []).includes(k),
    ),
    needsImage: !!b.needsImage,
    needsUrl: !!b.needsUrl,
    needsCaption: !!b.needsCaption,
    discord: !!b.discord,
    showGallery: !!b.showGallery,
    starts,
    ends,
    voteFrom,
    voteUntil,
    mode,
    limit: mode === "single" ? 1 : number(b.limit || 3, 1, 500),
    resetHour: number(b.resetHour || 0, 0, 23),
    voteSelf: !!b.voteSelf,
    voteChange: !!b.voteChange,
    visibility: choice(b.visibility, ["public", "end", "admin"]),
    leaderboard: !!b.leaderboard,
    live: !!b.live,
    awards,
  };
  next.follows = clean(b.follows ?? prev?.follows ?? "", 64);
  next.stampsNeeded = number(b.stampsNeeded ?? prev?.stampsNeeded ?? 1, 1, next.maxEntries);
  // Validate the complete path before uploading a cover or mutating the store.
  const seen = new Set([next.id]);
  let link = next.follows;
  while (link) {
    check(!seen.has(link), "A quest trail cannot loop.");
    seen.add(link);
    const earlier = s.campaigns.find(q => q.id === link);
    check(earlier && (!next.live || earlier.live), "Choose a published predecessor before publishing this trail.");
    link = earlier.follows;
  }
  if (next.live && next.follows)
    check(!s.campaigns.some(q => q.id !== next.id && q.live && q.follows === next.follows),
      "This quest already has a next stop.");
  if (!next.live) check(!s.campaigns.some(q=>q.live && q.follows === next.id),
    "Unlink the next public quest first.");
  check(
    next.needsImage || next.needsUrl,
    "Require an image, social post or both.",
  );
  if (prev?.live && s.entries.some((e) => e.campaign === prev.id)) {
    check(
      (prev.maxEntries ?? 1) === next.maxEntries &&
        JSON.stringify(prev.platforms || []) === JSON.stringify(next.platforms),
      "Entry limits and platforms are locked",
    );
    check((prev.follows || "") === next.follows && (prev.stampsNeeded ?? 1) === next.stampsNeeded,
      "Quest trail rules lock after the first entry.");
    check(next.live, "Cannot unpublish a challenge with entries.");
    for (const key of [
      "mode",
      "limit",
      "resetHour",
      "voteSelf",
      "voteChange",
      "discord",
      "category",
      "needsImage",
      "needsUrl",
      "needsCaption",
    ] as const)
      check(
        prev[key] === next[key],
        "Participation and voting rules lock after the first entry.",
      );
  }
  if (b.clone && !prev)
    next.cover = s.campaigns.find((x) => x.id === b.clone)?.cover || next.cover;
  if (b.image) next.cover = await upload(b.image);
  if (prev) Object.assign(prev, next);
  else s.campaigns.unshift(next);
  return { id: next.id };
}
export async function act(
  s: State,
  c: Context,
  op: string,
  b: any,
): Promise<any> {
  check(c.me, "Sign in to participate.");
  const user = c.me.id,
    now = Date.now();
  const permit = gates(c.config, c.me);
  if (["like", "report", "vote"].includes(op))
    check(permit[op], "Action closed");
  if(op==="exhibition"||op==="cancelExhibition"){
    check(c.can("manage"),"Manager access required.");
    const schedule=s.exhibitions||[];
    const old=schedule.find(x=>x.id===b.id);
    if(b.id||op==="cancelExhibition"){
      check(old&&old.version===b.version,"Schedule changed. Refresh and try again.");
      check(old.end>now,"This exhibition has ended.");
    }
    if(op==="cancelExhibition"){
      s.exhibitions=schedule.filter(x=>x.id!==old.id);
      return true;
    }
    const {inGallery}=galleryAccess(c,s.campaigns);
    const ids=new Set(s.entries.filter(e=>e.status==="published"&&e.image&&inGallery(e)).map(e=>e.id));
    const show:Exhibition={id:old?.id||randomUUID(),version:old?.version||0,
      title:clean(b.title,52,true), start:number(b.start,1,8640000000000000),end:number(b.end,now+1,8640000000000000),
      palette:choice(b.palette,["meadow","twilight","peach"] as const),cover:b.cover,works:b.works};
    s.exhibitions=scheduleShow(schedule,show,ids);
    return {id:show.id};
  }
  if (op === "campaign") return saveCampaign(s, c, b);
  if (op === "awards") {
    const camp = s.campaigns.find((x) => x.id === b.id);
    check(
      c.can("manage") &&
        camp &&
        phase(camp) === "Under review" &&
        camp.awards.length,
      "Publish results after the entry and voting periods end.",
    );
    const allowed = s.entries.filter(
      (e) => e.campaign === camp.id && e.status === "published",
    );
    check(
      Array.isArray(b.winners) && b.winners.length === camp.awards.length,
      "Check winners.",
    );
    const winners = camp.awards.map((a, i) => {
      const chosen = b.winners[i];
      check(
        Array.isArray(chosen) &&
          chosen.length === a.count &&
          new Set(chosen).size === a.count,
        "Choose the specified number of winners.",
      );
      for (const id of chosen) {
        const item = allowed.find((e) => e.id === id);
        check(item, "Choose approved entries.");
        check(
          !c.users[item.author]?.blocked,
          "A suspended member cannot receive an award. Review the entry before publishing.",
        );
        if (camp.discord)
          check(
            c.users[item.author]?.discordMember,
            "Winner must be a current Discord member.",
          );
        if (a.method === "votes") {
          const value = score(s, id);
          check(
            value > 0 &&
              !allowed.some(
                (e) => score(s, e.id) > value && !chosen.includes(e.id),
              ),
            "Select the highest valid vote totals. Resolve ties manually.",
          );
        }
      }
      return chosen;
    });
    camp.awards.forEach((a, i) => (a.winners = winners[i]));
    camp.resultsAt = now;
    return true;
  }
  const item = s.entries.find((e) => e.id === b.id);
  if(op==="unclip"){
    s.clips=(s.clips||[]).filter(x=>x.user!==user||x.key!==b.key)
    return true
  }
  if(op==="clip"){
    check(item?.status==="published"&&item.image&&galleryAccess(c,s.campaigns).inGallery(item),"This print is no longer available.")
    const clips=s.clips??=[]
    if(!clips.some(x=>x.user===user&&x.entry===item.id))clips.push({user,entry:item.id,key:randomUUID()})
    return true
  }
  // One attempt is scoped to an author. A retry after a lost response
  // resolves the original receipt even if review has since moved on.
  if(op==="receipt"||(op==="submit"&&b.submissionKey!==undefined)){
    check(typeof b.submissionKey==="string"&&/^[a-f0-9-]{36}$/.test(b.submissionKey),"Invalid submission reference.");
    const prior=s.entries.find(e=>e.author===user&&e.submissionKeys?.includes(b.submissionKey));
    if(prior)return {id:prior.id};
    if(op==="receipt")return {id:""};
  }
  if (op === "submit") {
    check(
      !b.id || (item && item.author === user && item.status === "changes"),
      "This entry cannot be edited.",
    );
    const campaign = clean(b.campaign, 64),
      camp = s.campaigns.find((x) => x.id === campaign),
      url = social(b.url, camp?.platforms);
    check(
      permit[campaign ? "questBrowse" : "galleryBrowse"] &&
        permit[campaign ? "questPost" : "galleryPost"],
      "Submissions are closed.",
    );
    check(!item || item.campaign === campaign, "Choose the same challenge.");
    check(!campaign || camp, "Unknown challenge.");
    check(b.consent === true, "Confirm ownership and display rights.");
    const category = choice(
      b.category,
      (c.config?.categories || defaults("categories"))
        .filter((x) => x.active && x.submit)
        .map((x) => x.id),
    ) as string;
    if (camp) {
      check(phase(camp) === "Open", "Submissions are closed.");
      check(
        !camp.discord || c.me.discordMember,
        "Link Discord and join the server first.",
      );
      check(
        camp.category === "Any" || category === camp.category,
        "Choose the right category.",
      );
      check(!camp.needsUrl || url, "Add your social post.");
      check(
        s.entries.filter(
          (e) =>
            e.author === user &&
            e.id !== item?.id &&
            e.campaign === campaign &&
            e.status !== "rejected",
        ).length < (camp.maxEntries || 1),
        (camp.maxEntries || 1) === 1
          ? "One entry per member."
          : "Entry limit reached.",
      );
    }
    check(
      !s.entries.some(
        (e) => e.author === user && e.created > now - 3000 && !item,
      ),
      "Please wait before submitting another entry.",
    );
    const entry: Entry = {
      id: item?.id || randomUUID(),
      submissionKeys:b.submissionKey?[...(item?.submissionKeys||[]),b.submissionKey]:item?.submissionKeys,
      author: user,
      created: now,
      status: "pending",
      featured: false,
      note: "",
      campaign,
      title: clean(b.title, 80, true),
      caption: clean(b.caption, 1000, camp?.needsCaption),
      url,
      category,
      image: "",
    };
    if (b.studio !== undefined) {
      check(!campaign && b.image && (!item || item.studio), "Use a new Gallery piece.");
      check((c.config?.categories || defaults("categories")).some(x=>x.id===category && x.gallery), "Collection unavailable.");
      entry.studio = parseScore(b.studio);
      check(ready(entry.studio), "Complete your piece before submitting.");
    } else check(!item?.studio, "Revise this piece in Tofu Studio.");
    entry.image = b.image ? await upload(b.image) : item?.image || "";
    check(entry.image || (camp && !camp.needsImage), "Add an image.");
    if (item) Object.assign(item, entry);
    else s.entries.unshift(entry);
    return { id: entry.id };
  }
  check(item, "Unknown entry.");
  const camp = s.campaigns.find((x) => x.id === item.campaign);
  if (op === "review") {
    check(canReview(c), "Moderator access required.");
    const status = choice(b.status, ["published", "rejected", "changes"]);
    check(
      !camp?.resultsAt ||
        status === item.status ||
        !camp.awards.some((a) => a.winners.includes(item.id)),
      "Published winner. Escalate to the owner.",
    );
    item.note = clean(b.note, 400, status !== "published");
    if(status!=="published") delete item.publishedAt;
    else if(item.status!=="published") item.publishedAt=now;
    item.status = status;
    item.featured = status === "published" && !!b.featured;
    s.reports = s.reports.filter((r) => r.entry !== item.id);
    return true;
  }
  check(item.status === "published", "Only approved posts are public.");
  if (["like", "report", "vote"].includes(op))
    check(
      galleryAccess(c, s.campaigns).canRead(item) &&
        (op !== "vote" || permit.questBrowse),
      "Action closed",
    );
  if (op === "report") {
    check(
      !s.reports.some((r) => r.entry === item.id && r.user === user),
      "Report already sent.",
    );
    s.reports.push({
      user,
      entry: item.id,
      reason: clean(b.reason, 300, true),
    });
  } else if (op === "like") {
    const i = s.likes.findIndex((l) => l.user === user && l.entry === item.id);
    if (i >= 0) s.likes.splice(i, 1);
    else s.likes.push({ user, entry: item.id });
  } else if (op === "vote") {
    check(
      camp?.live &&
        camp.mode !== "off" &&
        now >= camp.voteFrom &&
        now < camp.voteUntil &&
        !camp.resultsAt,
      "Voting is closed.",
    );
    check(
      camp.voteSelf || item.author !== user,
      "You cannot vote for your own entry.",
    );
    const current = userVotes(s, camp, user);
    const existing = current.find((v) => v.entry === item.id);
    if (b.cast !== undefined) {
      check(typeof b.cast === "boolean" && b.day === period(camp, now) && b.change === camp.voteChange,
        "The voting period or rules changed. Reopen the artwork.");
      check(!existing?.invalid, "Vote changes are unavailable.");
      if (!!existing === b.cast) return { voted: b.cast };
    }
    if (existing) {
      check(
        !existing.invalid && camp.voteChange,
        "Vote changes are unavailable.",
      );
      s.votes.splice(s.votes.indexOf(existing), 1);
    } else {
      check(
        camp.mode === "unlimited" || current.length < camp.limit,
        "No votes left in this period.",
      );
      s.votes.push({
        id: randomUUID(),
        user,
        entry: item.id,
        campaign: camp.id,
        day: period(camp, now),
        at: now,
      });
    }
  } else if (op === "invalidate") {
    check(
      c.can("manage") && camp && !camp.resultsAt,
      "Manager access required before results.",
    );
    const v = s.votes.find((x) => x.entry === item.id && x.id === b.vote);
    check(v && !v.invalid, "Vote unavailable.");
    v.invalid = clean(b.reason, 300, true);
  } else throw Error("Unknown gallery action.");
  return true;
}
