import { useState, useRef } from "react";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";
import {
  leaders,
  samples,
  slices,
  type ReelState,
  type WheelResult,
} from "./wheel";

export function WheelRoom({ p, now }: { p: Props; now: number }) {
  const id = p.id.split("/")[1],
    preview = id === "preview";
  const e = p.data.items.find(
    (x) =>
      x.id === id &&
      x.program?.type === "wheel" &&
      x.wheel &&
      x.mine &&
      !x.cancelled &&
      x.published &&
      x.start <= now &&
      (now < x.end || !!x.wheel.decision) &&
      (!x.discord || p.me?.discordMember),
  );
  const labels: string[] = preview ? samples : e?.program.stops;
  const available = labels?.length === slices || !!e?.wheel?.decision;
  const [focus, select] = useState<number>(e?.wheel?.choice ?? 0);
  const reel = useRef<ReelState | null>(null);
  const [demo, setDemo] = useState<WheelResult>();
  const result: WheelResult | undefined = preview ? demo : e?.wheel?.decision;
  const choice: number | undefined = e?.wheel?.choice;
  const current = result?.pick ?? focus;
  const [enlarged, enlarge] = useState(false);
  const prompt = e?.wheel?.recap || labels?.[current] || "";
  function launch(n: number) {
    if (!preview || result) return;
    select(n);
    setDemo({
      pick: n,
      counts: samples.map((_, i) => Number(i === n)),
      at: now,
    });
  }
  function choose(n: number) {
    if (!result) select((n + slices) % slices);
  }
  const vote = async () => {
    if (preview) {
      if (result) {
        enlarge(false);
        setDemo(undefined);
        return;
      }
      launch(focus);
    } else if (e && !result && !p.busy) {
      await p.act("wheelChoice", { id, pick: choice === focus ? null : focus });
    }
  };
  useFeed(
    available
      ? {
          kind: "wheel",
          reel,
          id,
          index: current,
          choice,
          decision: result,
          choose,
          prompt,
          launch: preview && !result ? launch : undefined,
          enlarged,
          inspect: () => enlarge((v) => !v),
        }
      : null,
  );
  const back = (
    <button data-form-back onClick={() => p.go("events", preview ? "" : id)}>
      {p.trainBookmark?.returning ? "Back to train" : "Back to ticket"}
    </button>
  );
  if (!available)
    return (
      <section className="laurels wheel-room">
        <div className="hall-actions">
          <strong>Wheel closed · Check your ticket</strong>
          {back}
        </div>
      </section>
    );
  const skipped = result?.pick === null;
  return (
    <section className="laurels wheel-room">
      <div className="wheel-info">
        <strong>
          {preview
            ? result
              ? "Rehearsal · Your pick"
              : "Rehearsal · Just you"
            : result
              ? skipped
                ? "Host skipped this round"
                : "Host’s choice"
              : choice === undefined
                ? "Choose one prompt"
                : "Your pick · " + (choice + 1)}
        </strong>
        <small>
          {preview
            ? result
              ? "Tap the ticket for a closer look. No votes saved."
              : "Tap a charm, then press the paw. Or flick the rim."
            : result
              ? skipped
                ? "No demo selected"
                : result.counts[current] +
                  " of " +
                  result.counts.reduce((a, b) => a + b, 0) +
                  " picks · No prizes"
              : "One pick per ticket. Host chooses a leader or skips."}
        </small>
      </div>
      <div className="wheel-actions">
        <div
          className="wheel-label"
          data-printed={(!!result && !skipped) || undefined}
        >
          {!result && (
            <button
              aria-label="Previous prompt"
              onClick={() => choose(focus - 1)}
            >
              ‹
            </button>
          )}
          <span aria-live="polite">
            {skipped ? "Round closed" : current + 1 + " · " + prompt}
          </span>
          {!result && (
            <button aria-label="Next prompt" onClick={() => choose(focus + 1)}>
              ›
            </button>
          )}
        </div>
        <div>
          {back}
          {result && !skipped && (
            <button data-wheel-ticket onClick={() => enlarge((v) => !v)}>
              {enlarged ? "Lower ticket" : "Read ticket"}
            </button>
          )}
          {(preview || !result) && (
            <button disabled={p.busy} className="primary" onClick={vote}>
              {preview
                ? result
                  ? "Try another"
                  : "Spin to pick"
                : choice === focus
                  ? "Withdraw pick"
                  : choice === undefined
                    ? "Send pick"
                    : "Change pick"}
            </button>
          )}
        </div>
      </div>
    </section>
  );
}

export function WheelHost({ p, e }: { p: Props; e: any }) {
  const vi = p.lang === "vi",
    { decision, counts } = e.wheel;
  const labels: string[] = e.program.stops;
  const totals: number[] = decision?.counts ?? counts;
  const top = leaders(totals);
  return (
    <details className="stack">
      <summary>{vi ? "Bánh xe thử thách" : "Challenge Wheel"}</summary>
      <p>
        {vi
          ? "Chỉ công bố đề dẫn đầu hoặc bỏ qua. Kết quả sẽ được chốt ngay."
          : "Publish a leader or skip. This closes voting immediately."}
      </p>
      <ol>
        {labels.map((label, i) => (
          <li key={i}>
            {label} · {totals[i]} {decision?.pick === i ? "✓" : null}
            {!decision && top.includes(i) && (
              <button
                disabled={p.busy}
                onClick={() =>
                  p.act("publishWheel", { id: e.id, pick: i, counts })
                }
              >
                {vi ? "Công bố đề " : "Publish prompt "}
                {i + 1}
              </button>
            )}
          </li>
        ))}
      </ol>
      {!decision && (
        <div className="row">
          <button disabled={p.busy} onClick={() => p.refresh()}>
            {vi ? "Cập nhật phiếu" : "Refresh picks"}
          </button>
          <button
            disabled={p.busy}
            onClick={() =>
              p.act("publishWheel", { id: e.id, pick: null, counts })
            }
          >
            {vi ? "Bỏ qua và đóng" : "Skip and close"}
          </button>
        </div>
      )}
      {decision?.pick === null && <b>{vi ? "Đã bỏ qua" : "Skipped"}</b>}
    </details>
  );
}
