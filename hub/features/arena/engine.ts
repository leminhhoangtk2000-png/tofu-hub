import { Chess } from "chess.js";
import type { Fighter, Game, Frame, Result, Skill } from "./rules";

const worth = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 10 };
export function fight(game: Game, pair: Fighter[], rng = Math.random): Result {
  const frames: Frame[] = [];
  const add = (f: Frame, hit: boolean) => {
    if (!frames.length || (hit && frames.length % 3 === 0))
      f.line = pair[f.actor].plan.lines[frames.length ? "hit" : "start"];
    frames.push(f);
  };
  const finish = (winner: number, reason: string) => {
    if (winner >= 0) {
      frames.push({
        ...frames.at(-1)!,
        skill: undefined,
        actor: 1 - winner,
        action: reason,
        line: pair[1 - winner].plan.lines.lose,
      });
      frames.push({
        ...frames.at(-1)!,
        skill: undefined,
        actor: winner,
        action: reason,
        line: pair[winner].plan.lines.win,
      });
    }
    return { frames, reason, winner };
  };
  if (game === "Chess") {
    const board = new Chess();
    for (let ply = 0; ply < 80 && !board.isGameOver(); ply++) {
      const actor = ply % 2;
      const { attack, caution, creativity } = pair[actor].plan;
      let high = -Infinity,
        pick = "";
      for (const m of board.moves({ verbose: true })) {
        const score =
          (m.san.endsWith("#") ? 1000 : 0) +
          (m.san.includes("+") ? attack / 22 : 0) +
          (m.captured ? worth[m.captured] * (0.7 + attack / 130) : 0) +
          (m.promotion ? worth[m.promotion] : 0) +
          (m.san.startsWith("O") ? caution / 30 : 0) +
          (m.to.match(/[de][45]/) ? 0.6 : 0) -
          (board.isAttacked(m.to, actor ? "w" : "b")
            ? (caution * worth[m.piece]) / 60
            : 0) +
          rng() * (0.7 + creativity / 40);
        if (score > high) {
          high = score;
          pick = m.san;
        }
      }
      const m = board.move(pick);
      add(
        { actor, action: m.san, fen: board.fen() },
        Boolean(m.captured || m.san.includes("+")),
      );
    }
    if (board.isCheckmate())
      return finish(board.turn() === "b" ? 0 : 1, "Checkmate");
    if (board.isDraw()) return finish(-1, "Chess draw");
    const score = board
      .board()
      .flat()
      .reduce(
        (a, p) => a + (p ? worth[p.type] * (p.color === "w" ? 1 : -1) : 0),
        0,
      );
    return finish(
      score === 0 ? -1 : score > 0 ? 0 : 1,
      "80-ply material score",
    );
  }
  // Cosmetic shells never enter the decision, timing or damage calculation.
  const hp = [100, 100],
    energy = [0, 0],
    guard = [0, 0],
    boost = [1, 1];
  const cooldown: Partial<Record<Skill, number>>[] = [{}, {}];
  for (let i = 0; i < 40; i++) {
    const a = i % 2,
      b = 1 - a;
    const { skills, attack, caution, creativity } = pair[a].plan;
    let move: Skill = "Bonk",
      best = -1;
    for (const k of skills) {
      if ((cooldown[a][k] || 0) > i || (k === "Burst" && energy[a] < 3))
        continue;
      let rank = attack / 70;
      if (k === "Recharge")
        rank = hp[a] < 78 ? ((100 - hp[a]) * caution) / 1000 : -10;
      else if (k === "Shield" || k === "Counter")
        rank = caution / 50 + (energy[b] >= 3 ? 1.4 : 0);
      else if (k === "Focus" || k === "Overdrive")
        rank = boost[a] === 1 ? 1.0 : -10;
      else if (k === "Burst") rank += 5;
      else if (k !== "Bonk") rank += 0.5;
      rank += rng() * (0.6 + creativity / 50);
      if (rank > best) {
        best = rank;
        move = k;
      }
    }
    let amount = 0,
      damage = 0;
    if (move === "Shield") guard[a] = 1;
    else if (move === "Counter") guard[a] = 2;
    else if (move === "Recharge") {
      amount = Math.min(22, 100 - hp[a]);
      hp[a] += amount;
    } else if (move === "Focus" || move === "Overdrive")
      boost[a] = move === "Focus" ? 1.65 : 2;
    else {
      const base = {
        Bonk: 12,
        Burst: 36,
        Crush: 23,
        Dash: 16,
        Pierce: 15,
        Drain: 11,
        Pulse: 15,
      }[move];
      damage = Math.round(
        base *
          boost[a] *
          (move === "Pierce"
            ? 1
            : guard[b] === 1
              ? 0.25
              : guard[b] === 2
                ? 0.6
                : 1),
      );
      hp[b] = Math.max(0, hp[b] - damage);
      if (guard[b] === 2) hp[a] = Math.max(0, hp[a] - Math.round(damage / 2));
      if (move === "Drain") hp[a] = Math.min(100, hp[a] + 7);
      if (move === "Pulse") energy[b] = Math.max(0, energy[b] - 1);
      boost[a] = 1;
    }
    guard[b] = 0;
    energy[a] = move === "Burst" ? 0 : Math.min(5, energy[a] + 1);
    cooldown[a][move] = i + (move === "Recharge" ? 8 : move === "Bonk" ? 2 : 6);
    add(
      {
        actor: a,
        skill: move,
        action:
          move +
          (damage
            ? " · " + damage + " damage"
            : amount
              ? " · +" + amount + " HP"
              : ""),
        hp: [...hp],
        energy: [...energy],
      },
      damage >= 15,
    );
    if (hp.includes(0)) break;
  }
  return finish(
    hp[0] === hp[1] ? -1 : hp[0] > hp[1] ? 0 : 1,
    hp.includes(0) ? "Knockout" : "40-turn HP score",
  );
}
