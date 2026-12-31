import { useState } from "react";
import { useFeed } from "../town/feed";
import type { Props } from "../contract";
import type { Letter } from "./ama";
const samples: Letter[] = [
  {
    key: "a",
    state: "answered",
    text: "Who takes care of the lanterns in Town?",
    answer:
      "Boba lights them just before dusk. Look for the warm glow behind the stage curtains.",
    at: 1,
  },
  {
    key: "b",
    state: "answered",
    text: "Where can I hang my favourite print?",
    answer:
      "Meet Mochi and Yuki in Town and ask them to hang a print together.",
    at: 2,
  },
];
export function AmaView({ p, now }: { p: Props; now: number }) {
  const key = p.id.split("/")[1],
    demo = key === "preview",
    event = p.data.items.find(
      (x) => x.id === key && x.published && !x.cancelled,
    );
  const info = event?.ama;
  const [applause, clap] = useState(0);
  const [sample, setSample] = useState<Letter>();
  const [mode, set] = useState<"stage" | "write" | "book" | "reply">("stage");
  const [draft, write] = useState(""),
    [reply, answer] = useState(""),
    [page, turn] = useState(0);
  const live = demo || (now >= event?.start && now < event?.end);
  const mine: Letter = demo ? sample : info?.mine;
  const current: Letter = live
    ? demo
      ? sample?.state === "mic"
        ? sample
        : null
      : info?.current
    : null;
  const book: Letter[] = demo
    ? sample?.answer
      ? [...samples, sample]
      : samples
    : info?.book || [];
  const index = Math.min(page, book.length - 1);
  const entry = book[index];
  const canAsk = live && !mine && (demo || !!event?.mine);
  const open = !!info || demo;
  const view =
    !live && book.length
      ? "book"
      : mode === "write" && !canAsk
        ? "stage"
        : mode === "book" && !entry
          ? "stage"
          : mode;
  function showBook() {
    if (book.length) {
      turn(book.length - 1);
      set("book");
    }
  }
  function touch(target: "post" | "mic" | "book") {
    if (p.busy) return;
    if (view === "book") {
      turn((index + 1) % book.length);
      return;
    }
    if (view !== "stage") return;
    if (target === "post" && canAsk) set("write");
    if (target === "book") showBook();
    if (target === "mic" && demo && sample?.state === "waiting")
      setSample({ ...sample, state: "mic" });
    else if (target === "mic" && demo && current) set("reply");
  }
  useFeed(
    open
      ? {
          kind: "ama",
          view,
          applause,
          flipPage:
            book.length > 1
              ? (by) => turn((index + by + book.length) % book.length)
              : undefined,
          handoff:
            demo && view === "stage"
              ? sample?.state === "waiting"
                ? -1
                : current
                  ? 1
                  : 0
              : 0,
          latest: book.at(-1)?.key || "",
          letter: mine?.key || "",
          mic: current?.key || "",
          entry: view === "book" ? entry : undefined,
          touch,
        }
      : null,
  );
  if (!open)
    return (
      <div className="laurels">
        <div className="hall-actions">
          <strong>Check your ticket and event time.</strong>
          <button onClick={() => p.go("events", event?.id)}>Tickets</button>
        </div>
      </div>
    );
  const responding = view === "reply",
    text = responding ? reply : draft;
  async function submit() {
    if (!text.trim() || p.busy) return;
    if (responding && demo) {
      setSample({ ...sample, state: "answered", answer: text.trim() });
      turn(samples.length);
      set("book");
      return;
    }
    if (demo)
      setSample({
        key: "personal",
        state: "waiting",
        text: text.trim(),
        at: 3,
      });
    else if (!(await p.act("ask", { id: key, text }))) return;
    write("");
    set("stage");
  }
  const notice =
    current?.text ||
    (demo && mine?.state === "waiting"
      ? "Drag the mic to Mochi on the left."
      : !live
        ? "The stage has closed."
        : mine?.state === "waiting"
          ? "Your letter is waiting for review."
          : mine?.state === "answered"
            ? "Your answer is in the book."
            : canAsk
              ? "Tap the mailbox to ask a question."
              : "The microphone is ready.");
  return (
    <div className={"laurels gallery-show talk " + view}>
      <div className="hall-heading">
        <strong>{demo ? "Rehearsal · local only" : event.title}</strong>
        <span>
          {view === "book"
            ? "Q&A · " + (index + 1) + " / " + book.length
            : current
              ? "On the mic"
              : "Founder AMA"}
        </span>
      </div>
      <div className="hall-actions">
        {view === "book" ? (
          <>
            <div className="talk-reader" aria-live="polite">
              {entry.text} {entry.answer}
            </div>
            <div className="row">
              {book.length > 1 && (
                <button
                  onClick={() => turn((index + book.length - 1) % book.length)}
                >
                  Previous
                </button>
              )}
              <button
                className="primary"
                data-form-back
                onClick={() => (live ? set("stage") : p.go("events", key))}
              >
                {live ? "Stage" : "Ticket"}
              </button>
              {book.length > 1 && (
                <button onClick={() => turn((index + 1) % book.length)}>
                  Next
                </button>
              )}
            </div>
          </>
        ) : view === "write" || responding ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submit();
            }}
          >
            <label>
              {responding
                ? "Practice as host · " + current?.text
                : demo
                  ? "Practice letter · stays on this page"
                  : "Hosts review first. Selected text is shared with ticket holders. Leave out personal details."}
              <textarea
                aria-label={responding ? "Practice answer" : "Your question"}
                placeholder={responding ? "Write your answer…" : "Dear Tofu…"}
                value={text}
                required
                maxLength={responding ? 280 : 140}
                rows={2}
                onChange={(e) => (responding ? answer : write)(e.target.value)}
              />
            </label>
            <div className="row">
              <button type="button" data-form-back onClick={() => set("stage")}>
                Cancel
              </button>
              <button className="primary" disabled={p.busy || !text.trim()}>
                {responding ? "Bind into book" : "Post letter"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <strong role="status">
              {notice}
              {demo && current && (
                <small className="mic-cue">Drag the mic right to Lumi</small>
              )}
            </strong>
            <div className="row">
              <button data-applaud onClick={() => clap((n) => n + 1)}>
                Applaud
              </button>
              {canAsk && (
                <button className="primary" onClick={() => touch("post")}>
                  Write a letter
                </button>
              )}
              {demo && mine?.state === "waiting" && (
                <button className="primary" onClick={() => touch("mic")}>
                  Host · Pass mic
                </button>
              )}
              {demo && current && (
                <button className="primary" onClick={() => touch("mic")}>
                  Host · Answer
                </button>
              )}
              {!!book.length && <button onClick={showBook}>Q&A book</button>}
              {demo && mine?.state === "answered" && (
                <button
                  onClick={() => {
                    setSample(undefined);
                    answer("");
                  }}
                >
                  Reset
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
