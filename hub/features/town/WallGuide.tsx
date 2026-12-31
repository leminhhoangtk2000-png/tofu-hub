import { ChevronLeft, ChevronRight, Footprints, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { wallStops, wallStep } from "./wallStops";

export function WallGuide({
  ids,
  labels,
  selected,
  choose,
  hover,
  open,
}: {
  ids: string[];
  labels?: string[];
  selected: string;
  hover: (on: boolean) => void;
  choose: (id: string) => void;
  open: (index: number) => void;
}) {
  const stops = wallStops(ids);
  const slot = ids.indexOf(selected);
  const current = stops.indexOf(slot);
  const active = current >= 0;
  const prior = useRef(false);
  const enter = useRef<HTMLButtonElement>(null);
  const view = useRef<HTMLButtonElement>(null);
  const go = (step: number) => choose(wallStep(ids, selected, step));
  useEffect(() => {
    if (active) view.current?.focus({ preventScroll: true });
    else if (prior.current) enter.current?.focus({ preventScroll: true });
    prior.current = active;
  }, [active]);
  useEffect(() => {
    if (!active) return;
    function key(e: KeyboardEvent) {
      if (
        e.defaultPrevented ||
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        document.querySelector(
          "dialog[open],[role=dialog],.travel-toggle[aria-expanded=true]",
        ) ||
        (e.target instanceof Element &&
          e.target.closest("input,textarea,select,[contenteditable]"))
      )
        return;
      if (e.key === "Escape") {
        e.preventDefault();
        choose("");
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        go(e.key === "ArrowLeft" ? -1 : 1);
      }
    }
    window.addEventListener("keydown", key, true);
    return () => window.removeEventListener("keydown", key, true);
  });
  if (!stops.length) return null;
  if (!active)
    return (
      <button
        ref={enter}
        className="walk-wall"
        onMouseEnter={() => hover(true)}
        onMouseLeave={() => hover(false)}
        onFocus={() => hover(true)}
        onBlur={() => hover(false)}
        onClick={() => choose(ids[stops[0]])}
      >
        <Footprints size={18} />
        Wall walk
      </button>
    );
  const name = labels?.[slot] || "Artwork";
  return (
    <div role="group" aria-label="Wall walk" className="wall-walk">
      {stops.length > 1 && (
        <button
          aria-label="Previous wall artwork"
          data-wall-step="-1"
          onClick={() => go(-1)}
        >
          <ChevronLeft />
        </button>
      )}
      <button
        ref={view}
        aria-label={"Inspect " + name}
        onClick={() => open(slot)}
      >
        <small>
          {current + 1} / {stops.length} · Inspect
        </small>
        <b className="wall-sr" aria-live="polite">
          {name}
        </b>
      </button>
      {stops.length > 1 && (
        <button
          aria-label="Next wall artwork"
          data-wall-step="1"
          onClick={() => go(1)}
        >
          <ChevronRight />
        </button>
      )}
      <button aria-label="Back to easels" onClick={() => choose("")}>
        <X size={20} />
      </button>
    </div>
  );
}
