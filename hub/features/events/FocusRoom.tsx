import { useEffect, useState } from "react";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";
import { sandClock } from "./focus";
export function FocusRoom({ p, now }: { p: Props; now: number }) {
  const id = p.id.split("/")[1],
    preview = id === "preview";
  const event = p.data.items.find(
    (e) => e.id === id && e.published && e.program?.type === "focus",
  );
  const [started, start] = useState<number | null>(null);
  const [shot, setShot] = useState<"idle" | "posing" | "error" | "printed">(
    "idle",
  );
  const [png, save] = useState("");
  const [paper, keep] = useState<HTMLCanvasElement>();
  const [poses, pose] = useState([0, 0]);
  const [visit, remember] = useState("");
  const session = event
    ? [id, event.start, event.end, event.mine?.at, p.me?.id].join("/")
    : "";
  const eligible = !!(
    event?.mine &&
    !event.cancelled &&
    !p.me?.blocked &&
    (!event.discord || p.me?.discordMember)
  );
  const live = !!(
    eligible &&
    event.program.stops?.includes("sand") &&
    now >= event.start &&
    now < event.end
  );
  // Stops expire at the deadline. Only an already open visit may keep its
  // local souvenir and it grants neither check-in nor attendance credit.
  useEffect(() => {
    if (live) remember(session);
    else if (!eligible || now < event.end) remember("");
  }, [session, live, eligible, now, event?.end]);
  const ready =
    preview || live || (eligible && now >= event.end && visit === session);
  const clock =
    preview && started !== null
      ? sandClock(started, started + 30000, now, true)
      : ready && !preview
        ? sandClock(event.start, event.end, now)
        : sandClock(1, 2, 0);
  const { phase, seconds } = clock;
  const time =
    Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
  const done = phase === "done";
  useEffect(() => {
    if (!done) {
      save("");
      setShot("idle");
      keep(undefined);
      pose([0, 0]);
    }
  }, [done]);
  useFeed({
    kind: "hourglass",
    clock,
    enabled: ready,
    shot: done ? shot : "idle",
    poses,
    paper: done ? paper : undefined,
    finish: (url, negative) => {
      keep(negative);
      save(url);
      setShot(url ? "printed" : "error");
    },
  });
  return (
    <section className="laurels light-show quiet-room">
      <div className="hall-heading">
        <strong aria-live="polite">
          {!ready
            ? "Session closed"
            : phase === "ready"
              ? "Focus Friday"
              : phase === "done"
                ? "Well done!"
                : phase === "rest"
                  ? "Stretch break"
                  : "Quiet time"}
        </strong>
        <small>
          {!ready
            ? "Check your ticket for access"
            : done && shot === "printed"
              ? "Tap the print to save"
              : done
                ? "Tap each Tofu to change pose"
                : preview
                  ? "Preview · 25s focus + 5s rest"
                  : "Round " + clock.round + " · " + event.title}
        </small>
      </div>
      {done && shot !== "printed" && shot !== "posing" && (
        <div className="study-poses">
          {["Frost", "Sprout"].map((name, i) => (
            <button
              key={name}
              data-pose-study={i}
              aria-label={name + " pose · " + ["Wave", "Sing", "Nap"][poses[i]]}
              onClick={() =>
                pose((v) => v.map((n, j) => (i === j ? (n + 1) % 3 : n)))
              }
            >
              {name} · {["Wave", "Sing", "Nap"][poses[i]]}
            </button>
          ))}
        </div>
      )}
      <div className="hall-actions">
        <button data-form-back onClick={() => p.go("events", event?.id || "")}>
          {p.trainBookmark?.returning ? "Back to train" : "Back to ticket"}
        </button>
        {preview && (phase === "ready" || phase === "done") ? (
          <button
            disabled={shot === "posing"}
            data-turn-glass
            className="primary"
            onClick={() => {
              setShot("idle");
              save("");
              keep(undefined);
              start(now);
            }}
          >
            {phase === "done" ? "Go again" : "Turn the hourglass"}
          </button>
        ) : ready && !done ? (
          <strong role="timer">{time}</strong>
        ) : null}
        {done &&
          (shot === "printed" ? (
            <>
              <a
                className="btn primary"
                data-save-study
                download="tofu-focus-friday.png"
                href={png}
              >
                Save photo
              </a>
              <button
                onClick={() => {
                  setShot("idle");
                  save("");
                  keep(undefined);
                }}
              >
                Put away
              </button>
            </>
          ) : (
            <button
              className="primary"
              data-study-shutter
              disabled={shot === "posing"}
              onClick={() => setShot("posing")}
            >
              {shot === "error"
                ? "Retry photo"
                : shot === "posing"
                  ? "Smile…"
                  : "Take group photo"}
            </button>
          ))}
      </div>
    </section>
  );
}
