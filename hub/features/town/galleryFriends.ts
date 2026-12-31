import {firstFrame} from "./firstFrame";
import { galleryProof } from "./galleryProof";
import { galleryGuide } from "./galleryGuide";
import * as T from "three";
import { cast } from "./cast";
import { cream, gold, type workshop } from "./workshop";

type Kit = ReturnType<typeof workshop>;
const ease = T.MathUtils.smootherstep;
const colors = ["#ff7166", "#ffc244", "#a893ff"];
export function galleryFriends(
  k: Kit,
  mochi: ReturnType<Kit["companion"]>,
  compact: boolean,
  vacant=false,
) {
  const { group, ball, cylinder, root } = k;
  const stage = group(root);
  const guest = cast[5];
  const yuki = k.companion(stage, guest.color, 0.78, 3, guest.shell);
  const z = compact ? 6.47 : 5.02;
  const assembly=vacant?firstFrame(k,stage,z):null;
  const guide = galleryGuide(k, stage, z);
  const proof = galleryProof(k, stage, z);
  const mat = group(stage, 0, 0, z);
  cylinder(mat, "#723943", 0, 0.025, 0, 2.27, 0.05, 1.31);
  cylinder(mat, "#ffc76d", 0, 0.053, 0, 2.22, 0.034, 1.26);
  cylinder(mat, "#a74c50", 0, 0.073, 0, 2.15, 0.022, 1.19);
  for (let i = 0; i < 36; i++) {
    const a = (i * Math.PI) / 18;
    k.box(
      mat,
      i % 3 ? cream : gold,
      2.036 * Math.cos(a),
      0.09,
      1.086 * Math.sin(a),
      0.079,
      0.012,
      0.061,
      0,
      -a + 0.785,
    );
  }
  const blooms = colors.map((c) => {
    const bloom = group(stage);
    for (let i = 0; i < 7; i++) {
      const a = (i * Math.PI * 2) / 7;
      ball(
        bloom,
        c,
        0.159 * Math.cos(a),
        0.159 * Math.sin(a),
        0,
        0.112,
        0.112,
        0.066,
      );
    }
    ball(bloom, cream, 0, 0, 0.039, 0.126, 0.126, 0.058);
    ball(bloom, gold, 0, 0, 0.092, 0.087, 0.087, 0.045);
    for (const s of [-1, 1])
      ball(bloom, "#76af68", s * 0.162, -0.174, -0.048, 0.153, 0.069, 0.05);
    return bloom;
  });
  const pollen = Array.from({ length: 8 }, (_, i) => {
    const g = group(stage);
    ball(g, i % 2 ? cream : gold, 0, 0, 0, 0.036, 0.086, 0.036);
    ball(g, i % 2 ? cream : gold, 0, 0, 0, 0.072, 0.028, 0.028);
    return g;
  });
  let start = -Infinity,
    color = -1,
    open = false,
    last = 0,
    facing = 0;
  const ear = new T.Vector3();
  const actors = [mochi.actor, yuki.actor];
  function give(t: number, still: boolean) {
    if (!open || (!still && t - start < 2.55)) return false;
    proof.clear();
    color = (color + 1) % colors.length;
    start = still ? -Infinity : t;
    return true;
  }
  function update(
    t: number,
    focus: number,
    still: boolean,
    visible: boolean,
    approach = 0,
    walkAvailable = false,
    butterfly?: { departure: number; moth: T.Group },
  ) {
    stage.visible = open = visible;
    if (!open) {
      guide.update(t, still, false, 0);
      return;
    }
    if (still) start = -Infinity;
    const age = Math.max(0, t - start);
    const show = proof.pose(t, still);
    const offer = guide.update(
      t,
      still,
      walkAvailable && show < 0 && age > 2.55,
      approach,
    );
    const preparing=!!assembly&&!walkAvailable&&show<0&&age>2.55&&approach<.01;
    const lift=assembly?.pose(t,still,preparing)??0;
    const together =
      show >= 0 ? ease(show, 0, 0.54) - ease(show, 0.94, 1.62) : 0;
    const turn = ease(age, 0, 0.58) - ease(age, 1.48, 2.35);
    const flight = ease(age, 0.58, 1.42);
    const landing = ease(age, 1.42, 2.04);
    const arc = Math.sin(Math.PI * flight);
    const dt = Math.min(0.1, Math.max(0, t - last));
    last = t;
    const aim = focus >= 0 && focus <= 2 ? (focus - 1) * 0.97 : 0;
    facing += (aim - facing) * (still ? 1 : 1 - Math.exp(-9 * dt));
    const idle = still ? 0 : Math.sin(t * 1.24) * 0.11;
    const spread =
      show >= 0
        ? T.MathUtils.lerp(0.99 + idle, 1.085, ease(show, 0, 0.46)) -
          0.18 * together
        : T.MathUtils.lerp(0.99 + idle, 0.682, turn);
    const bounce =
      still || age < 1.42 || age > 2.42
        ? 0
        : Math.abs(Math.sin((age - 1.42) * 2 * Math.PI)) * 0.24;
    for (const [i, pet] of [mochi, yuki].entries()) {
      const s = i ? 1 : -1;
      const a = pet.actor;
      a.position.set(s * spread, 0.097 + (i ? bounce : arc * 0.086), z);
      a.rotation.y = T.MathUtils.lerp(
        -s * (0.34 + idle) + facing,
        -s * 1.12,
        turn,
      );
      if (!still && approach > 0.01) {
        const step = ease(approach, i ? 0.15 : 0.01, i ? 0.82 : 0.72);
        const stride = Math.sin(step * Math.PI * 3);
        a.position.x += s * step * 1.32;
        a.position.y += 0.088 * Math.abs(stride);
        a.position.z -= step * 0.43;
        a.rotation.y = T.MathUtils.lerp(
          a.rotation.y,
          s * 1.92,
          ease(step, 0, 0.38),
        );
        pet.walk(step > 0.01 && step < 0.98);
        pet.signal(step > 0.28 ? -s : 0);
        pet.look(-s * 0.6, 0.46);
        pet.emote("curious");
        continue;
      }
      if(preparing){
        a.position.x=s*.99;
        a.rotation.y=-s*(.99-.4*lift);
        a.position.y+=still?0:.056*lift*Math.abs(Math.sin(t*5));
        pet.walk(false);
        pet.signal(-s*(.48+.5*lift));
        pet.look(-s*.63,-.5+.73*lift);
        pet.emote(lift>.62?"happy":"curious");
        continue;
      }
      if (offer > 0.01) {
        pet.walk(false);
        pet.signal(-s * offer);
        pet.look(-s * 0.71, -0.12);
        a.rotation.y -= s * offer * 0.37;
        a.position.y += 0.1 * Math.sin(Math.PI * offer);
        pet.emote(i && offer < 0.5 ? "curious" : "happy");
        continue;
      }
      if (show >= 0) {
        const u = (show - 1.21 - i * 0.21) / 0.38;
        if (u > 0 && u < 1)
          a.position.y += Math.sin(Math.PI * u) * (i ? 0.21 : 0.126);
        a.rotation.y = -s * (0.23 + 0.82 * together) + facing * 0.25;
        pet.walk(!still && show < 0.38);
        pet.look(-s * together, 0.21 - 0.46 * together);
        pet.signal(-s);
        pet.emote(
          show < 1.16 + i * 0.19 ? "curious" : show < 2.64 ? "happy" : "idle",
        );
        continue;
      }
      // Mochi spots the brush first. Yuki follows the gesture, then hops
      // as the butterfly lands. Gifts and the guide always have priority.
      const elapsed = butterfly ? t - butterfly.departure : Infinity;
      if (butterfly && !still && age > 2.55 && elapsed >= 0 && elapsed < 2.64) {
        const delay = i ? 0.26 : 0;
        const attention =
          ease(elapsed, delay, delay + 0.42) -
          ease(elapsed, 1.98 + delay, 2.38 + delay);
        const target = butterfly.moth.position;
        const dx = target.x - a.position.x;
        const yaw = Math.atan2(dx, target.z - z);
        const delta = yaw - a.rotation.y;
        a.rotation.y +=
          Math.atan2(Math.sin(delta), Math.cos(delta)) * attention;
        const elevation = Math.atan2(
          target.y - 0.79,
          Math.hypot(dx, target.z - z),
        );
        const hop = T.MathUtils.clamp(
          (elapsed - (i ? 1.55 : 0.25)) / (i ? 0.46 : 0.36),
          0,
          1,
        );
        a.position.y += (i ? 0.29 : 0.13) * Math.sin(Math.PI * hop);
        pet.walk(attention > 0.05 && attention < 0.95);
        pet.look(
          T.MathUtils.clamp(dx * 0.3, -1, 1) * attention,
          T.MathUtils.clamp(elevation - 0.33, 0.04, 0.36) * attention,
        );
        pet.signal(-s * attention);
        pet.emote(elapsed > 1.54 ? "happy" : "curious");
        continue;
      }
      pet.walk(!still && (age < 0.58 || (age > 1.48 && age < 2.35)));
      pet.signal(turn > 0.51 ? -s : 0);
      pet.look(turn > 0.2 ? -s * 0.7 : facing, turn > 0.2 ? arc : 0.26);
      pet.emote(
        age >= 1.42 && age < 2.55
          ? "happy"
          : turn > 0.1 || focus >= 0
            ? "curious"
            : "idle",
      );
    }
    for (const [i, b] of blooms.entries()) {
      b.visible = i === color;
      if (!b.visible) continue;
      const size = ease(age, 0.08, 0.46) * (1 - 0.32 * landing);
      b.scale.setScalar(size);
      b.position.set(
        T.MathUtils.lerp(-spread + 0.31, spread - 0.31, flight),
        0.85 + 0.89 * arc + 0.37 * landing + bounce,
        z + 0.43 - 0.185 * landing,
      );
      if (landing > 0) {
        ear.set(-0.35, 0.72, 0.35);
        yuki.body.localToWorld(ear);
        stage.worldToLocal(ear);
        b.position.lerp(ear, landing);
      }
      b.rotation.z = flight * Math.PI * 2 - 0.26 + idle;
    }
    pollen.forEach((p, i) => {
      const v = (age - 1.42 - i * 0.018) / 0.81;
      p.visible = v > 0 && v < 1;
      if (!p.visible) return;
      const a = (i * Math.PI) / 4,
        r = 0.42 + v * 0.67;
      p.position.set(
        spread + r * Math.cos(a),
        1.04 + r * Math.sin(a) + 0.41 * v,
        z + 0.51,
      );
      p.rotation.z = v * 2;
      p.scale.setScalar(Math.sin(Math.PI * v));
    });
  }
  return {
    assembly,update,
    give,
    proof,
    guide,
    actors,
    blooms,
    pollen,
    mat,
    hit(ray: T.Raycaster) {
      return open && ray.intersectObjects(actors, true).length > 0;
    },
    restore(index: number) {
      if (colors[index]) {
        color = index;
        start = -Infinity;
      }
    },
    exchanging(t: number) {
      return open && t - start < 2.55;
    },
    get color() {
      return color;
    },
  };
}
