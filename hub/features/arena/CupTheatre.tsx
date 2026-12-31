import { useState } from "react";
import type { Props } from "../contract";
import { useFeed } from "../town/feed";
import { bracket, crowned, publishedFinal, rehearsal, type CupView } from "./bracket";

export function CupTheatre({ p, missing }: { p: Props; missing?: boolean }) {
  const [, id, n, sel] = p.id.split("/");
  const [rules, read] = useState(false);
  const [encore, repeat] = useState(0);
  const cups: CupView[] = p.data.cups;
  const index = Math.max(
    0,
    cups.findIndex((c) => c.id === id),
  );
  const sample = !cups.length || id === "exhibition";
  const t = sample ? rehearsal("Chess") : cups[index];
  const pages = bracket(t),
    champ = crowned(t),
    final = publishedFinal(t),
    award = n === "award" && champ;
  const page =
    Number.isInteger(+n) && pages[+n]
      ? +n
      : Math.max(
          0,
          pages.findIndex((b) =>
            b.nodes.some((x) => x.stage === t.round || x.live),
          ),
        );
  const branch = pages[page],
    pick = Number.isInteger(+sel) && branch.nodes[+sel] ? +sel : 0;
  const node = branch.nodes[pick],
    mine = t.seats.find((x) => x.mine);
  const go = (path: string) => p.go("arena", path);
  const path = "cups/" + t.id + "/";
  const jump = (j: number) =>
    go("cups/" + cups[(index + j + cups.length) % cups.length].id);
  const turn = (j: number) =>
    go(path + ((page + j + pages.length) % pages.length));
  const register = t.round === "Registering",
    closed = !!t.deadline && t.deadline <= p.data.now;
  const action = (op: string) => (p.me ? p.act(op, { id: t.id }) : p.login());
  const model = award
    ? { label: "Champion", nodes: [], connected: false }
    : branch;
  useFeed({
    kind: "cup",
    key: JSON.stringify([t.id, model, award, award && final?.runner]),
    branch: model,
    pick,
    champion: award || undefined,
    runner: award ? final?.runner : undefined,
    encore,
  });
  return (
    <section className="laurels cup-theatre">
      <div className="hall-heading">
        {cups.length > 1 && (
          <button aria-label="Previous cup" onClick={() => jump(-1)}>
            ‹
          </button>
        )}
        {missing && <span role="status">Replay unavailable</span>}
        <strong>{t.name}</strong>
        {cups.length > 1 && (
          <button aria-label="Next cup" onClick={() => jump(1)}>
            ›
          </button>
        )}
        <small>
          {t.game} · {t.round}
          {register && " · " + t.seats.length + "/" + t.limit}
          {champ && " · Champion · " + champ.name}
        </small>
        {sample ? (
          <span>{!cups.length ? "No scheduled cups · " : ""}No rewards</span>
        ) : (
          <button onClick={() => read(!rules)} aria-expanded={rules}>
            {rules ? "Close rules" : "Cup rules"}
          </button>
        )}
        {rules && !sample && (
          <span>
            {t.group
              ? "Groups + knockout · Group ties use seed order"
              : "Single elimination"}{" "}
            ·{" "}
            {t.game === "Chess"
              ? "Material after 80 plies"
              : "HP after 40 turns"}{" "}
            · Knockout draws use lots · Host confirms winner ·{" "}
            {t.minutes
              ? t.minutes + " min to swap once between rounds"
              : "Build locked at signup"}
            {t.requiresDiscord && " · Discord required"}
            {t.start && register
              ? " · Starts when full after " +
                new Date(t.start).toLocaleString()
              : ""}
            {t.prize && " · " + t.prize}
          </span>
        )}
      </div>
      <div className="hall-actions">
        {award ? (
          <>
          {final && <span>Finalist · {final.runner.name}</span>}
          <button data-cup-encore onClick={() => repeat(n => n + 1)}>Celebrate again</button>
          {final?.match.watch && (
            <button onClick={() => go(final.match.id + "/from/" + path + "award")}>
              Replay final
            </button>
          )}
          <button
            data-form-back
            onClick={() =>
              go(
                path +
                  (pages.length - 1) +
                  "/" +
                  (pages.at(-1).nodes.length - 1),
              )
            }
          >
            Back to bracket
          </button>
          </>
        ) : (
          <>
            <div className="cup-dial">
              {pages.length > 1 && (
                <button aria-label="Previous branch" onClick={() => turn(-1)}>
                  ‹
                </button>
              )}
              {branch.nodes.map((m, i) => (
                <button
                  key={i}
                  data-branch={i}
                  aria-label={
                    m.stage +
                    " · " +
                    (m.players.map((x) => x.name).join(" vs ") || "Open")
                  }
                  aria-pressed={pick === i}
                  onClick={() =>
                    pick === i && m.watch
                      ? go(m.id + "/from/" + path + page + "/" + i)
                      : go(path + page + "/" + i)
                  }
                >
                  {["I", "II", "III"][i]}
                </button>
              ))}
              {pages.length > 1 && (
                <button aria-label="Next branch" onClick={() => turn(1)}>
                  ›
                </button>
              )}
            </div>
            <span aria-live="polite">
              {pages.length > 1 && branch.label + " · "}
              {node.stage} ·{" "}
              {node.players
                .map(
                  (x) =>
                    x.name +
                    (x.mine ? " (you)" : "") +
                    (x.version ? " v" + x.version : "") +
                    (x.score != null ? " · " + x.score + " pt" : ""),
                )
                .join(" vs ") || (register ? "Open seat" : "Awaiting draw")}
              {node.winner >= 0
                ? " → " +
                  node.players[node.winner].name +
                  (node.lots ? " by lot" : "")
                : node.winner === -1
                  ? " · Draw"
                  : ""}
            </span>
            {node.watch ? (
              <button
                className="primary"
                onClick={() =>
                  go(node.id + "/from/" + path + page + "/" + pick)
                }
              >
                {node.live
                  ? "Watch live"
                  : sample
                    ? "Watch exhibition"
                    : "Replay"}
              </button>
            ) : (
              node.players.length === 2 && (
                <span>
                  {node.winner !== -2
                    ? "Archived"
                    : t.due > p.data.now
                      ? "Training until " + new Date(t.due).toLocaleTimeString()
                      : "Awaiting host"}
                </span>
              )
            )}
            {champ && (
              <button onClick={() => go(path + "award")}>Lift trophy</button>
            )}
            {register && !!t.deadline && (
              <span>
                {closed
                  ? "Registration closed"
                  : "Closes " + new Date(t.deadline).toLocaleString()}
              </span>
            )}
            {register &&
              (mine ? (
                <button disabled={p.busy} onClick={() => action("leave")}>
                  Withdraw
                </button>
              ) : (
                <button
                  className="primary"
                  disabled={
                    p.busy ||
                    closed ||
                    (!!p.me && t.requiresDiscord && !p.me.discordMember) ||
                    t.seats.length >= t.limit ||
                    !p.data.permit.cup ||
                    !p.data.permit[t.game === "Chess" ? "chess" : "battle"]
                  }
                  onClick={() => action("join")}
                >
                  {p.me && t.requiresDiscord && !p.me.discordMember ? "Discord required" : "Enter with current build"}
                </button>
              ))}
            {t.nextPairs?.length > 0 &&
              t.due > p.data.now &&
              mine?.advanced &&
              !mine.updated && (
                <button disabled={p.busy} onClick={() => action("update")}>
                  Use my latest build
                </button>
              )}
          </>
        )}
      </div>
    </section>
  );
}
