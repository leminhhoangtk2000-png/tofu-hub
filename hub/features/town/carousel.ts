import * as T from "three";
import { workshop, cream, wood, gold, teal, coral } from "./workshop";
import { costume } from "./cast";
import type { Exhibition } from "../gallery/exhibitions";

export type CarouselFeed = {
  kind: "carousel";
  palette: Exhibition["palette"];
  prints: { id: string; image: string }[];
  index: number;
  zoom: boolean;
  turn: (dir: number) => void;
  toggle: () => void;
};
const tau = 2 * Math.PI;
function canopy(radius: number, color: string) {
  const points: number[] = [],
    colors: number[] = [],
    indices: number[] = [];
  for (let l = 0; l < 16; l++) {
    const ink = new T.Color(l % 2 ? cream : color);
    const offset = points.length / 3;
    for (let j = 0; j <= 8; j++) {
      const a = (tau * (l + j / 8)) / 16;
      for (const [i, [r, y]] of [
        [0.02, 0.846],
        [0.38, 0.632],
        [0.76, 0.302],
        [1, 0],
        [1, -0.056 - 0.138 * Math.sin((j * Math.PI) / 8)],
      ].entries()) {
        points.push(Math.sin(a) * r * radius, y, Math.cos(a) * r * radius);
        colors.push(ink.r, ink.g, ink.b);
        const b = offset + j * 5 + i;
        if (i && j) indices.push(b - 6, b - 1, b, b - 6, b, b - 5);
      }
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return new T.Mesh(
    g,
    new T.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.81,
      side: T.DoubleSide,
    }),
  );
}
export function carousel(f: CarouselFeed) {
  const k = workshop(),
    { root, group, ball, cylinder, box, part, ring, companion, shade } = k;
  const [cloth, base, bulb] = {
    meadow: ["#35b49e", "#226458", "#ffdfad"],
    twilight: ["#8672cb", "#44336d", "#c7beff"],
    peach: ["#fa926d", "#aa4342", "#ffd0a6"],
  }[f.palette];
  const count = f.prints.length,
    arc = tau / count,
    r = Math.max(1.06, 1.23 / Math.tan(Math.PI / Math.max(3, count))),
    outer = Math.hypot(r, 1.18) + 0.17;
  root.position.set(0, 0.12, 1.23);
  const wheel = group(root);
  shade(root, 0, 0.005, 0, outer * 2.4, outer * 2.42);
  cylinder(root, wood, 0, 0.154, 0, outer + 0.092, 0.31);
  cylinder(root, gold, 0, 0.319, 0, outer + 0.122, 0.058);
  cylinder(wheel, base, 0, 0.458, 0, outer, 0.228);
  cylinder(wheel, cloth, 0, 0.59, 0, outer + 0.04, 0.066);
  cylinder(wheel, cream, 0, 0.642, 0, outer, 0.044);
  cylinder(wheel, wood, 0, 2.04, 0, 0.183, 2.96);
  for (let i = 0; i < 40; i++) {
    const a = (i * tau) / 40;
    ball(
      wheel,
      i % 2 ? gold : cream,
      outer * Math.sin(a),
      0.462,
      outer * Math.cos(a),
      0.046,
    );
  }
  const roof = canopy(outer + 0.123, cloth);
  roof.position.y = 3.389;
  wheel.add(roof);
  const finial = group(wheel, 0, 4.26, 0);
  ball(finial, gold, 0, 0, 0, 0.158);
  cylinder(finial, gold, 0, 0.292, 0, 0.038, 0.55);
  box(finial, coral, 0.23, 0.438, 0, 0.463, 0.24, 0.049);
  ball(finial, cream, 0.224, 0.446, 0.032, 0.066, 0.066, 0.017);
  for (let i = 0; i < 16; i++) {
    const a = (tau * i) / 16,
      x = Math.sin(a) * outer,
      z = Math.cos(a) * outer;
    ball(wheel, gold, x, 3.27, z, 0.073);
    ball(wheel, "#fff4b1", x, 3.195, z, 0.068, 0.096, 0.068);
  }
  let gone = false;
  const frames = f.prints.map(({ image, id }, i) => {
    const spoke = group(wheel);
    spoke.rotation.y = arc * i;
    const g = group(spoke, 0, 1.924, r);
    for (const s of [-1, 1]) {
      cylinder(spoke, gold, s * 0.78, 2.995, r, 0.021, 0.826);
      cylinder(spoke, wood, s * 0.78, 0.827, r, 0.041, 0.372);
    }
    box(g, wood, 0, 0, 0, 2.34, 1.99, 0.122);
    box(g, gold, 0, 0, 0.062, 2.238, 1.902, 0.038);
    box(g, cream, 0, 0, 0.086, 2.171, 1.837, 0.027);
    box(g, base, 0, 0, -0.068, 2.193, 1.898, 0.033);
    for (const s of [-1, 1])
      for (const d of [-1, 1])
        ball(g, gold, s * 1.113, d * 0.931, 0.099, 0.036);
    const print = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ toneMapped: false }),
    );
    print.position.z = 0.108;
    print.visible = false;
    g.add(print);
    if (typeof document !== "undefined") {
      const texture = new T.TextureLoader().load(image, (t) => {
        if (gone) return;
        const aspect = t.image.width / t.image.height;
        print.scale.set(
          Math.min(2.059, aspect * 1.725),
          Math.min(1.725, 2.059 / aspect),
          1,
        );
        print.visible = true;
      });
      texture.colorSpace = T.SRGBColorSpace;
      print.material.map = texture;
    }
    return { id, g, print };
  });
  const hosts = ["Sprout", "Frost"].map((shell, i) => {
    const s = i ? 1 : -1;
    const stand = group(root, s * 1.618, 0.048, r + 0.534);
    cylinder(stand, base, 0, 0.122, 0, 0.559, 0.25);
    cylinder(stand, gold, 0, 0.251, 0, 0.571, 0.056);
    cylinder(stand, cloth, 0, 0.309, 0, 0.536, 0.066);
    const pet = companion(stand, costume(shell).color, 0.726, i * 0.664, shell);
    pet.actor.position.y = 0.344;
    shade(stand, 0, 0.347, 0, 0.91, 0.77);
    return { pet, s, stand };
  });
  const lamp = new T.PointLight(bulb, 5.4, 6.2, 1.6);
  lamp.position.set(0, 3.2, r + 2.085);
  root.add(lamp);
  k.finish();
  let pos = f.index,
    from = -arc * pos,
    to = from,
    began = -10,
    zoom = 0,
    at = -10,
    inspect = false,
    start = 0,
    hello = -1,
    greeted = -10,
    offset = 0,
    dragging = false;
  function update(next: CarouselFeed, t: number, still: boolean) {
    if (pos !== next.index) {
      const step = T.MathUtils.euclideanModulo(next.index - pos, count);
      // With two prints left, both paths are equally short. Follow the drag.
      const backward = step > count / 2 || (step === count / 2 && offset > 0);
      from = wheel.rotation.y;
      dragging = false;
      offset = 0;
      to -= arc * (backward ? step - count : step);
      pos = next.index;
      began = t;
    }
    if (next.zoom !== inspect) {
      inspect = next.zoom;
      at = t;
      start = zoom;
    }
    const u = still ? 1 : T.MathUtils.smootherstep(t - began, 0, 0.81);
    if (!dragging) offset *= 0.72;
    wheel.rotation.y =
      T.MathUtils.lerp(from, to, u) +
      (still ? 0 : offset) +
      0.046 * Math.sin(Math.PI * 2 * u);
    finial.rotation.y =
      -wheel.rotation.y + (still ? 0 : 0.12 * Math.sin(t * 2));
    zoom = T.MathUtils.lerp(
      start,
      inspect ? 1 : 0,
      still ? 1 : T.MathUtils.smootherstep(t - at, 0, 0.46),
    );
    frames.forEach(({ g }, i) => {
      const lift = i === pos ? zoom : 0;
      g.position.z = r + lift * 0.84;
      g.rotation.x = lift * -0.014;
      g.rotation.z = (i === pos ? 1 : -1) * Math.sin(2 * Math.PI * u) * 0.032;
    });
    hosts.forEach(({ pet, s }, i) => {
      const wave = still
        ? 0
        : Math.sin(
            Math.PI *
              T.MathUtils.smootherstep(
                t - greeted - (hello === i ? 0 : 0.37),
                0,
                0.94,
              ),
          );
      const bounce = still
        ? 0
        : Math.sin(
            Math.PI * T.MathUtils.smootherstep(t - began - i * 0.21, 0, 0.75),
          );
      pet.actor.position.y = 0.344 + 0.136 * bounce + 0.189 * wave;
      pet.actor.rotation.y = -s * (0.71 - 0.59 * wave + 0.24 * bounce);
      pet.actor.rotation.z = s * (0.114 * wave + 0.17 * bounce);
      pet.signal(wave > 0.08 ? s : bounce > 0.15 ? -s : 0);
      pet.emote(wave > 0.12 || bounce > 0.1 ? "happy" : "curious");
    });
    k.moves.forEach((fn) => fn(still ? 1 : t));
  }
  return {
    root,
    frames,
    hosts,
    wheel,
    r,
    outer,
    update,
    drag(fraction: number) {
      if (count < 2) return;
      dragging = true;
      offset = arc * T.MathUtils.clamp(fraction * 1.88, -0.89, 0.89);
    },
    release() {
      dragging = false;
    },
    get zoom() {
      return zoom;
    },
    hit(ray: T.Raycaster, next: CarouselFeed, t: number) {
      if (next.zoom) {
        next.toggle();
        return;
      }
      const guest = hosts.findIndex(
        (h) => ray.intersectObject(h.stand, true).length,
      );
      if (guest >= 0) {
        hello = guest;
        greeted = t;
        return;
      }
      const obj = ray.intersectObjects(
        frames.map((x) => x.g),
        true,
      )[0]?.object;
      const index = frames.findIndex((x) => obj && x.g.getObjectById(obj.id));
      if (index === pos) next.toggle();
      else if (index >= 0) next.turn(index - pos);
      else if (ray.intersectObject(wheel, true).length) next.turn(1);
    },
    dispose() {
      gone = true;
      root.removeFromParent();
      for (const { print } of frames) {
        print.material.map?.dispose();
        print.material.dispose();
        print.geometry.dispose();
      }
      roof.geometry.dispose();
      roof.material.dispose();
      k.dispose();
    },
  };
}
