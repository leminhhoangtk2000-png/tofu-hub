import { inWindow, matchesAudience, socialHosts } from "./schema";
export function choices(data: any) {
  const pairs = (rows: any[] = [], title = (x: any) => x.title || x.name) =>
    rows.map((x) => [x.id, title(x)]);
  const groups =
    data.admin?.audiences || data.admin?.editor?.groups?.live || [];
  const quests = pairs(data.gallery?.campaigns?.filter((x) => x.live));
  const events = pairs(
    data.events?.items?.filter((x) => x.published && !x.cancelled),
  );
  const matches = pairs(
    data.arena?.matches,
    (x) =>
      x.pair.map((f) => f.name).join(" vs ") +
      " · " +
      new Date(x.at).toLocaleString(),
  );
  const art = pairs(
    data.gallery?.entries?.filter(
      (x) =>
        x.status === "published" &&
        x.image &&
        x.showGallery &&
        x.town !== false,
    ),
  );
  const cups = pairs(data.arena?.cups?.filter((x) => x.round !== "Cancelled"));
  const destinations = [
    ["guide", "Town guide"],
    ["gallery", "Gallery"],
    ["arena", "Arena"],
    ["shells", "Shell collection"],
    ["wait", "Waitlist"],
    ["discord", "Discord"],
    ["store", "Store"],
    ["external", "External URL"],
    ...Object.entries({
      quest: quests,
      event: events,
      art,
      cup: cups,
      match: matches,
    }).flatMap(([type, items]) =>
      items.map(([id, label]) => [type + "/" + id, type + " · " + label]),
    ),
  ];
  return {
    categories: pairs(
      data.gallery?.categories?.filter((x) => x.active && x.submit),
    ),
    platforms: Object.keys(socialHosts).map((x) => [x, x]),
    cups,
    quests,
    events,
    matches,
    art,
    destinations,
    people: pairs(data.admin?.users),
    audiences: [
      ["off", "Off"],
      ["guest", "Guests"],
      ["members", "Members"],
      ["pioneer", "Pioneers"],
      ["staff", "Staff"],
      ...pairs(groups),
    ],
  };
}
export function resolveContent(cfg: any, data: any, now = Date.now()) {
  const eligible = (data.gallery?.entries || []).filter(
    (e) =>
      cfg.gates?.galleryBrowse !== false &&
      e.status === "published" &&
      e.town !== false &&
      e.showGallery &&
      e.image,
  );
  function pictures(place: string, max: number) {
    const ids = (cfg.exhibitions || [])
      .filter((x) => inWindow(x, now) && [place, "Both"].includes(x.placement))
      .map((x) => x.art);
    const ordered = [...eligible].sort(
      (a, b) => Number(b.featured) - Number(a.featured),
    );
    const byId = new Map<string, any>(eligible.map((e) => [e.id, e]));
    const rotation = place === "Room" ? data.gallery?.roomOrder ?? [] : [];
    return [...new Set([...ids, ...rotation, ...ordered.map((e) => e.id)])]
      .map((id) => byId.get(id))
      .filter(Boolean)
      .slice(0, max);
  }
  const pin = cfg.pins && inWindow(cfg.pins, now) ? cfg.pins : {};
  const quests = (data.gallery?.campaigns || []).filter(
    (q) =>
      cfg.gates?.questBrowse !== false &&
      q.live &&
      q.starts <= now &&
      q.ends > now &&
      !q.resultsAt,
  );
  const events = (data.events?.items || [])
    .filter((e) => e.published && !e.cancelled && e.end > now)
    .sort((a, b) => a.start - b.start);
  const matches = data.arena?.matches || [];
  const featured = quests.find((q) => q.id === pin.quest) || quests[0];
  const pinnedEvent = events.find((e) => e.id === pin.event);
  const event = pinnedEvent || events[0];
  const match =
    matches.find((m) => m.id === pin.match) || matches.find((m) => m.live);
  function target(n: any) {
    const [type, id] = n.destination.split("/");
    const link = cfg.links || {};
    switch (type) {
      case "":
        return "";
      case "guide":
        return "guide";
      case "external":
        return n.url;
      case "discord":
        return link.showDiscord && (link.discord || data.invite);
      case "store":
        return link.showStore && data.store;
      case "wait":
        return (
          data.flags.waitlist && cfg.gates?.registration !== false && "wait"
        );
      case "shells":
        return data.flags.collection && "#profile/shells";
      case "gallery":
        return cfg.gates?.galleryBrowse !== false && data.gallery && "#gallery";
      case "arena":
        return data.arena && "#arena";
      case "event":
        return events.some((e) => e.id === id) && "#events/" + id;
      case "quest":
        return (
          cfg.gates?.questBrowse !== false &&
          data.gallery?.campaigns?.some(
            (q) => q.id === id && q.live && Math.max(q.voteUntil, q.ends) > now,
          ) &&
          "#challenges/" + id
        );
      case "art":
        return eligible.some((e) => e.id === id) && "#gallery/" + id;
      case "cup":
        return (
          data.arena?.cups?.some(
            (q) => q.id === id && !["Cancelled", "Published"].includes(q.round),
          ) && "#arena/cups/" + id
        );
      case "match":
        return matches.some((m) => m.id === id) && "#arena/" + id;
    }
  }
  const news = (cfg.news || [])
    .filter(
      (n) =>
        n.visible &&
        inWindow(n, now) &&
        matchesAudience(n.audience, data.me, cfg.groups),
    )
    .sort((a, b) => b.priority - a.priority)
    .map((n) => ({ ...n, href: target(n) }))
    .find((n) => !n.destination || n.href);
  return {
    news,
    featured,
    event,
    pinnedEvent,
    match,
    pictures: pictures("Room", 10),
    showcase: pictures("News", 4),
  };
}
export function attribution(search: string) {
  const params = new URLSearchParams(search);
  const tags = ["source", "campaign", "medium", "content"].map((k) =>
    (params.get("utm_" + k) || "").trim().slice(0, 40),
  );
  return tags.some(Boolean) ? JSON.stringify(tags) : "";
}
