import { useState, useEffect } from "react";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";
import { playStops, type StopKey } from "./playStops";
export function PlayTrain({ p }: { p: Props }) {
  const office = p.trainBookmark;
  const stops = playStops(p.data, p.plaza);
  const [selected, choose] = useState<StopKey>(office?.car ?? "wheel");
  const [depart, setDepart] = useState<StopKey>();
  const index = Math.max(
    0,
    stops.findIndex((s) => s.key === selected),
  );
  const stop = stops[index];
  function select(i: number) {
    if (depart) return;
    const next = stops[(i + stops.length) % stops.length];
    choose(next.key);
    if (office) office.car = next.key;
  }
  useEffect(() => {
    if (!depart) return;
    if (depart !== stop.key) {
      setDepart(undefined);
      return;
    }
    const handle = setTimeout(
      () => {
        if (office) {
          office.car = depart;
          office.returning = true;
        }
        p.go(stop.page, stop.path);
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 590,
    );
    return () => clearTimeout(handle);
  }, [depart, stop.key, office]);
  function enter() {
    setDepart(stop.key);
  }
  useFeed({
    kind: "train",
    cars: stops.map((x) => x.key),
    index,
    select,
    enter,
    leaving: !!depart,
  });
  return (
    <section className="laurels play-train">
      <div className="hall-heading">
        <strong>
          Rehearsal · {index + 1} / {stops.length}
        </strong>
        <small>Slide the train, then tap the middle car</small>
      </div>
      <div className="hall-actions">
        <div className="car-select">
          <button
            disabled={!!depart}
            aria-label="Previous activity"
            onClick={() => select(index - 1)}
          >
            ‹
          </button>
          <span aria-live="polite">
            <strong>{stop.name}</strong>
            <small>{stop.hint}</small>
          </span>
          <button
            disabled={!!depart}
            aria-label="Next activity"
            onClick={() => select(index + 1)}
          >
            ›
          </button>
        </div>
        <button
          data-form-back
          onClick={() => {
            if (depart) setDepart(undefined);
            else p.go("events");
          }}
        >
          {depart ? "Stay here" : "Box office"}
        </button>
        <button className="primary" disabled={!!depart} onClick={enter}>
          {depart ? "All aboard…" : "Try it"}
        </button>
      </div>
    </section>
  );
}
