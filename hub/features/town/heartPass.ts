import {heartDuet} from "./heartDuet";
import * as T from "three";
import { cream, gold, coral, teal, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = (u: number) => T.MathUtils.smootherstep(u, 0, 1);

// A short exchange inside any of the three pair activities. All effects
// share one rig and follow the actual positions of the two residents.
export function heartPass(k: Kit, pets: Pet[]) {
  const { root, group, part, ball, box } = k;
  const show = group(root),
    token = group(show);
  const duet=heartDuet(k,show,pets);
  const outline = new T.Shape();
  outline.moveTo(0, -0.187);
  outline.bezierCurveTo(-0.52, 0.136, -0.178, 0.318, 0, 0.142);
  outline.bezierCurveTo(0.178, 0.318, 0.52, 0.136, 0, -0.187);
  const jewel = new T.ExtrudeGeometry(outline, {
    depth: 0.079,
    bevelSize: 0.027,
    bevelThickness: 0.039,
    bevelSegments: 3,
    curveSegments: 10,
  });
  part(token, jewel, "#fd3c63", 0, 0, 0, 1);
  ball(token, cream, -0.123, 0.132, 0.126, 0.051, 0.029, 0.021);
  const sparks = Array.from({ length: 9 }, (_, i) => {
    const spark = group(show);
    const c = [cream, gold, coral][i % 3];
    box(spark, c, 0, 0, 0, 0.037, 0.18, 0.04);
    box(spark, c, 0, 0, 0, 0.14, 0.039, 0.04);
    return spark;
  });
  const echoes = Array.from({ length: 4 }, (_, i) => {
    const echo = group(show);
    part(
      echo,
      jewel,
      [gold, "#ffa2bf", teal, cream][i],
      0,
      0,
      0,
      0.42 - i * 0.065,
    );
    return echo;
  });
  let from = 0,
    at = -Infinity,
    count = 0,
    still = false;
  const a = new T.Vector3(),
    b = new T.Vector3();
  show.visible = false;
  function send(index: number, t: number, reduced: boolean) {
    if (!reduced && t - at < 1.3) return false;
    from = index;
    at = t;
    still = reduced;
    count++;
    return true;
  }
  function arc(out: T.Vector3, u: number) {
    out.lerpVectors(a, b, ease(u));
    out.y += 0.897 * 4 * u * (1 - u);
    out.z += 0.22 * Math.sin(Math.PI * u);
  }
  function clearance(t: number) {
    if (!count) return 0;
    if (still) return 1;
    const age = t - at;
    return ease(age / 0.24) * (1 - ease((age - 1.18) / 0.52));
  }
  function animate(t: number, hearts: T.Group[]) {
    const cheer = count % 3 === 0;
    const age = still ? (cheer ? 1.59 : 1.038) : t - at;
    show.visible = age >= 0 && age < (cheer ? 2.35 : 1.74) && count > 0;
    if (!show.visible) return;
    const to = from ^ 1;
    const sender = pets[from],
      receiver = pets[to],
      sign = from % 2 ? -1 : 1;
    const u = T.MathUtils.clamp((age - 0.21) / 0.75, 0, 1);
    const toss = Math.sin(Math.PI * ease(age / 0.61));
    const catchIt = Math.sin(Math.PI * ease((age - 0.723) / 0.59));
    const celebration = cheer
      ? Math.sin(Math.PI * ease((age - 1.15) / 1.18))
      : 0;
    const bounce = celebration * Math.abs(Math.sin((age - 1.15) * 6));
    for (const pet of [sender, receiver]) {
      const giving = pet === sender;
      const side = giving ? sign : -sign;
      const shell = pet.actor.userData.shell;
      if (celebration > 0) {
        // Partners dance in counterpoint. The bee loops, while the fox bows.
        if (!still && shell === "Volt")
          pet.actor.rotation.y += Math.PI * 2 * ease((age - 1.2) / 1);
        if (shell === "Ember") pet.actor.position.y -= 0.099 * celebration;
        if (shell === "Frost")
          pet.actor.position.y +=
            0.14 * celebration * Math.abs(Math.sin(age * 9));
      }
      const beat = giving ? toss : catchIt;
      pet.actor.position.y += beat * 0.121 + bounce * 0.28;
      pet.actor.rotation.y += side * (0.34 * beat + 0.16 * celebration);
      pet.look(
        side * (giving ? u : 1 - u),
        0.14 + 0.33 * Math.sin(Math.PI * u),
      );
      pet.signal(side * (0.39 + beat * 0.84));
      pet.emote(
        celebration > 0.12
          ? shell === "Lunar"
            ? "sing"
            : "dance"
          : giving || u > 0.82
            ? "happy"
            : "curious",
      );
      pet.actor.userData.action =
        celebration > 0.12
          ? "celebrate"
          : giving
            ? "send heart"
            : "receive heart";
    }
    hearts[from].visible = hearts[to].visible = false;
    a.copy(sender.actor.position);
    b.copy(receiver.actor.position);
    a.x += sign * 0.535;
    b.x -= sign * 0.535;
    a.y += 0.963;
    b.y += 0.963;
    a.z += 0.191;
    b.z += 0.191;
    duet.update(from,age,cheer,a,b);
    arc(token.position, u);
    token.rotation.set(
      -0.68,
      0.32 * Math.sin(2 * Math.PI * u),
      sign * (0.35 - 0.7 * u),
    );
    const fade = 1 - ease((age - (cheer ? 1.08 : 1.31)) / 0.41);
    token.scale.setScalar(
      (0.1 + 0.607 * ease(age / 0.24)) * (1 + 0.17 * catchIt) * fade,
    );
    echoes.forEach((echo, i) => {
      const v = u - (i + 1) * 0.063;
      echo.visible = v > 0 && u < 1;
      if (echo.visible) {
        arc(echo.position, v);
        echo.rotation.x = -0.68;
      }
    });
    const burst = still
      ? 0.49
      : T.MathUtils.clamp((age - 0.92) / (cheer ? 1.27 : 0.64), 0, 1);
    sparks.forEach((spark, i) => {
      spark.visible = !cheer && burst > 0 && burst < 1;
      if (!spark.visible) return;
      const angle = (i * 2 * Math.PI) / sparks.length;
      const radius = (cheer ? 1.37 : 0.68) * Math.sqrt(burst);
      spark.position.copy(b);
      if (cheer) spark.position.lerp(a, 0.5);
      spark.position.x += radius * Math.cos(angle);
      spark.position.y +=
        0.25 +
        radius * Math.sin(angle) * 0.71 +
        0.54 * Math.sin(Math.PI * burst);
      spark.position.z -= radius * Math.sin(angle) * 0.65;
      spark.rotation.set(-0.68, 0, angle + burst * 3);
      spark.scale.setScalar(Math.sin(Math.PI * burst) * (cheer ? 1.47 : 1));
    });
  }
  function reset() {
    show.visible = false;
    count = 0;
    at = -Infinity;
    still = false;
  }
  return {
    show,
    token,jewel,
    archHit:duet.hit,
    gather(t:number){
      if(!count||count%3!==0)return 0;
      if(still)return 1;
      return ease((t-at-1.03)/.48)*(1-ease((t-at-1.96)/.43))
    },
    send,
    clearance,
    snapshot: () => ({ from, at, count, still }),
    restore(saved: {
      from: number;
      at: number;
      count: number;
      still: boolean;
    }) {
      ({ from, at, count, still } = saved);
    },
    animate,
    interrupt(){show.visible=false;at=-Infinity;still=false;},
    reset,
    get next() {
      return count ? from ^ 1 : 0;
    },
  };
}
