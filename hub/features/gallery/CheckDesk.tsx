import { Pencil, Camera, NotebookPen, Stamp, Check } from "lucide-react";
import type { inspectEntry } from "./inspection";
import type { Quest } from "./shared";
export const chapters = [
  "Your entry",
  "Framing desk",
  "The story",
  "Final check",
];
export function CheckDesk({
  closed,
  guide,
  leaf,
  turn,
  issues,
  q,
  blocked,
  busy,
}: {
  closed?: boolean;
  guide?: () => void;
  leaf: number;
  turn: (i: number) => void;
  issues: ReturnType<typeof inspectEntry>;
  q?: Quest;
  blocked: boolean;
  busy: boolean;
}) {
  const notes = [
    "Example · Morning light by my window. Use your own title and choose a category.",
    "Example · A photo of your desk in daylight. Hide messages and personal details before uploading.",
    q?.needsUrl
      ? "Example · Link your original public post, not a profile. Check the hashtags in this quest’s rules."
      : "Example · I made a little space for Tofu next to my lamp. Tell the story in your own words.",
    "Check the photo, story and display rights. The stamp sends your entry for review. Approval comes later.",
  ];
  const hint = issues.find((x) => x.page === leaf)?.hint;
  return (
    <div className="desk-guide">
      <div
        className="desk-tools"
        role="group"
        aria-label="Move the inspection lamp"
      >
        {[Pencil, Camera, NotebookPen, Stamp].map((Icon, i) => {
          const complete = !blocked && !issues.some((x) => x.page === i);
          return (
            <button
              key={i}
              type="button"
              aria-current={leaf === i ? "step" : undefined}
              disabled={busy}
              data-leaf={i}
              aria-label={chapters[i]}
              title={chapters[i]}
              onClick={() => turn(i)}
            >
              <Icon size={18} />
              {complete && <Check size={13} />}
            </button>
          );
        })}
      </div>
      {!closed && <details key={leaf}>
        <summary>
          {blocked ? "Discord membership required" : hint || "Page ready"} ·
          Yuki’s tip
        </summary>
        {guide && <button type="button" onClick={guide}>Show me what’s missing →</button>}
        <small>
          {blocked
            ? "Link Discord and join the Tofu server before submitting. Your draft stays on this desk while you check the rules."
            : notes[leaf]}
        </small>
      </details>}
    </div>
  );
}
