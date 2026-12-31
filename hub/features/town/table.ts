import { ringside } from "./ringside";
import { arenaScore } from "./arenaScore";
import {fanSouvenir} from "./fanCamera";
import {traceDrag} from "./traceDrag";
import { standRelay } from "./standRelay";
import { practiceBlocks } from "./practiceBlocks";
import { lessonCurtain } from "./lessonCurtain";
import { pennant } from "./pennant";
import { fanPose } from "./fanPose";
import { chessmen } from "./chessmen";
import { curtainCall } from "./curtainCall";
import { change } from "../arena/cues";
import { combatPose } from "./combatPose";
import { moonStage } from "./moonStage";
import { projectorReel } from "./reel";
import { review } from "../arena/review";
import { effects, technique } from "./moves";
import * as T from "three";
import { workshop, gold, cream, teal, coral } from "./workshop";
import { costume, seats } from "./cast";
import type { Duel } from "./feed";
export const startFen = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
export function squares(fen = startFen) {
  return fen
    .split(" ")[0]
    .replaceAll("/", "")
    .replace(/[1-8]/g, (d) => " ".repeat(+d))
    .split("");
}
// Match only pieces leaving changed squares. Castling moves two, en
// passant removes a third square and promotion changes the destination type.
export function movement(before: string, after: string) {
  const from = squares(before),
    to = squares(after);
  const left = from.map((p, i) => (p !== to[i] ? p : " "));
  return to.map((piece, i) => {
    if (piece === " " || piece === from[i]) return i;
    let j = left.indexOf(piece);
    if (j < 0 && i < 8) j = left.indexOf("P");
    if (j < 0 && i >= 56) j = left.indexOf("p");
    if (j < 0) return i;
    left[j] = " ";
    return j;
  });
}
const step = 0.387;
function coord(i: number) {
  return [((i % 8) - 3.5) * step, (Math.floor(i / 8) - 3.5) * step];
}
export function table(parent: T.Group, shells: string[], audience: readonly string[] = seats) {
  const k = workshop(),
    { root, box, cylinder, group, ball, ring, part, companion } = k;
  parent.add(root);
  root.position.y = 1.071;
  const chess = group(root),
    field = group(root),
    halo = group(root);
  const lights = moonStage(k, field);
  for (let i = 0; i < 64; i++) {
    const [x, z] = coord(i);
    box(
      chess,
      (i + Math.floor(i / 8)) % 2 ? "#49817c" : "#ffe8ba",
      x,
      0,
      z,
      0.386,
      0.041,
      0.386,
    );
  }
  const tokens = chessmen(k, chess);
  const marks = [teal, coral].map((c) => {
    const m = group(chess);
    box(m, c, 0, 0.025, 0, 0.379, 0.014, 0.379);
    return m;
  });
  const players = shells.map((name, i) => {
    const look = costume(name);
    const end = group(root);
    cylinder(end, "#53305b", 0, -0.092, 0, 0.61, 0.17);
    cylinder(end, gold, 0, -0.022, 0, 0.62, 0.058);
    cylinder(end, i ? "#9c70d7" : "#fff1bc", 0, 0.025, 0, 0.568, 0.057);
    const stitch = group(field, i ? 1 : -1, .158, -.13);
    const thread = i ? "#f7d7ff" : "#ce8444";
    for (let n=0; n<32; n++) {
      const a=n*Math.PI/16;
      box(stitch, thread, .504*Math.sin(a), .001, .504*Math.cos(a), .066, .011, .021, 0, a);
    }
    const pet = companion(end, look.color, 0.65, i, look.shell, true);
    return {
      pet,
      end,
      shell: look.shell,
      finish: curtainCall(k, end, pet, look.shell, i),
      fx: effects(k, field, name),
    };
  });
  for (let i = 0; i < 9; i++) {
    const a = (2 * Math.PI * i) / 9;
    box(
      halo,
      i % 2 ? gold : cream,
      0.33 * Math.cos(a),
      0.33 * Math.sin(a),
      0,
      0.052,
      0.16,
      0.06,
      0,
      0,
      a - Math.PI / 2,
    );
  }
  const trace = Array.from({ length: 2 }, () => {
    const g = group(chess);
    const dotted = group(g);
    for (let j = 0; j < 9; j++)
      ball(dotted, j % 2 ? cream : gold, 0, 0.12, j * 0.11, 0.034);
    part(g, ring, cream, 0, 0.092, 0, 0.147, 0.147, 0.108, Math.PI / 2);
    const bezel=group(chess);
    part(bezel,ring,gold,0,.056,0,.175,.175,.21,Math.PI/2);
    for(let i=0;i<4;i++)ball(bezel,cream,.174*Math.cos(i*Math.PI/2),.062,.174*Math.sin(i*Math.PI/2),.024);
    return { g, dotted, bezel };
  });
  const crowd = group(root, 0, 0.14, -2.43);
  box(crowd, "#532f56", 0, 0.015, 0, 4, 0.23, 0.83);
  box(crowd, gold, 0, 0.128, 0, 4, 0.054, 0.84);
  // Upholstered gallery with a carved fascia and brass footings.
  box(crowd, "#593145", 0, -0.57, 0, 3.89, 1.07, 0.69);
  box(crowd, "#904769", 0, -0.29, 0.35, 3.96, 0.47, 0.064);
  for (const side of [-1, 1]) {
    box(crowd, gold, 0, side === 1 ? -0.53 : -0.13, 0.399, 3.96, 0.044, 0.051);
    cylinder(crowd, "#382749", side * 1.89, -0.49, 0.34, 0.095, 1.36);
    ball(crowd, gold, side * 1.89, 0.193, 0.34, 0.099);
  }
  for (let j = 0; j < 9; j++) {
    const x = (j - 4) * 0.412;
    box(
      crowd,
      j % 2 ? teal : coral,
      x,
      -0.33,
      0.4,
      0.224,
      0.224,
      0.039,
      0,
      0,
      Math.PI / 4,
    );
    ball(crowd, cream, x, -0.33, 0.426, 0.043);
  }
  const fans = audience.map(
    (shell, i) => {
      const seat = group(crowd, (i - 2) * 0.79, 0.16, 0);
      const look = costume(shell);
      const bench = group(seat);
      cylinder(bench, "#653565", 0, 0.032, 0, 0.33, 0.063);
      cylinder(bench, i % 2 ? "#e76d69" : "#3d9b9a", 0, 0.075, 0, 0.31, 0.062);
      const fan = companion(bench, look.color, 0.407, i, look.shell);
      const flag = group(seat, 0.31, 0.31, 0);
      const cloth = pennant(k, flag, i % 2 ? coral : teal, i);
      const jewel = group(crowd, (i - 2) * 0.79, -0.323, 0.445);
      ball(jewel, gold, 0, 0, 0, 0.125, 0.125, 0.049);
      ball(jewel, cream, 0, 0, 0.033, 0.086, 0.086, 0.044);
      jewel.visible = false;
      const halo = group(seat, 0, .102, 0);
      part(halo, ring, gold, 0, 0, 0, .334, .334, .51, Math.PI/2);
      for (let n=0;n<10;n++){
        const a=n*Math.PI/5;
        ball(halo, cream, .329*Math.cos(a), .016, .329*Math.sin(a), .036);
      }
      const seal = group(seat, 0, -.415, .51);
      ball(seal, gold, 0, 0, 0, .195,.195,.042);
      ball(seal, "#216451", 0, 0, .031,.164,.164,.039);
      for (const angle of [0,Math.PI/2]) {
        const petal = group(seal,0,0,.075);
        petal.rotation.z = angle;
        ball(petal,cream,0,0,0,.036,.132,.018);
      }
      seal.visible=halo.visible=false;
      return { seat, fan, flag, cloth, jewel, bench, halo, seal };
    },
  );
  const wings = ringside(k, crowd, fans);
  const score=arenaScore(k);
  const souvenir=fanSouvenir(k,crowd,audience);
  const targets = Array.from({ length: 8 }, () => {
    const g = group(chess);
    cylinder(g, "#288c87", 0, 0.036, 0, 0.14, 0.012);
    part(g, ring, "#43ffd1", 0, 0.062, 0, 0.146, 0.146, 0.33, Math.PI / 2);
    return g;
  });
  const tray = group(chess, 0, 0.018, 2.024);
  cylinder(tray, "#513353", 0, 0, 0, 0.34, 0.122);
  cylinder(tray, gold, 0, 0.068, 0, 0.35, 0.056);
  cylinder(tray, "#914868", 0, 0.1, 0, 0.305, 0.017);
  // The captured piece rests on a velvet cushion with a beaded brass rim.
  part(tray,ring,gold,0,.113,0,.303,.303,.12,Math.PI/2);
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8;
    ball(tray,i%4?gold:cream,.32*Math.cos(a),.115,.32*Math.sin(a),i%4?.014:.026);
  }
  const lostMark = group(chess);
  part(lostMark, ring, coral, 0, 0.085, 0, 0.165, 0.165, 0.32, Math.PI / 2);
  const haloKnight = group(chess);
  part(haloKnight, ring, coral, 0, 0.084, 0, 0.17, 0.17, 0.35, Math.PI / 2);
  const blocks = practiceBlocks(k,chess);
  const curtain = lessonCurtain(k,chess);
  const reel = projectorReel(k);
  const relay = standRelay(k,crowd,tokens);
  k.finish();
  // Three raycasts hidden descendants too. This rig uses its own projected
  // dial hit test and must never intercept a station in the lobby.
  score.root.traverse(obj=>{
    obj.castShadow=false;
    obj.receiveShadow=false;
    obj.raycast=()=>{};
  });
  const ghost = tokens.get("N")[0].clone();
  const fog = new T.MeshBasicMaterial({
    transparent: true,
    opacity: 0.56,
    color: "#66ffe4",
    depthWrite: false,
  });
  ghost.traverse((o) => {
    if (o instanceof T.InstancedMesh) {
      o.material = fog;
      o.instanceColor = null;
    }
  });
  chess.add(ghost);
  const echoes = new Map<string, T.Group>();
  function replica(symbol: string, kind: string) {
    const key = symbol + kind;
    let g = echoes.get(key);
    if (!g) {
      g = tokens.get(symbol)[0].clone();
      if (kind !== "taken" && kind !== "promoting")
        g.traverse((o) => {
          if (o instanceof T.InstancedMesh) {
            o.material = fog;
            o.instanceColor = null;
          }
        });
      (kind === "taken" ? tray : chess).add(g);
      echoes.set(key, g);
    }
    g.visible = true;
    return g;
  }
  let prior: string[] = [],
    taken: ReturnType<typeof review>;
  let origin = 0,
    requested = 0;
  let closeSeat=-1;
  let spectator = -1, greeted = -Infinity;
  let cheers = 0,
    show = "",
    wave = -99;
  let key = "",
    began = 0;
  let prediction="",placedAt=0;
  const pieces: { g: T.Group; from: number; to: number; symbol:string }[] = [];
  function update(d: Duel, t: number, reduced: boolean, portrait = false) {
    const chessMode = d.game === "Chess",
      f = d.frame;
    blocks.update(d,t,reduced);
    curtain.update(d,t,reduced);
    reel.update(d.reel, t, reduced);
    crowd.visible = !!d.seat && !d.reel;
    wings.update(!chessMode && !d.seat && !d.reel, portrait, d.key);
    crowd.position.z = chessMode ? -2.76 : -2.43;
    const matchId = d.key + "-" + d.game;
    if (show !== matchId || !crowd.visible || reduced) {
      wave = -99;
      origin = requested = 0;
    } else if ((d.cheers || 0) > cheers) {
      if (t - wave > 1.3) {
        wave = t;
        origin = requested;
      }
      requested = 0;
    }
    const selected = crowd.visible ? d.spectator ?? -1 : -1;
    const close=d.fanCam?selected:-1;
    const greeting=souvenir.update(close,t,reduced,d.greetings??0);
    if (selected !== spectator || show !== matchId || closeSeat!==close) {
      closeSeat=close;
      spectator = selected;
      greeted = t;
    }
    show = matchId;
    cheers = d.cheers || 0;
    targets.forEach((g, i) => {
      const square = d.lesson?.targets[i];
      g.visible = square != null;
      if (g.visible) {
        const [x, z] = coord(square);
        g.position.set(x, 0, z);
        g.userData.tile=square;
        g.scale.setScalar(reduced ? 1 : 1 + 0.09 * Math.sin(t * 5));
      }
    });
    haloKnight.visible = d.lesson?.source != null && !d.lesson.revealed;
    if (haloKnight.visible) {
      const [x, z] = coord(d.lesson.source);
      haloKnight.position.set(x, 0, z);
    }
    const guess=d.lesson?.guess;
    const guessKey=guess==null?"":[d.key,d.lesson.source,guess].join("/");
    if(guessKey!==prediction){
      prediction=guessKey;
      placedAt=t;
    }
    fog.opacity=.56;
    ghost.visible = guess!=null && !d.lesson.matched;
    if (ghost.visible) {
      const [x,z]=coord(guess);
      const [ax,az]=coord(d.lesson.source??guess);
      const step=reduced || d.lesson.revealed ? 1 : T.MathUtils.smootherstep(t-placedAt,0,.37);
      ghost.position.set(T.MathUtils.lerp(ax,x,step),.064+.44*Math.sin(step*Math.PI),T.MathUtils.lerp(az,z,step));
      fog.opacity=.56*step;
    }
    chess.visible = chessMode;
    field.visible = !chessMode;
    const stamp = d.key + "-" + d.index + "-" + d.game;
    if (stamp !== key) {
      key = stamp;
      began = t;
      const next = f?.fen || startFen,
        previous = d.previous?.fen || startFen,
        origins = movement(previous, next);
      prior = squares(previous);
      taken = chessMode ? review(previous, next) : undefined;
      pieces.length = 0;
      tokens.forEach((arr) => arr.forEach((g) => (g.visible = false)));
      marks.forEach((m) => (m.visible = false));
      squares(next).forEach((p, i) => {
        if (p === " ") return;
        const pool = tokens.get(p);
        if (!pool) return;
        let g = pool.find((m) => !m.visible);
        if (!g) {
          g = pool[0].clone();
          pool.push(g);
          chess.add(g);
        }
        g.visible = true;
        pieces.push({ g, from: origins[i], to: i, symbol:p });
        if (origins[i] !== i)
          [origins[i], i].forEach((square, j) => {
            const [x, z] = coord(square);
            marks[j].visible = true;
            marks[j].position.set(x, 0, z);
          });
      });
    }
    // A mint preview can land on an occupied tile. Keep the captured
    // piece on the actual board until the replay moves, below the preview.
    const occupant=ghost.visible && pieces.find(p=>p.to===guess);
    if(occupant) ghost.position.y+=.27;
    const u =
      reduced || (d.paused && !d.lesson?.revealed)
        ? 1
        : Math.min(
            1,
            (t - began) / (d.lesson?.revealed ? .58 : Math.max(0.08, d.duration * (chessMode ? 0.78 : 1))),
          );
    const winding=chessMode && d.paused && d.inspect && !d.seat && !d.lesson && !d.reel ? d.scrub : undefined;
    const progress = winding ? T.MathUtils.clamp(winding.fraction,0,1) : T.MathUtils.smootherstep(u, 0, 1),
      leap = progress === 1 ? 0 : Math.sin(progress * Math.PI);
    trace.forEach(({ g,bezel }) => (g.visible = bezel.visible = false));
    echoes.forEach((g) => (g.visible = false));
    const practiceCapture=!!(d.lesson?.revealed && taken?.token);
    const carrier = relay.update(d,t,u,reduced,taken?.token);
    const showCapture = !!(chessMode && d.paused && (!d.lesson || practiceCapture) && taken?.token);
    tray.visible = showCapture && carrier === undefined;
    const sideTray=!portrait && !practiceCapture && !d.seat;
    tray.position.x=practiceCapture?-1.57:sideTray?2.12:0;
    tray.position.z=sideTray?1.19:2.024;
    tray.scale.setScalar(practiceCapture ? .73 : 1);
    lostMark.visible = showCapture && !!d.inspect;
    if(lostMark.visible){
      const [x, z] = coord(taken.lost);
      lostMark.position.set(x, 0, z);
    }
    if (tray.visible) {
      const item = replica(taken.token, "taken");
      item.position.set(0, 0.115, 0);
      item.scale.setScalar(d.inspect ? 1.56 : 1.18);
      const [x, z] = coord(taken.lost);
      item.rotation.z=0;
      if(winding){
        const carry=T.MathUtils.smootherstep(progress,.18,.88);
        const arc=Math.sin(carry*Math.PI);
        item.position.set((x-tray.position.x)*(1-carry),
          T.MathUtils.lerp(.027-tray.position.y,.115,carry)+arc*.94,
          (z-tray.position.z)*(1-carry));
        item.rotation.z=.38*arc;
        item.scale.setScalar(1+.56*carry);
      }
      if(practiceCapture){
        // Hold the pawn in place until the knight descends. The replica
        // belongs to the small tray, so convert the arc into its local space.
        const lift=reduced?1:T.MathUtils.smootherstep(t-began,.23,.93);
        const arc=Math.sin(lift*Math.PI);
        const size=tray.scale.x;
        item.position.set((x-tray.position.x)*(1-lift)/size,
          T.MathUtils.lerp((.027-tray.position.y)/size,.115,lift)+arc*.79/size,
          (z-tray.position.z)*(1-lift)/size);
        item.rotation.z=.54*arc;
        item.scale.setScalar(T.MathUtils.lerp(1/size,1.12,lift));
      }
    }
    const castle = winding && pieces.some(p=>p.from!==p.to && p.symbol.toLowerCase()==="k" && Math.abs(p.to-p.from)===2);
    let line = 0;
    if (chessMode)
      for (const { g, from, to,symbol } of pieces) {
        const [ax, az] = coord(from),
          [bx, bz] = coord(to);
        if ((!d.lesson || d.lesson.revealed) && d.paused && from !== to && line < trace.length) {
          if (d.inspect && progress>.12 && tokens.has(prior[from])) {
            const echo = replica(prior[from], "source" + line);
            echo.position.set(ax, 0.041, az);
          }
          const guide = trace[line++];
          guide.g.visible = true;
          if(winding){
            guide.bezel.visible=true;
            guide.bezel.position.set(T.MathUtils.lerp(ax,bx,progress),0,T.MathUtils.lerp(az,bz,progress));
            guide.bezel.rotation.y=progress*Math.PI;
          }
          guide.g.position.set(ax, 0, az);
          guide.dotted.rotation.y = Math.atan2(bx - ax, bz - az);
          guide.dotted.scale.z = Math.hypot(bx - ax, bz - az);
        }
        g.visible=true;
        g.scale.setScalar(occupant && occupant.g===g ? .64 : 1);
        g.position.set(
          ax + (bx - ax) * progress,
          0.027 + (from === to ? 0 : (castle && symbol.toLowerCase()==="r" ? .79 : .27) * leap),
          az + (bz - az) * progress,
        );
        if(winding && from!==to && prior[from]!==symbol && progress<.94){
          const pawn=replica(prior[from],"promoting");
          pawn.position.copy(g.position);
          const bloom=T.MathUtils.smootherstep(progress,.72,.94);
          pawn.scale.setScalar(1-bloom);
          g.scale.setScalar(bloom);
          g.visible=bloom>0;
        }
      }
    const attack = !chessMode && f && change(f, d.previous, 1 - f.actor) < 0,
      impact = attack
        ? T.MathUtils.smoothstep(u, 0.51, 0.56) -
          T.MathUtils.smoothstep(u, 0.56, 0.81)
        : 0;
    if (!chessMode)
      lights.forEach((row, i) =>
        row.forEach((gem, n) => {
          const now = (f?.energy?.[i] ?? 0) > n,
            before = (d.previous?.energy?.[i] ?? 0) > n;
          const fill = T.MathUtils.smoothstep(u, 0.52, 0.79);
          const size = now === before ? Number(now) : now ? fill : 1 - fill;
          gem.visible = size > 0;
          gem.scale.setScalar(size);
          gem.position.y =
            0.139 + (now !== before ? 0.107 * Math.sin(Math.PI * fill) : 0);
        }),
      );
    halo.visible = impact > 0.01;
    halo.scale.setScalar(impact);
    halo.position.set(f?.actor === 0 ? 0.47 : -0.47, 0.68, 0);
    halo.rotation.x = -0.56;
    players.forEach(({ pet, end, fx }, i) => {
      const motion = fx(
        chessMode ? undefined : f,
        d.previous,
        i,
        u,
        d.charges?.[i],
      );
      end.userData.pose = motion;
      const sign = i ? 1 : -1,
        active = f?.actor === i,
        win = d.winner === i;
      const hit = active ? 0 : impact;
      end.position.set(
        sign * (chessMode ? (portrait ? 1.14 : 2.23) : 1.0),
        chessMode ? 0 : 0.1,
        portrait && chessMode ? (i || d.lesson ? -2.26 : 2.81) : -0.13,
      );
      if (d.reel) {
        end.position.set(
          portrait ? sign * 1.04 : sign * 2.46,
          0,
          portrait ? (i ? -2.26 : 2.65) : -0.13,
        );
        pet.actor.position.set(0, 0.061, 0);
        pet.actor.rotation.set(-0.42, -sign * 0.87, sign * 0.087);
        pet.actor.scale.setScalar(0.78);
        pet.emote("curious");
        return;
      }
      const watch = d.lesson && guess!=null && !d.lesson.revealed && !reduced
        ? Math.sin(Math.PI*T.MathUtils.clamp((t-placedAt-i*.11)/.58,0,1)) : 0;
      pet.actor.rotation.x = chessMode ? -0.34 + watch*.23 : 0;
      pet.actor.scale.setScalar(chessMode ? 0.78 : 0.68);
      pet.actor.scale.y *= motion.squash;
      pet.actor.position.set(
        -sign * (motion.lunge - hit * 0.15),
        0.061 +
          (chessMode && active && d.winner === undefined
            ? 0.18 * leap
            : motion.lift),
        0,
      );
      pet.actor.rotation.y = -sign * ((portrait && d.lesson ? .5 : 1.03) + 0.14 * Math.sin(t * 2));
      pet.actor.rotation.z =
        sign *
        (active
          ? chessMode
            ? d.winner === undefined
              ? leap * 0.25
              : 0
            : motion.tilt
          : -hit * 0.4);
      pet.emote(
        (d.lesson?.matched && active) || win ||
          (d.winner !== undefined && t - began > 1.35 && !d.paused && !reduced)
          ? "happy"
          : hit > 0.1
            ? "sleep"
            : active
              ? "curious"
              : "idle",
      );
    });
    if (crowd.visible || wings.root.visible)
      fans.forEach(({ fan, flag, cloth, jewel, halo, seal }, i) => {
        const ripple = wings.echo(i,t,reduced);
        halo.visible = spectator === i || ripple > .14;
        seal.visible = halo.visible && close<0;
        const hello = !reduced && halo.visible && t-greeted < .68
          ? Math.sin(Math.PI*(t-greeted)/.68) : 0;
        halo.rotation.y = reduced ? 0 : hello*.44;
        seal.rotation.z = Math.PI/4 + hello*.64;
        seal.scale.setScalar(1+hello*.24);
        const result =
          d.winner !== undefined && !d.paused ? t - began - 0.14 : -9;
        const since = Math.min(
          t - wave - Math.abs(i - origin) * 0.115,
          result >= 0 ? result - i * 0.115 : 99,
        );
        const phase = T.MathUtils.clamp(since / 0.79, 0, 1);
        const jump = reduced ? 0 : Math.max(ripple, phase === 1 ? 0 : Math.sin(Math.PI * phase));
        const pose = fanPose(d, i, u, !!attack, reduced);
        const direction = i < origin ? -1 : 1;
        const follow = carrier === undefined ? 0 : Math.max(0,1-Math.abs(carrier-i)/1.7);
        const reach = (carrier ?? i) - i;
        fan.look(T.MathUtils.lerp(pose.gaze * 0.85,reach,follow), -0.11 + pose.stimulus * 0.42 - follow*.32);
        fan.actor.rotation.y = T.MathUtils.lerp((2 - i) * 0.19 + pose.gaze * 0.34, (i-2)*.27, hello);
        if (wings.root.visible) fan.actor.rotation.y = (2-i)*.13 + pose.gaze*.22;
        if(close===i){
          fan.actor.rotation.y*=.43;
          fan.look(pose.gaze*.35, .04+hello*.18);
        }
        fan.actor.rotation.z = pose.tilt + direction * jump * 0.23;
        fan.actor.rotation.x = -pose.lean + follow*.19;
        const beat = audience[i] === "Frost" ? Math.abs(Math.sin(phase * 2 * Math.PI)) : 1;
        const rise = jump * [0.24, 0.21, 0.16, 0.215, 0.32][i] * (ripple ? 1 : beat);
        fan.actor.position.y = 0.106 + rise;
        flag.position.y = 0.36 + rise;
        flag.rotation.z =
          (wings.root.visible && i < 2 ? 0.16 : -0.16) +
          (ripple && !reduced ? (i<2?1:-1)*ripple*.57 : jump * Math.sin(4 * Math.PI * phase) * 0.72) +
          pose.tilt * 0.73;
        cloth.update(t, Math.max(jump, pose.stimulus), reduced);
        fan.signal(jump > 0.12 ? direction : hello > .14 ? -1 : follow>.38 ? (reach<0?-1:1) : 0);
        fan.emote(Math.max(hello,jump) > 0.1 ? "happy" : follow>.65 ? "curious" : pose.mood);
        if(greeting!==undefined && Math.abs(close-i)<=1 && jump<.01){
          const active=i===close;
          const beat=T.MathUtils.clamp((greeting-(active?0:.22))/(active?1:.78),0,1);
          const pulse=Math.sin(beat*Math.PI);
          const sway=pulse*Math.sin(beat*Math.PI*4);
          const toward=Math.sign(close-i);
          if(active){
            fan.actor.rotation.z+=.31*sway;
            fan.actor.rotation.x+=i===0?.32*pulse:0;
            fan.actor.position.y+=reduced?0:i===4?.18*Math.abs(Math.sin(beat*Math.PI*2)):i===1?.16*pulse:0;
          }else fan.actor.rotation.y+=toward*.68*pulse;
          if(pulse>.12){
            fan.signal(active?(sway>0?1:-1):toward);
            fan.look(active?0:toward,.15);
            fan.emote(active?(i===2||i===3?"sing":i===1?"dance":"happy"):"happy");
          }
        }
        jewel.visible = jump > 0.01 || pose.stimulus > 0.22;
        jewel.scale.setScalar(0.6 + 0.74 * Math.max(jump, pose.stimulus));
      });
    k.moves.forEach((move) => move(t));
    const fighting = !chessMode && !d.reel;
    const move = fighting ? technique(f) : undefined;
    players.forEach(({pet,end,shell}, i) => {
        combatPose(pet, shell, move,
          f?.actor === i, change(f, d.previous, i) < 0, u);
        if (!fighting) return;
        const pose: ReturnType<(typeof players)[number]["fx"]> =
          end.userData.pose;
        pet.feet.forEach(
          (foot, j) =>
            (foot.position.y +=
              0.25 * Math.max(0, j ? pose.stomp : -pose.stomp)),
        );
        pet.body.rotation.y += pose.stomp * 0.16;
    });
    players.forEach(({ finish }) => finish(d, t - began, reduced));
  }
  return {
    relay,
    souvenir,
    score,
    fans,
    beginWave(i: number) {
      if (fans[i] && crowd.visible) requested = i;
    },
    update,
    pieces,
    blocks,
    curtain,
    reel,
    crowd,
    wings,
    tray,
    lostMark,
    echoes,
    dragMove(ray:T.Raycaster,camera:T.Camera,w:number,h:number,d:Duel){
      if(!d.scrub || !d.inspect || !d.paused || d.game!=="Chess" || d.lesson || d.seat || d.reel)return;
      let line=0;
      for(const {g,from,to} of pieces){
        if(from===to)continue;
        const bezel=trace[line++]?.bezel;
        const pawn=echoes.get(prior[from]+"promoting");
        if([g,bezel,pawn].some(item=>item?.visible && ray.intersectObject(item,true).length))
          return traceDrag(chess,coord(from),coord(to),camera,w,h,d);
      }
    },
    inspectHit(ray: T.Raycaster) {
      return (
        trace.some(({bezel})=>bezel.visible && ray.intersectObject(bezel,true).length>0) ||
        [...echoes.entries()].some(([key,g])=>key.endsWith("promoting")&&g.visible&&ray.intersectObject(g,true).length>0) ||
        (tray.visible && ray.intersectObject(tray, true).length > 0) ||
        pieces.some(
          (p) => p.g.visible && p.from !== p.to && ray.intersectObject(p.g, true).length > 0,
        )
      );
    },
    ghost,
    targets,
    switchKnight(ray: T.Raycaster, source: number) {
      return pieces.some(
        (p) =>
          p.to !== source &&
          p.g.userData.piece === "N" &&
          ray.intersectObject(p.g, true).length > 0,
      );
    },
    select(ray: T.Raycaster) {
      // Accept taps on the crown as well as the ring under a capture.
      for(const p of pieces){
        const i=targets.findIndex(g=>g.visible&&g.userData.tile===p.to);
        if(i>=0&&ray.intersectObject(p.g,true).length)return i;
      }
      const hit = ray.intersectObjects(
        targets.filter((g) => g.visible),
        true,
      )[0];
      return targets.findIndex((g) => hit && g.getObjectById(hit.object.id));
    },
    trace,
    players,
    lights,
    chess,
    field,
    dispose() {
      score.dispose();
      souvenir.dispose();
      fans.forEach(({ cloth }) => cloth.dispose());
      fog.dispose();
      parent.remove(root);
      k.dispose();
    },
  };
}
