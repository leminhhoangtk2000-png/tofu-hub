import { useEffect, useRef, useState } from "react";
import { useFeed } from "../town/feed";
import type { Props } from "../contract";
import { costume } from "../town/cast";
import { jamModels, resumeSketch, sketch, pigments, inks } from "./sketch";
import { phase } from "../gallery/types";
export function JamRoom({ p, now }: { p: Props; now: number }) {
  const id = p.id.split("/")[1],
    preview = id === "preview";
  const event = p.data.items.find(
    (e) => e.id === id && e.published && e.program?.type === "jam",
  );
  const gallery = p.jamGallery;
  const quest = gallery?.campaigns.find(
    (q) => q.id === event?.program.stops?.[0] && q.live,
  );
  const ready =
    preview ||
    !!(
      quest &&
      event.mine &&
      !event.cancelled &&
      now >= event.start &&
      now < event.end &&
      (!event.discord || p.me?.discordMember) &&
      phase(quest, now) === "Open"
    );
  const eligible =
    ready &&
    !preview &&
    gallery.permit.questPost &&
    (!quest.discord || p.me?.discordMember) &&
    gallery.entries.filter(
      (e) => e.mine && e.campaign === quest.id && e.status !== "rejected",
    ).length < (quest.maxEntries || 1);
  const [open, show] = useState(false),
    [ink, pick] = useState(0),
    [count, update] = useState(0);
  const [pad, set] = useState<ReturnType<typeof sketch>>();
  const paper = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const strokes = resumeSketch(p.sketchCache, id);
    set(sketch(paper.current, update, strokes));
    if (strokes.length) show(true);
  }, []);
  const drawing = open && ready;
  const [trying, tryOn] = useState(false),
    [model, select] = useState(0),
    [turns, turn] = useState(0);
  const fitting = drawing && count > 0 && trying;
  const next = (model + 1) % jamModels.length;
  function startFitting() {
    pad.end();
    turn(0);
    tryOn(true);
  }
  useFeed({
    fitting: fitting ? { model, turns } : undefined,
    tryOn: drawing && count ? startFitting : undefined,
    kind: "jam",
    pad,
    open: drawing,
    ink,
    pick,
    unlock: () => show(true),
  });
  const local = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * 1024) / r.width,
      y: ((e.clientY - r.top) * 1024) / r.height,
    };
  };
  function download() {
    const a = document.createElement("a");
    a.download = "Tofu-shell.png";
    a.href = pad.canvas.toDataURL();
    a.click();
  }
  function carry() {
    if (!eligible) return;
    const data = atob(pad.canvas.toDataURL().split(",")[1]);
    const file = new File(
      [Uint8Array.from(data, (c) => c.charCodeAt(0))],
      "Tofu-shell.png",
      { type: "image/png" },
    );
    p.jamDraft.current = { quest: quest.id, member: p.me.id, file };
    p.go("challenges", quest.id);
  }
  return (
    <section className="laurels jam">
      <div className="hall-heading">
        <small>
          {fitting
            ? costume(jamModels[model]).name + " · Drag to spin · Tap to flip"
            : !ready
              ? "Jam closed · Save your drawing below"
              : preview
                ? "Preview · Draw a shell for a rainy day"
                : quest.title + " · " + quest.about}
        </small>
      </div>
      <canvas
        ref={paper}
        hidden={!drawing || fitting}
        aria-label="Sketch paper"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          pad.begin(ink, local(e));
        }}
        onPointerMove={(e) => {
          if (e.buttons) pad.move(local(e));
        }}
        onLostPointerCapture={() => pad.end()}
      />
      <div className="hall-actions">
        {fitting ? (
          <>
            <button data-form-back onClick={() => tryOn(false)}>
              Back to sketch
            </button>
            <button onClick={() => turn((t) => t + 1)}>Flip</button>
            <button className="primary" onClick={() => select(next)}>
              Try {costume(jamModels[next]).name}
            </button>
          </>
        ) : (
          <>
            <button
              data-form-back
              onClick={() => p.go("events", event?.id || "")}
            >
              {p.trainBookmark?.returning ? "Back to train" : "Back to ticket"}
            </button>
            {ready && !open && (
              <button className="primary" onClick={() => show(true)}>
                Open pencil case
              </button>
            )}
            {drawing && (
              <>
                <button
                  onClick={() => pick((ink + 1) % inks.length)}
                  style={{
                    background: inks[ink],
                    color: ink === 2 ? "#321933" : "white",
                  }}
                  aria-label={"Change pencil · " + pigments[ink]}
                >
                  {pigments[ink]}
                </button>
                <button onClick={() => pad.stencil(ink)}>Tofu stamp</button>
                <button disabled={!count} onClick={() => pad.undo()}>
                  Undo
                </button>
              </>
            )}
            {drawing && !!count && (
              <button className="primary" data-jam-try onClick={startFitting}>
                Try on shell
              </button>
            )}
          </>
        )}
        {!!count && <button onClick={download}>Save PNG</button>}
        {!fitting && eligible && !!count && (
          <button className="primary" onClick={carry}>
            Take to Quest
          </button>
        )}
        {!fitting && ready && !preview && !eligible && (
          <button onClick={() => p.go("challenges", quest.id)}>
            View quest
          </button>
        )}
      </div>
    </section>
  );
}
