import { useState, useEffect } from "react";
import type { Props } from "../contract";
import type { Quest, Post } from "./shared";
import { useFeed } from "../town/feed";
import { milestones } from "./mosaic";
export function MosaicView({
  quest,
  entries,
  ctx,
}: {
  quest: Quest;
  entries: Post[];
  ctx: Props;
}) {
  const { tiles, stages, sample } = milestones(entries, quest.id, ctx.demo);
  const [anchor, setAnchor] = useState(""),
    [focus, inspect] = useState(""),
    [leaf, setLeaf] = useState(-1);
  const current = stages.length - 1;
  const previous = stages.findIndex(
    (n) => n > 0 && tiles[n - 1]?.id === anchor,
  );
  const stage = previous < 0 ? current : previous;
  const count = stages[stage];
  const last = Math.max(0, Math.ceil(count / 9) - 1);
  const page = leaf < 0 ? last : Math.min(last, leaf);
  const visible = tiles.slice(page * 9, Math.min(count, page * 9 + 9));
  const active = visible.findIndex((e) => e.id === focus);
  const item = visible[active];
  const date = tiles[count - 1]?.publishedAt;
  const turn = (by: number) => {
    inspect("");
    setLeaf(-1);
    const n = Math.max(0, Math.min(current, stage + by));
    setAnchor(n === current ? "" : tiles[stages[n] - 1].id);
  };
  const select = (index: number) => inspect(visible[index]?.id || "");
  const cycle = (by: number) => {
    if (item) {
      const n = (active + page * 9 + by + count) % count;
      setLeaf(Math.floor(n / 9));
      inspect(tiles[n].id);
    } else turn(by);
  };
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) void ctx.refresh();
    };
    const timer = setInterval(refresh, 30000);
    return () => {
      clearInterval(timer);
    };
  }, [ctx.refresh]);
  useFeed({
    kind: "mosaic",
    tiles: visible.map((e) => ({ id: e.id, image: e.image })),
    stage,
    count,
    active,
    compare: current > 0,
    select,
    cycle,
    crank: () => turn(stage === current ? -1 : 1),
  });
  return (
    <div className="laurels town-mosaic">
      <div className="hall-heading">
        <strong>{quest.title}</strong>
        <span>
          {sample ? "Sample · " : ""}
          {stage === current ? "Now" : "Earlier"} · {count}{" "}
          {count === 1 ? "tile" : "tiles"}
          {date && stage !== current && !sample
            ? " · " +
              new Date(date).toLocaleString("en-GB", {
                day: "numeric",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })
            : ""}
          {last > 0 ? " · Wall " + (page + 1) + "/" + (last + 1) : ""}
        </span>
      </div>
      <div className="hall-actions">
        <strong aria-live="polite">
          {item
            ? item.title + " · @" + item.name
            : sample
              ? "Sample tiles only · No entries counted"
              : "One tile per approved entry · Withdrawn posts disappear"}
        </strong>
        {!item && current > 0 && (
          <small>Turn the camera handle to compare</small>
        )}
        <div className="row">
          {item ? (
            <>
              <button aria-label="Previous tile" onClick={() => cycle(-1)}>
                ‹
              </button>
              <button data-form-back onClick={() => inspect("")}>
                Whole wall
              </button>
              <button aria-label="Next tile" onClick={() => cycle(1)}>
                ›
              </button>
            </>
          ) : (
            <>
              {current > 0 && (
                <>
                  <button disabled={!stage} onClick={() => turn(-1)}>
                    Earlier
                  </button>
                  <button disabled={stage === current} onClick={() => turn(1)}>
                    Later
                  </button>
                  {stage !== current && (
                    <button onClick={() => turn(current)}>Now</button>
                  )}
                </>
              )}
              {last > 0 && (
                <button onClick={() => setLeaf((page + 1) % (last + 1))}>
                  Next wall
                </button>
              )}
              {!!count && (
                <button
                  className="primary"
                  onClick={() => select(visible.length - 1)}
                >
                  Inspect
                </button>
              )}
              <button onClick={() => ctx.go("challenges", quest.id)}>
                Quest
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
