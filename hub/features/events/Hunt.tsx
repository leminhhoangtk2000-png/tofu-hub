import { useState } from "react";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";
import { trail } from "./trail";
export function Hunt({ p, now }: { p: Props; now: number }) {
  const [, key, part] = p.id.split("/");
  const demo = key === "preview";
  const e = p.data.items.find(
    (x) =>
      x.id === key && x.published && !x.cancelled && x.program?.type === "hunt",
  );
  const [local, save] = useState(0);
  const [miss, shake] = useState({ step: -1, index: -1, n: 0 });
  const [tip, hint] = useState(-1);
  const [seen, reveal] = useState({ step: -1, mask: 0 });
  const [flip, turn] = useState(false);
  const count = demo ? local : e?.mine?.stamps || 0;
  const step = Number(part);
  const card = step === 3;
  const ok =
    (demo
      ? p.data.huntOpen
      : e?.mine &&
        ((card && e.mine.postcard) ||
          (now >= e.start &&
            now < e.end &&
            e.program.stops?.every(Boolean) &&
            p.data.huntOpen &&
            (!e.discord || p.me?.discordMember)))) &&
    Number.isInteger(step) &&
    step >= 0 &&
    step <= count;
  const done = count > step;
  const stop = trail[step];
  const opened = done ? 7 : seen.step === step ? seen.mask : 0;
  const action = [
    "Brush leaves aside",
    "Fold a painting down",
    "Pull a tassel",
  ][step];
  function visit(i: number) {
    reveal({ step: -1, mask: 0 });
    hint(-1);
    turn(false);
    shake({ step: -1, index: -1, n: 0 });
    p.go("events", "hunt/" + key + "/" + i);
  }
  function exit() {
    p.go("events", demo ? "" : key);
  }
  async function pick(i: number) {
    if (p.busy || !ok) return;
    if (card) {
      turn((x) => !x);
      return;
    }
    if (done) return;
    if (!(opened & (1 << i))) {
      reveal((prev) => ({
        step,
        mask: (prev.step === step ? prev.mask : 0) | (1 << i),
      }));
      shake((prev) => ({ ...prev, index: -1, step: -1 }));
      return;
    }
    if (i !== stop.answer) {
      shake((x) => ({ step, index: i, n: x.n + 1 }));
      return;
    }
    if (demo) save(step + 1);
    else await p.act("stamp", { id: key, step, pick: i });
  }
  useFeed(
    ok
      ? {
          kind: "hunt",
          step,
          done,
          flip,
          opened,
          hint: tip === step,
          next: () => visit(step + 1),
          pick,
          miss: miss.step === step ? miss.index : -1,
          n: miss.n,
        }
      : null,
  );
  return (
    <div className="laurels gallery-show treasure">
      <div className="hall-heading">
        <strong>
          {!ok
            ? "Trail unavailable"
            : card
              ? "Greetings from Tofu Town"
              : stop.room}
        </strong>
        <span>
          {demo ? "Practice · " : ""}
          {count}/3 stamps
        </span>
      </div>
      <div className="hall-actions">
        {!ok ? (
          <>
            <strong>
              {demo
                ? "Start at Quest House."
                : "Check your ticket and the event time."}
            </strong>
            {demo && p.data.huntOpen && (
              <button onClick={() => visit(0)}>Start again</button>
            )}
            <button onClick={exit}>Tickets</button>
          </>
        ) : card ? (
          <>
            <strong>{demo ? "Practice postcard" : e.title}</strong>
            <div className="row">
              <button onClick={() => pick(-1)}>Turn over</button>
              {demo && (
                <button
                  onClick={() => {
                    save(0);
                    visit(0);
                  }}
                >
                  Play again
                </button>
              )}
              <button onClick={exit}>Tickets</button>
            </div>
          </>
        ) : done ? (
          <>
            <strong>{stop.objects[stop.answer]} stamp collected!</strong>
            <button className="primary" onClick={() => visit(step + 1)}>
              {step === 2 ? "Open postcard" : "Visit " + trail[step + 1].room}
            </button>
          </>
        ) : (
          <>
            <strong aria-live="polite">
              {tip === step ? stop.hint : stop.clue}
              <small className="seek">
                {opened === 7
                  ? "Tap the treasure"
                  : action + " · or tap to reveal"}
              </small>
            </strong>
            <div className="row">
              {stop.objects.map((x, i) => (
                <button key={x} disabled={p.busy} onClick={() => pick(i)}>
                  {opened & (1 << i) ? x : ["Left", "Middle", "Right"][i]}
                </button>
              ))}
              <button
                onClick={() => {
                  hint(tip === step ? -1 : step);
                  shake((prev) => ({ ...prev, step: -1, index: -1 }));
                }}
              >
                {tip === step ? "Clue" : "Hint"}
              </button>
            </div>
            {miss.step === step && (
              <span role="status" key={miss.n}>
                Try another treasure
              </span>
            )}
          </>
        )}
      </div>
    </div>
  );
}
