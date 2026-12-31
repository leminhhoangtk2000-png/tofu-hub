import { bridgeCatch } from "./bridgeCatch";
import {rainDuet} from "./rainDuet";
import {picnic} from "./picnic";
import {playmates} from "./playmates";
import { hanging } from "./hanging";
import * as T from "three";
import { workshop, gold, cream } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
import { routesByShell, type Outing } from "./cast";
const ease = (t: number) => T.MathUtils.smootherstep(t, 0, 1);
export {passHeight} from "./bridgeCatch";
export function outings(
  k: Kit,
  actors: Pet[],
  toy: T.Group,
  X: number,
  Z: number,
  compact: boolean,
) {
  const { group, ball, box, root, part, ring } = k;
  const play=playmates(k,actors,compact,Z);
  const exhibit = hanging(k, actors, X, Z);
  const bridge = -Z * 1.65;
  const marker = group(root);
  part(marker, ring, gold, 0, 0, 0, 0.61, 0.61, 0.39, Math.PI / 2);
  for (const s of [-1, 1])
    box(marker, cream, 0.12 * s, 0.043, 0, 0.36, 0.055, 0.106, 0, s * 0.62);
  const footprints = Array.from({ length: 8 }, () => {
    const paw = group(root);
    ball(paw, "#ff963f", 0, 0, 0, 0.102, 0.022, 0.08);
    for (let i = -1; i <= 1; i++)
      ball(
        paw,
        cream,
        0.08 * i,
        0,
        0.094 - 0.032 * Math.abs(i),
        0.037,
        0.021,
        0.046,
      );
    return paw;
  });
  const duet=rainDuet(k,actors,compact);
  const {shade,stand}=duet;
  const rally=bridgeCatch(k,actors,toy,bridge);
  const drops = Array.from({ length: 6 }, () => {
    const g = group(root);
    ball(g, "#aeeafd", 0, 0, 0, 0.041, 0.069, 0.041);
    return g;
  });
  let arrivedAt = -1;
  let mode: Outing = "visit",
    who = -1,
    since = 0,
    rain = false,
    still = false;
  const origin = new T.Vector3(),
    goal = new T.Vector3(),
    way = new T.Vector3(),
    bend = new T.Vector3();
  const route = new T.CatmullRomCurve3([origin, way, bend, goal]);
  const forward = new T.Vector3();
  const startPair = [new T.Vector3(), new T.Vector3()];
  let chess:ReturnType<typeof picnic>|undefined;
  function reset() {
    duet.reset();
    chess?.dispose();
    chess=undefined;
    play.stage.reset();play.paint.reset();play.reset();
    exhibit.reset();
    arrivedAt = -1;
    mode = "visit";
    who = -1;
    rally.reset();
  }
  function begin(next: Outing, shell: string, t: number, reduced: boolean) {
    const i = actors.findIndex((p) => p.actor.userData.shell === shell);
    if (
      (next==="rehearse"&&(i<2||i>3)) ||
      ((next === "hang"||next==="paint") && i > 1) ||
      i < 0 ||
      (next === "rain" && (!rain || i<2 || i>3)) ||
      ((next === "catch"||next==="chess") && i < 4)
    )
      return false;
    reset();
    who = i;
    mode = next;
    since = t;
    still = reduced;
    if (next === "catch") {
      rally.begin(i,t,reduced);
      return true;
    }
    if(next==="rehearse"){play.stage.begin(t,reduced);return true}
    if(next==="paint"){play.paint.begin(t,reduced);return true}
    if(next==="chess"){chess=picnic(root,bridge,compact);chess.begin(actors,t);return true}
    if(next==="play"){play.begin(Math.floor(i/2),t,reduced);return true}
    if (next === "hang") {
      exhibit.begin(t, reduced);
      return true;
    }
    const dest = routesByShell[shell],
      side = dest > 2 ? 1 : -1;
    origin.copy(actors[i].actor.position);
    const front = dest % 2 === 0;
    // Park beside the threshold, clear of the swing of both atelier doors.
    goal.set(side * (X + 0.416), 0.084, (front ? Z : -Z) + 2.729);
    // Follow the inside bank, never cut through the back of a house.
    const bank = side * (compact ? 0.61 : 2.35);
    const points = [origin];
    if (i >= 4) {
      points.push(new T.Vector3(bank, 0.24, bridge));
      points.push(new T.Vector3(bank, 0.11, -Z + 1.4));
      if (front)
        points.push(
          new T.Vector3(side * 2.11, 0.085, -1.77),
          new T.Vector3(side * 2.07, 0.082, 0.06),
        );
    }
    if (front) {
      way.set(side * 1.84, 0.1, 1.96);
      bend.set(bank, 0.11, Z + 1.95);
      points.push(way, new T.Vector3(bank, 0.11, Z - 1.27), bend);
    } else {
      points.push(
        new T.Vector3(side * (compact ? 1.73 : 2.92), 0.081, goal.z + 0.17),
      );
    }
    route.points = [...points, goal];
    route.updateArcLengths();
    const first = 2;
    startPair.forEach((p, n) => p.copy(actors[first + n].actor.position));
    return true;
  }
  const walkDuration=()=>1.85+route.getLength()*.22;
  // Rebuild the route against the new door positions, keeping the same
  // fraction of the walk and any elapsed time since the greeting.
  function saveGuide(t:number){
    if(mode!=="guide")return null;
    const duration=walkDuration();
    const elapsed=still?duration+2:Math.max(0,t-since);
    return {
      shell:actors[who].actor.userData.shell as string,
      fraction:Math.min(1,elapsed/duration),
      greeted:Math.max(0,elapsed-duration),
    };
  }
  function resumeGuide(saved:NonNullable<ReturnType<typeof saveGuide>>,t:number,reduced:boolean){
    if(!begin("guide",saved.shell,t,reduced))return;
    since=t-(walkDuration()*saved.fraction+saved.greeted);
    if(reduced||saved.fraction===1)arrivedAt=routesByShell[saved.shell];
  }
  function update(t: number, props: T.Group[], hearts: T.Group[]) {
    marker.visible = mode === "guide";
    for (const p of footprints) p.visible = false;
    const sharing = mode === "rain";
    const elapsed = still ? 10 : Math.max(0, t - since);
    if(!sharing)duet.update(t,rain,false,elapsed,still);
    drops.forEach((d) => (d.visible = false));
    if (who < 0 || mode === "visit" || mode==="play") return;
    const pair = Math.floor(who / 2);
    props[pair].visible = false;
    if(mode==="paint"||mode==="rehearse")return;
    if(chess){chess.update(actors,hearts,t,still);return}
    if (mode === "hang") {
      exhibit.update(t, hearts);
      return;
    }
    if (mode === "guide") {
      const pet = actors[who],
        a = pet.actor;
      const duration = walkDuration();
      const progress = elapsed / duration;
      const u =
        progress < 0.4
          ? 0.46 * ease(progress / 0.4)
          : 0.46 + 0.54 * ease((progress - 0.54) / 0.46);
      const looking = progress >= 0.4 && progress < 0.54,
        arrived = progress >= 1;
      arrivedAt = arrived ? routesByShell[a.userData.shell] : -1;
      route.getPointAt(u, a.position);
      route.getTangentAt(u, forward);
      if (Math.abs(a.position.x) < 1.56 && a.position.z < bridge + 1)
        a.position.y = 0.29 - 0.034 * a.position.x ** 2;
      const dir = Math.sign(goal.x);
      const welcome = arrived && !still ? ease((elapsed - duration - 0.32) / 0.35) -
        ease((elapsed - duration - 0.67) / 0.48) : 0;
      a.position.y += welcome * 0.217;
      marker.visible = !arrived;
      a.rotation.y = arrived
        ? -dir * (0.04 + welcome * 0.78)
        : looking
          ? 0
          : Math.atan2(forward.x, forward.z);
      a.userData.action = arrived ? "point" : looking ? "look back" : "guide";
      pet.walk(!looking && !arrived, route.getLength() * u);
      pet.emote(arrived ? "happy" : looking ? "curious" : "idle");
      pet.signal(arrived ? -dir : 0);
      marker.position.copy(goal);
      marker.rotation.y = dir * 1.92;
      footprints.forEach((p, i) => {
        const v = (i + 1) / 9;
        p.visible = v > u;
        if (!p.visible) return;
        route.getPointAt(v, p.position);
        route.getTangentAt(v, forward);
        p.rotation.y = Math.atan2(forward.x, forward.z);
        p.translateX(i % 2 ? 0.085 : -0.085);
        p.position.y += 0.022;
      });
      hearts[who].visible = false;
      return;
    }
    if (sharing) {
      actors.slice(2, 4).forEach((pet, n) => {
        const side = n ? 1 : -1,
          a = pet.actor;
        const approach = ease((elapsed - 0.21 * n) / 1.1);
        a.position
          .copy(startPair[n])
          .lerp(
            forward.set(duet.x + side * 0.565, 0.112, 0.25),
            approach,
          );
        const shake = still
          ? 0
          : Math.sin(Math.PI * ease((elapsed - 1.19 - .18*n) / 0.69));
        a.rotation.y = -side * 0.36 + shake * Math.sin(elapsed * 30) * 0.43;
        a.userData.action =
          approach < 1 ? "shelter" : shake > 0.05 ? "shake" : "share";
        pet.walk(approach < 1);
        pet.emote(approach < 1 ? "curious" : "happy");
        hearts[n + 2].visible = false;
        drops.slice(n * 3, n * 3 + 3).forEach((d, j) => {
          d.visible = shake > 0.12;
          d.position.copy(a.position);
          d.position.x += side * (0.29 + 0.18 * j + 0.22 * shake);
          d.position.y += 0.48 + 0.18 * j + 0.2 * shake;
          d.position.z += 0.19 * j;
        });
      });
      duet.update(t,rain,true,elapsed,still);
      return;
    }
    if(mode==="catch")rally.update(t,hearts);
  }
  return {
    rally,
    resumeCatch(saved:NonNullable<ReturnType<typeof rally.snapshot>>,t:number,reduced:boolean){
      if(begin("catch",saved.to===1?"Volt":"Ember",t,reduced))rally.restore(saved,t,reduced);
    },
    duet,
    saveRain(){return mode==="rain"?{shell:actors[who].actor.userData.shell,...duet.snapshot()}:null},
    resumeRain(saved:ReturnType<typeof duet.snapshot>&{shell:string},t:number,reduced:boolean){
      if(begin("rain",saved.shell,t-2.3,reduced))duet.restore(saved);
    },
    saveGuide,resumeGuide,play,exhibit,get chess(){return chess},
    saveShow(){return play.stage.active?{shell:actors[who].actor.userData.shell,...play.stage.snapshot()}:null},
    resumeShow(saved:{shell:string}&ReturnType<typeof play.stage.snapshot>,t:number,reduced:boolean){
      if(begin("rehearse",saved.shell,t,reduced))play.stage.restore(saved,t,reduced);
    },
    savePainting(){return play.paint.active?{shell:actors[who].actor.userData.shell,path:play.paint.path,close:play.paint.close}:null},
    resumePainting(saved:{shell:string;path:string;close:boolean},t:number,reduced:boolean){
      if(begin("paint",saved.shell,t,reduced))play.paint.begin(t,reduced,saved.path,saved.close);
    },
    saveOpening(){return chess?{shell:actors[who].actor.userData.shell,path:chess.turn.path}:null},
    resumeOpening(saved:{shell:string;path:string},t:number,reduced:boolean){
      if(begin("chess",saved.shell,t,reduced))chess?.begin(actors,t-1,saved.path);
    },
    savePlay() {
      return mode === "play"
        ? { shell: actors[who].actor.userData.shell as string, game: play.snapshot() }
        : null;
    },
    resumePlay(saved: {shell:string; game: ReturnType<typeof play.snapshot>}) {
      if (begin("play", saved.shell, saved.game.since, saved.game.still))
        play.restore(saved.game);
    },
    begin,
    pass:rally.pass,
    reset,
    update,
    shade,
    stand,
    toy,
    get mode() {
      return mode;
    },
    get arrived() {
      return arrivedAt;
    },
    get destination() {
      return mode === "guide"
        ? routesByShell[actors[who].actor.userData.shell]
        : -1;
    },
    setRain(value: boolean) {
      rain = value;
      if (!rain && mode === "rain") reset();
    },
  };
}
