import { podiumReturn } from "./podiumReplay";
import { costume, arenaSeats } from "../town/cast";
import { chargesBefore, technique } from "./cues";
import { moments } from "./moments";
import { review } from "./review";
import { knightLessons, practiceFrames } from "./lesson";
import { rehearsal } from "./bracket";
import { useEffect, useState } from "react";
import { Chess } from "chess.js";
import {
  Trophy, Camera,
  Swords,
  Play,
  Pause,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { basic, type Game, type Frame } from "./rules";
import { fight } from "./engine";
import { useFeed } from "../town/feed";
import type { Props } from "../contract";
import { downloadCard } from "./card";
import { Copy } from "./Copy";

export function exhibition(game: Game) {
  const pair = [
    { name: "Pip", shell: "Ember" },
    { name: "Boba", shell: "Bubble" },
  ].map((p, i) => ({ ...p, plan: basic, id: String(i), version: 1 }));
  const base = {
    game,
    pair,
    id: "exhibition",
    live: false,
    mode: "Exhibition",
  };
  if (game === "Shell Battle") {
    pair[0].plan = { ...basic, skills: ["Overdrive", "Crush", "Dash", "Burst"],
      lines: { ...basic.lines, start: "Catch my sparks!", hit: "Hot feet!" } };
    pair[1].plan = { ...basic, skills: ["Counter", "Drain", "Recharge", "Pulse"],
      lines: { ...basic.lines, hit: "Splash back!", lose: "One more ripple?" } };
    let seed = 1;
    return { ...base, ...fight(game, pair, () => (seed = seed * 16807 % 2147483647) / 2147483647) };
  }
  const frames = practiceFrames();
  return { ...base, frames, reason: "Checkmate", winner: 0 };
}
const demos = {
  Chess: exhibition("Chess"),
  "Shell Battle": exhibition("Shell Battle"),
};
const practice = knightLessons(demos.Chess.frames);
export function Watch({
  p,
  match,
  game,
  setGame,
  play,
}: {
  p: Props;
  match?: any;
  game: Game;
  setGame: (g: Game) => void;
  play: (op: string, b?: object) => void;
}) {
  const { data, me, busy } = p;
  const playable = data.permit[game === "Chess" ? "chess" : "battle"];
  const featured = /^sample-([012])\/from\/podium\//.exec(p.id);
  const back = p.id.split("/from/")[1];
  const cupId = back?.startsWith("cups/") ? back.split("/")[1] : null;
  const cup = data.cups.find((t) => t.id === cupId);
  const sample =
    cupId === "exhibition"
      ? rehearsal("Chess").rounds.find((x) => x.id === p.id.split("/")[0])
      : null;
  const show = demos[game];
  const m =
      match ||
      (sample
        ? { ...show, id: sample.id, pair: sample.players }
        : featured
          ? {
              ...show,
              pair: show.pair.map((x, i) =>
                i === 0
                  ? {
                      ...x,
                      name: ["Pip", "Yuki", "Mochi"][+featured[1]],
                      shell: ["Ember", "Frost", "Sprout"][+featured[1]],
                    }
                  : x,
              ),
            }
          : show),
    demo = !match,
    last = m.frames.length - 1;
  const [i, seek] = useState(m.live ? last : 0),
    [speed, rate] = useState(1),
    [mode, menu] = useState("");
  const index = Math.min(last, Math.max(0, i)),
    f: Frame = m.frames[index];
  const done = index === last && !m.live;
  const seats = arenaSeats(m.game, m.pair.map(x => x.shell));
  const [spectator, chooseSeat] = useState(-1);
  const [greetings, greet] = useState(0);
  const greetFan=()=>greet(n=>n+1);
  const [fanCam, zoomFan] = useState(false);
  function focusFan(index:number){
    if(index<0 || index>=seats.length)return;
    chooseSeat(index);
    zoomFan(index!==spectator || !fanCam);
  }
  const moveSeat = (direction: number) => chooseSeat((spectator < 0 ? 2 + direction : spectator + direction + seats.length) % seats.length);
  // A ticket changes only the first camera angle. The match stays public
  // and a spectator can always leave the stands or pick another seat.
  const [seat, sit] = useState(() => {
    if (!cupId || !p.projector || !p.plaza) return false;
    if (p.projector === "preview") return cupId === "exhibition" && !!p.plaza.previewArena;
    return !!p.plaza.items.some(event =>
      event.id === p.projector && event.published && !event.cancelled && event.mine &&
      (!event.discord || me?.discordMember) && event.program?.type === "watch" &&
      event.program.stops?.[0] === cupId && match?.mode === cupId &&
      event.start <= p.plaza.now && event.end > p.plaza.now);
  }),
    [waves, wave] = useState(0);
  const [round, setRound] = useState(0);
  const [piece, pickKnight] = useState(0);
  const position = practice[round];
  const {from:knight, source, choices} = position.knights[piece];
  const revealed = index === position.answer;
  function openPosition(n:number) {
    const next = (n + practice.length) % practice.length;
    setRound(next);
    pickKnight(0);
    choose(-1);
    seek(practice[next].before);
  }
  const [guess, choose] = useState(-1),
    [lesson, teach] = useState(false);
  const [stale, warn] = useState(false),
    [stopAt, clip] = useState(-1);
  const training = demo && m.game === "Chess" && lesson;
  useEffect(() => {
    if (!m.live) return;
    warn(!navigator.onLine);
    const lost = () => warn(true),
      retry = () => {
        void p.refresh();
      };
    window.addEventListener("offline", lost);
    window.addEventListener("online", retry);
    const clock = setTimeout(lost, 6500);
    return () => {
      clearTimeout(clock);
      window.removeEventListener("offline", lost);
      window.removeEventListener("online", retry);
    };
  }, [m.live, data.now]);
  const delay = m.live
    ? Math.min(600, Math.max(125, 1200 / Math.max(1, last - i)))
    : (demo ? 1150 : 850) / Math.max(1, speed);
  useEffect(() => {
    if (stopAt >= 0 && (i >= stopAt || !speed)) {
      rate(0);
      clip(-1);
      return;
    }
    if (!m.live && !speed) return;
    if (i < last || (demo && !sample)) {
      const timer = setTimeout(
        () => seek(i < last ? i + 1 : 0),
        done ? 2850 : delay,
      );
      return () => clearTimeout(timer);
    }
  }, [i, last, m.live, speed, demo, delay, done, stopAt]);
  const [inspect, study] = useState(false);
  const details =
    !training && !m.live && !speed && f?.fen
      ? review(m.frames[index - 1]?.fen || new Chess().fen(), f.fen)
      : null;
  const [tracePoint, setTracePoint] = useState(1);
  useEffect(()=>setTracePoint(1),[m.id,index,speed,inspect,seat,training]);
  const passable = !done && !speed && !m.live && (details?.token || (m.game==="Shell Battle" && technique(f)));
  const [bookmark, mark] = useState<number | null>(null);
  const [reelIndex, wind] = useState(-1);
  const highlights = moments(m.frames, m.live, m.reason);
  const selected = highlights[reelIndex];
  const openReel = () => {
    const next = highlights.findIndex((c) => c.index > index);
    wind(next < 0 ? 0 : next);
    study(false);
    menu("");
  };
  const scrub=details && inspect && !seat && !selected
    ? {fraction:tracePoint,seek:setTracePoint}:undefined;
  const toggleReplay=()=>{
    if(done)seek(0);
    rate(speed&&!done?0:1);
  };
  const seekReplay=(next:number)=>{
    rate(0);
    seek(next);
  };
  const action=done?(m.winner<0?"Draw":m.pair[m.winner].name+" wins"):f?.action||"Preparing…";
  useFeed({
    score:{
      names:m.pair.map(player=>player.name),
      mode:m.live?"LIVE":demo?"EXHIBITION":"REPLAY",
      action,
      reason:done?m.reason:undefined,
      replay:m.live?undefined:{last,toggle:toggleReplay,seek:seekReplay},
    },
    scrub,
    reel: selected
      ? {
          index: reelIndex,
          position: selected.index / Math.max(1, last),
          marks: highlights.map((c) => c.index / Math.max(1, last)),
          origin: (bookmark ?? index) / Math.max(1, last),
          select: wind,
        }
      : undefined,
    kind: "duel",
    game: m.game,
    key: m.id,
    joinSeat(i) { sit(true); chooseSeat(i); zoomFan(false); },
    seat, spectator, chooseSeat, focusFan, greetings, greetFan, fanCam: seat && fanCam,
    inspect: inspect && !!details,
    cheers: demo ? waves : m.cheers,
    lesson:
      training && (index === position.before || revealed)
        ? {
            source, round, count:practice.length, select:openPosition,
            targets: revealed ? [] : choices.map((o) => o.tile),
            revealed,
            matched: revealed && choices[guess]?.san === f.action,
            guess: choices[guess]?.tile,
          }
        : undefined,
    index,
    frame: f,
    previous: m.frames[index - 1],
    charges: m.game === "Shell Battle" ? chargesBefore(m.frames, index) : undefined,
    paused: !m.live && !speed,
    duration: delay / 1000,
    shells: m.pair.map((x) => x.shell),
    winner: done ? m.winner : undefined,
  });
  const live = data.matches.find((a) => a.live);
  const coach = data.coaches[game];
  return (
    <section className="duel-hud">
      {details && inspect && (
        <span className="lesson-note trace-caption" aria-live="polite">
          {details.caption}
          {scrub && <label className="trace-wind">
            <span>Before</span>
            <input type="range" min={0} max={100} value={Math.round(tracePoint*100)}
              aria-label="Replay this move" title="Drag the moving piece or slide to replay"
              onChange={e=>setTracePoint(e.currentTarget.valueAsNumber/100)}/>
            <span>After</span>
          </label>}
        </span>
      )}
      <div className="score-strip">
        {m.pair.map((player, a) => (
          <div
            key={a}
            className={"fighter " + (a === f?.actor ? "acting" : "")}
          >
            <strong>{player.name}</strong>
            {m.game === "Chess" ? (
              <small>
                {a ? "Black" : "White"} · {player.shell}
              </small>
            ) : (
              <>
                <progress max={100} value={f?.hp?.[a] ?? 100} />
                <small>
                  {f?.hp?.[a] ?? 100} HP · {f?.energy?.[a] ?? 0} energy
                </small>
              </>
            )}
          </div>
        ))}
        <div className="round-call">
          <small>
            {m.live ? "● LIVE" : demo ? "EXHIBITION" : "REPLAY"} · {index + 1}
            {!m.live && " / " + (last + 1)}
          </small>
          <strong>
            {action}
          </strong>
          {done && <small>{m.reason}</small>}
        </div>
      </div>
      {f?.fen && (
        <div className="flat-chess">
          {(scrub && tracePoint<.5 ? m.frames[index-1]?.fen || new Chess().fen() : f.fen)
            .split(" ")[0]
            .replaceAll("/", "")
            .replace(/\d/g, (x) => " ".repeat(+x))
            .split("")
            .map((k, j) => (
              <span key={j}>{"♚♛♜♝♞♟♔♕♖♗♘♙"["kqrbnpKQRBNP".indexOf(k)]}</span>
            ))}
        </div>
      )}
      <div className="duel-controls">
        {!selected && f?.line && (
          <span className="battle-line">
            {m.pair[f.actor].name} · “{f.line}”
          </span>
        )}
        {m.live && stale && (
          <span role="status" className="lesson-note">
            Reconnecting · Last known position
          </span>
        )}
        {selected ? (
          <div className="film-reel-actions">
            <small>Turn the reels or tap the film strip</small>
            <span aria-live="polite">
              {selected.label} · Turn {selected.index + 1} ·{" "}
              {m.frames[selected.index].action}
            </span>
            <div>
              <button
                data-reel="prev"
                aria-label="Previous moment"
                disabled={!reelIndex}
                onClick={() => wind(reelIndex - 1)}
              >
                ‹
              </button>
              <button
                className="primary"
                data-reel="play"
                onClick={() => {
                  if (bookmark === null) mark(index);
                  seek(selected.start);
                  clip(selected.index);
                  rate(1);
                  wind(-1);
                }}
              >
                Play clip · {reelIndex + 1}/{highlights.length}
              </button>
              <button
                data-reel="next"
                aria-label="Next moment"
                disabled={reelIndex === highlights.length - 1}
                onClick={() => wind(reelIndex + 1)}
              >
                ›
              </button>
              <button data-form-back onClick={() => wind(-1)}>
                Back
              </button>
            </div>
          </div>
        ) : training ? (
          <>
            <div className="practice-turn">
              <button aria-label="Previous position" onClick={() => openPosition(round-1)}><ChevronLeft size={18}/></button>
              <span className="lesson-note" aria-live="polite">
              {round+1}/{practice.length} · {!revealed
                ? (guess < 0 ? "Choose a knight · " : "♘ ") +
                  knight +
                  " → " +
                  (choices[guess]?.name || "?") + (guess >= 0 ? " · Pull the curtain ›" : "")
                : choices[guess]?.san === f.action
                  ? "Matched the replay · " + f.action
                  : "Your move · " +
                    choices[guess]?.san +
                    " · Replay · " +
                    f.action}
              </span>
              <button aria-label="Next position" onClick={() => openPosition(round+1)}><ChevronRight size={18}/></button>
            </div>
            <div className="match-actions practice-actions">
              {!revealed ? (
                <>
                  <button
                    data-knight
                    aria-label={"Switch knight · " + knight}
                    onClick={() => {
                      pickKnight((piece + 1) % position.knights.length);
                      choose(-1);
                    }}
                  >
                    ♘ {knight}
                  </button>
                  {choices.map((o, j) => (
                    <button
                      key={o.name}
                      data-guess={j}
                      aria-pressed={guess === j}
                      onClick={() => choose(j)}
                    >
                      {o.name}
                    </button>
                  ))}
                  <button
                    data-lesson-rail
                    className="primary reveal-record"
                    onPointerDown={(e) => {
                      e.currentTarget.setPointerCapture(e.pointerId);
                      e.currentTarget.dataset.start = String(e.clientX);
                    }}
                    onPointerMove={(e) => {
                      const button = e.currentTarget;
                      if (!button.hasPointerCapture(e.pointerId)) return;
                      const progress = Math.min(
                        1,
                        Math.abs(e.clientX - Number(button.dataset.start)) / 64,
                      );
                      button.style.setProperty("--pull", progress * 100 + "%");
                      if (progress === 1) {
                        button.releasePointerCapture(e.pointerId);
                        seek(position.answer);
                      }
                    }}
                    onLostPointerCapture={(e) =>
                      e.currentTarget.style.removeProperty("--pull")
                    }
                    disabled={guess < 0}
                    onClick={() => seek(position.answer)}
                  >
                    Reveal move ›
                  </button>
                </>
              ) : (
                <button
                  data-lesson-rail
                  onClick={() => {
                    choose(-1);
                    seek(position.before);
                  }}
                >
                  Try again
                </button>
              )}
              <button
                data-form-back
                onClick={() => {
                  teach(false);
                  rate(1);
                }}
              >
                Resume
              </button>
            </div>
          </>
        ) : (
          <>
            {demo && live && (
              <button
                className="watch-live"
                onClick={() => p.go("arena", live.id)}
              >
                ● Watch live · {live.game}
              </button>
            )}
            {!m.live && !speed && (
              <div className="cue-bar">
                <button
                  aria-label="Step back"
                  disabled={index <= 0}
                  onClick={() => seek(index - 1)}
                >
                  ‹
                </button>
                {details && (
                  <button
                    data-inspect-move
                    aria-pressed={inspect}
                    onClick={() => study(!inspect)}
                  >
                    Trace
                  </button>
                )}
                {highlights.length > 0 && (
                  <button onClick={openReel}>Moments</button>
                )}
                {bookmark !== null && (
                  <button
                    onClick={() => {
                      seek(bookmark);
                      mark(null);
                    }}
                  >
                    Return · {bookmark + 1}
                  </button>
                )}
                <button
                  aria-label="Step forward"
                  disabled={index >= last}
                  onClick={() => seek(index + 1)}
                >
                  ›
                </button>
              </div>
            )}
            {!m.live && (
              <div className="transport">
                <button
                  aria-label="Replay"
                  onClick={() => {
                    clip(-1);
                    seek(0);
                    rate(1);
                  }}
                >
                  <RotateCcw size={17} />
                </button>
                <button
                  aria-label={speed && !done ? "Pause" : "Play"}
                  onClick={toggleReplay}
                >
                  {speed && !done ? <Pause size={17} /> : <Play size={17} />}
                </button>
                <input
                  aria-label="Seek replay"
                  type="range"
                  min={0}
                  max={last}
                  value={index}
                  onChange={(e) => seekReplay(+e.target.value)}
                />
                <button
                  onClick={() => rate(speed === 1 ? 2 : speed === 2 ? 4 : 1)}
                >
                  {speed || 1}×
                </button>
                <button
                  onClick={() => {
                    seek(last);
                    rate(0);
                  }}
                >
                  Result
                </button>
              </div>
            )}
            <div className="match-actions">
              {seat ? (
                <div className="seat-view" role="group" aria-label="Choose a spectator camera">
                  <button aria-label="Previous seat" onClick={() => moveSeat(-1)}><ChevronLeft size={16}/></button>
                  <button onClick={() => {sit(false); zoomFan(false); chooseSeat(-1)}}>Board view</button>
                  <button aria-label="Next seat" title={passable ? "Pass the cushion to the next Tofu" : "Next seat"} onClick={() => moveSeat(1)}><ChevronRight size={16}/></button>
                  <button aria-label="Fan camera" aria-pressed={fanCam} title={fanCam?"Zoom out to the stands":"Meet a Tofu in the stands"} onClick={()=>focusFan(spectator<0?2:spectator)}><Camera size={17}/></button>
                  {fanCam&&spectator>=0&&<button onClick={greetFan} aria-label={"Greet "+costume(seats[spectator]).name} title="Tap the name above a Tofu to say hello">👋</button>}
                  <span role="status">{spectator < 0 ? (passable ? "Tap the cushion to pass it" : "Tap a Tofu to choose a seat") : costume(seats[spectator]).name + " · seat " + (spectator+1)}</span>
                </div>
              ) : <button onClick={() => sit(true)}>Stands</button>}
              {seat && demo && (
                <button data-wave data-exhibition="" onClick={() => wave(count=>count + 1)}>
                  Wave flags
                </button>
              )}
              {demo && m.game === "Chess" && !speed && (
                <button
                  onClick={() => {
                    teach(true);
                    openPosition(0);
                    clip(-1);
                    study(false);
                    zoomFan(false);
                    sit(false);
                    menu("");
                  }}
                >
                  Predict move
                </button>
              )}
              {cupId && (
                <button onClick={() => p.go("arena", back)}>
                  {back.endsWith("/award") ? "Back to ceremony" : "Back to bracket"}
                </button>
              )}
              {done && m.stage === "Final" && cup?.round === "Published" && (
                <button
                  onClick={() => p.go("arena", "cups/" + cupId + "/award")}
                >
                  Lift trophy
                </button>
              )}
              {sample ? null : featured && back ? (
                <button onClick={() => p.go("arena", back)}>
                  Back to podium
                </button>
              ) : demo ? (
                <>
                  <button
                    className="switch-game"
                    onClick={() =>
                      setGame(game === "Chess" ? "Shell Battle" : "Chess")
                    }
                  >
                    <ChevronLeft size={14} />
                    {game}
                    <ChevronRight size={14} />
                  </button>
                  <button
                    className="primary"
                    onClick={() => menu(mode === "play" ? "" : "play")}
                  >
                    <Swords size={16} />
                    Play
                  </button>
                  <button onClick={() => p.go("arena", "history")}>
                    Replays
                  </button>
                  <button
                    aria-label="Cups"
                    onClick={() => p.go("arena", "cups")}
                  >
                    <Trophy size={18} />
                  </button>
                </>
              ) : (
                <>
                  {back?.startsWith("podium/") ? (
                    <button data-form-back onClick={() => p.go("arena", podiumReturn(p.id,p.data))}>Back to podium</button>
                  ) : (
                    <button onClick={() => p.go("arena")}>{m.game} · Arena</button>
                  )}
                  <button
                    data-wave
                    aria-label={"Cheer · " + m.cheers}
                    disabled={m.cheered || busy || (m.live && stale)}
                    onClick={() =>
                      me ? p.act("cheer", { id: m.id }) : p.login()
                    }
                  >
                    Cheer · {m.cheers}
                  </button>
                  <button onClick={() => menu(mode ? "" : "share")}>
                    Match info
                  </button>
                </>
              )}
            </div>
            {mode === "play" && (
              <div className="match-options">
                <button onClick={() => p.go("arena", "coach")}>
                  Coach Studio
                </button>
                {["Chili", "Matcha"].map((n) => (
                  <button
                    key={n}
                    disabled={busy || !playable || !data.permit.practice}
                    onClick={() => play("practice", { rival: n })}
                  >
                    Practice · {n}
                  </button>
                ))}
                <button
                  disabled={busy || !playable || !data.permit.quick}
                  onClick={() => play("quick")}
                >
                  Quick match
                </button>
                <button
                  disabled={busy || !playable || !data.permit.friend}
                  onClick={() => (me ? p.act("invite", { game }) : p.login())}
                >
                  {coach?.invite ? "Replace invite" : "Create invite"}
                </button>
                {playable && data.permit.friend && coach?.invite && (
                  <Copy value={"duel-" + coach.invite} label="Copy invite" />
                )}
                {me && (
                  <label>
                    <input
                      type="checkbox"
                      checked={!!coach?.offline}
                      disabled={busy || !playable || !data.permit.quick}
                      onChange={() => p.act("offline", { game })}
                    />{" "}
                    Allow offline challenges
                  </label>
                )}
                <small>
                  Digital Tofu · Matches and lines are public. Coaching prompts
                  are private.
                </small>
              </div>
            )}
            {mode === "share" && (
              <div className="match-options">
                <b>
                  {m.game} · {m.stage || m.mode}
                </b>
                <Copy value={m.id} label="Copy match link" />
                {!m.live && (
                  <>
                    {[false, true].map((h) => (
                      <button
                        key={String(h)}
                        onClick={() =>
                          downloadCard(m, h).catch(() =>
                            p.notify("Unable to export card."),
                          )
                        }
                      >
                        {h ? "Download Story" : "Download result"}
                      </button>
                    ))}
                    {m.frames.map(
                      (x, j) =>
                        x.line && (
                          <button
                            key={j}
                            onClick={() => {
                              seek(j);
                              rate(0);
                              menu("");
                            }}
                          >
                            #{j + 1} · {m.pair[x.actor].name} “{x.line}”
                          </button>
                        ),
                    )}
                  </>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
