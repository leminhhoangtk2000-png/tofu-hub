import * as T from "three";
import { workshop, cream, teal, coral, gold, wood } from "./workshop";
import { costume } from "./cast";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const ease = (t: number, start: number, end: number) =>
  T.MathUtils.smootherstep(t, start, end);
export function onExhibitRug(x: number, z: number, X: number, Z: number) {
  return (
    Math.hypot((x + X + (X < 3 ? 0.53 : 0.02)) / 2.23, (z - Z - 3.8) / 1.45) < 1
  );
}
export function hanging(k: Kit, pets: Pet[], X: number, Z: number) {
  const { root, group, box, ball, cylinder, part, ring, shade } = k;
  const site = group(root, -X - (X < 3 ? 0.53 : 0.02), 0, Z + 3.39);
  site.visible = false;
  const stand = group(site);
  const frame = group(site);
  const picture = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({ toneMapped: false }),
  );
  picture.position.z = 0.084;
  picture.visible = false;
  frame.add(picture);
  const glass = group(frame);
  box(frame, wood, 0, 0, 0, 1.81, 1.42, 0.114);
  box(frame, "#713d23", 0, 0, 0.04, 1.731, 1.342, 0.083);
  box(frame, cream, 0, 0, 0.067, 1.622, 1.23, 0.026);
  box(glass, "#83caca", 0, 0, 0.083, 1.465, 1.07, 0.005);
  for (let i = 0; i < 3; i++)
    box(
      glass,
      "#d6fff1",
      -0.39 + i * 0.33,
      0.09,
      0.091,
      0.083,
      0.84,
      0.009,
      0,
      0,
      -0.45,
    );
  for (const s of [-1, 1]) {
    box(frame, gold, s * 0.821, 0, 0.09, 0.031, 1.293, 0.03);
    box(frame, gold, 0, s * 0.63, 0.09, 1.671, 0.029, 0.03);
    for (const r of [-1, 1])
      ball(frame, gold, s * 0.84, r * 0.644, 0.12, 0.046, 0.046, 0.023);
    box(
      stand,
      wood,
      0.628 * s,
      0.92,
      -0.23,
      0.106,
      1.92,
      0.118,
      0,
      0,
      -s * 0.1,
    );
    box(
      stand,
      wood,
      0.628 * s,
      0.906,
      -0.531,
      0.101,
      1.891,
      0.118,
      0.321,
      0,
      -s * 0.1,
    );
    cylinder(stand, gold, s * 0.71, 1.87, -0.23, 0.088, 0.106);
    shade(stand, s * 0.6, 0.065, -0.24, 0.63, 0.82);
  }
  for (let i = 0; i < 5; i++)
    box(
      stand,
      i === 4 ? teal : "#e59853",
      0,
      0.219 + i * 0.355,
      -0.224,
      1.17 + i * 0.086,
      0.089,
      0.119,
    );
  box(stand, teal, 0, 0.92, -0.09, 1.759, 0.085, 0.323);
  const shelf = group(site, -1.63, 0.065, -0.716);
  cylinder(shelf, teal, 0, 0.238, 0, 0.21, 0.37);
  cylinder(shelf, gold, 0, 0.431, 0, 0.222, 0.043);
  cylinder(shelf, "#663e28", 0, 0.458, 0, 0.18, 0.014);
  const brushes: T.Group[] = [];
  for (const s of [-1, 1]) {
    const brush = group(shelf, s * 0.09, 0.632, 0);
    brush.rotation.z = -0.25 * s;
    brushes.push(brush);
    cylinder(brush, wood, 0, 0, 0, 0.025, 0.59);
    cylinder(brush, gold, 0, 0.262, 0, 0.051, 0.115);
    ball(brush, s === 1 ? coral : cream, 0, 0.382, 0, 0.061, 0.115, 0.065);
  }
  for (const side of [-1, 1]) {
    const block = group(site, side * 1.18, 0.142, 0.47);
    box(block, wood, 0, 0.111, 0, 0.711, 0.267, 0.72);
    box(block, teal, 0, 0.241, 0, 0.756, 0.048, 0.757);
    for (const x of [-0.27, 0.27]) ball(block, gold, x, 0.114, 0.365, 0.038);
  }
  const rug = group(site, 0, 0.044, 0.41);
  cylinder(rug, "#904832", 0, 0, 0, 1.949, 0.047);
  cylinder(rug, "#df8760", 0, 0.025, 0, 1.906, 0.023);
  part(rug, ring, cream, 0, 0.041, 0, 1.81, 1.81, 0.128, Math.PI / 2);
  // Stitched hem and a tiny pair of paw prints woven into the front of the mat.
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    box(
      rug,
      i % 4 ? "#ffda99" : "#fff1cd",
      1.68 * Math.sin(a),
      0.042,
      1.68 * Math.cos(a),
      0.115,
      0.014,
      0.036,
      0,
      a,
    );
  }
  for (const side of [-1, 1]) {
    const x = side * 0.245,
      z = 1.12 + side * 0.097;
    ball(rug, "#ac523b", x, 0.04, z, 0.139, 0.012, 0.133);
    for (const j of [-1, 0, 1])
      ball(
        rug,
        "#ac523b",
        x + j * 0.122,
        0.04,
        z - 0.22 + Math.abs(j) * 0.06,
        0.049,
        0.012,
        0.073,
      );
  }
  rug.scale.z = 0.62;
  const cloth = group(frame);
  box(cloth, teal, 0, 0, 0, 0.371, 0.33, 0.045);
  box(cloth, cream, 0.093, 0, 0.023, 0.038, 0.32, 0.01);
  cloth.rotation.z = 0.27;
  const glints = Array.from({ length: 8 }, (_, i) => {
    const g = group(site);
    for (const angle of [0, Math.PI / 2])
      box(g, i % 2 ? gold : cream, 0, 0, 0, 0.049, 0.213, 0.043, 0, 0, angle);
    g.rotation.x = -0.55;
    return g;
  });
  const grips = pets.slice(0, 2).map((p, i) => {
    const palm = group(site);
    ball(
      palm,
      costume(p.actor.userData.shell).color,
      0,
      0,
      0,
      0.134,
      0.159,
      0.147,
    );
    return { p, palm, s: i ? 1 : -1 };
  });
  const target = new T.Vector3();
  let url = "",
    id = "",
    seen = "",
    began = 0,
    switched = -Infinity,
    carrying = false,
    active = false,
    hello = -1,
    until = 0,
    still = false;
  function clear() {
    const m = picture.material;
    m.map?.dispose();
    m.map = null;
    picture.visible = false;
    glass.visible = true;
  }
  function setArt(nextId: string, nextUrl: string) {
    if (id === nextId && nextUrl === url) return;
    clear();
    id = nextId;
    url = nextUrl;
    if (!active) {
      site.visible = false;
      return;
    }
    load();
  }
  function load() {
    if (picture.material.map || !url || !id || typeof document === "undefined")
      return;
    const m = picture.material;
    const tex = new T.TextureLoader().load(
      url,
      () => {
        if (m.map !== tex) return;
        const a = tex.image.width / tex.image.height;
        picture.scale.set(
          Math.min(1.478, 1.08 * a),
          Math.min(1.08, 1.478 / a),
          1,
        );
        picture.userData.ready = true;
        if (!active && site.visible) {
          picture.visible = true;
          glass.visible = false;
        }
      },
      undefined,
      () => {
        if (m.map === tex) clear();
      },
    );
    picture.userData.ready = false;
    tex.colorSpace = T.SRGBColorSpace;
    m.map = tex;
    m.needsUpdate = true;
  }
  function reset() {
    if (!active) return;
    seen = id || "empty";
    active = false;
    site.visible = !!id;
    site.scale.setScalar(0.54);
    switched = -Infinity;
    stand.scale.y = 1;
    brushes.forEach((b, i) => {
      b.rotation.z = i ? -0.25 : 0.25;
      b.position.y = 0.632;
    });
    shelf.scale.setScalar(1);
    frame.position.set(0, 1.62, 0.177);
    frame.rotation.set(-0.617, 0, 0);
    picture.visible = !!picture.material.map && !!picture.userData.ready;
    picture.material.color.setScalar(1);
    glass.visible = !picture.visible;
    cloth.visible = false;
    for (const g of glints) g.visible = false;
    for (const g of grips) g.palm.visible = false;
    hello = -1;
    for (const { p } of grips) {
      p.paws.visible = true;
      for (const paw of p.paws.children) paw.visible = true;
      p.actor.rotation.z = 0;
    }
  }
  function begin(t: number, reduced: boolean) {
    active = true;
    carrying = !!id;
    site.scale.setScalar(1);
    load();
    still = reduced;
    began = seen === (id || "empty") ? t - 6 : t;
    site.visible = true;
  }
  function update(t: number, hearts: T.Group[]) {
    if (!active) return;
    const u = still ? 6 : Math.max(0, t - began);
    const encore = still ? 0 : Math.max(0, until - t);
    const answer = hello >= 0 && encore > 0.05 && encore < 1.18;
    const lift = ease(u, 1.15, 2.59);
    const skew =
      0.163 * (1 - ease(u, 2.71, 3.35)) -
      0.023 * Math.sin(Math.PI * ease(u, 3.28, 3.61));
    const slide = carrying ? ease(u, 0, 1.19) : 1;
    const approach = 1 - slide;
    const climb = carrying ? ease(u, 0.52, 0.89) : 1;
    const bounce = Math.sin(Math.PI * ease(u, 0.53, 1.12));
    // The easel unfolds behind the carried frame once the pair clears the mat.
    stand.scale.y = carrying ? 0.025 + 0.975 * ease(u, 0.93, 1.74) : 1;
    shelf.scale.setScalar(carrying ? ease(u, 0.65, 1.08) : 1);
    if (!still && t - switched < 1.2) {
      brushes.forEach((b, i) => {
        const dt = Math.max(0, t - switched - 0.08 * i);
        const flick = Math.exp(-5 * dt) * Math.sin(17 * dt);
        b.rotation.z = (i ? -1 : 1) * (0.25 + 0.43 * flick);
        b.position.y = 0.632 + 0.29 * Math.max(0, flick);
      });
    }
    const celebrate = Math.sin(Math.PI * ease(u, 3.54, 4.97));
    const touch = Math.sin(Math.PI * ease(u, 3.78, 4.69));
    const release = ease(u, 3.21, 3.64);
    const ready = !!id && !!picture.material.map && picture.userData.ready;
    const reveal = ease(u, 3.29, 3.67);
    picture.visible = !!ready && reveal > 0;
    glass.visible = !picture.visible;
    if (picture.visible) picture.material.color.setScalar(0.56 + 0.44 * reveal);
    frame.position.set(
      (X < 3 ? 0.135 : 0.02) * approach,
      0.911 + 0.709 * lift + 0.077 * bounce,
      0.177 + 0.371 * (1 - lift) - 1.74 * approach,
    );
    frame.rotation.set(-0.51 - 0.107 * lift, 0, skew);
    cloth.visible = !id && u < 3.55;
    cloth.position.set(0.475 * Math.sin(u * 5), 0.255 * Math.cos(u * 3), 0.128);
    frame.updateMatrix();
    for (const [i, { p, palm, s }] of grips.entries()) {
      const a = p.actor;
      const greeting = hello === i && t < until;
      const answering = hello !== i && answer;
      const reaction =
        (greeting || answering) && !still
          ? Math.sin(Math.PI * ease(1.56 - encore, answering ? 0.38 : 0, 1.56))
          : 0;
      const come = carrying ? ease(u, i * 0.05, 1.17) : 1;
      const step = 1.231 + 0.126 * (1 - lift) - 0.671 * celebrate;
      const hop =
        0.105 * Math.abs(Math.sin(come * 3 * Math.PI)) +
        0.177 * touch +
        reaction *
          (i ? 0.24 : 0.125) *
          Math.abs(Math.sin(encore * (i ? 6.1 : 3.6)));
      a.position.set(
        site.position.x + s * step + frame.position.x,
        0.087 + 0.321 * climb + hop + 0.092 * bounce - 0.206 * celebrate,
        site.position.z + 0.52 - 1.74 * (1 - come) + celebrate * 0.696,
      );
      a.rotation.y =
        -s * (0.46 + 0.53 * celebrate + (answering ? 0.57 : -0.46) * reaction);
      a.rotation.z = s * skew * 0.91 * (1 - release);
      p.walk((come > 0 && come < 1) || (celebrate > 0 && celebrate < 0.8));
      p.signal(u >= 4.97 && reaction > 0.2 ? s : 0);
      p.emote(greeting || u > 3.3 ? "happy" : "curious");
      a.userData.action = greeting
        ? "hello"
        : answering
          ? "reply"
          : u < 1.2
            ? "carry"
            : u < 2.7
              ? "lift"
              : u < 3.4
                ? "level"
                : u < 4.96
                  ? "high five"
                  : "admire";
      palm.visible = release < 1 || celebrate >= 0.01;
      // Preserve the free paw while the inner paw follows the frame.
      p.paws.children[1 - i].visible = !palm.visible;
      target.set(s * 0.832, -0.472, 0.13).applyMatrix4(frame.matrix);
      if (!id && !i) target.copy(cloth.position).applyMatrix4(frame.matrix);
      palm.position.set(
        s * (step - 0.43),
        0.844 + hop + 0.214 * touch,
        0.655 + celebrate * 0.654,
      );
      palm.position.x *= 1 - touch;
      palm.position.x += s * 0.106 * touch;
      palm.position.lerp(target, 1 - release);
      const heart = hearts[i];
      heart.visible = greeting || answering || celebrate > 0.58;
      heart.position.copy(a.position);
      heart.position.y += 1.547 + celebrate * 0.095;
    }
    glints.forEach((star, i) => {
      const r = ease(u, 3.33 + i * 0.037, 4.12 + i * 0.037);
      const angle = (i * Math.PI) / 4;
      star.visible = r > 0 && r < 1;
      star.scale.setScalar(Math.sin(Math.PI * r));
      star.position.set(
        (0.87 + 0.43 * r) * Math.cos(angle),
        1.75 + (0.625 + 0.395 * r) * Math.sin(angle),
        0.43,
      );
    });
  }
  return {
    site,
    shelf,
    frame,
    glass,
    picture,
    cloth,
    grips,
    brushes,
    change(nextId: string, nextUrl: string, t: number) {
      if (!active) return;
      setArt(nextId, nextUrl);
      carrying = false;
      switched = t;
      began = t - 1.15;
      hello = -1;
    },
    sync(ids: string[], urls: string[]) {
      // Never retarget a pending tap to another artist when a print disappears.
      const index = active || (id && ids.includes(id)) ? ids.indexOf(id) : 0;
      setArt(ids[index] || "", urls[index] || "");
      return id;
    },
    setArt,
    begin,
    reset,
    update,
    greet(i: number, t: number) {
      hello = i;
      until = t + 1.56;
    },
    get id() {
      return id;
    },
    dispose() {
      clear();
      picture.material.dispose();
      picture.geometry.dispose();
    },
  };
}
