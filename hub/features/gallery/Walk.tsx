import { useMemo, useState, useEffect } from "react";
import { stopAt } from "../events/program";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";
import { paginate } from "./notePages";
import { Lamp, ChevronLeft, ChevronRight } from "lucide-react";
export function Walk({ p }: { p: Props }) {
  const eventId = p.id.split("/")[1];
  const preview = eventId === "preview" && !!p.plaza;
  const [started] = useState(() => Date.now());
  const [samples] = useState(() =>
    p.data.entries
      .filter((x) => x.status === "published" && x.showGallery && x.image)
      .slice(0, 5)
      .map((x) => x.id),
  );
  const event = p.plaza?.items.find(
    (x) =>
      x.id === eventId &&
      x.published &&
      !x.cancelled &&
      x.mine &&
      x.program?.type === "walk" &&
      (!x.discord || p.me?.discordMember),
  );
  const [reading, read] = useState("");
  const [page, turn] = useState(0);
  const [solo, walk] = useState<number | null>(null),
    [zoom, enlarge] = useState(false),
    [clock, tick] = useState(0);
  const since = useMemo(() => Date.now(), [p.plaza?.now]);
  useEffect(() => {
    const update = setInterval(() => tick(Date.now()), 1000);
    const check = setInterval(() => {
      if (!document.hidden && !p.busy) void p.refresh();
    }, 12000);
    return () => {
      clearInterval(check);
      clearInterval(update);
    };
  }, [p.busy]);
  const drift = Math.max(0, clock - since);
  const now = (p.plaza?.now || 0) + drift;
  const live = preview
    ? samples.length > 0
    : !!(event && event.program.stops && now >= event.start && now < event.end);
  const stale = !preview && drift > 25000;
  const route = live ? (preview ? samples : event.program.stops) : [];
  const count = route.length;
  const current = !live
    ? 0
    : preview
      ? Math.floor(Math.max(0, clock - started) / 12000) % count
      : stopAt(event.start, event.end, now, count);
  const pos = solo ?? current;
  useEffect(() => {
    if (stale && solo === null) walk(pos);
  }, [stale, pos, solo]);
  const stops = route.map((id) =>
    p.data.entries.find(
      (x) =>
        x.id === id && x.image && x.status === "published" && x.showGallery,
    ),
  );
  const art = stops[pos];
  const pages = useMemo(() => paginate(art?.caption || ""), [art?.caption]);
  const open = !!art && reading === art.id;
  const leaf = Math.min(page, pages.length - 1);
  useEffect(() => {
    if (!art) {
      read("");
      enlarge(false);
      turn(0);
    }
  }, [art?.id]);
  function closeNote() {
    read("");
    turn(0);
  }
  useFeed({
    kind: "art",
    image: art?.image || "",
    id: art?.id || "",
    zoom: !!art && zoom,
    lens: false,
    note: art
      ? {
          title: art.title,
          author: art.name,
          sample: !!art.sample,
          pages,
          page: leaf,
          open,
        }
      : undefined,
    stop: live ? { pos, count, tour: eventId } : undefined,
    following: live ? solo === null : undefined,
  });
  const advance = (step: number) => {
    closeNote();
    walk((pos + step + count) % count);
    enlarge(false);
  };
  return (
    <div
      className="art-tour"
      data-walk
      data-artist-tour
      data-unavailable={!art || undefined}
    >
      <div className="art-tools">
        <button
          data-form-back={(!zoom && !open) || !art ? true : undefined}
          onClick={() => p.go("events", preview ? "" : eventId)}
        >
          {p.trainBookmark?.returning ? "Back to train" : "Back to ticket"}
        </button>
        {live && (
          <button
            data-lantern
            disabled={stale}
            aria-pressed={solo === null}
            onClick={() => {
              closeNote();
              walk(solo === null ? pos : null);
              enlarge(false);
            }}
          >
            <Lamp size={18} />
            {stale
              ? "Offline · Explore"
              : solo === null
                ? "Following · " + (current + 1) + "/" + count
                : "Catch up · " + (current + 1) + "/" + count}
          </button>
        )}
      </div>
      {live && count > 1 && (
        <>
          <button
            data-prev-art
            aria-label="Previous stop"
            onClick={() => advance(-1)}
          >
            <ChevronLeft size={21} />
          </button>
          <button
            data-next-art
            aria-label="Next stop"
            onClick={() => advance(1)}
          >
            <ChevronRight size={21} />
          </button>
        </>
      )}
      {live && !open && !zoom && count > 1 && (
        <div role="group" className="walk-trail" aria-label="Gallery stops">
          {stops.map((entry, i) => (
            <button
              key={i}
              data-tour-stop={i}
              data-leader={!stale && i === current ? true : undefined}
              aria-label={`Stop ${i + 1} · ${entry?.title || "Unavailable"}${!stale && i === current ? " · Guide" : ""}`}
              aria-current={i === pos ? "step" : undefined}
              disabled={!entry}
              onClick={() => advance(i - pos)}
            >
              {entry ? (
                <img
                  key={entry.image}
                  alt=""
                  src={entry.image}
                  crossOrigin="anonymous"
                  onError={(e) => (e.currentTarget.hidden = true)}
                />
              ) : (
                "×"
              )}
            </button>
          ))}
        </div>
      )}
      {art && <img className="flat-print" src={art.image} alt={art.title} />}
      <div className="art-caption">
        <div>
          <small>
            {live
              ? (preview ? "Preview · " : "Gallery Walk · ") +
                (pos + 1) +
                "/" +
                count
              : "Event Plaza"}
          </small>
          <h2>
            {art
              ? art.title
              : live
                ? "This frame is unavailable"
                : "This walk is not active"}
          </h2>
        </div>
        {art && (
          <>
            {!open && (
              <button
                data-zoom
                data-form-back={zoom ? true : undefined}
                onClick={() => {
                  walk(pos);
                  enlarge(!zoom);
                }}
              >
                {zoom ? "Fit artwork" : "Zoom in"}
              </button>
            )}
            {!zoom && (
              <button
                data-read-note
                data-form-back={open || undefined}
                aria-expanded={open}
                onClick={() => {
                  if (open) return closeNote();
                  walk(pos);
                  read(art.id);
                  turn(0);
                }}
              >
                {open ? "Return to artwork" : "Artist notes"}
              </button>
            )}
            {open && (
              <>
                <p className="walk-transcript" aria-live="polite">
                  @{art.name} · {pages[leaf].join(" ")}
                </p>
                {pages.length > 1 && (
                  <div className="note-pages">
                    <button
                      data-note-prev
                      aria-label="Previous note page"
                      disabled={!leaf}
                      onClick={() => turn(leaf - 1)}
                    >
                      ←
                    </button>
                    <span>
                      {leaf + 1}/{pages.length}
                    </span>
                    <button
                      data-note-next
                      aria-label="Next note page"
                      disabled={leaf + 1 >= pages.length}
                      onClick={() => turn(leaf + 1)}
                    >
                      →
                    </button>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
