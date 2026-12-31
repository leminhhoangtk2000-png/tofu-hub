import { defaults, gates } from "../config/schema";
import type { Context } from "../contract";
import type { Campaign, Entry } from "./types";

// API, image delivery and interactions must agree on the two public surfaces.
export function galleryAccess(c: Context, campaigns: Campaign[]) {
  const permit = gates(c.config, c.me);
  const categories = c.config?.categories ?? defaults("categories");
  const listed = new Set(
    categories.filter((x) => x.active && x.gallery).map((x) => x.id),
  );
  const byId = new Map(campaigns.map((x) => [x.id, x]));
  function inGallery(e: Entry) {
    const q = byId.get(e.campaign);
    return (
      permit.galleryBrowse &&
      listed.has(e.category) &&
      (!e.campaign || (q?.live && q.showGallery))
    );
  }
  function canRead(e: Entry) {
    if (c.can("moderate") || c.can("manage")) return true;
    if (
      e.author === c.me?.id &&
      permit[e.campaign ? "questBrowse" : "galleryBrowse"]
    )
      return true;
    return (
      e.status === "published" &&
      (inGallery(e) || (permit.questBrowse && byId.get(e.campaign)?.live))
    );
  }
  return {
    permit,
    categories,
    inGallery,
    canRead,
    canReadQuest: (q: Campaign) =>
      c.can("draft") || c.can("manage") || (q.live && permit.questBrowse),
  };
}
