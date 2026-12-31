import { tryOn } from "./tryOn";
import * as T from "three";
import { workshop } from "./workshop";
import { costume } from "./cast";
import { mirrorPose } from "./mirrorPose";

function mannequin(shell: string) {
  const kit = workshop();
  const look = costume(shell);
  const pet = kit.companion(
    kit.root,
    look.color,
    1.55,
    2,
    look.shell,
    look.shell === "Sprout",
    look.shell === "Original",
  );
  pet.actor.position.y = 1.28;
  const pose = mirrorPose(kit, pet);
  const reveal = tryOn(kit, pet);
  kit.finish();
  return { kit, pet, pose, shell, reveal };
}

const tau = 2 * Math.PI;
export function fittingStage(center: T.Group, shell: string) {
  let current = mannequin(shell);
  center.add(current.kit.root);
  let target = shell;
  let twin: ReturnType<typeof mannequin> | undefined;
  let arrived = 0,
    crossing = -Infinity;
  function removeTwin() {
    crossing = -Infinity;
    if (!twin) return;
    twin.kit.root.removeFromParent();
    twin.kit.dispose();
    twin = undefined;
  }
  function compare(
    pin: string,
    spin: number,
    width: number,
    now: number,
    t: number,
    still: boolean,
    poseAge: number,
  ) {
    const base = current.kit.root;
    base.visible = true;
    if (!pin || target === pin || current.shell === pin) {
      removeTwin();
      base.position.set(0, 0, 0);
      base.scale.setScalar(1);
      return;
    }
    if (twin?.shell !== pin) {
      removeTwin();
      twin = mannequin(pin);
      center.add(twin.kit.root);
      arrived = now;
    }
    const { pet, kit, pose } = twin;
    const u = still ? 1 : T.MathUtils.smootherstep(now - arrived, 0, 480);
    const size = Math.min(0.72, width * 0.16);
    const offset = size * 1.34;
    const scale = T.MathUtils.lerp(1, size, u);
    // Pass on opposite arcs, with the new selection in front of the pin.
    const progress = still
      ? 1
      : T.MathUtils.smootherstep(now - crossing, 0, 620);
    const side = 2 * progress - 1;
    const arc = progress === 1 ? 0 : Math.sin(progress * Math.PI);
    const depth = 1.21 * size * arc;
    // Scale about the quilt surface so both pairs of feet stay planted.
    base.position.set(
      offset * u * side,
      1.28 * (1 - scale) + 0.13 * arc,
      depth,
    );
    base.scale.setScalar(scale);
    kit.root.position.set(
      -offset * (1.44 - 0.44 * u) * side,
      1.28 * (1 - size * u) + 0.2 * Math.sin(Math.PI * u) + 0.22 * arc,
      -depth,
    );
    kit.root.scale.setScalar(size * u);
    kit.root.visible = u > 0;
    pet.emote(u < 1 || Math.sin(t * 1.3) > 0.68 ? "happy" : "idle");
    kit.moves.forEach((fn) => fn(t));
    pet.actor.rotation.y = spin;
    pet.actor.position.y = 1.28;
    pose.pat.apply(-1, 0);
    pose.idle.apply(t, false, 0, 0, false);
    pet.face.rotation.x += 0.29 * (1 - Math.cos(spin));
    // The pinned friend answers the selected shell's signature pose.
    pose.apply(still ? poseAge : poseAge - 0.28, true);
  }
  let start = -Infinity,
    selectedAt = -Infinity,
    age = Infinity;
  function cancelReveal() {
    selectedAt = -Infinity;
    age = Infinity;
    current.reveal.burst.visible = false;
  }
  let offset = 0,
    seam = 0,
    end = 0;
  let lift = 0,
    compression = 0,
    yaw = 0;
  function replace() {
    if (current.shell === target) return;
    const next = mannequin(target);
    current.kit.root.removeFromParent();
    current.kit.dispose();
    current = next;
    center.add(next.kit.root);
  }
  function finish() {
    cancelReveal();
    start = -Infinity;
    replace();
    lift = compression = yaw = 0;
  }
  function choose(next: string, angle: number, now: number, instant: boolean) {
    cancelReveal();
    target = next;
    if (twin?.shell === next) {
      const prior = current;
      current = twin;
      twin = prior;
      arrived = -Infinity;
      crossing = instant ? -Infinity : now;
      finish();
      return;
    }
    if (instant || next === current.shell) {
      finish();
      return;
    }
    // Pass the nearest back view and keep the user's inspection angle at the end.
    start = selectedAt = now;
    offset = yaw;
    const delta = T.MathUtils.euclideanModulo(Math.PI - angle - offset, tau);
    seam = offset + delta;
    end = Math.max(1, Math.ceil(seam / tau)) * tau;
  }
  function sample(now: number, still: boolean) {
    if (still) cancelReveal();
    age = (now - selectedAt) / 1000;
    if (start === -Infinity) return;
    if (still || age >= 0.86) {
      start = -Infinity;
      replace();
      lift = compression = yaw = 0;
      return;
    }
    const rise = (a: number, b: number) => T.MathUtils.smootherstep(age, a, b);
    const pulse = (a: number, b: number, c: number) => rise(a, b) - rise(b, c);
    const jump = pulse(0.115, 0.395, 0.655);
    compression = pulse(0, 0.11, 0.235) + 0.8 * pulse(0.59, 0.685, 0.85);
    lift = jump;

    yaw =
      age < 0.395
        ? T.MathUtils.lerp(offset, seam, rise(0.08, 0.395))
        : T.MathUtils.lerp(seam, end, rise(0.395, 0.746));
    if (age >= 0.395) replace();
  }
  function move(t: number) {
    const { kit, pet } = current;
    pet.emote(lift > 0.14 || Math.sin(t * 1.3) > 0.68 ? "happy" : "idle");
    kit.moves.forEach((fn) => fn(t));
    pet.actor.rotation.y = Math.sin(t * 0.85) * 0.48;
    pet.actor.position.y = 1.28 + 0.215 * lift - 0.062 * compression;
    pet.body.position.y -= 0.052 * compression;
    pet.paws.position.y += 0.123 * lift;
    pet.feet[0].position.y += 0.084 * lift;
    pet.feet[1].position.z += 0.085 * lift;
    if (current.shell === target) current.reveal.play(age);
  }
  return {
    cancelReveal,
    get revealing() {
      return current.reveal.burst.visible;
    },
    choose,
    compare,
    get pinned() {
      return twin?.pet.actor;
    },
    hitPinned(ray: T.Raycaster) {
      return twin?.kit.root.visible && !!twin.pose.hit(ray);
    },
    sample,
    finish,
    move,
    get changing() {
      return start !== -Infinity;
    },
    get angle() {
      return yaw;
    },
    get pressure() {
      return compression;
    },
    get airborne() {
      return lift;
    },
    get model() {
      return current.pet.actor;
    },
    get pose() {
      return current.pose;
    },
    dispose() {
      removeTwin();
      current.kit.root.removeFromParent();
      current.kit.dispose();
    },
  };
}
