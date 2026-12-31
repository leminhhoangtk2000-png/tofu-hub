import {ink as lettering} from "./arenaScore";
import * as T from "three";
import { workshop, cream, coral, gold, wood, teal } from "./workshop";
import { trophy as laurelCup } from "./laurels";
import { costume } from "./cast";
import type { Branch, Chip } from "../arena/bracket";
export type Tournament = {
  kind: "cup";
  key: string;
  branch: Branch;
  pick: number;
  champion?: Chip;
  runner?: Chip;
  encore?: number;
};
const ink = "#332345",
  mint = "#6ddacc";
function trophy(k: ReturnType<typeof workshop>, parent: T.Group) {
  const cup = k.group(parent);
  laurelCup(k, cup).scale.setScalar(1.82);
  for (const side of [-1, 1]) {
    const tie = k.group(cup, side * .49, .55, .12);
    tie.rotation.z = side * .19;
    k.ball(tie, coral, 0, 0, 0, .054);
    for (const strand of [-1, 1]) {
      k.box(tie, strand > 0 ? coral : "#c94255", strand*.033, -.148, 0,
        .058, strand > 0 ? .29 : .23, .018, 0, 0, strand * .16);
    }
  }
  return cup;
}
export function tournament(parent: T.Group, d: Tournament, born: number) {
  const k = workshop(),
    { root, group, box, cylinder, ball, part, ring, companion, shade } = k;
  root.position.z = 1.12;
  parent.add(root);
  shade(root, 0, 0.05, 0, 7.8, 6.8);
  const drum = group(root);
  cylinder(drum, ink, 0, 0.29, 0, 3.09, 0.46);
  cylinder(drum, gold, 0, 0.5, 0, 3.12, 0.095);
  cylinder(drum, "#663c72", 0, 0.59, 0, 3.05, 0.16);
  cylinder(drum, "#26575b", 0, 0.68, 0, 2.88, 0.06);
  part(drum, ring, cream, 0, 0.724, 0, 2.72, 2.72, 0.163, Math.PI / 2);
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18;
    ball(
      drum,
      i % 3 ? cream : gold,
      3.067 * Math.sin(a),
      0.31,
      3.067 * Math.cos(a),
      0.061,
    );
    box(
      drum,
      gold,
      2.89 * Math.sin(a),
      0.68,
      2.89 * Math.cos(a),
      0.055,
      0.048,
      0.124,
      0,
      a,
    );
  }
  const sites = d.branch.nodes.map((node, i) => {
    const one = d.branch.nodes.length === 1,
      up = i === 2,
      side = i === 0 ? -1 : 1;
    const deck = group(
      drum,
      one || up ? 0 : side * 1.45,
      0.72,
      one ? 0.27 : up ? -1.22 : 0.91,
    );
    const h = one ? 0.42 : up ? 1.62 : 0.22;
    if (up) {
      cylinder(deck, ink, 0, h/2, 0, 0.71, h);
      for(let j=0;j<3;j++) cylinder(deck,j===1?mint:gold,0,.25+j*.19,0,.73,.046);
    }
    const lift = group(deck, 0, h, 0);
    cylinder(lift, wood, 0, -0.12, 0, one ? 1.53 : 1.1, 0.25);
    cylinder(lift, gold, 0, 0.018, 0, one ? 1.55 : 1.12, 0.066);
    cylinder(
      lift,
      up || one ? "#733c70" : "#436b79",
      0,
      0.092,
      0,
      one ? 1.46 : 1.04,
      0.086,
    );
    const trim = group(lift);
    part(
      trim,
      ring,
      mint,
      0,
      0.166,
      0,
      one ? 1.41 : 1,
      one ? 1.41 : 1,
      0.45,
      Math.PI / 2,
    );
    if (node.players.length === 2) {
      for (let x = -1; x < 2; x++)
        for (let z = -1; z < 2; z++)
          box(
            lift,
            (x + z) % 2 ? teal : cream,
            x * 0.129,
            0.161,
            z * 0.129,
            0.127,
            0.056,
            0.127,
          );
    }
    if (!node.players.length) {
      const cup = trophy(k, lift);
      cup.position.y = 0.205;
      cup.scale.setScalar(0.81);
    }
    const pets = node.players.map((player, j) => {
      const c = costume(player.shell),
        s = j ? 1 : -1;
      const groupPet = group(
        lift,
        node.players.length === 1 ? 0 : s * (one ? 0.88 : 0.55),
        0.19,
        0,
      );
      cylinder(
        groupPet,
        j ? coral : mint,
        0,
        -0.013,
        0,
        one ? 0.46 : 0.365,
        0.077,
      );
      const pet = companion(
        groupPet,
        c.color,
        one ? 0.86 : node.players.length === 1 ? 0.81 : 0.573,
        i * 2 + j,
        c.shell,
      );
      pet.actor.position.y = 0.032;
      pet.actor.rotation.y = -s * (node.players.length === 1 ? 0 : 0.46);
      return { pet, groupPet };
    });
    const label=group(lift,0,-.016,one?1.48:1.044);
    label.rotation.x=-.49;
    const length=one?2.76:2.14;
    box(label,wood,0,-.035,0,length,.484,.115);
    box(label,gold,0,0,.068,length-.021,.46,.052);
    box(label,ink,0,0,.101,length-.077,.406,.035);
    const selected=group(label);
    box(selected,"#115e58",0,0,.125,length-.071,.403,.029);
    for(const side of [-1,1])ball(label,gold,side*(length/2-.115),0,.152,.038);
    const text=lettering(label);
    text.face.position.z=.157;
    text.face.scale.set(length-.321,.38,1);
    const names=node.players.map(p=>p.name);
    const name=(v:string)=>Array.from(v).length>8?Array.from(v).slice(0,7).join("")+"…":v;
    text.print((length-.321)*100,38,[[names.map(name).join(" vs ")||node.stage,18,22,cream]]);
    const signal=group(lift,0,.26,one?.86:.663);
    const stone=group(signal);
    ball(stone,gold,0,0,0,.144,.144,.144);
    ball(stone,node.live?coral:teal,0,0,.084,.11,.11,.084);
    const glint=group(stone);
    box(glint,cream,0,0,.162,.024,.136,.02);
    box(glint,cream,0,0,.162,.104,.024,.02);
    return { deck, lift, h, trim, pets, node,label,text,selected,signal };

  });
  const strands = d.branch.connected
    ? [0, 1].map((i) => {
        const start = sites[i].deck.position
          .clone()
          .add(new T.Vector3(0, 0.26, 0));
        const end = sites[2].deck.position
          .clone()
          .add(new T.Vector3(0,sites[2].h+.04,0));
        const control = new T.Vector3(start.x * 1.38, 2.56, -1.55);
        const path = new T.QuadraticBezierCurve3(start, control, end);
        const lit = sites[i].node.winner >= 0 && !sites[i].node.live;
        part(
          drum,
          new T.TubeGeometry(path, 22, 0.055, 8, false),
          lit ? gold : "#7f9a93",
          0,
          0,
          0,
          1,
        );
        const pulse = group(drum);
        ball(pulse, cream, 0, 0, 0, 0.108);
        pulse.visible = lit;
        return { pulse, path };
      })
    : [];
  const winner = d.champion
    ? companion(
        drum,
        costume(d.champion.shell).color,
        1.46,
        0,
        costume(d.champion.shell).shell,
      )
    : null;
  const runner = winner && d.runner
    ? companion(drum, costume(d.runner.shell).color, 1.04, 1, costume(d.runner.shell).shell)
    : null;
  if (runner) {
    const dais = group(drum, -1.82, 0, .29);
    cylinder(dais, ink, 0, .83, 0, .72, .25);
    cylinder(dais, "#cbe5eb", 0, .974, 0, .74, .061);
    cylinder(dais, teal, 0, 1.037, 0, .69, .066);
    runner.actor.position.set(-1.82, 1.07, .29);
  }
  let sequence = d.encore ?? 0, started = born;
  const cup = winner ? trophy(k, drum) : null;
  const paper = winner
    ? Array.from({ length: 42 }, (_, i) => {
        const p = group(drum);
        box(p, [teal, coral, gold, cream][i % 4], 0, 0, 0, 0.054, 0.144, 0.016);
        return p;
      })
    : [];
  if (winner) {
    cylinder(drum, ink, 0, 0.92, 0, 1.46, 0.5);
    cylinder(drum, gold, 0, 1.18, 0, 1.49, 0.106);
    cylinder(drum, "#a82f51", 0, 1.26, 0, 1.39, 0.088);
    for (let i = -6; i <= 6; i++) {
      const a = i * .214;
      const trim = group(drum, 1.46 * Math.sin(a), .938, 1.46 * Math.cos(a));
      trim.rotation.y = a;
      if (!i) {
        part(trim, ring, gold, 0, 0, .045, .19, .19, .19);
        ball(trim, "#aa344b", 0, 0, .044, .183, .183, .046);
        ball(trim, cream, 0, -.04, .09, .079, .061, .017);
        for (const toe of [-1, 0, 1])
          ball(trim, cream, toe * .079, .073 - .035 * Math.abs(toe), .09, .029, .035, .015);
      } else {
        box(trim, i % 2 ? gold : mint, 0, 0, .018, .091, .091, .032, 0, 0, Math.PI/4);
      }
    }
  }
  k.finish();
  let picked=-1,changed=born,hovered=-1;
  const gap = new T.Box3(new T.Vector3(-.44,.16,-.29),new T.Vector3(.44,1.08,.36));
  const local=new T.Ray(),inverse=new T.Matrix4();
  function hit(ray:T.Raycaster){
    const targets=sites.map(s=>s.deck);
    const first=ray.intersectObjects(targets,true).find(({object})=>{
      for(let p:T.Object3D|null=object;p;p=p.parent)if(!p.visible)return false;
      return true;
    });
    if(first)return targets.findIndex(g=>g.getObjectById(first.object.id));
    // The air between opponents belongs to their match. Never override an
    // actual hit on another tier when the spectator rotates the bracket.
    return sites.findIndex(s=>s.pets.length===2 &&
      local.copy(ray.ray).applyMatrix4(inverse.copy(s.lift.matrixWorld).invert()).intersectsBox(gap));
  }
  return {
    root,
    sites,hit,hover(index:number){hovered=index},
    strands,
    cup,
    winner, runner, paper,
    update(t: number, pick: number, reduced: boolean, encore = 0) {
      if (encore !== sequence) {
        sequence = encore;
        started = t;
      }
      const age = t - born;
      const rise = reduced ? 1 : T.MathUtils.smootherstep(age, 0, 0.78);
      drum.rotation.y = -0.89 * (1 - rise);
      drum.position.y = -0.62 * (1 - rise);
      if(pick!==picked){picked=pick;changed=t;}
      const beat=reduced?0:T.MathUtils.smootherstep(t-changed,0,.82);
      sites.forEach(({ lift, h, trim, pets, node,selected,signal,label }, i) => {
        const active = i === pick;
        const highlight=hovered===i;
        const greet=active?Math.sin(Math.PI*beat):0;
        trim.visible = active;
        selected.visible=active;
        signal.visible=active&&node.watch;
        signal.position.y=.296+greet*.18+(reduced?0:.038*Math.sin(t*3));
        signal.rotation.z=reduced?0:t*.8;
        label.rotation.x=-.49+.102*greet;
        const liftTo = h + (active ? 0.15 : highlight?.079:0);
        lift.position.y = reduced
          ? liftTo
          : lift.position.y + (liftTo - lift.position.y) * 0.21;
        pets.forEach(({ pet, groupPet }, j) => {
          const won = !node.live && node.winner === j;
          const side=j?1:-1;
          const pair=pets.length===2;
          pet.actor.rotation.y=-side*(pair?.46+.31*greet:0);
          pet.actor.rotation.x=.243*greet;
          pet.look(pair&&active?-side*.63:0,highlight?.13:active?-.19:0);
          pet.signal(active&&node.watch&&won?side:0);
          pet.emote(active ? (won ? "happy" : "curious") : highlight?"curious":"idle");
          groupPet.position.y =
            0.19 +
            (active && !reduced
              ? 0.094 * Math.max(0, Math.sin(t * 4 + j * 1.4))
              : 0);
        });
      });
      strands.forEach(({ pulse, path }) =>
        path.getPoint(reduced ? 0.6 : (t * 0.62) % 1, pulse.position),
      );
      if (winner) {
        const elapsed = t - started;
        const ease = T.MathUtils.smootherstep;
        const bow = reduced || !runner ? 0 : ease(elapsed,.48,.87) - ease(elapsed,.96,1.33);
        const turn = reduced || !runner ? 0 : ease(elapsed,.14,.52) - ease(elapsed,1.03,1.57);
        const lift = reduced ? 1 : ease(elapsed, 1.36, 2.12);
        winner.actor.rotation.set(.33 * bow, -.78 * turn, 0, "YXZ");
        winner.look(-turn + .34 * lift, .24 * lift);
        if (runner) {
          const hop = reduced ? 0 : Math.sin(Math.PI * ease(elapsed, 1.68, 2.23));
          runner.actor.rotation.set(.36 * bow, .36 + .57 * turn, -.13 * hop, "YXZ");
          runner.actor.position.y = 1.07 + .24 * hop;
          runner.look(.55, .28 * lift);
          runner.signal(lift > .25 ? 1 : 0);
          runner.emote(lift > .2 ? "happy" : "curious");
        }
        winner.actor.position.set(
          0,
          1.31 + (reduced ? 0 : 0.23 * Math.sin(lift * Math.PI)),
          0,
        );
        winner.emote(lift > 0.5 ? "happy" : "curious");
        winner.signal(lift > .05 ? 1 : 0);
        cup.position.set(1.15, 1.48 + lift * 1.24, 0.48);
        cup.rotation.z = 0.15 * lift;
        paper.forEach((p, i) => {
          const f = (elapsed - 1.82 - (i % 8) * 0.052) / 2.24;
          p.visible = !reduced && f >= 0 && f < 1;
          if (p.visible) {
            p.position.set(
              2.55 * Math.sin(7 * i + f * 0.51),
              4.66 - 4 * f * f,
              1.68 * Math.cos(i * 2.1),
            );
            p.rotation.set(f * 9, i + f * 11, i + f * 4);
          }
        });
      }
      k.moves.forEach((fn) => fn(reduced?0:t));
    },
    dispose() {
      parent.remove(root);
      for(const slot of sites)slot.text.dispose();
      k.dispose();
    },
  };
}
