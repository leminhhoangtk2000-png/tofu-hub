import { useState, useEffect } from "react";
import { useFeed } from "../town/feed";
import type { Props } from "../contract";
import type { Post, Quest } from "./shared";
import { date } from "./shared";
import { period } from "./types";

export function Ballot({
  ctx,
  p,
  q,
  back,
}: {
  ctx: Props;
  p: Post;
  q: Quest;
  back: () => void;
}) {
  const [ticket] = useState(() => ({
    cast: !p.voted,
    day: period(q),
    change: q.voteChange,
  }));
  const [ready, place] = useState(false);
  const [waiting, wait] = useState(false);
  const [done, confirm] = useState(false);
  const [error, fail] = useState("");
  const [, tick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => tick((n) => n + 1), 10000);
    return () => clearInterval(timer);
  }, []);
  const now = Date.now();
  const unavailable =
    !ctx.data.permit.vote ||
    q.resultsAt ||
    q.mode === "off" ||
    now < q.voteFrom ||
    now >= q.voteUntil
      ? "Voting is closed."
      : period(q) !== ticket.day || q.voteChange !== ticket.change
        ? "The voting period or rules changed. Reopen this entry."
        : !q.voteSelf && p.mine
          ? "You can’t vote for your own entry."
          : p.voted === ticket.cast
            ? "Your vote changed. Reopen the artwork to check it."
            : !ticket.cast && !q.voteChange
              ? "Votes are final."
              : ticket.cast && q.mode !== "unlimited" && q.used >= q.limit
                ? "No votes left in this period."
                : "";
  useFeed({
    kind: "paper",
    id: "vote/" + p.id,
    cover: p.image || q.cover || "",
    status: done ? "received" : waiting ? "sending" : "prepare",
    ballot: ticket.cast ? "cast" : "withdraw",
    placed: ready && (waiting || !unavailable),
  });
  async function send() {
    if (waiting || done || !ready || unavailable || ctx.busy) return;
    wait(true);
    fail("");
    let rejected = false;
    try {
      const result = await ctx.act(
        "vote",
        { id: p.id, cast: ticket.cast, day: ticket.day, change: ticket.change },
        (message) => {
          rejected = true;
          place(false);
          fail(message);
        },
      );
      if (result) confirm(true);
      else if (!rejected)
        fail("No confirmation yet. Retrying requests the same choice.");
    } finally {
      wait(false);
    }
  }
  return (
    <section className="quest-file stack voting-desk">
      <small>
        {q.title} · {p.sample ? "Sample · " : ""}@{p.name}
      </small>
      <h2>{p.title}</h2>
      {done ? (
        <strong role="status">
          {ticket.cast ? "Vote recorded" : "Vote removed"}
        </strong>
      ) : (
        <>
          <p>
            {ticket.cast
              ? q.voteChange
                ? "You can withdraw this vote while voting is open."
                : "Your vote is final."
              : "This will withdraw your vote."}
          </p>
          {!ctx.me ? (
            <button onClick={ctx.login}>Sign in to vote</button>
          ) : !waiting && unavailable ? (
            <p role="alert">{unavailable}</p>
          ) : !ready ? (
            <button
              className="primary"
              data-place-ballot
              onClick={() => place(true)}
            >
              {ticket.cast ? "Place ballot" : "Lift ballot"}
            </button>
          ) : (
            <button
              className="primary"
              disabled={waiting || ctx.busy}
              onClick={send}
            >
              {waiting
                ? "Waiting for Yuki…"
                : ticket.cast
                  ? "Cast vote"
                  : "Withdraw vote"}
            </button>
          )}
          {error && <p role="alert">{error}</p>}
        </>
      )}
      <button data-form-back disabled={waiting} onClick={back}>
        Back to artwork
      </button>
      <small>
        {q.mode !== "unlimited" && ctx.me
          ? Math.max(0, q.limit - q.used) + " votes left · "
          : ""}
        Closes {date(q.voteUntil)}
      </small>
    </section>
  );
}
