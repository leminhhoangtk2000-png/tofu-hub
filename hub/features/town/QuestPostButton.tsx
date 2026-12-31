import { useRef } from "react";
import { postGesture, pullLength } from "./postGesture";

export default function QuestPost({
  title,
  open,
  remove,
}: {
  title: string;
  open: () => void;
  remove: () => void;
}) {
  const start = useRef<{ x: number; y: number; id: number } | null>(null);
  const suppress = useRef(false);
  function clear(button: HTMLButtonElement) {
    start.current = null;
    delete button.dataset.pull;
    delete button.dataset.release;
  }
  return (
    <button
      type="button"
      data-quest-trail
      aria-label={"Pinned quest · " + title}
      aria-keyshortcuts="Delete"
      aria-description="Open the quest, pull down to unpin or press Delete."
      onPointerDown={(e) => {
        if (!e.isPrimary || e.button !== 0) return;
        suppress.current = false;
        start.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.dataset.pull = "0";
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s || s.id !== e.pointerId) return;
        const dy = e.clientY - s.y;
        if (Math.hypot(e.clientX - s.x, dy) >= 8) suppress.current = true;
        e.currentTarget.dataset.pull = String(
          Math.max(0, Math.min(pullLength, dy)),
        );
        e.currentTarget.toggleAttribute(
          "data-release",
          postGesture(e.clientX - s.x, dy) === "release",
        );
      }}
      onPointerUp={(e) => {
        const s = start.current;
        if (!s || s.id !== e.pointerId) return;
        const kind = postGesture(e.clientX - s.x, e.clientY - s.y);
        clear(e.currentTarget);
        suppress.current ||= kind !== "open";
        if (kind === "release") remove();
      }}
      onLostPointerCapture={(e) => {
        if (start.current?.id === e.pointerId) clear(e.currentTarget);
      }}
      onKeyDown={(e) => {
        if (e.key === "Delete" && !e.repeat) {
          e.preventDefault();
          remove();
        }
      }}
      onClick={(e) => {
        if (e.detail === 0 || !suppress.current) open();
      }}
    >
      <span>⚑ Pinned quest</span>
      <strong>
        {title}
        <small>Pull down to unpin</small>
        <small className="post-key">Delete to unpin</small>
        <em>Release to unpin</em>
      </strong>
    </button>
  );
}
