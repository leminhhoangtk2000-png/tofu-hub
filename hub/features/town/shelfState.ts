export type Keepsake = {
  id: string;
  type: "badge" | "cup" | "print" | "figure";
  title: string;
  image?: string;
};
export type Display = { items: Keepsake[]; slots: string[]; revision: number };
export function arrange(slots: string[], item: string, at: number) {
  const before = slots.indexOf(item);
  const next = slots.slice();
  if (before >= 0) next[before] = at < 0 ? "" : slots[at];
  if (at >= 0) next[at] = item;
  return next;
}
export function readShelf(
  record: Omit<Display, "items"> | undefined,
  items: Keepsake[],
): Display {
  const valid = new Set(items.map((x) => x.id));
  return {
    items,
    revision: record?.revision ?? 0,
    slots: [0, 1, 2].map((i) =>
      valid.has(record?.slots[i]) ? record.slots[i] : "",
    ),
  };
}
export function saveShelf(current: Display, slots: unknown, revision: unknown) {
  if (revision !== current.revision)
    throw Error("Your shelf changed in another window. Load the latest shelf.");
  if (
    !Array.isArray(slots) ||
    slots.length !== 3 ||
    slots.some(
      (id, i) =>
        id !== "" &&
        (!current.items.some((x) => x.id === id) || slots.indexOf(id) !== i),
    )
  )
    throw Error("A keepsake is unavailable. Load the latest shelf.");
  return { slots: slots.slice() as string[], revision: current.revision + 1 };
}
export type ShelfFeed = {
  kind: "shelf";
  objects: (Keepsake | undefined)[];
  held: string;
  inspect?: { angle: number; rotate: (delta: number) => void };
  pick: (n: number) => void;
  drop: (from: number, to: number) => void;
  cycle: (dir: number) => void;
};

export type Origin = { page: string; id: string; label: string; shell?: string };
export function shelfOrigin(
  item: Keepsake,
  entries: {id:string; status:string; showGallery:boolean; image?:string}[],
  looks: {shell:string; owned:boolean}[],
  events: {id:string; badge?:string; mine?:{verified?:number}; cancelled?:boolean}[],
): Origin | undefined {
  if (item.type === "print") {
    const work = entries.find(e => e.id === item.image && e.status === "published" &&
      e.showGallery && e.image);
    if (work) return { page:"gallery", id:work.id, label:"Visit artwork" };
  }
  if (item.type === "cup")
    return { page:"arena", id:"cups/" + item.id.slice(4) + "/award", label:"Trophy ceremony" };
  if (item.type === "figure") {
    const shell = item.id.slice(7);
    if (looks.some(x => x.shell === shell && x.owned))
      return { page:"profile", id:"shells", shell, label:"Try in mirror" };
  }
  if (item.type === "badge") {
    const matches = events.filter(e => e.mine?.verified && !e.cancelled && e.badge === item.id.slice(6));
    if (matches.length === 1)
      return { page:"events", id:matches[0].id, label:"Event ticket" };
  }
}
