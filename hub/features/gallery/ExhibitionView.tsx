import { useState, useEffect } from "react";
import { useFeed } from "../town/feed";
import type { Props } from "../contract";
import type { Post } from "./shared";
import type { Exhibition } from "./exhibitions";
export function ExhibitionView({ ctx }: { ctx: Props }) {
  const { data, id, refresh, go } = ctx;
  const [, key, initial] = id.split("/");
  const show: Exhibition | undefined =
    data.exhibition?.id === key ? data.exhibition : undefined;
  const art: Post[] =
    show?.works
      .map((x) =>
        data.entries.find(
          (p) =>
            p.id === x && p.showGallery && p.status === "published" && p.image,
        ),
      )
      .filter(Boolean) || [];
  const [selected, pick] = useState(initial || show?.cover);
  const [inspect, enlarge] = useState("");
  const index = Math.max(
    0,
    art.findIndex((p) => p.id === selected),
  );
  const current = art[index];
  const zoom = !!current && inspect === current.id;
  useEffect(() => {
    if (!show || !current) {
      go("gallery", "room");
      return;
    }
    if (!art.some((x) => x.id === selected)) {
      window.history.replaceState(
        window.history.state,
        "",
        "#gallery/show/" + key + "/" + show.cover,
      );
      pick(show.cover);
      enlarge("");
    }
    const timer = window.setInterval(() => {
      if (!document.hidden) void refresh();
    }, 15000);
    const delay = show.end - data.exhibitionClock;
    const expiry =
      delay < 2147483647
        ? window.setTimeout(() => go("gallery", "room"), Math.max(0, delay))
        : undefined;
    return () => {
      clearInterval(timer);
      clearTimeout(expiry);
    };
  }, [show?.id, show?.end, data.exhibitionClock, !!current, refresh]);
  const turn = (dir: number) => {
    if (art.length < 2) return;
    const next = art[(index + dir + art.length) % art.length].id;
    window.history.replaceState(
      window.history.state,
      "",
      "#gallery/show/" + key + "/" + next,
    );
    pick(next);
    enlarge("");
  };
  const toggle = () => enlarge(zoom ? "" : current?.id || "");
  useFeed({
    kind: "carousel",
    prints: art.map((x) => ({ id: x.id, image: x.image })),
    palette: show?.palette || "meadow",
    index,
    zoom,
    turn,
    toggle,
  });
  if (!current) return null;
  return (
    <div className="laurels gallery-show">
      <div className="hall-heading">
        <strong>{show.title}</strong>
        <span>
          {show.sample
            ? "Sample exhibition"
            : "Until " +
              new Date(show.end).toLocaleString("en-GB", {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
        </span>
      </div>
      <div className="hall-actions">
        <strong aria-live="polite">
          {index + 1}/{art.length} · {current.title} · @{current.name}
        </strong>
        <div className="row">
          {art.length > 1 && (
            <button aria-label="Previous print" onClick={() => turn(-1)}>
              ‹
            </button>
          )}
          <button
            className="primary"
            data-form-back={zoom || undefined}
            onClick={toggle}
          >
            {zoom ? "Step back" : "Inspect"}
          </button>
          <button onClick={() => go("gallery", current.id)}>
            Open artwork
          </button>
          {art.length > 1 && (
            <button aria-label="Next print" onClick={() => turn(1)}>
              ›
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
