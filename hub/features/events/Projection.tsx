import { useEffect, useState, useRef } from "react";
import { useFeed } from "../town/feed";
import type { Props } from "../contract";
export function Projection({
  p,
  event,
  preview,
  now,
}: {
  p: Props;
  event?: any;
  preview: boolean;
  now: number;
}) {
  const [admission, setAdmission] = useState<{
    target: string;
    phase: "pending" | "playing";
  } | null>(null);
  const lock = useRef(false);
  const live = useRef(false);
  const id = event?.id;
  const target = preview ? "exhibition" : event?.program?.stops?.[0];
  const ready =
    preview ||
    !!(
      target &&
      event?.program?.type === "watch" &&
      event.mine &&
      !p.me?.blocked &&
      !event.cancelled &&
      now >= event.start &&
      now < event.end &&
      (!event.discord || p.me?.discordMember)
    );
  const playing =
    ready && admission?.target === target && admission?.phase === "playing";
  const pending =
    ready && admission?.target === target && admission?.phase === "pending";
  useFeed({ kind: "projector", playing, ready, pending });
  async function admit() {
    if (lock.current || !ready || p.busy || playing) return;
    lock.current = true;
    setAdmission({ target, phase: "pending" });
    try {
      const joined = preview || (await p.act("join", { id, activity: true }));
      if (live.current)
        setAdmission(joined ? { target, phase: "playing" } : null);
    } finally {
      lock.current = false;
      if (live.current)
        setAdmission((a) => (a?.phase === "pending" ? null : a));
    }
  }
  useEffect(() => {
    live.current = true;
    return () => {
      live.current = false;
    };
  }, []);
  useEffect(() => {
    if (!ready || (admission && admission.target !== target)) {
      if (admission) setAdmission(null);
      return;
    }
    if (!playing) return;
    const entered = Date.now();
    const timer = setTimeout(
      () => {
        if (!preview && now + Date.now() - entered >= event.end) {
          setAdmission(null);
          return;
        }
        p.go("arena", "cups/" + target);
      },
      matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1290,
    );
    return () => clearTimeout(timer);
  }, [playing, ready, target, admission, event?.end]);
  return (
    <section className="laurels light-show cinema-room">
      <div className="hall-heading">
        <strong>
          {preview
            ? "Lantern Cup · Preview"
            : event?.title || "Cup Watch Party"}
        </strong>
        <small>
          {!ready
            ? "Screening unavailable"
            : pending
              ? "Checking ticket…"
              : playing
                ? "Starting the projector…"
                : preview
                  ? "Exhibition · No attendance or rewards"
                  : "Choose a match in the Arena"}
        </small>
      </div>
      <div className="hall-actions">
        <button data-form-back onClick={() => p.go("events", id || "")}>
          {p.trainBookmark?.returning ? "Back to train" : "Back to ticket"}
        </button>
        {ready && (
          <button
            data-project
            className="primary"
            aria-label="Insert ticket"
            disabled={p.busy || playing || pending}
            onClick={admit}
          >
            {pending ? "Checking…" : playing ? "Rolling…" : "Insert ticket"}
          </button>
        )}
      </div>
    </section>
  );
}
