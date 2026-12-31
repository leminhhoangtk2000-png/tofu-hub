import { bridgeOpening } from "./bridgeOpening";
import { gardenGift } from "./bouquet";
import {friendToy} from "./friendToy";
import {rehearsal} from "./gardenShow";
import {paintTogether} from "./paintTogether";
import { heartPass } from "./heartPass";
import * as T from "three";
import { cream, coral, gold, teal, wood, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = (t: number) => T.MathUtils.smootherstep(t, 0, 1);
const mix = T.MathUtils.lerp;
const tau = Math.PI * 2;

// The three little encounters share the town clock. Only the pair being
// visited takes direction from the player. The others keep their own routines.
export function playmates(k: Kit, pets: Pet[], compact: boolean, Z: number) {
  const { root, group, ball, box, part, ring } = k;
  const affection = heartPass(k, pets);
  const toy=friendToy(k,pets,affection.jewel);
  const distance = compact ? 3.23 : 3.38;
  const spots = [
    new T.Vector3(-distance, 0, 0),
    new T.Vector3(distance, 0, 0),
    new T.Vector3(0, 0, -Z * 1.65),
  ];
  const practice=bridgeOpening(k,pets.slice(4,6),spots[2].z);
  const stage=rehearsal(k,pets,spots[1],compact);
  const paint=paintTogether(k,pets,spots[0],compact);
  const scenes = spots.map((p) => group(root, p.x, 0, p.z));
  const bounds = spots.map(
    (p) => new T.Sphere(p.clone().add(new T.Vector3(0, 1.46, 0)), 2.42),
  );
  const inFrame = [true, true, true];
  const projected = new T.Matrix4(),
    frustum = new T.Frustum();
  function frame(camera: T.OrthographicCamera) {
    projected.multiplyMatrices(
      camera.projectionMatrix,
      camera.matrixWorldInverse,
    );
    frustum.setFromProjectionMatrix(projected);
    for (let j = 0; j < 3; j++)
      inFrame[j] = frustum.intersectsSphere(bounds[j]);
  }
  // The flowers and the dipping pot grow into view as the pair arrives.
  const daisies = group(scenes[0]);
  const gift=gardenGift(k,scenes[0],daisies,pets);
  for (const s of [-1, 1])
    for (let i = 0; i < 3; i++) {
      const g = group(
        daisies,
        s * (1.32 + 0.11 * Math.sin(3 * i)),
        0.086,
        0.49 - i * 0.42,
      );
      const size = 0.19 + 0.056 * i;
      k.cylinder(g, "#448940", 0, size / 2, 0, 0.017, size);
      ball(g, "#6ea740", -0.08, size * 0.44, 0, 0.098, 0.035, 0.051);
      for (let m = 0; m < 6; m++)
        ball(
          g,
          (i + s) % 2 ? cream : "#ff95a3",
          0.093 * Math.cos((m * tau) / 6),
          size + 0.052 * Math.sin((m * tau) / 6),
          0.078 * Math.sin((m * tau) / 6),
          0.073,
          0.057,
          0.068,
        );
      ball(g, gold, 0, size + 0.029, 0.022, 0.075);
    }
  const pot = group(scenes[1], -1.275, 0.083, 0.6);
  k.cylinder(pot, teal, 0, 0.118, 0, 0.156, 0.234);
  k.cylinder(pot, cream, 0, 0.207, 0, 0.171, 0.079);
  k.cylinder(pot, "#71deff", 0, 0.249, 0, 0.142, 0.023);
  box(pot, gold, 0, 0.381, 0, 0.03, 0.32, 0.03, 0, 0, 0.314);
  part(pot, ring, gold, -0.077, 0.602, 0, 0.114, 0.114, 0.114, -0.57);
  const butterfly = group(scenes[0]);
  const wings = [-1, 1].map((s) => {
    const g = group(butterfly);
    for (const [y, r, tint] of [
      [0.126, 0.182, "#ff8d36"],
      [-0.093, 0.131, "#e65467"],
    ] as const) {
      ball(g, "#652d51", s * r, y, 0, r * 1.14, r, 0.035);
      ball(g, tint, s * r, y, 0.024, r * 0.969, r * 0.84, 0.032);
      ball(g, cream, s * r * 1.35, y + 0.038, 0.059, 0.043, 0.05, 0.022);
    }
    box(
      butterfly,
      "#54264e",
      s * 0.044,
      0.195,
      0,
      0.017,
      0.143,
      0.018,
      0,
      0,
      -s * 0.531,
    );
    ball(butterfly, gold, s * 0.079, 0.261, 0, 0.028);
    return g;
  });
  ball(butterfly, "#612b46", 0, 0, 0.045, 0.049, 0.179, 0.052);
  const soap = group(scenes[1]);
  const shell = new T.Mesh(
    new T.SphereGeometry(0.375, 28, 20),
    new T.MeshStandardMaterial({
      color: "#95ebff",
      roughness: 0.12,
      metalness: 0.11,
      transparent: true,
      opacity: 0.36,
      depthWrite: false,
    }),
  );
  soap.add(shell);
  part(soap, ring, "#7de4ff", 0, 0, 0, 0.368, 0.368, 0.134);
  part(
    soap,
    new T.TorusGeometry(0.367, 0.021, 6, 26, 1.94),
    "#ffadd1",
    0,
    0,
    0.012,
    1,
    1,
    1,
    0,
    0,
    3.86,
  );
  ball(soap, cream, -0.152, 0.173, 0.292, 0.069, 0.045, 0.04);
  ball(soap, cream, -0.044, 0.241, 0.284, 0.032);
  const kite = group(scenes[2]);
  for (let i = 0; i < 4; i++) {
    const g = group(kite);
    g.rotation.z = (i * Math.PI) / 2;
    const geo = new T.BufferGeometry();
    geo.setAttribute(
      "position",
      new T.Float32BufferAttribute(
        [
          0, 0, 0.091, 0.42, 0, 0, 0, 0.42, 0, 0, 0.42, 0, 0.42, 0, 0, 0, 0,
          0.091,
        ],
        3,
      ),
    );
    geo.computeVertexNormals();
    part(g, geo, [coral, cream, teal, "#ffb84b"][i], 0, 0, 0, 1);
    box(g, wood, 0.212, 0, 0.062, 0.45, 0.022, 0.022);
  }
  kite.scale.y = 1.18;
  ball(kite, gold, 0, 0, 0.108, 0.055);
  const bows = Array.from({ length: 4 }, (_, i) => {
    const g = group(scenes[2]);
    for (const d of [-1, 1])
      box(
        g,
        i % 2 ? cream : coral,
        d * 0.048,
        0,
        0,
        0.113,
        0.067,
        0.028,
        0,
        0,
        d * 0.48,
      );
    return g;
  });
  const line = group(scenes[2]);
  box(line, cream, 0, 0.5, 0, 0.014, 1, 0.014);
  const props = [butterfly, soap, kite];
  const flecks = scenes.map((g, j) =>
    Array.from({ length: 9 }, (_, i) => {
      const b = group(g);
      if (j === 1)
        part(b, ring, i % 2 ? "#91edff" : cream, 0, 0, 0, 0.064, 0.064, 0.038);
      else box(b, i % 2 ? gold : cream, 0, 0, 0, 0.045, 0.088, 0.04);
      return b;
    }),
  );
  const start = [new T.Vector3(), new T.Vector3()];
  const exits = pets.map(() => ({
    position: new T.Vector3(),
    yaw: 0,
    at: -99,
  }));
  let clock = 0;
  let pair = -1,
    since = 0,
    at = -99,
    still = false,
    turn = 0;
  const hitPoint = new T.Vector3(),
    end = new T.Vector3(),
    up = new T.Vector3(0, 1, 0);
  // Intersect the plane through the kite, keeping the original grab offset
  // so grabbing a corner doesn't snap the centre to the finger.
  const plane = new T.Plane(new T.Vector3(0, 0, 1), -spots[2].z - 0.123);
  const grab = new T.Vector3(),
    steer = new T.Vector3();
  let holding = false,
    moved = false,
    releaseAt = -99;
  const centre = new T.Vector3();
  function touches(ray: T.Raycaster, j: number) {
    // A small margin around the moving prop keeps the tips of the wings
    // and kite within reach when viewed edge-on.
    props[j].getWorldPosition(centre);
    const margin = [0.414, 0.394, 0.489][j] * props[j].scale.x;
    return (
      ray.ray.distanceSqToPoint(centre) <= margin * margin ||
      ray.intersectObject(props[j], true).length > 0
    );
  }
  function hold(ray: T.Raycaster) {
    holding = false;
    moved = false;
    if (pair !== 2 || kite.scale.x < 0.8 || !touches(ray, 2)) return false;
    if (!ray.ray.intersectPlane(plane, grab)) return false;
    grab.sub(kite.position);
    steer.copy(kite.position);
    holding = true;
    return true;
  }
  function drag(ray: T.Raycaster) {
    if (!holding || !ray.ray.intersectPlane(plane, steer)) return;
    moved = true;
    steer.sub(grab);
    steer.x = T.MathUtils.clamp(steer.x, -1.34, 1.34);
    steer.y = T.MathUtils.clamp(steer.y, 1.69, 3.06);
    steer.z = 0.123;
  }
  function release(finish = false) {
    if (!holding) return false;
    holding = false;
    releaseAt = clock;
    if (moved && finish) tap(clock);
    return moved;
  }
  function begin(j: number, t: number, reduce: boolean) {
    affection.reset();
    toy.reset();
    gift.reset();
    pair = j;
    since = t;
    at = -99;
    still = reduce;
    turn = 0;
    start.forEach((a, n) => {
      const i = 2 * j + n;
      a.copy(pets[i].actor.position);
      exits[i].at = -99;
    });
  }
  // Resize rebuilds the landscape. Keep activity time and local coordinates,
  // but release any captured kite so it cannot follow a stale pointer.
  function snapshot() {
    return { since, at, turn, still, gift:gift.snapshot(), hit: hitPoint.clone(), hearts: affection.snapshot(), toy:toy.snapshot(),
      kite: steer.clone(), released: holding ? clock : releaseAt };
  }
  function restore(saved: ReturnType<typeof snapshot>) {
    ({ since, at, turn, still } = saved);
    hitPoint.copy(saved.hit);
    affection.restore(saved.hearts);
    toy.restore(saved.toy);
    gift.restore(saved.gift);
    steer.copy(saved.kite);
    releaseAt = saved.released;
  }
  function tap(t: number) {
    if (pair < 0 || (!still && (t - at < 1 || t - since < 0.38))) return false;
    affection.interrupt();
    toy.interrupt();
    gift.stop();
    hitPoint.copy(props[pair].position);
    at = t;
    turn++;
    return true;
  }
  function animate(
    j: number,
    t: number,
    ambient: boolean,
    greet: boolean,
    paths: T.Group[],
    hearts: T.Group[],
  ) {
    clock = t;
    const focus = pair === j;
    const offset = t + j * 5.1;
    const phase = offset % 16;
    // Leave the original first meeting intact, then alternate every other visit.
    const free =
      inFrame[j] &&
      t >= 16 &&
      ambient &&
      !greet &&
      Math.floor(offset / 16) % 2 === (j === 2 ? 0 : 1) &&
      phase >= 2.7 &&
      phase < 11.8;
    const scene = scenes[j];
    const sketch=j===0&&!focus&&inFrame[0]&&ambient&&!greet&&Math.floor(t/16)%6===2&&phase>=2.7&&phase<11.8;
    if(j===2){
      const cycle=Math.floor(offset/16)%6;
      practice.animate(phase-2.7,!focus&&inFrame[2]&&ambient&&!greet&&(cycle===1||cycle===5),cycle===1?0:1,paths[2],hearts);
    }
    if(j===1)stage.animate(t,!focus&&inFrame[1]&&ambient&&!greet&&Math.floor(offset/16)%6===4&&phase>=2.7&&phase<11.8,hearts,paths[1]);
    if(j===0)paint.animate(t,sketch,hearts,paths[0]);
    scene.visible = focus || free;
    if (!scene.visible) {if(j===0)gift.root.visible=false;return;}
    paths[j].visible = false;
    const reduced = focus && still;
    const time = focus ? (reduced ? 1.6 : Math.max(0, t - since)) : phase - 2.7;
    const enter = reduced ? 1 : ease(time / 0.948);
    const amount = focus ? enter : enter * (1 - ease((time - 7.98) / 1.12));
    const age = focus
      ? turn
        ? reduced
          ? 0.4
          : t - at
        : 99
      : (time + 1.44) % 3.66;
    const pulse = age < 1 ? Math.sin(Math.PI * age) : 0;
    const prop = props[j];
    const room = focus ? affection.clearance(t) : 0;
    const gather=focus ? affection.gather(t) : 0;
    function frameProp(){
      if(!gather)return;
      // Keep the butterfly on the side of its current partner across orientation changes.
      prop.position.x*=1-(j===0?.88:1)*gather;
      prop.position.y+=(2.02-prop.position.y)*gather;
      prop.position.z+=(.01-prop.position.z)*gather;
      prop.scale.multiplyScalar(1-gather*[.04,.24,.32][j])
    }
    const startSide = focus
      ? turn % 2
        ? 1
        : -1
      : Math.floor((time + 1.44) / 3.66) % 2
        ? 1
        : -1;
    if (j === 0) {
      daisies.scale.setScalar(amount);
      const side = startSide * (!reduced && age < 1 ? 2 * ease(age) - 1 : 1);
      prop.position.set(
        0.828 * side + 0.063 * Math.sin(time * 3),
        1.755 + 0.19 * side + 0.68 * pulse + 0.078 * Math.sin(time * 4),
        0.304,
      );
      prop.rotation.set(
        -0.53,
        0.15 * Math.sin(time * 2),
        0.25 * Math.cos(time * 4),
      );
      prop.position.y += .81 * room;
      wings.forEach(
        (g, n) =>
          (g.rotation.y = (n ? 1 : -1) * (mix(0.614 + 0.598 * Math.sin(time * 17),.23,gather))),
      );
      prop.scale.setScalar(amount);
    } else if (j === 1) {
      pot.scale.setScalar(amount);
      const drift = focus
        ? reduced
          ? 0.45
          : turn
            ? Math.min(age / 3.2, 1)
            : ease(time / 4)
        : age / 3.66;
      const grow = ease(age / 0.815);
      prop.position.set(
        mix(-0.54, 0.78, ease(drift)) + 0.092 * Math.sin(time * 3),
        0.871 +
          drift * 1.018 +
          0.237 * Math.sin(drift * Math.PI) +
          0.088 * Math.sin(3 * time),
        0.475,
      );
      prop.position.y += room * Math.max(.78, 2.51 - prop.position.y);
      prop.rotation.x = -0.68;
      prop.scale.setScalar(
        amount *
          (reduced && turn ? 0.3 : grow) *
          (0.64 + 0.39 * ease(drift * 3)),
      );
    } else {
      const wind = Math.sin(time * 1.72);
      prop.position.set(
        0.778 * wind + 0.478 * pulse * startSide,
        2.04 + 0.179 * Math.sin(3 * time) + 0.678 * pulse + room * .68,
        0.123,
      );
      if (focus) {
        const weight = holding
          ? 1
          : reduced
            ? 0
            : 1 - ease((t - releaseAt) / 0.73);
        prop.position.lerp(steer, weight);
      }
      prop.rotation.set(
        -0.45,
        0.093 * wind,
        -0.27 * prop.position.x + 0.21 * pulse,
      );
      prop.scale.set(amount, amount * 1.18, amount);
      if(!holding)frameProp();
      line.position.set(-0.51, 0.82, 0);
      end.copy(prop.position).sub(line.position);
      line.scale.set(amount, end.length(), amount);
      line.quaternion.setFromUnitVectors(up, end.normalize());
      bows.forEach((b, i) => {
        const delay = 0.122 * (i + 1);
        b.position.copy(prop.position);
        b.position.y -= (0.43 + delay) * amount;
        b.position.x +=
          amount *
          (0.195 * wind + 0.68 * delay * Math.sin(time * 3 - i * 0.65));
        b.position.z += amount * (0.221 + delay * 0.4);
        b.rotation.z = 0.42 * Math.cos(time * 4 - i * 0.68);
        b.scale.setScalar(amount);
      });
    }
    if(j!==2)frameProp();
    flecks[j].forEach((g, i) => {
      g.visible = age < 0.92 && amount > 0.7;
      if (!g.visible) return;
      const r = 0.16 + age * 0.887,
        a = (tau * i) / 9;
      g.position.copy(focus ? hitPoint : prop.position);
      g.position.x += r * Math.cos(a);
      g.position.y += r * Math.sin(a) + age * 0.56 - age * age * 0.74;
      g.position.z += 0.23 * Math.cos(2 * a);
      g.rotation.set(-0.59, 0, a + age * 4);
      g.scale.setScalar(1 - (age / 0.92) ** 2);
    });
    for (let n = 0; n < 2; n++) {
      const i = 2 * j + n,
        p = pets[i],
        a = p.actor,
        s = n ? 1 : -1;
      const lag = n ? 0.176 : 0;
      const beat = Math.max(0, Math.min(1, (age - lag) / 0.756));
      const jump = Math.sin(beat * Math.PI);
      const y = j === 2 ? 0.26 : 0.068;
      const x = s * (j === 2 ? 0.952 : 0.86);
      const z = j === 2 ? 0 : 0.122 * s;
      end.set(scene.position.x + x, y, scene.position.z + z);
      if (focus) a.position.copy(start[n]);
      a.position.lerp(end, amount);
      if (j !== 2) a.position.z += s * 0.418 * Math.sin(amount * Math.PI);
      const bounce =
        j === 0 && n
          ? Math.abs(Math.sin(beat * tau)) * 0.269
          : jump * (j === 2 ? 0.34 : 0.19);
      a.position.y += amount * bounce;
      const tracking = T.MathUtils.clamp(
        (prop.position.x - x) * 0.43,
        -0.68,
        0.68,
      );
      const bearing = focus && !compact && j !== 2 ? (j ? -0.325 : 0.325) : 0;
      const reach = tracking * 0.7;
      a.rotation.y = mix(a.rotation.y, bearing + reach, amount);
      p.look(
        tracking * amount,
        amount *
          ((focus && !compact && j !== 2 ? 0.26 : 0.113) +
            0.098 * Math.max(0, prop.position.y - 1)),
      );
      if (j === 1 && !n && age < 0.85)
        a.rotation.y += 0.14 * Math.sin((Math.PI * age) / 0.85);
      if (j === 2 && n && beat > 0 && beat < 1)
        a.rotation.y += ease(beat) * tau;
      p.walk(amount < 0.94);
      p.signal(jump > 0.26 || (j === 2 && !n) ? -s : 0);
      p.emote(
        jump > 0.18
          ? "happy"
          : j === 1 && !n
            ? "sing"
            : j === 2 && n
              ? "dance"
              : "curious",
      );
      a.userData.action = [
        ["offer", "flutter"],
        ["blow", "pop"],
        ["fly", "twirl"],
      ][j][n];
      const h = hearts[i];
      h.visible = jump > 0.63 && amount > 0.8;
      h.position.copy(a.position);
      h.position.y += n && j === 0 ? 1.94 : 1.551;
    }
    if (focus){
      affection.animate(t, hearts);
      toy.update(j,spots[j],t,amount);
    }
    if(j===0)gift.animate(t,focus,reduced,Math.floor(t/16)%6===3?time-1.4:-1,prop,amount);
  }
  return {
    practice,stage,paint,affection,toy,gift, snapshot, restore,
    giveFlowers(t:number,side=0){
      if(pair!==0 || !gift.give(t,still,side))return false;
      affection.interrupt();
      toy.interrupt();
      return true;
    },
    encore(t:number){
      if(pair<0||!toy.encore(t))return false;
      gift.stop();
      affection.interrupt();
      return true;
    },
    sendHeart(t: number, side = affection.next % 2) {
      if (pair < 0 || (side !== 0 && side !== 1) || (!still && t - since < .39)) return false;
      if(!affection.send(2 * pair + side, t, still))return false;
      toy.interrupt();
      gift.stop();
      toy.light(t,still);
      return true;
    },
    scenes,
    frame,
    props,
    begin,
    tap,
    animate,
    hold,
    drag,
    release,
    settle(t: number, hearts: T.Group[]) {
      for (let i = 0; i < exits.length; i++) {
        const prev = exits[i],
          age = t - prev.at;
        if (age >= 0.92 || age < 0) continue;
        const p = pets[i],
          a = p.actor;
        const weight = 1 - ease(age / 0.92);
        a.position.lerp(prev.position, weight);
        const delta = prev.yaw - a.rotation.y;
        a.rotation.y += weight * Math.atan2(Math.sin(delta), Math.cos(delta));
        if (a.userData.action !== "hello" && a.userData.action !== "reply")
          p.walk(true);
        if (hearts[i].visible) {
          hearts[i].position.copy(a.position);
          hearts[i].position.y += 1.58;
        }
      }
    },
    reset() {
      affection.reset();
      toy.reset();
    gift.reset();
      holding = false;
      releaseAt = -99;
      if (pair >= 0 && !still) {
        for (let n = 0; n < 2; n++) {
          const i = pair * 2 + n,
            actor = pets[i].actor;
          exits[i].position.copy(actor.position);
          exits[i].yaw = actor.rotation.y;
          exits[i].at = clock;
        }
      }
      pair = -1;
      turn = 0;
    },
    get pair() {
      return pair;
    },
    spots,
    get target() {
      return spots[pair];
    },
    hit(ray: T.Raycaster) {
      return scenes.findIndex(
        (scene, j) =>
          scene.visible && props[j].scale.x > 0.1 && touches(ray, j),
      );
    },
    dispose() {
      paint.dispose();
      shell.geometry.dispose();
      shell.material.dispose();
    },
  };
}
