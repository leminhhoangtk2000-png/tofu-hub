import * as T from "three";
import { cream, gold, type workshop } from "./workshop";
import { costume } from "./cast";
import { townOutfit } from "./townOutfit";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const claret = "#822544",
  red = "#cb3657",
  navy = "#202745",
  honey = "#ffbf4c";
const ease = T.MathUtils.smootherstep;
function bell(t: number, delay: number, up: number, duration: number) {
  return (
    ease(t, delay, delay + up) * (1 - ease(t, delay + up, delay + duration))
  );
}
function starShape() {
  const shape = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.48 : 1;
    const x = Math.sin(a) * r,
      y = Math.cos(a) * r;
    if (!i) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return new T.ExtrudeGeometry(shape, {
    depth: 0.17,
    bevelSize: 0.045,
    bevelThickness: 0.045,
    bevelSegments: 2,
  });
}
export function marquee(k: Kit, stage: T.Group, singer: Pet, compact: boolean) {
  const { group, ball, part, box, cylinder, shade, root } = k;
  const hall = group(root),
    star = starShape(),
    depth = compact ? 8.6 : 7.45;
  hall.name = "starlight-theatre";
  townOutfit(k, singer);
  const edge = compact ? 5.1 : 8.7;
  // Gilded fluted wings, scalloped velvet pelmet and illuminated arch.
  for (const side of [-1, 1]) {
    const wing = group(hall, side * (edge - 0.38), 0, -3.67);
    cylinder(wing, claret, 0, 3.1, 0, 0.27, 6.2);
    for (const y of [0.37, 0.61, 4.93, 5.18, 5.38])
      cylinder(wing, gold, 0, y, 0, 0.35, 0.113);
    for (let n = -2; n <= 2; n++)
      cylinder(
        wing,
        honey,
        0.24 * Math.sin(n * 0.55),
        2.74,
        0.24 * Math.cos(n * 0.55),
        0.027,
        4.19,
      );
    k.bakeStatic(wing);
    for (let i = 0; i < 8; i++) {
      const x = side * (edge + 0.48 + i * 1.23);
      box(hall, navy, x, 3.61, -4.63, 1.23, 7.35, 0.25);
      box(hall, "#30415b", x, 3.57, -4.44, 1.127, 6.82, 0.14);
      for (const y of [1.25, 5.95]) {
        part(hall, star, honey, x, y, -4.29, 0.19, 0.19, 0.25);
        box(hall, honey, x, y + 0.42, -4.31, 1.17, 0.048, 0.074);
      }
      if (i % 2 === 0) {
        cylinder(hall, gold, x, 3.61, -4.12, 0.04, 2.27);
        part(hall, k.pane, cream, x, 3.62, -4.06, 0.34, 0.84, 0.34);
        for (const y of [3.2, 4.04])
          cylinder(hall, gold, x, y, -4.06, 0.27, 0.095);
      }
    }
    for (let j = 0; j < 6; j++) {
      const r = 0.13 + 0.055 * (j % 2);
      part(
        hall,
        star,
        j % 2 ? honey : cream,
        side * (1.33 + 0.36 * (j % 3)),
        3.86 + Math.floor(j / 3) * 1.02 + 0.22 * Math.sin(j * 2),
        -4.71,
        r,
        r,
        r,
        0,
        0,
        side * 0.31 * j,
      );
    }
  }
  const curtain = new T.PlaneGeometry(1, 1, 36, 12);
  const positions = curtain.getAttribute("position");
  const hem: T.Vector3[] = [];
  for (let i = 0; i < positions.count; i++) {
    const u = positions.getX(i),
      v = positions.getY(i) + 0.5;
    const dip = 0.5 + 0.5 * Math.cos(u * 2 * Math.PI);
    const x = u * (edge / 2.5 + 0.045);
    const y = 6.23 + 1.46 * v - 0.62 * dip * (1 - v);
    const z =
      -3.92 +
      0.078 * Math.sin(25 * u + 0.54 * v) +
      0.14 * Math.cos(v * 12) * dip;
    positions.setXYZ(i, x, y, z);
    if (v < 0.001) hem.push(new T.Vector3(x, y, z + 0.024));
  }
  curtain.computeVertexNormals();
  const ribbon = new T.TubeGeometry(
    new T.CatmullRomCurve3(hem),
    42,
    0.043,
    7,
    false,
  );
  for (let j = -2; j <= 2; j++) {
    const x = (j * edge) / 2.5;
    part(hall, curtain, red, x, 0, 0, 1);
    part(hall, ribbon, honey, x, 0, 0, 1);
    part(hall, ribbon, claret, x, 0.16, 0, 1);
    if (j !== 2) {
      const tie = x + edge / 5;
      cylinder(hall, gold, tie, 6.08, -3.73, 0.041, 0.34);
      ball(hall, honey, tie, 5.907, -3.73, 0.112);
      part(hall, k.cone, honey, tie, 5.746, -3.73, 0.108, 0.25, 0.108);
    }
  }
  const beam = new T.CylinderGeometry(0.32, 1.36, 1, 32, 1, true);
  const projector = [-1, 1].map((side) => {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        color: { value: new T.Color(side === 1 ? "#85efff" : "#ffce78") },
        strength: { value: 0.15 },
      },
      vertexShader: `varying float level;
      varying float facing;
      void main(){
        facing=abs((normalMatrix*normal).z);
        level=uv.y;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
      fragmentShader: `uniform vec3 color; uniform float strength;varying float level;varying float facing;
      void main(){
        gl_FragColor=vec4(color,strength*(.25+.75*level)*smoothstep(0.,.35,level)*smoothstep(.02,.7,facing));
      }`,
    });
    const cone = new T.Mesh(beam, material);
    cone.raycast = () => {};
    hall.add(cone);
    return {
      side,
      cone,
      bulb: new T.Vector3(side * (compact ? 3.2 : 5.5), 5.19, -2.54),
    };
  });
  const axis = new T.Vector3(0, 1, 0),
    foot = new T.Vector3(),
    direction = new T.Vector3();
  for (let i = -16; i <= 16; i++) {
    const a = (i * Math.PI) / 32;
    const x = Math.sin(a) * 2.79,
      y = 3.29 + 2.12 * Math.cos(a);
    ball(hall, "#ad633c", x, y, -4.52, 0.157, 0.157, 0.091);
    ball(hall, i % 2 ? cream : honey, x, y, -4.435, 0.089);
  }
  // Runner edged in chain stitch. Seat backs leave a clear central aisle.
  box(hall, claret, 0, 0.031, depth + 3.37, 3.17, 0.055, 10.9);
  for (const s of [-1, 1]) {
    box(hall, honey, s * 1.45, 0.065, depth + 3.37, 0.055, 0.018, 10.88);
    for (let i = 0; i < 26; i++)
      box(
        hall,
        cream,
        s * 1.33,
        0.067,
        depth - 1.8 + i * 0.39,
        0.106,
        0.025,
        0.106,
        0,
        Math.PI / 4,
      );
  }
  const emblem = group(hall, 0, 0.09, depth);
  cylinder(emblem, navy, 0, 0, 0, 1.21, 0.06);
  cylinder(emblem, honey, 0, 0.045, 0, 1.14, 0.036);
  cylinder(emblem, claret, 0, 0.069, 0, 1.054, 0.028);
  part(emblem, star, honey, 0, 0.089, 0, 0.79, 0.79, 0.12, -Math.PI / 2);
  for (let i = 0; i < 20; i++)
    ball(
      emblem,
      cream,
      0.964 * Math.sin((i * Math.PI) / 10),
      0.091,
      0.964 * Math.cos((i * Math.PI) / 10),
      0.035,
    );
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.234;
    ball(
      stage,
      "#753135",
      1.972 * Math.sin(a),
      0.32,
      1.972 * Math.cos(a),
      0.113,
    );
    ball(stage, cream, 2.028 * Math.sin(a), 0.342, 2.028 * Math.cos(a), 0.077);
  }
  const fans = ["Sprout", "Ember", "Frost", "Volt"].map((shell, i) => {
    const s = i < 2 ? -1 : 1;
    const outer = i === 0 || i === 3;
    const seat = group(
      hall,
      s * (outer ? 3.59 : 2.315) * (compact ? 1 : 1.26),
      0,
      depth - (outer ? 0.71 : 0.08),
    );
    seat.rotation.y = -s * (outer ? 0.52 : 0.34);
    shade(seat, 0, 0.015, 0, 1.92, 1.86);
    box(seat, navy, 0, 0.27, 0, 1.17, 0.41, 1.04);
    box(seat, honey, 0, 0.48, 0, 1.224, 0.091, 1.08);
    box(seat, red, 0, 0.592, 0, 1.21, 0.211, 1.17);
    box(seat, claret, 0, 0.804, 0.501, 1.26, 0.987, 0.207, -0.12);
    box(seat, red, 0, 0.849, 0.555, 1.133, 0.849, 0.184, -0.12);
    for (const d of [-1, 1]) {
      box(seat, "#84402e", d * 0.573, 0.706, -0.06, 0.126, 0.567, 0.946);
      box(seat, gold, d * 0.573, 0.991, -0.06, 0.143, 0.059, 0.978);
      ball(seat, honey, d * 0.417, 0.957, 0.659, 0.041);
    }
    part(seat, star, honey, 0, 0.959, 0.671, 0.138, 0.138, 0.18);
    const c = costume(shell);
    const pet = k.companion(seat, c.color, 0.78, i + 0.4, shell);
    townOutfit(k, pet);
    pet.actor.position.set(0, 0.685, -0.09);
    const wand = group(seat, -s * 0.416, 1.01, -0.32);
    cylinder(wand, honey, 0, 0.38, 0, 0.027, 0.76);
    part(
      wand,
      star,
      i % 2 ? "#80f6db" : "#ffdb55",
      0,
      0.84,
      0,
      0.23,
      0.23,
      0.27,
    );
    ball(wand, cream, 0, 0.84, 0.05, 0.068);
    return { seat, pet, wand, s };
  });
  let start = -Infinity,
    source = 0,
    still = false;
  const sparks = Array.from({ length: 11 }, (_, i) => {
    const g = group(hall);
    part(
      g,
      star,
      [cream, "#ff8498", "#74f2da", honey][i % 4],
      0,
      0,
      0,
      0.141,
      0.141,
      0.19,
    );
    g.visible = false;
    return g;
  });
  function cheer(t: number, reduced: boolean, who?: number) {
    if (!hall.visible) return;
    source = who ?? (source === 0 ? 3 : 0);
    if (reduced && still && start !== -Infinity && who === undefined) {
      start = -Infinity;
      still = false;
      return;
    }
    start = t;
    still = reduced;
  }
  function update(t: number, enabled: boolean) {
    hall.visible = enabled;
    hall.userData.cheering = enabled && (still || t - start < 2.69);
    if (!enabled) {
      start = -Infinity;
      still = false;
      singer.actor.position.y = 0.62;
      singer.signal(0);
      return;
    }
    const age = still ? 1.28 : Math.min(4, Math.max(0, t - start));
    const finale = still ? 1 : bell(age, 0.79, 0.49, 1.77);
    const lift = still ? 0 : bell(age, 0.59, 0.37, 0.77);
    for (const { side, cone, bulb } of projector) {
      foot.set(
        side * (0.74 + 0.51 * Math.sin(1.36 * t)) * (1 - finale),
        0.69,
        stage.position.z + 0.37,
      );
      cone.position.lerpVectors(foot, bulb, 0.5);
      direction.subVectors(bulb, foot);
      cone.scale.y = direction.length();
      cone.quaternion.setFromUnitVectors(axis, direction.normalize());
      cone.material.uniforms.strength.value = 0.126 + 0.175 * finale;
    }
    singer.actor.position.y = 0.62 + 0.47 * lift;
    singer.actor.rotation.y += 0.58 * Math.sin(age * 5) * lift;
    singer.face.rotation.x += 0.384 * finale;
    singer.hinges[2].scale.setScalar(1 + 0.22 * finale);
    singer.signal(finale);
    emblem.rotation.y = finale * Math.PI * 0.4;
    fans.forEach(({ pet, wand, s }, i) => {
      const delay = Math.abs(source - i) * 0.188;
      const jump = still ? 1 : bell(age, delay, 0.24, 0.66);
      const response = still
        ? 1
        : ease(age, delay, delay + 0.41) *
          (1 - ease(age, 1.59 + delay * 0.43, 2.28 + delay * 0.5));
      const wave = age < 3 ? Math.sin(11 * (age - delay)) : 0;
      pet.actor.position.y = 0.685 + 0.338 * jump + 0.067 * finale;
      pet.actor.rotation.y =
        Math.PI + s * (0.119 * Math.sin(t + i) + response * 3.23);
      pet.actor.rotation.z = 0.094 * response * wave;
      pet.signal(s * response);
      pet.emote(response > 0.23 ? "happy" : "curious");
      wand.position.y = 0.98 + 0.65 * response + 0.162 * jump;
      wand.rotation.z =
        s * (0.53 + 0.163 * Math.sin(t * 2 + i) + wave * 0.43 * response);
      wand.scale.setScalar(0.67 + 0.46 * response);
    });
    sparks.forEach((g, i) => {
      const p = still ? 0.58 : ease(age, 0.53 + i * 0.014, 2.21 + i * 0.014);
      g.visible = p > 0 && p < 1;
      if (!g.visible) return;
      const a = (i - 5) * 0.285;
      g.position.set(
        stage.position.x + Math.sin(a) * p * 3.6,
        2.28 + Math.cos(a) * p * 4.83 - 2.57 * p * p,
        stage.position.z + 0.43 + 0.36 * Math.cos(i * 5),
      );
      g.scale.setScalar(Math.sin(p * Math.PI) * 1.24);
      g.rotation.set(-0.45, 0, p * 4 + i);
    });
  }
  function pick(ray: T.Raycaster) {
    if (!hall.visible) return -1;
    const hits = ray.intersectObjects(
      [...fans.map((f) => f.seat), emblem],
      true,
    );
    for (const { object } of hits) {
      let n: T.Object3D | null = object;
      while (n && n.parent !== hall) n = n.parent;
      if (n === emblem) return fans.length;
      const i = fans.findIndex((f) => f.seat === n);
      if (i >= 0) return i;
    }
    return -1;
  }
  return {
    hall,
    emblem,
    fans,
    cheer,
    pick,
    update,
    dispose() {
      beam.dispose();
      projector.forEach(({ cone }) => cone.material.dispose());
    },
  };
}
