import { badgeLabel } from "../config/schema";
import { valid } from "../core";
import { shells } from "../shared";
import { galleryAccess } from "../gallery/access";
import type { Context } from "../contract";
import { type Keepsake, readShelf, saveShelf } from "./shelfState";

export function personalShelf(
  s: any,
  c: Context,
  available: Record<string, boolean>,
  write?: { slots: unknown; revision: unknown },
) {
  const me = c.me;
  if (!me) {
    if (write) throw Error("Sign in first.");
    return;
  }
  const items: Keepsake[] = [];
  if (available.arena)
    for (const cup of s.arena.cups)
      if (cup.round === "Published" && cup.champion === me.id)
        items.push({ id: "cup:" + cup.id, type: "cup", title: cup.name });
  for (const badge of new Set(me.badges))
    items.push({
      id: "badge:" + badge,
      type: "badge",
      title: badgeLabel(badge, c.config?.badges).label,
    });
  if (available.gallery) {
    const { inGallery } = galleryAccess(c, s.gallery.campaigns);
    for (const clip of s.gallery.clips || []) {
      if (clip.user !== me.id) continue;
      const e = s.gallery.entries.find(
        (e) =>
          e.id === clip.entry &&
          e.status === "published" &&
          e.image &&
          inGallery(e),
      );
      if (e)
        items.push({
          id: "print:" + clip.key,
          type: "print",
          title: e.title,
          image: e.id,
        });
    }
  }
  for (const shell of shells)
    if ((available.collection || shell === "Original") && valid(me, shell))
      items.push({
        id: "figure:" + shell,
        type: "figure",
        title: c.config?.catalog?.find((x) => x.id === shell)?.name || shell,
      });
  const current = readShelf(s.core.shelves?.[me.id], items);
  if (write) {
    const record = saveShelf(current, write.slots, write.revision);
    (s.core.shelves ??= {})[me.id] = record;
    return { items, ...record };
  }
  return current;
}
