import { LeagueReview } from "./LeagueReview";
import { podiumReturn } from "./podiumReplay";
import { Template } from "../config/Template";
import { CupTheatre } from "./CupTheatre";
import { Podium } from "./Podium";
import Dial from "../town/Dial";
import { Watch } from "./Watch";
import { useState, useEffect } from "react";
import type { Props } from "../contract";
import { basic, GAMES } from "./rules";
import type { Game, Plan } from "./rules";
import css from "./arena.module.css";

function Summary({ v, game }: { v: Plan; game: Game }) {
  return (
    <div>
      <h3>{v.persona}</h3>
      <div className="row">
        {Object.entries({
          Attack: v.attack,
          Defense: v.caution,
          Creativity: v.creativity,
        }).map(([k, n]) => (
          <span key={k}>
            {k} <b>{n}</b>
          </span>
        ))}
      </div>
      {game === "Shell Battle" && <p>{v.skills.join(" · ")}</p>}
      <p>“{v.lines.start}”</p>
    </div>
  );
}
function Coach({ p, g }: { p: Props; g: Game }) {
  const coach = p.data.coaches[g],
    v: Plan = coach?.history.at(-1) || basic;
  const results = p.data.matches
    .filter((m) => m.game === g && !m.live && m.pair.some((a) => a.mine))
    .slice(0, 4);
  return (
    <div className="grid">
      <div className="panel stack">
        <h2>Coach Studio</h2>
        <p>
          {g} · v{coach?.history.length || 1}{" "}
          {p.demo ? "· Local demo available" : ""}
        </p>
        <Summary v={v} game={g} />
        <form
          className="stack"
          key={coach?.history.length}
          onSubmit={(e) => {
            e.preventDefault();
            const f = new FormData(e.currentTarget);
            p.act("train", {
              game: g,
              prompt: f.get("prompt"),
              lines: Object.fromEntries(
                ["start", "hit", "win", "lose"].map((k) => [k, f.get(k)]),
              ),
            });
          }}
        >
          <label>
            Teach your Tofu
            <textarea
              name="prompt"
              maxLength={600}
              placeholder="Attack early, stay creative and be cheeky…"
              required
            />
          </label>
          <details>
            <summary>Custom lines · optional</summary>
            {Object.entries(v.lines).map(([k, line]) => (
              <label key={k}>
                {k}
                <input name={k} placeholder={line} maxLength={96} />
              </label>
            ))}
            <small>
              Public during matches. Keep it playful and leave out personal
              details.
            </small>
          </details>
          <button className="primary" disabled={p.busy}>
            Preview training
          </button>
        </form>
      </div>
      <div className="stack">
        {coach?.issue && <p role="alert">{coach.issue}</p>}
        {coach?.offer && (
          <section className="panel stack">
            <b>{coach.source} · Suggested strategy</b>
            <Summary v={coach.offer} game={g} />
            <small>{Object.values(coach.offer.lines).join(" • ")}</small>
            <div className="row">
              {["apply", "discard"].map((op) => (
                <button
                  className={op === "apply" ? "primary" : ""}
                  key={op}
                  disabled={p.busy}
                  onClick={() => p.act(op, { game: g })}
                >
                  {op === "apply" ? "Apply changes" : "Discard"}
                </button>
              ))}
            </div>
          </section>
        )}
        <section className="panel stack">
          <h3>Training report</h3>
          {results.map((m) => (
            <span key={m.id}>
              {m.winner < 0 ? "Draw" : m.pair[m.winner].mine ? "Win" : "Loss"} ·{" "}
              {m.reason}
            </span>
          ))}
          <button
            disabled={!results.length || p.busy}
            onClick={() => p.act("analysis", { game: g })}
          >
            Analyze recent matches
          </button>
          {!results.length && (
            <small>Finish your first battle to get a suggestion.</small>
          )}
          <details>
            <summary>Previous versions</summary>
            {coach?.history.slice(0, -1).map((x, i) => (
              <div key={i}>
                <Summary v={x} game={g} />
                <button
                  disabled={p.busy}
                  onClick={() => p.act("restore", { game: g, index: i })}
                >
                  Restore v{i + 1}
                </button>
              </div>
            ))}
          </details>
        </section>
      </div>
    </div>
  );
}
const rounds = ["Groups", "Quarterfinals", "Semifinals", "Final"];
function Host({ p }: { p: Props }) {
  const tr = (a: string, b: string) => (p.lang === "vi" ? b : a);
  return (
    <div className="panel stack">
      <h2>{tr("Host a Cup", "Tạo giải đấu")}</h2>
      <Template vi={p.lang === "vi"} items={p.data.templates}>
        {(preset) => (
          <form
            className="stack"
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget,
                d = new FormData(form),
                start = String(d.get("start"));
              if (
                await p.act("create", {
                  ...Object.fromEntries(d),
                  deadline: d.get("deadline")
                    ? new Date(String(d.get("deadline"))).toISOString()
                    : "",
                  start: start ? new Date(start).toISOString() : "",
                  automatic: d.getAll("automatic"),
                })
              )
                form.reset();
            }}
          >
            <label>
              {tr("Name", "Tên giải")}
              <input name="name" maxLength={50} required />
            </label>
            <div className="grid">
              <label>
                {tr("Game", "Trò chơi")}
                <select name="game" defaultValue={preset?.game}>
                  {GAMES.map((g) => (
                    <option key={g}>{g}</option>
                  ))}
                </select>
              </label>
              <label>
                {tr("Format", "Thể thức")}
                <select name="group" defaultValue={preset?.group ? "yes" : ""}>
                  <option value="">Single elimination</option>
                  <option value="yes">Groups + Knockout</option>
                </select>
              </label>
              <label>
                {tr("Capacity", "Số người")}
                <select name="limit" defaultValue={preset?.limit || "4"}>
                  {[2, 4, 8].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                {tr("Training window (minutes)", "Thời gian điều chỉnh (phút)")}
                <select name="minutes" defaultValue={preset?.minutes}>
                  <option value="0">{tr("Locked", "Khóa")}</option>
                  {[1, 5, 10].map((n) => (
                    <option key={n}>{n}</option>
                  ))}
                </select>
              </label>
              <label>
                {tr(
                  "Auto-start when full after (local time, optional)",
                  "Tự mở khi đủ người từ giờ địa phương",
                )}
                <input type="datetime-local" name="start" />
              </label>
              <label>
                {tr("Prize note", "Thông tin giải thưởng")}
                <input
                  maxLength={96}
                  name="prize"
                  defaultValue={preset?.prize}
                />
              </label>
              <label>
                {tr("Registration deadline", "Hạn đăng ký")}
                <input name="deadline" type="datetime-local" />
              </label>
              <label>
                {tr("Champion badge", "Huy hiệu vô địch")}
                <input
                  name="badge"
                  maxLength={50}
                  defaultValue={preset?.badge}
                />
              </label>
            </div>
            <label>
              <input
                type="checkbox"
                name="requiresDiscord"
                defaultChecked={preset?.requiresDiscord}
              />
              {tr(" Require Discord membership", " Yêu cầu tham gia Discord")}
            </label>
            <b>
              {tr(
                "Auto-run rounds · unchecked rounds wait for host",
                "Vòng tự động · vòng khác chờ chủ giải",
              )}
            </b>
            <div className="row">
              {rounds.map((r) => (
                <label key={r}>
                  <input
                    name="automatic"
                    defaultChecked={preset?.auto ?? true}
                    value={r}
                    type="checkbox"
                  />{" "}
                  {r}
                </label>
              ))}
            </div>
            <button disabled={p.busy} className="primary">
              {tr("Open registration", "Mở đăng ký")}
            </button>
          </form>
        )}
      </Template>
      <button onClick={() => p.act("dynamic", { enabled: !p.data.dynamic })}>
        {tr("AI banter for friend matches", "AI đối đáp khi đấu bạn bè")} ·{" "}
        {p.data.dynamic ? "ON" : "OFF"}
      </button>
    </div>
  );
}
function Cup({ p, t }: { p: Props; t: any }) {
  const admin = p.admin && p.data.manage,
    mine = t.seats.find((x) => x.mine);
  const action = (op: string, name: string, disabled = false) => (
    <button
      className="primary"
      disabled={p.busy || disabled}
      onClick={() => (p.me ? p.act(op, { id: t.id }) : p.login())}
    >
      {name}
    </button>
  );
  const vi = p.admin && p.lang === "vi";
  const active = t.round === "Registering";
  return (
    <article className="panel stack">
      <div className="row">
        <strong>
          {t.game} · {t.round}
        </strong>
        {t.seats.length}/{t.limit}
      </div>
      <h2>{t.name}</h2>
      <div>
        {t.group ? "Groups + knockout" : "Single elimination"} ·{" "}
        {t.minutes
          ? t.minutes + " min to swap strategy once between rounds"
          : "Locked at signup"}
        {t.requiresDiscord ? " · Discord required" : ""}
        {t.start && active ? (
          <p>Auto-start once full after {new Date(t.start).toLocaleString()}</p>
        ) : null}
        {!!t.deadline && active && (
          <p>
            {vi ? "Hạn đăng ký" : "Registration closes"} ·{" "}
            {new Date(t.deadline).toLocaleString()}
          </p>
        )}
        {t.prize && <p>{t.prize}</p>}
      </div>
      <small>
        {t.game === "Chess"
          ? "At 80 plies, material decides."
          : "At 40 turns, remaining HP decides."}{" "}
        Group ties use random seed order, knockout draws use lots. Host confirms
        the champion.
      </small>
      <div className="row">
        {t.seats.map((x, i) => (
          <span key={i}>
            {x.group && x.group + " · "}
            {x.name}
            {x.mine ? " (you)" : ""} v{x.version}
            {x.score !== undefined ? " · " + x.score + " pt" : ""}
          </span>
        ))}
      </div>
      {!admin &&
        active &&
        (mine
          ? action("leave", "Withdraw")
          : action(
              "join",
              "Enter with current build",
              t.seats.length >= t.limit ||
                !p.data.permit.cup ||
                !p.data.permit[t.game === "Chess" ? "chess" : "battle"] ||
                (t.deadline && t.deadline <= p.data.now),
            ))}
      {admin && active && (
        <div className="row">
          {action(
            "start",
            vi ? "Bắt đầu" : "Start now",
            t.seats.length < t.limit,
          )}
          <button
            onClick={() =>
              confirm(vi ? "Hủy giải?" : "Cancel cup?") &&
              p.act("cancel", { id: t.id })
            }
          >
            {vi ? "Hủy giải" : "Cancel cup"}
          </button>
          <form
            className="row"
            onSubmit={(e) => {
              e.preventDefault();
              p.act("extend", {
                id: t.id,
                deadline: new Date(
                  String(new FormData(e.currentTarget).get("until")),
                ).toISOString(),
              });
            }}
          >
            <input
              aria-label="New deadline"
              type="datetime-local"
              name="until"
              required
            />
            <button disabled={p.busy}>
              {vi ? "Dời hạn đăng ký" : "Reschedule registration"}
            </button>
          </form>
        </div>
      )}
      {t.pairs.length > 0 && (
        <>
          {t.pairs.map((a, i) => (
            <span key={i}>{a.join(" vs ")}</span>
          ))}
          {t.due > p.data.now ? (
            <>
              <span>Training until {new Date(t.due).toLocaleTimeString()}</span>
              {!admin &&
                mine?.advanced &&
                !mine.updated &&
                action("update", "Use my latest build")}
            </>
          ) : admin ? (
            action("advance", vi ? "Chạy vòng" : "Run round")
          ) : (
            <span>Awaiting host</span>
          )}
        </>
      )}
      {t.champion && (
        <b>
          {t.round === "Published" ? "🏆 Champion" : "Pending confirmation"} ·{" "}
          {t.champion}
        </b>
      )}
      {admin &&
        t.round === "Under review" &&
        action("confirm", vi ? "Xác nhận & công bố" : "Confirm & publish")}
      <div className="row">
        {p.data.matches
          .filter((m) => m.mode === t.id)
          .map((m) => (
            <button key={m.id} onClick={() => p.go("arena", m.id)}>
              {m.live ? "LIVE" : m.stage} ·{" "}
              {m.pair.map((x) => x.name).join(" v ")}{" "}
              {m.winner >= 0 ? "→ " + m.pair[m.winner].name : ""}
            </button>
          ))}
      </div>
    </article>
  );
}
export default function UI(p: Props) {
  const { id = "", admin, me, data, busy } = p;
  const [game, set] = useState<Game>(!data.permit.chess && data.permit.battle?"Shell Battle":"Chess");
  const canTrain=data.permit[game==="Chess"?"chess":"battle"];
  const deadline = Math.min(...data.cups.filter(t=>t.round==="Registering"&&t.deadline>data.now).map(t=>t.deadline));
  useEffect(()=>{
    if(!Number.isFinite(deadline)||busy)return;
    const id=window.setTimeout(()=>void p.refresh(),Math.min(2147483646,Math.max(100,deadline-Date.now()+100)));
    return ()=>clearTimeout(id);
  },[deadline,busy,data.now,p.refresh]);
  const selected = data.matches.find((x) => x.id === id.split("/from/")[0]);
  const live = data.matches.some((m) => m.live);
  const scheduled = data.cups.some(
    (t) => t.round === "Registering" && t.start && t.seats.length === t.limit,
  );
  const pending = data.cups.some(
    (t) =>
      t.pending.length ||
      (t.pairs.length && (t.due > data.now || t.automatic.includes(t.round))) ||
      (t.round === "Registering" && t.start && t.seats.length === t.limit),
  );
  useEffect(() => {
    if (busy || (!live && !pending)) return;
    const timer = setInterval(
      () => {
        if (!document.hidden) {
          if (
            pending &&
            me &&
            !live &&
            (!scheduled ||
              data.cups.some(
                (t) =>
                  t.pending.length || t.pairs.length || t.start <= Date.now(),
              ))
          )
            p.act("tick");
          else p.refresh();
        }
      },
      live ? 1300 : 4000,
    );
    return () => clearInterval(timer);
  }, [busy, pending, live, me?.id, scheduled, data.now]);
  async function play(op: string, b: any = {}) {
    if (!me) return p.login();
    const match = await p.act(op, { game, ...b });
    if (match) p.go("arena", match);
  }
  if (!admin && id.split("/")[0] === "cups") return <CupTheatre p={p} />;
  if (!admin && id.includes("/from/cups/") && !selected) {
    if (/^practice-cup-[012]\/from\/cups\/exhibition\//.test(id))
      return <Watch key={id} game="Chess" setGame={set} p={p} play={play} />;
    return <CupTheatre p={{ ...p, id: id.split("/from/")[1] }} missing />;
  }
  if (!admin && id.split("/")[0] === "podium") return <Podium p={p} />;
  if (
    !admin &&
    /^sample-[012]\/from\/podium\//.test(id) &&
    id.endsWith("/sample")
  )
    return (
      <Watch
        key={id}
        p={p}
        game={id.includes("/shell/") ? "Shell Battle" : "Chess"}
        setGame={set}
        play={play}
      />
    );
  if (!admin && id.includes("/from/podium/") && (!selected || selected.live || !selected.frames?.length))
    return <Podium p={{...p, id:podiumReturn(id,data)}} />;
  if (!admin && (!id || selected))
    return (
      <Watch
        key={selected?.id || game}
        p={p}
        game={selected?.game ?? game}
        match={selected}
        setGame={set}
        play={play}
      />
    );
  const latest = data.matches.filter((m) => m.game === game);
  const wins = data.leaders[game];
  return (
    <div className={"stack " + css.arena}>
      <div className="row">
        {!admin && <h1>Tofu Arena</h1>}
        <span className="muted">Digital Tofu · Web preview</span>
      </div>
      {admin ? (
        data.manage ? (
          <><Host p={p} /><LeagueReview p={p} /></>
        ) : (
          <p>View only</p>
        )
      ) : (
        <>
          {id && (
            <div className="row">
              <button onClick={() => p.go("arena")}>← Battle menu</button>
            </div>
          )}
          {id.startsWith("duel-") ? (
            <section className="panel stack">
              <h2>A coach has challenged you!</h2>
              <p>
                Accept to play one public match with your current build. If you
                haven’t trained yet, you’ll use the balanced starter strategy.
              </p>
              <button
                disabled={busy || !data.permit.friend || !(data.permit.chess||data.permit.battle)}
                className="primary"
                onClick={() => play("accept", { code: id.slice(5) })}
              >
                {me ? "Accept challenge" : "Sign in to accept"}
              </button>
            </section>
          ) : (
            <>
              {id &&
                !["coach", "history", "cups"].includes(id.split("/")[0]) && (
                  <p>
                    Replay unavailable. This page lists recent matches only.
                  </p>
                )}
              {!id.startsWith("cups") && (
                <Dial
                  label="game"
                  items={GAMES}
                  value={game}
                  onChange={(g) => set(g as Game)}
                />
              )}
              {id === "coach" ? (
                !canTrain ? <p>Training is unavailable for this game.</p> : me ? (
                  <Coach p={p} key={game} g={game} />
                ) : (
                  <button onClick={p.login}>Sign in to train</button>
                )
              ) : null}
              {id === "history" && (
                <section className="panel stack">
                  <h2>Recent battles</h2>
                  {wins.length > 0 && (
                    <p>
                      {data.board?.name || "Community wins"} ·{" "}
                      {wins.map((x) => x.name + " × " + x.count).join(" / ")}
                    </p>
                  )}
                  {!latest.length && (
                    <p>Start a practice match to watch your first replay.</p>
                  )}
                  {latest.slice(0, id ? 160 : 4).map((m) => (
                    <button key={m.id} onClick={() => p.go("arena", m.id)}>
                      {m.live ? "● Live" : m.stage || m.mode} ·{" "}
                      {m.pair
                        .map((a) => a.name + (a.mine ? " (you)" : ""))
                        .join(" vs ")}{" "}
                      →
                    </button>
                  ))}
                </section>
              )}
            </>
          )}
        </>
      )}
      {(admin || id.startsWith("cups")) && (
        <>
          <h2>{admin && p.lang === "vi" ? "Giải đấu" : "Tofu Cups"}</h2>
          {data.cups.length ? (
            <div className="grid">
              {data.cups
                .filter(
                  (t) =>
                    admin ||
                    !id.startsWith("cups/") ||
                    t.id === id.split("/")[1],
                )
                .map((t) => (
                  <Cup key={t.id} t={t} p={p} />
                ))}
            </div>
          ) : (
            <section className="panel">
              {admin && p.lang === "vi"
                ? "Chưa có giải đấu."
                : "No scheduled cups yet."}
            </section>
          )}
        </>
      )}
    </div>
  );
}
