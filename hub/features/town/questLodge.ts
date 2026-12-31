import * as T from "three";
import { cream, wood, coral, teal, gold, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Host = ReturnType<Kit["companion"]>;
const ink = "#293953",
  vine = "#246259",
  rose = "#c83241";
const tau = Math.PI * 2;
function triangle() {
  const shape = new T.Shape();
  shape.moveTo(-0.5, 0);
  shape.lineTo(0.5, 0);
  shape.lineTo(0, 1);
  shape.closePath();
  return new T.ExtrudeGeometry(shape, {
    depth: 0.035,
    bevelSize: 0.009,
    bevelThickness: 0.007,
    bevelSegments: 1,
  });
}
export function questLodge(
  k: Kit,
  places: T.Group[],
  compact: boolean,
  host: Host,
  art: string[],
  print: (
    g: T.Group,
    url: string,
    w: number,
    h: number,
    y: number,
    z: number,
  ) => void,
) {
  const { root, group, box, ball, part, cylinder, ring } = k;
  const [gallery, board, desk] = places;
  const wedge = triangle();
  const floor = group(root);
  // The inset runner connects the entrance to a working compass.
  const z = compact ? 5.22 : 4.43;
  const compass = group(floor, 0, 0.104, z);
  for (const [i, c] of [wood, gold, ink].entries())
    cylinder(compass, c, 0, i * 0.048, 0, 1.116 - i * 0.079, 0.056);
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16;
    box(
      compass,
      i % 4 ? cream : gold,
      0.848 * Math.sin(a),
      0.135,
      0.848 * Math.cos(a),
      0.047,
      0.024,
      i % 4 ? 0.086 : 0.183,
      0,
      a,
    );
    if (i % 2 === 0)
      part(
        compass,
        wedge,
        i % 4 ? "#569b95" : "#ffe7a7",
        0,
        0.133,
        0,
        0.306,
        i % 4 ? 0.513 : 0.726,
        0.157,
        -Math.PI / 2,
        0,
        -a,
      );
  }
  const needle = group(compass, 0, 0.179, 0);
  for (const s of [-1, 1])
    part(
      needle,
      wedge,
      s === 1 ? coral : cream,
      0,
      0,
      0,
      0.317,
      0.818,
      0.48,
      -Math.PI / 2,
      0,
      s === 1 ? 0 : Math.PI,
    );
  ball(compass, gold, 0, 0.221, 0, 0.148, 0.085, 0.148);
  const runner = group(floor, 0, 0.02, z + 3.36);
  for (const [i, c] of [wood, "#e3ac59", vine].entries())
    box(runner, c, 0, 0.014 * i, 0, 3.29 - 0.121 * i, 0.024, 7.29);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 13; j++)
      box(
        runner,
        cream,
        s * 1.344,
        0.053,
        -3.24 + j * 0.552,
        0.155,
        0.022,
        0.155,
        0,
        Math.PI / 4,
      );
    box(runner, gold, s * 1.157, 0.055, 0, 0.032, 0.017, 7.2);
  }
  for (let j = 0; j < 5; j++)
    for (const s of [-1, 1])
      box(
        runner,
        "#77aea1",
        s * 0.359,
        0.056,
        -1.68 + j * 0.92,
        0.956,
        0.017,
        0.083,
        0,
        -s * 0.61,
      );
  k.bakeStatic(runner);
  // A miniature relief of the valley, complete with contour hills and a winding river.
  const map = group(root, 0, 3.815, -4.596);
  for (let i = 0; i < 17; i++) {
    const a = i * 0.54;
    ball(
      map,
      "#61c4c4",
      -0.24 + 0.21 * Math.sin(a),
      1.468 - i * 0.182,
      0.006,
      0.137,
      0.157,
      0.034,
    );
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 3; j++) {
      const x = s * (0.796 + j * 0.347),
        y = -s * (0.84 - 0.17 * j);
      part(map, wedge, "#348674", x, y, 0.066, 0.776, 0.694, 0.468);
      part(map, wedge, cream, x, y + 0.455, 0.092, 0.268, 0.243, 0.468);
    }
    for (const t of [-1, 1])
      box(map, wood, s * 1.55, t * 1.68, 0.067, 0.47, 0.061, 0.052);
  }
  k.bakeStatic(map);
  // Traveling gallery. Static mounts stay attached to the same Gallery hotspot.
  shadeAt(gallery, 2.96);
  box(gallery, wood, 0, 0.4, 0, 2.28, 0.682, 1.37);
  box(gallery, vine, 0, 0.763, 0, 2.422, 0.184, 1.47);
  for (const s of [-1, 1]) {
    box(gallery, gold, 0.864 * s, 0.431, 0, 0.129, 0.752, 1.405);
    ball(gallery, gold, s * 0.84, 0.812, 0.594, 0.071);
  }
  box(gallery, cream, 0, 0.392, 0.696, 0.64, 0.254, 0.066);
  box(gallery, wood, 0, 0.393, 0.759, 0.462, 0.073, 0.055);
  const fan = group(gallery, 0, 0.821, 0);
  [-1, 1, 0].forEach((s, i) => {
    const panel = group(fan, s * 0.545, s ? 0.88 : 0.682, s ? -0.218 : 0.241);
    panel.rotation.set(-0.169, s * 0.27, -s * 0.226);
    const url = art[s === 0 ? 0 : i + 1];
    if (url) print(panel, url, 1.29, 1.014, 0, 0);
    else {
      box(panel, wood, 0, 0, 0, 1.54, 1.27, 0.119);
      box(panel, cream, 0, 0, 0.07, 1.44, 1.17, 0.063);
      box(panel, s ? "#ffc374" : "#79cfc9", 0, 0, 0.119, 1.29, 1.014, 0.054);
      ball(panel, cream, 0.291, 0.212, 0.169, 0.167, 0.167, 0.035);
      for (const side of [-1, 1])
        part(
          panel,
          wedge,
          side === 1 ? vine : teal,
          side * 0.235,
          -0.486,
          0.176,
          0.764,
          side === 1 ? 0.537 : 0.732,
          0.4,
        );
    }
    box(panel, gold, 0, 0.618, 0.152, 0.299, 0.174, 0.092);
  });
  // A wax-sealed envelope. A real campaign name or the showcase destination is printed on the insert.
  const post = group(desk, 0, 1.175, 0.064);
  post.rotation.x = -0.234;
  const insert = group(post, 0, 0.879, 0);
  box(insert, cream, 0, 0.068, 0, 1.918, 1.221, 0.073);
  for (const s of [-1, 1])
    box(insert, teal, s * 0.873, 0.09, 0.046, 0.026, 1, 0.022);
  const sheet =
    typeof document === "undefined" ? null : document.createElement("canvas");
  let texture: T.CanvasTexture | undefined,
    card: T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial> | undefined;
  if (sheet) {
    sheet.width = 720;
    sheet.height = 256;
    texture = new T.CanvasTexture(sheet);
    texture.colorSpace = T.SRGBColorSpace;
    card = new T.Mesh(
      new T.PlaneGeometry(1.711, 0.607),
      new T.MeshBasicMaterial({ map: texture, transparent: true }),
    );
    card.position.set(0, 0.334, 0.058);
    insert.add(card);
  }
  let caption = "";
  function title(text: string) {
    const next = text.trim() || "Showcase";
    if (next === caption) return;
    caption = next;
    const c = sheet?.getContext("2d");
    if (!c || !texture) return;
    c.clearRect(0, 0, 720, 256);
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = ink;
    const rows: string[] = [];
    let line = "";
    c.font = "bold 78px Georgia, serif";
    for (const letter of Array.from(next)) {
      if (c.measureText(line + letter).width > 662) {
        const gap = line.lastIndexOf(" ");
        const n = gap > 4 ? gap : line.length;
        rows.push(line.slice(0, n));
        line = line.slice(n).trimStart();
        if (rows.length === 2) break;
      }
      line += letter;
    }
    if (rows.length === 2)
      rows[1] = Array.from(rows[1]).slice(0, -1).join("") + "…";
    else rows.push(line);
    rows.forEach((row, i) =>
      c.fillText(row.trim(), 360, rows.length === 1 ? 127 : 78 + i * 93, 680),
    );
    texture.needsUpdate = true;
  }
  title("");
  box(post, "#ffb456", 0, 0.465, 0.111, 2.091, 0.989, 0.105);
  part(post, wedge, cream, 0, 0.931, 0.187, 2, 0.594, 0.481, 0, 0, Math.PI);
  for (const s of [-1, 1])
    box(
      post,
      "#bc7333",
      s * 0.693,
      0.233,
      0.196,
      0.683,
      0.027,
      0.033,
      0,
      0,
      -s * 0.546,
    );
  const seal = group(post, 0, 0.439, 0.208);
  for (let j = 0; j < 10; j++)
    ball(
      seal,
      rose,
      0.177 * Math.cos((j * tau) / 10),
      0.177 * Math.sin((j * tau) / 10),
      0,
      0.079,
      0.079,
      0.058,
    );
  ball(seal, rose, 0, 0, 0.019, 0.215, 0.217, 0.07);
  box(seal, gold, 0, 0, 0.103, 0.166, 0.166, 0.024, 0, 0, 0.785);
  // Small field tools on the counter and under the notice board.
  for (const s of [-1, 1]) {
    box(board, wood, s * 1.349, 1.571, 0.107, 0.166, 1.03, 0.245);
    box(board, gold, s * 1.349, 1.36, 0.107, 0.183, 0.077, 0.257);
    box(board, wood, s * 0.678, 0.519, 0.628, 1.221, 0.483, 0.07);
    box(board, "#e18748", s * 0.678, 0.519, 0.664, 1.132, 0.392, 0.069);
    ball(board, gold, s * 0.678, 0.519, 0.727, 0.079);
  }
  for (let i = 0; i < 3; i++) {
    box(
      board,
      [teal, cream, coral][i],
      -0.87,
      1.211 + i * 0.119,
      0.342,
      0.704,
      0.112,
      0.442,
      0,
      i * 0.172,
    );
    box(
      board,
      cream,
      -0.87,
      1.211 + i * 0.119,
      0.565,
      0.623,
      0.054,
      0.013,
      0,
      i * 0.172,
    );
  }
  cylinder(board, teal, 0.99, 1.318, 0.393, 0.183, 0.359);
  cylinder(board, gold, 0.99, 1.497, 0.393, 0.195, 0.053);
  for (let j = -1; j <= 1; j++)
    box(
      board,
      [ink, coral, cream][j + 1],
      0.99 + j * 0.112,
      1.612,
      0.393,
      0.064,
      0.49,
      0.063,
      0,
      0,
      -j * 0.31,
    );
  const route = Array.from({ length: 9 }, () => {
    const g = group(floor);
    for (const s of [-1, 1])
      ball(g, "#f3cf77", s * 0.042, 0.021, 0.061, 0.033, 0.017, 0.042);
    ball(g, cream, 0, 0.014, -0.012, 0.069, 0.019, 0.067);
    g.visible = false;
    return g;
  });
  function shadeAt(g: T.Group, w: number) {
    k.shade(g, 0, 0.012, 0, w, 2.36);
  }
  let selected = -1,
    last = 0,
    phase = 0, previous = 0, lift = 0, unfold = 0;
  const from = new T.Vector3(),
    target = new T.Vector3();
  function point(i: number, t: number) {
    selected = i;
    last = t;
    from.copy(host.actor.position);
    const spot = places[i].position;
    target.set(
      i === 1 ? -0.863 : spot.x * 0.618,
      0.091,
      i === 1 ? (compact ? -0.133 : 0.81) : 2.334,
    );
  }
  function update(t: number, hover: number, still: boolean, open: boolean) {
    floor.visible = open;
    if (!open) {
      selected = -1;
      return;
    }
    const focus = hover >= 0 ? hover : selected;
    const age = Math.max(0, t - last);
    const u = still ? 1 : T.MathUtils.smootherstep(age, 0, 1.43);
    const turn = focus === 0 ? 1.09 : focus === 2 ? -1.09 : 0;
    const dt = Math.max(0, Math.min(0.08, t - previous));
    previous = t;
    const blend = still ? 1 : 1 - Math.exp(-10 * dt);
    phase += (turn - phase) * blend;
    lift += (Number(focus === 0) - lift) * blend;
    unfold += (Number(focus === 2) - unfold) * blend;
    insert.rotation.z = -0.065 * unfold;
    needle.rotation.y = phase + (still ? 0 : 0.052 * Math.sin(2.11 * t));
    fan.rotation.y = still ? 0 : 0.127 * Math.sin(t * 1.2);
    fan.position.y =
      0.821 +
      0.26 * lift +
      (still ? 0 : 0.042 * Math.sin(2.3 * t));
    insert.position.y = 0.879 + 0.33 * unfold;
    seal.rotation.z = still ? 0 : 0.117 * Math.sin(t * 2.4);
    route.forEach((g, i) => {
      const v = (i + 1) / 10;
      g.visible = selected >= 0 && v < u + 0.21;
      if (g.visible) {
        g.position.set(
          target.x * v,
          0.085,
          T.MathUtils.lerp(z - 1.01, target.z, v),
        );
        g.rotation.y = Math.atan2(-target.x, z - 1.01 - target.z);
      }
    });
    if (selected < 0) return;
    const a = host.actor;
    a.position.lerpVectors(from, target, u);
    a.position.y += still ? 0 : 0.149 * Math.abs(Math.sin(Math.PI * u * 5));
    a.rotation.y =
      u < 0.94
        ? Math.atan2(target.x - from.x, target.z - from.z)
        : -0.44 * Math.sign(target.x);
    host.walk(u < 0.94);
    host.signal(u >= 0.94 ? Math.sign(target.x) : 0);
    host.emote(u < 0.94 ? "curious" : "happy");
  }
  return {
    compass,
    fan,
    insert,
    title,
    point,
    update,
    get selected() {
      return selected;
    },
    get caption() {
      return caption;
    },
    hit(ray: T.Raycaster) {
      return (
        floor.visible &&
        (ray.intersectObject(compass, true).length > 0 ||
          ray.intersectObject(host.actor, true).length > 0)
      );
    },
    dispose() {
      texture?.dispose();
      card?.geometry.dispose();
      card?.material.dispose();
    },
  };
}
