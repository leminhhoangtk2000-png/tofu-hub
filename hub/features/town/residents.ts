import { townOutfit } from "./townOutfit";
import {doorstepVisit} from "./visit";
import { salute } from "./gait";
import { outings } from "./outings";
import * as T from "three";
import type { workshop } from "./workshop";
import { pairs, costume } from "./cast";
type Kit = ReturnType<typeof workshop>;
const ease = (x: number) => T.MathUtils.smootherstep(x, 0, 1);
export function neighbors(k: Kit, X: number, Z: number, compact: boolean) {
  const { group, ball, box, root, companion, part, moves } = k;
  const actors = pairs
    .flatMap((pair) => [...pair.shells])
    .map((shell, i) => {
      const c = costume(shell);
      const pet = companion(
        root,
        c.color,
        compact ? 0.65 : 0.78,
        i * 0.83,
        c.shell,
        true, false, false, true,
      );
      townOutfit(k, pet);
      pet.actor.userData.name = c.name;
      return pet;
    });
  let dusk = false,
    hello = -1,
    until = -1;
  const bloom = group(root),
    music = group(root),
    toy = group(root);
  for (let j = 0; j < 7; j++) {
    const a = (j * Math.PI * 2) / 7;
    ball(
      bloom,
      "#fff4d2",
      Math.sin(a) * 0.157,
      Math.cos(a) * 0.157,
      0,
      0.104,
      0.115,
      0.066,
    );
  }
  ball(bloom, "#ffae13", 0, 0, 0.05, 0.127);
  box(bloom, "#438547", 0, -0.315, 0, 0.033, 0.341, 0.039);
  for (const d of [-1, 1]) {
    ball(music, "#cb4f8a", d * 0.19, 0, 0, 0.105, 0.083, 0.048);
    box(music, "#cb4f8a", d * 0.19 + 0.076, 0.187, 0, 0.044, 0.397, 0.054);
  }
  box(music, "#cb4f8a", 0.076, 0.378, 0, 0.421, 0.078, 0.062);
  const paths = [bloom, music, toy];
  const outing = outings(k, actors, toy, X, Z, compact);
  const visit=doorstepVisit(k,actors,outing.play.spots,compact);
  const reactions = actors.map((_pet, i) => {
    const heart = group(root);
    const shape = new T.Shape();
    shape.moveTo(0, -0.14);
    shape.bezierCurveTo(-0.43, 0.14, -0.085, 0.28, 0, 0.117);
    shape.bezierCurveTo(0.085, 0.28, 0.43, 0.14, 0, -0.14);
    part(
      heart,
      new T.ExtrudeGeometry(shape, {
        depth: 0.032,
        bevelSize: 0.012,
        bevelThickness: 0.01,
        bevelSegments: 2,
      }),
      i % 2 ? "#ff5282" : "#ff764d",
      0,
      0,
      0,
      1,
    );
    return heart;
  });
  // All partners share a clock. Approach, exchange, react, then go their own ways.
  const animate = (t: number) => {
    toy.scale.setScalar(1);
    const close=visit.selected>=0?visit.selected>>1:
      outing.mode==="play"?outing.play.pair:
      outing.mode==="paint"||outing.mode==="hang"?0:
      outing.mode==="rain"||outing.mode==="rehearse"?1:
      outing.mode==="catch"||outing.mode==="chess"?2:-1;
    actors.forEach((pet,i)=>{if(pet.fleece)pet.fleece.visible=(i>>1)===close});
    paths.forEach((prop, pair) => {
      const time = (t + pair * 5.1) % 16;
      const together = ease(time / 4) * (1 - ease((time - 10.5) / 4));
      const playing = time >= 4 && time < 10.5;
      const throwing = (time - 4) * 0.74;
      const bounce = Math.abs(Math.sin(throwing * Math.PI));
      const baseX = (pair === 0 ? -1 : 1) * (compact ? 2.32 : 2.62);
      const bridgeZ = -Z * 1.65;
      const visiting=(visit.selected>>1)===pair;
      prop.visible = playing&&!visiting;
      prop.rotation.x = -0.48;
      if (pair === 0)
        prop.position.set(
          baseX,
          1.02 + 0.21 * Math.sin(time * 3),
          0.37 * Math.sin((time - 5.5) * 1.38),
        );
      if (pair === 1)
        prop.position.set(
          baseX + 0.19 * Math.cos(time * 3),
          1.24 + 0.135 * Math.sin(time * 5),
          0,
        );
      if (pair === 2) {
        prop.position.set(
          -0.55 * Math.cos(throwing * Math.PI),
          0.91 + 1.09 * bounce,
          bridgeZ,
        );
        prop.rotation.z = throwing * 6;
      }
      for (const side of [-1, 1]) {
        const i = pair * 2 + (side + 1) / 2;
        const pet = actors[i],
          a = pet.actor;
        const walking = together > 0.01 && together < 0.99;
        const greeted = t < until && hello === i;
        const answering =
          t < until - 0.18 && Math.floor(hello / 2) === pair && !greeted;
        const waiting = pair === 1 && !dusk && i === 3 && !playing && !walking;
        let hop = 0;
        a.rotation.z=0;
        if(pair===1)a.rotation.x=0;
        pet.signal(0);
        pet.look(0, 0);
        const travelled = (time < 10.5 ? together : 2 - together) *
          (pair === 2 ? 0.47 : Math.hypot(Z * (compact ? 0.39 : 0.46) - 0.67, side * 0.39 + (compact ? 0.14 : -0.28)));
        pet.walk(walking && !greeted && !answering, travelled);
        const base = pair === 2 ? 0.29 : 0.068;
        if (pair === 2) {
          const x = side * (1.39 - 0.47 * together + 0.12 * Math.cos(t * 1.96));
          a.position.set(x, base - 0.034 * x * x, bridgeZ);
          a.rotation.y = -side * (0.31 + 0.84 * together);
          if (playing)
            hop = 0.27 * Math.max(0, side * Math.cos(throwing * Math.PI)) ** 4;
        } else {
          const z =
            side *
            (Z * (compact ? 0.39 : 0.46) * (1 - together) + 0.67 * together);
          a.position.set(
            baseX +
              Math.sign(baseX) *
                ((compact ? 0.14 : -0.28) * (1 - together) -
                  side * 0.39 * together),
            base,
            z,
          );
          a.rotation.y =
            -Math.sign(baseX) *
              (0.52 - 0.29 * together - side * 0.74 * together) +
            0.18 * Math.cos(time * 1.57);
          if (i === 1 && playing)
            hop = 0.18 * Math.abs(Math.sin(5 * t));
          if (pair === 1 && playing)
            hop =
              (dusk ? 0.23 : 0.135) * Math.abs(Math.sin(t * 4 + side * 0.7));
        }
        if (greeted || answering) {
          const age = t - (until - 2.4);
          hop = salute(a.userData.shell, age, answering);
          const gesture = Math.PI * ease((age - (answering ? .35 : .14)) / 1.25);
          const lift = Math.sin(gesture);
          pet.signal((answering ? -side : 1) * lift * (.81 + .41*Math.sin(gesture*5)));
          pet.look(answering ? -side * lift : 0, lift * .115);
          a.rotation.y = answering ? side * 0.64 : 0;
        }
        a.position.y += hop;
        const mood =
          greeted || answering
            ? "happy"
            : waiting
              ? "sleep"
              : walking
                ? "idle"
                : !playing
                  ? "curious"
                  : pair === 1
                    ? i === 3
                      ? "sing"
                      : "dance"
                    : pair === 2 && i === 5
                      ? "dance"
                      : pair === 0 && i === 0
                        ? "curious"
                        : "happy";
        pet.emote(mood);
        a.userData.action = greeted
          ? "hello"
          : answering
            ? "reply"
            : waiting
              ? "nap"
              : walking
                ? "walk"
                : playing
                  ? ["flowers", "duet", "catch"][pair]
                  : "rest";
        const heart = reactions[i];
        heart.scale.setScalar(1);
        heart.rotation.y=0;
        heart.visible =
          greeted || answering || (pair === 0 && time > 7.5 && time < 9.3);
        heart.position.copy(a.position);
        heart.position.y += 1.55 + 0.12 * Math.sin(5 * t + i);
        heart.rotation.x = -0.61;
      }
      outing.play.animate(
        pair,
        t,
        outing.mode === "visit" || outing.mode === "play",
        visiting || (t < until && Math.floor(hello / 2) === pair),
        paths,
        reactions,
      );
    });
    outing.play.settle(t, reactions);
    outing.update(t, paths, reactions);
    visit.update(t,reactions);
  };
  moves.unshift(animate);
  moves.push(visit.pose,outing.rally.pose);
  return {
    outing,visit,
    residents: actors.map((c) => c.actor),
    greet(i: number, t: number) {
      hello = i;
      until = t + 2.4;
    },
    endGreeting() {
      hello = -1;
      until = -1;
    },
    late(value: boolean) {
      dusk = value;
    },
  };
}
