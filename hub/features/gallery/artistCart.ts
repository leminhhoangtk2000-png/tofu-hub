import type { Entry } from "./types";
import type { Post } from "./shared";

// The account key is used only inside the server. Expose a short list of
// already public post IDs, never the author or the rest of their submissions.
export function artistLinks(entries: Entry[], publicIds: Set<string>) {
  const byAuthor = new Map<string, string[]>();
  const eligible = entries
    .filter((e) => e.author && !e.sample && publicIds.has(e.id))
    .sort(
      (a, b) =>
        (b.publishedAt ?? b.created) - (a.publishedAt ?? a.created) ||
        a.id.localeCompare(b.id),
    );
  for (const e of eligible) {
    const ids = byAuthor.get(e.author) ?? [];
    if (ids.length < 4) ids.push(e.id);
    byAuthor.set(e.author, ids);
  }
  return Object.fromEntries(
    eligible.map((e) => [
      e.id,
      byAuthor
        .get(e.author)!
        .filter((id) => id !== e.id)
        .slice(0, 3),
    ]),
  );
}
export function cartSelection(
  posts: Post[],
  origin: string,
  links?: Record<string, string[]>,
) {
  const works = posts.filter(
    (p) => p.showGallery && p.status === "published" && p.image,
  );
  const source = works.find((p) => p.id === origin);
  if (!source) return [];
  const ids = source.sample
    ? works
        .filter(
          (p) => p.sample && p.category === source.category && p.id !== origin,
        )
        .map((p) => p.id)
    : (links?.[origin] ?? []);
  const others = works
    .filter(
      (p) =>
        p.id !== origin && !!p.sample === !!source.sample && ids.includes(p.id),
    )
    .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  return others.length ? others.slice(0, 3) : [source];
}
export type CartFrame = Pick<Post, "name" | "title" | "image" | "id">;
export type CartFeed = {
  kind: "artistCart";
  works: CartFrame[];
  index: number;
  select: (index: number) => void;
  open: () => void;
  back: () => void;
};

// The first piece gets the arch. Give each artist a turn before returning
// to a prolific account. Only public work IDs leave the server.
export function roomOrder(entries: Entry[], allowed: Set<string>) {
  const turns = new Map<string, number>();
  const byRound: string[][] = [];
  const eligible = entries
    .filter((e) => allowed.has(e.id))
    .sort(
      (a, b) =>
        Number(!!b.featured) - Number(!!a.featured) ||
        (b.publishedAt ?? b.created) - (a.publishedAt ?? a.created) ||
        a.id.localeCompare(b.id),
    );
  for (const work of eligible) {
    const artist =
      work.sample || !work.author
        ? "sample:" + work.id
        : "member:" + work.author;
    const turn = turns.get(artist) ?? 0;
    (byRound[turn] ??= []).push(work.id);
    turns.set(artist, turn + 1);
  }
  return byRound.flat();
}
