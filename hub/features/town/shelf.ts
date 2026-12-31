import * as T from "three";
import { workshop, cream, gold, coral, teal, wood } from "./workshop";
import { trophy } from "./laurels";
import { costume } from "./cast";
import type { Keepsake, ShelfFeed } from "./shelfState";

function model(item: Keepsake) {
  const k = workshop();
  const { root, group, ball, cylinder, box, part, ring, companion } = k;
  let release = () => {};
  if (item.type === "figure") {
    const look = costume(item.id.startsWith("figure:") ? item.id.slice(7) : item.title);
    const toy = companion(root, look.color, 0.67, 0.25, look.shell);
    toy.actor.position.y = 0.11;
    toy.emote("happy");
    cylinder(root, gold, 0, 0.052, 0, 0.4, 0.103);
  } else if (item.type === "cup") {
    trophy(k, root).scale.setScalar(1.93);
    for (const side of [-1,1]) {
      const bow = group(root, side * .51, .596, .13);
      ball(bow, coral, 0, 0, 0, .05);
      for (const end of [-1,1])
        box(bow, end < 0 ? coral : "#b53544", end*.04, -.115, 0, .06, .24, .019, 0, 0, end*.25);
    }
  } else if (item.type === "badge") {
    const base = group(root, 0, 0.62, 0);
    const color = [coral, teal, "#8976c9", "#df7ca1"][item.id.length % 4];
    for (const s of [-1, 1])
      box(
        base,
        color,
        s * 0.127,
        -0.331,
        -0.04,
        0.211,
        0.48,
        0.055,
        0,
        0,
        s * 0.24,
      );
    for (let i = 0; i < 12; i++)
      ball(
        base,
        color,
        0.326 * Math.cos((i * Math.PI) / 6),
        0.326 * Math.sin((i * Math.PI) / 6),
        0,
        0.106,
        0.106,
        0.064,
      );
    ball(base, gold, 0, 0, 0.033, 0.343, 0.343, 0.097);
    ball(base, cream, 0, 0, 0.075, 0.288, 0.288, 0.077);
    ball(base, color, 0, -0.064, 0.15, 0.136, 0.105, 0.043);
    for (let i = -1; i <= 1; i++)
      ball(
        base,
        color,
        i * 0.136,
        0.117 - Math.abs(i) * 0.044,
        0.15,
        0.054,
        0.065,
        0.032,
      );
  } else {
    box(root, wood, 0, 0.51, 0, 1.032, 1.016, 0.127);
    box(root, gold, 0, 0.51, 0.07, 0.976, 0.943, 0.045);
    box(root, cream, 0, 0.51, 0.097, 0.906, 0.876, 0.024);
    // The folded easel and brass catches are visible on the reverse.
    box(root, "#613526", 0, .51, -.067, .914, .898, .032);
    for (const side of [-1,1])
      for (const y of [.19,.83]) box(root, gold, side*.42, y, -.089, .118,.04,.023);
    box(root, wood, 0, .377, -.108, .184,.725,.052);
    box(root, gold, 0, .706, -.137, .208,.076,.029);
    const photo = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ toneMapped: false }),
    );
    photo.visible = false;
    photo.position.set(0, 0.51, 0.115);
    root.add(photo);
    let disposed = false;
    if (item.image && typeof document !== "undefined") {
      photo.material.map = new T.TextureLoader().load(item.image, (tex) => {
        if (disposed) return;
        const aspect = tex.image.width / tex.image.height;
        photo.scale.set(
          Math.min(0.832, 0.81 * aspect),
          Math.min(0.81, 0.832 / aspect),
          1,
        );
        photo.visible = true;
      });
      photo.material.map.colorSpace = T.SRGBColorSpace;
    }
    release = () => {
      disposed = true;
      photo.material.map?.dispose();
      photo.material.dispose();
      photo.geometry.dispose();
    };
  }
  k.finish();
  return {
    item,
    root,
    at: 0,
    lift: 0,
    yaw: 0,
    slot: -1,
    old: new T.Vector3(),
    tick(t: number) {
      for (const f of k.moves) f(t);
    },
    dispose() {
      root.removeFromParent();
      release();
      k.dispose();
    },
  };
}

