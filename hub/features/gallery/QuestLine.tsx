import { useState, useEffect } from "react";
import type { Quest, Post } from "./shared";
import { useFeed } from "../town/feed";
import { noticeList } from "../town/notices";

export function QuestLine({
  gallery = true,
  pinned,
  campaigns,
  posts,
  go,
  initial,
  select,
}: {
  gallery?: boolean;
  pinned?: string;
  campaigns: Quest[];
  posts: Post[];
  go: (page: string, id?: string) => void;
  initial: string;
  select: (id: string) => void;
}) {
  const [now, set] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => set(Date.now()), 15000);
    return () => clearInterval(timer);
  }, []);
  const items = noticeList(campaigns, now);
  const pick = Math.max(
    0,
    initial
      ? items.findIndex((x) => x.id === initial)
      : items.findIndex((x) => x.type === "poster"),
  );
  const entry = items[pick];
  const [unrolled, unroll] = useState("");
  const [play, tap] = useState(0);
  const expanded = !!entry && unrolled === entry.id;
  const kit = entry?.kit;
  useEffect(() => {
    unroll("");
  }, [entry?.id]);
  const examples = posts
    .filter(
      (p) => gallery && p.campaign === entry?.id && p.image && p.showGallery,
    )
    .slice(0, 2);
  useFeed({
    kind: "line",
    gallery,
    expanded,
    play,
    pinned,
    items,
    pick,
    prints: examples.map((p) => ({
      id: p.id,
      title: p.title,
      stage: p.sample ? "Sample" : "Community",
      cover: p.image,
      type: "print",
      when: "@" + p.name,
    })),
  });
  const turn = (step: number) =>
    select(items[(pick + step + items.length) % items.length].id);
  return (
    <section className="quest-line" data-charms={items.length === 1 || expanded ? "yes" : undefined}>
      <div className="cord-tools">
        {items.length > 1 && (
          <button
            aria-label="Previous quest"
            data-line-prev
            onClick={() => turn(-1)}
          >
            ‹
          </button>
        )}
        <strong aria-live="polite">
          {entry
            ? "Quest " + (pick + 1) + " / " + items.length
            : "New quests coming soon"}
        </strong>
        {items.length > 1 && (
          <button
            aria-label="Next quest"
            data-line-next
            onClick={() => turn(1)}
          >
            ›
          </button>
        )}
        {entry && (
          <button
            data-line-route="mosaic"
            onClick={() => {
              select(entry.id);
              go("challenges", "mosaic/" + entry.id);
            }}
          >
            Mosaic
          </button>
        )}
        {entry && (
          <button
            data-line-route="trail"
            onClick={() => {
              select(entry.id);
              go("challenges", "trail/" + entry.id);
            }}
          >
            Trail map
          </button>
        )}
        {gallery && <button data-line-gallery onClick={() => go("gallery")}>Gallery</button>}
      </div>
      {entry && (
        <div className="cord-foot">
          {kit && (
            <button
              className="quest-pull"
              data-pull-kit
              data-form-back={expanded ? "" : undefined}
              aria-expanded={expanded}
              aria-label={
                (expanded ? "Close" : "Open") + " quest kit · " + entry.title
              }
              onClick={() => unroll(expanded ? "" : entry.id)}
            >
              {expanded ? "Roll up" : "Quest kit"}
            </button>
          )}
          {expanded && kit && (
            <>
              <span className="kit-words" role="status">
                {kit.heading} · {kit.lines.join(" · ")}
              </span>
              <button data-toy-action onClick={() => tap((n) => n + 1)}>
                {kit.action}
              </button>
            </>
          )}
          <button
            aria-label={"Read quest · " + entry.title}
            data-line-open
            className="primary"
            onClick={() => {
              select(entry.id);
              go("challenges", entry.id);
            }}
          >
            {pinned === entry.id ? "Pinned · Read quest →" : "Read quest →"}
          </button>
          {examples.map((p, i) => (
            <button
              key={p.id}
              data-mounted={items.length + i < 3 ? "yes" : "no"}
              data-line-item={-i - 1}
              onClick={() => go("gallery", p.id)}
              aria-label={"View " + p.title}
            >
              <img src={p.image} alt="" />
            </button>
          ))}
        </div>
      )}
      <div className="cord-list">
        {items.map((q, i) => (
          <button
            key={q.id}
            data-line-item={i}
            onClick={() => {
              select(q.id);
              go("challenges", q.id);
            }}
          >
            <img alt="" src={q.cover} />
            <strong>{q.title}</strong>
            {q.stage} · {q.when}
          </button>
        ))}
      </div>
    </section>
  );
}
