import { useEffect, useState } from "react";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";
import { questTrail } from "./questTrail";

export function TrailView({ ctx }: { ctx: Props }) {
  const { data, go, me, refresh } = ctx;
  const id = ctx.id.slice(6);
  const stops = questTrail(data.campaigns, data.entries, id);
  const n = stops.findIndex((s) => s.quest.id === id);
  const here = stops[n],
    before = stops[n - 1],
    after = stops[n + 1];
  const [active, select] = useState(1);
  const cycle = (step: number) => select((active + 3 + step) % 3);
  const travel = (i: number) => {
    if (!here) return;
    if (i === 1) return go("challenges", id);
    if (i === 0)
      return go("challenges", before ? "trail/" + before.quest.id : "");
    go("challenges", after ? "trail/" + after.quest.id : "mosaic/" + id);
  };
  useEffect(() => {
    const update = () => {
      if (!document.hidden) void refresh();
    };
    const timer = setInterval(update, 30000);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, [refresh]);
  useFeed({
    kind: "fold",
    id,
    active,
    select,
    travel,
    credited: !!here && here.count >= here.needed,
    previous: !!before?.stitched,
    thread: !!here?.stitched,
    next: !!after?.stitched,
  });
  if (!here)
    return (
      <div className="laurels town-mosaic">
        <div className="hall-actions">
          <strong>This trail is no longer available.</strong>
          <button onClick={() => go("challenges")}>Quest board</button>
        </div>
      </div>
    );
  const label = [
    before ? "Previous quest" : "Quest board",
    "Read quest",
    after ? "Next quest" : "Mosaic",
  ][active];
  const name = [
    before?.quest.title || "Back to the notice line",
    "Quest House",
    after?.quest.title || "Community mosaic",
  ][active];
  return (
    <div className="laurels town-mosaic quest-trail">
      <div className="hall-heading">
        <strong>{here.quest.title}</strong>
        <span>
          {stops.length > 1
            ? "Stop " + (n + 1) + " / " + stops.length + " · "
            : ""}
          {me
            ? here.count + " / " + here.needed + " approved"
            : "Visitor route · " +
              here.needed +
              " approved " +
              (here.needed === 1 ? "entry" : "entries") +
              " per stamp"}
        </span>
      </div>
      <div className="hall-actions">
        <strong aria-live="polite">{name}</strong>
        <small>
          {here.count >= here.needed
            ? here.stitched
              ? "Flower stamped · Thread sewn"
              : "Flower stamped · Finish earlier stops to join the thread"
            : "Tap a landmark, then tap again to visit"}
        </small>
        <div className="row">
          <button aria-label="Previous landmark" onClick={() => cycle(-1)}>
            ‹
          </button>
          <button className="primary" onClick={() => travel(active)}>
            {label}
          </button>
          <button aria-label="Next landmark" onClick={() => cycle(1)}>
            ›
          </button>
        </div>
      </div>
    </div>
  );
}