export function shelf(k: ReturnType<typeof workshop>, shell: string) {
  const { root, group, box, cylinder, ball, shade, part, ring, companion } = k;
  const cabinet = group(root, 0, 0, 2.45);
  cabinet.visible = false;
  const dark = "#7e432c",
    mint = "#317c72";
  box(cabinet, dark, 0, 1.7, -0.59, 4.8, 3.35, 0.32);
  for (let i = -6; i <= 6; i++)
    box(cabinet, mint, i * 0.349, 1.88, -0.397, 0.345, 2.85, 0.077);
  for (const s of [-1, 1]) {
    box(cabinet, wood, s * 2.266, 1.78, -0.15, 0.217, 3.56, 0.92);
    ball(cabinet, gold, s * 2.266, 3.654, -0.15, 0.144);
    for (const y of [0.18, 1.66, 3.23])
      ball(cabinet, gold, s * 2.266, y, 0.322, 0.046);
  }
  for (const y of [0.36, 1.82, 3.38]) {
    box(cabinet, wood, 0, y, 0, 4.92, 0.193, 1.28);
    box(cabinet, "#ffcc86", 0, y + 0.09, 0, 4.978, 0.062, 1.339);
    box(cabinet, dark, 0, y - 0.053, 0.638, 4.87, 0.044, 0.029);
  }
  const look = costume(shell);
  const pet = companion(cabinet, look.color, 0.748, 0, look.shell);
  pet.actor.position.set(-1.4, 0.493, 0.14);
  const pile = group(cabinet, 1.41, 0.48, 0.054);

  for (let j = 0; j < 3; j++) {
    const book = group(pile, 0, 0.11 + j * 0.195, 0);
    book.rotation.y = j * 0.142;
    box(book, [coral, gold, teal][j], 0, 0, 0, 0.94, 0.195, 0.65);
    box(book, cream, 0.03, 0, 0.021, 0.904, 0.123, 0.67);
  }
  cylinder(pile, cream, 0, 0.719, 0, 0.207, 0.27);
  for (let i = -2; i <= 2; i++)
    ball(
      pile,
      teal,
      i * 0.118,
      0.93 + 0.089 * Math.cos(i),
      0,
      0.098,
      0.179,
      0.084,
    );

  // Brass reading lights and a trailing plant frame the display.
  const light = new T.PointLight("#ffe2ae", 3.1, 5, 1.5);
  light.position.set(0, 3.24, 2.15);
  cabinet.add(light);
  const vine = group(cabinet, -2.18, 3.58, 0.69);
  for (let j = 0; j < 9; j++) {
    const x = Math.sin(j * 1.25) * 0.065;
    ball(
      vine,
      j % 2 ? "#71ac57" : "#489469",
      x - 0.09 * (j % 2),
      -0.111 * j,
      0,
      0.112,
      0.106,
      0.047,
    );
    if (j === 2 || j === 7) {
      for (let i = 0; i < 5; i++)
        ball(
          vine,
          cream,
          x + 0.08 * Math.cos(i * 1.256),
          -0.111 * j + 0.08 * Math.sin(i * 1.256),
          0.063,
          0.057,
          0.057,
          0.026,
        );
      ball(vine, gold, x, -0.111 * j, 0.09, 0.049);
    }
  }
  const clock = group(cabinet, 1.55, 3.86, 0);
  ball(clock, coral, 0, 0, 0, 0.413, 0.397, 0.173);
  ball(clock, cream, 0, 0, 0.08, 0.351, 0.339, 0.136);
  for (const side of [-1, 1]) {
    ball(clock, gold, 0.236 * side, 0.299, 0, 0.166, 0.12, 0.107);
    ball(clock, dark, 0.181 * side, -0.313, 0, 0.073, 0.081, 0.071);
  }
  for (let j = 0; j < 12; j++)
    ball(
      clock,
      dark,
      Math.sin((j * Math.PI) / 6) * 0.269,
      Math.cos((j * Math.PI) / 6) * 0.264,
      0.178,
      0.019,
    );
  const hands = group(clock, 0, 0, 0.221);
  box(hands, dark, 0, 0.109, 0, 0.034, 0.224, 0.023);
  box(clock, dark, -0.074, 0.052, 0.22, 0.185, 0.035, 0.024, 0, 0, -0.55);
  ball(clock, gold, 0, 0, 0.247, 0.038);
  const planter = group(cabinet, -1.64, 3.49, 0.06);
  cylinder(planter, coral, 0, 0.181, 0, 0.292, 0.342);
  cylinder(planter, cream, 0, 0.326, 0, 0.32, 0.076);
  cylinder(planter, dark, 0, 0.365, 0, 0.26, 0.025);
  for (let j = -2; j <= 2; j++) {
    const stem = group(planter, 0, 0.366, 0);
    stem.rotation.z = j * 0.47;
    ball(stem, j % 2 ? "#8cc84b" : "#569b58", 0, 0.22, 0, 0.096, 0.291, 0.124);
  }
  for (let i = 0; i < 6; i++)
    ball(
      planter,
      cream,
      0.128 * Math.sin((i * Math.PI) / 3),
      0.846 + 0.128 * Math.cos((i * Math.PI) / 3),
      0.118,
      0.089,
    );
  ball(planter, gold, 0, 0.846, 0.181, 0.094);
  const pads = [-1.39, 0, 1.39, 0].map((x, i) => {
    const pad = group(
      cabinet,
      x,
      i === 3 ? 0.553 : 2.004,
      i === 3 ? 0.309 : 0.105,
    );
    cylinder(pad, dark, 0, -0.027, 0, 0.597, 0.097);
    cylinder(pad, gold, 0, 0.03, 0, 0.58, 0.044);
    cylinder(pad, "#194948", 0, 0.06, 0, 0.53, 0.024);
    shade(pad, 0, 0.077, 0, 1, 0.84);
    const guide = group(pad);
    part(guide, ring, "#ffed92", 0, 0.091, 0, 0.504, 0.504, 0.118, Math.PI / 2);
    return { pad, guide };
  });
  const stage = group(cabinet, 0, .93, 2.02);
  const platter = group(stage);
  cylinder(platter, dark, 0, -.13, 0, 1.06, .16);
  cylinder(platter, gold, 0, -.041, 0, 1.075, .054);
  cylinder(platter, "#245b50", 0, -.01, 0, 1.014, .041);
  part(platter, ring, gold, 0, .012, 0, .93, .93, .082, Math.PI/2);
  for (let i=0; i<32; i++) {
    const a=i*Math.PI/16;
    ball(platter, i%4 ? gold : cream, 1.058*Math.sin(a), -.128, 1.058*Math.cos(a), i%4 ? .022 : .047);
  }
  let previous = 0;
  const objects = new Map<string, ReturnType<typeof model>>();
  let drag = -1,
    hover = -1,
    last = "",
    lastAt = -9;
  const point = new T.Vector3(),
    plane = new T.Plane(),
    normal = new T.Vector3(0, 0, 1);
  function target(ray: T.Raycaster) {
    plane.set(normal, -0.22).applyMatrix4(cabinet.matrixWorld);
    if (!ray.ray.intersectPlane(plane, point)) return -1;
    cabinet.worldToLocal(point);
    if (point.y > 1.85 && point.y < 3.38 && Math.abs(point.x) < 2.12)
      return T.MathUtils.clamp(Math.round(point.x / 1.39) + 1, 0, 2);
    return Math.abs(point.x) < 0.71 && point.y > 0.43 && point.y < 1.83
      ? 3
      : -1;
  }
  function clear() {
    for (const m of objects.values()) m.dispose();
    objects.clear();
    drag = hover = -1;
    last = "";
  }
  function update(feed: ShelfFeed | null, t: number, still: boolean) {
    cabinet.visible = !!feed;
    if (!feed) {
      if (objects.size) clear();
      return;
    }
    const dt = Math.max(0, Math.min(.1, t - previous));
    previous = t;
    stage.visible = false;
    hands.rotation.z = still ? -0.78 : -t * 0.106;
    vine.rotation.z = still ? 0 : Math.sin(t * 1.63) * 0.043;
    const key = feed.objects.map((x) => x?.id).join("|");
    if (key !== last) {
      lastAt = t;
      last = key;
    }
    for (const [id, m] of objects)
      if (!feed.objects.some((o) => o?.id === id && o.image === m.item.image)) {
        m.dispose();
        objects.delete(id);
      }
    pads.forEach(({ pad, guide }, i) => {
      guide.visible = drag >= 0 ? hover === i : !!feed.held && i < 3;
      guide.scale.setScalar(still ? 1 : 1 + 0.045 * Math.sin(t * 6));
      const item = feed.objects[i];
      if (!item) return;
      let m = objects.get(item.id);
      if (!m) {
        m = model(item);
        objects.set(item.id, m);
        cabinet.add(m.root);
        m.root.position.copy(pad.position);
      }
      const r = m.root;
      if (m.slot === -1) m.root.position.y += 0.077;
      if (m.slot !== i) {
        m.old.copy(r.position);
        m.at = m.slot === -1 ? t - 1 : t;
        m.slot = i;
      }
      const u = still ? 1 : T.MathUtils.smootherstep(t - m.at, 0, 0.44);
      const held = item.id === feed.held;
      r.position.lerpVectors(m.old, pad.position, u);
      r.position.y +=
        0.077 * u + Math.sin(u * Math.PI) * 0.37 + (held ? 0.15 : 0);
      // Pull forward before crossing the lip. Settle back onto the velvet pad.
      r.position.z += Math.sin(u * Math.PI) * 1.29 + (held ? 0.55 : 0);
      r.rotation.y = (held || i === 3) && !still ? 0.19 * Math.sin(t * 2) : 0;
      r.rotation.z = still ? 0 : 0.086 * Math.sin(2 * Math.PI * u);
      if (drag === i) {
        r.position.set(point.x, point.y - 0.44, 1.02);
        r.rotation.z = -0.084;
      }
      const viewing = held && !!feed.inspect;
      m.lift = still ? Number(viewing) : T.MathUtils.clamp(m.lift + dt * (viewing ? 1.8 : -2.25), 0, 1);
      if (m.lift > 0) {
        const show = T.MathUtils.smootherstep(m.lift, 0, 1);
        const arc = Math.sin(show * Math.PI);
        const angle = viewing ? feed.inspect.angle : 0;
        const delta = angle - m.yaw;
        m.yaw += (still ? 1 : 1 - Math.exp(-dt * 15)) * Math.atan2(Math.sin(delta), Math.cos(delta));
        r.position.lerp(stage.position, show);
        r.position.z += .65 * arc;
        r.position.y += .41 * arc;
        r.rotation.y = m.yaw + .52 * arc;
        r.rotation.z = -.075 * arc;
        r.scale.setScalar(1 + show * .84);
        stage.visible = true;
        stage.scale.setScalar(show);
        platter.rotation.y = r.rotation.y;
      } else {
        r.scale.setScalar(1);
        m.yaw = 0;
      }
      r.visible = i !== 3 || !feed.inspect || held || m.lift > 0;
      m.tick(still ? 1 : t);
    });
    const hop = still
      ? 0
      : Math.sin(Math.PI * T.MathUtils.smootherstep(t - lastAt, 0, 0.55));
    pet.actor.position.y = 0.493 + 0.15 * hop;
    pet.look(feed.inspect ? .65 : 0, feed.inspect ? .3 : 0);
    pet.actor.rotation.y = drag >= 0 ? point.x * 0.28 : 0.49;
    pet.signal(hop > 0.1 ? 1 : 0);
    pet.emote(hop > 0.1 ? "happy" : "curious");
  }
  return {
    cabinet, stage,
    objects,
    update,
    target,
    begin(index: number) {
      drag = index;
    },
    move(ray: T.Raycaster) {
      hover = target(ray);
      return hover;
    },
    end() {
      drag = hover = -1;
    },
    dispose: clear,
  };
}
