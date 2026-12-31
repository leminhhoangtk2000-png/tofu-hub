import { costume } from "./cast";
import * as T from "three";
import { workshop, gold, coral, cream, teal, wood } from "./workshop";
type Kit = ReturnType<typeof workshop>;
export type Spread = {
  kind: "album";
  index: number;
  images: string[];
  key: string;
};
export function album(k: Kit, shell: string) {
  const { group, box, ball, root, ring, part } = k;
  const book = group(root, 0, 1.94, 2.45);
  const stand = group(root);
  const { shade, companion, cylinder } = k;
  stand.visible = book.visible = false;
  box(stand, wood, 0, 0.21, 2.41, 5.98, 0.35, 4.36);
  box(stand, "#edaf69", 0, 0.393, 2.41, 6.08, 0.083, 4.44);
  box(stand, "#334e52", 0, 0.444, 2.49, 5.22, 0.035, 3.52);
  shade(stand, 0, 0.477, 3.22, 2.56, 0.48);
  for (const side of [-1, 1]) {
    box(stand, wood, side * 1.739, 1.871, 0.99, 0.228, 2.936, 0.258);
    box(stand, gold, side * 1.739, 3.1, 0.99, 0.258, 0.144, 0.288);
    box(stand, wood, side * 1.74, 0.541, 3.58, 0.61, 0.182, 0.32);
  }
  box(stand, wood, 0, 3.289, 0.862, 4.6, 0.172, 1.04);
  box(stand, "#e6ad73", 0, 3.395, 0.862, 4.68, 0.079, 1.09);
  const pet = companion(stand, costume(shell).color, 0.94, 0.4, shell);
  pet.actor.position.set(0.04, 3.443, 0.865);
  shade(stand, 0.04, 3.447, 0.865, 0.78, 0.49);
  for (let j = 0; j < 3; j++) {
    const pile = group(stand, 1.476, 3.511 + j * 0.156, 0.825);
    pile.rotation.y = 0.15 * Math.sin(j * 2);
    box(pile, [teal, coral, wood][j], 0, 0, 0, 1.04, 0.16, 0.746);
    box(pile, cream, 0, 0.002, 0.036, 0.954, 0.089, 0.73);
  }
  const tea = group(stand, -1.475, 3.452, 0.86);
  cylinder(tea, cream, 0, 0.02, 0, 0.442, 0.065);
  cylinder(tea, teal, 0, 0.304, 0, 0.304, 0.501);
  cylinder(tea, cream, 0, 0.563, 0, 0.321, 0.048);
  cylinder(tea, wood, 0, 0.592, 0, 0.27, 0.014);
  part(tea, ring, teal, -0.307, 0.327, 0, 0.157, 0.156, 0.318);
  const steam = [0, 1, 2].map(() => {
    const puff = group(tea);
    ball(puff, cream, 0, 0, 0, 0.046, 0.067, 0.046);
    return puff;
  });

  book.rotation.x = -0.57;
  box(book, wood, 0, 0, -0.27, 4.8, 3.38, 0.25);
  box(book, teal, 0, 0, -0.12, 4.72, 3.28, 0.15);
  const sides = [-1, 1].map((side, i) => {
    const page = group(book, side * 1.118, 0, 0);
    page.rotation.y = side * 0.053;
    box(page, "#ce925f", 0, 0, 0.027, 2.145, 2.995, 0.19);
    box(page, cream, 0, 0, 0.116, 2.138, 2.97, 0.06);
    box(page, "#bd8e65", 0, 0.03, 0.151, 1.85, 2.3, 0.02);
    box(page, "#fff8df", 0, 0.041, 0.17, 1.83, 2.28, 0.022);
    for (const sx of [-1, 1])
      for (const sy of [-1, 1]) {
        box(
          page,
          i ? "#ef9654" : "#7cb5a7",
          sx * 0.866,
          0.04 + sy * 1.07,
          0.237,
          0.388,
          0.114,
          0.022,
          0,
          0,
          -sx * sy * 0.79,
        );
      }
    for (let j = 0; j < 11; j++)
      box(page, gold, (j - 5) * 0.18, -1.317, 0.17, 0.092, 0.016, 0.02);
    const photo = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ toneMapped: false }),
    );
    photo.position.set(0, 0.052, 0.199);
    page.add(photo);
    photo.visible = false;
    const tab = group(page, side * 1.112, 0.12, 0.028);
    box(tab, i ? coral : teal, 0, 0, 0, 0.35, 0.698, 0.092);
    for (const j of [-1, 1])
      box(
        tab,
        cream,
        side * 0.07,
        j * 0.058,
        0.062,
        0.051,
        0.17,
        0.021,
        0,
        0,
        side * j * 0.75,
      );
    return { page, photo, tab, src: "" };
  });
  for (let i = -2; i <= 2; i++)
    part(
      book,
      ring,
      gold,
      0,
      i * 0.565,
      0.189,
      0.153,
      0.139,
      0.144,
      Math.PI / 2,
    );
  const ribbon = group(book, 0.792, 1.425, 0.267);
  box(ribbon, coral, 0, 0, 0, 0.235, 0.575, 0.032);
  ball(ribbon, gold, 0, -0.147, 0.024, 0.062, 0.062, 0.015);
  const hinge = group(book, 0, 0, 0.265);
  box(hinge, cream, 1.065, 0, 0, 2.104, 2.948, 0.027);
  box(hinge, "#e5b88f", 1.065, 0, 0, 1.77, 2.139, 0.034);
  let last = "",
    before = 0,
    at = 0,
    forward = true;
  function clear() {
    for (const s of sides) {
      s.src = "";
      s.photo.visible = false;
      s.photo.material.map?.dispose();
      s.photo.material.map = null;
    }
    last = "";
  }
  return {
    book,
    stand,
    pet,
    hinge,
    sides,
    update(d: Spread | null, t: number, still: boolean) {
      stand.visible = book.visible = !!d;
      if (!d) {
        if (last) clear();
        return;
      }
      if (last !== d.key) {
        at = last ? t : -10;
        forward = before < d.index;
        before = d.index;
        last = d.key;
        sides.forEach((s, i) => {
          const src = d.images[i] || "";
          if (s.src === src) return;
          s.src = src;
          const m = s.photo;
          m.visible = false;
          m.material.map?.dispose();
          m.material.map = null;
          if (src && typeof document !== "undefined") {
            const tex = new T.TextureLoader().load(src, () => {
              if (m.material.map !== tex) return;
              const a = tex.image.width / tex.image.height;
              m.scale.set(
                Math.min(1.689, 2.074 * a),
                Math.min(2.074, 1.689 / a),
                1,
              );
              m.visible = true;
            });
            tex.colorSpace = T.SRGBColorSpace;
            m.material.map = tex;
            m.material.needsUpdate = true;
          }
        });
      }
      const u = still ? 1 : T.MathUtils.smootherstep(t - at, 0, 0.53);
      steam.forEach((puff, i) => {
        const phase = (t * 0.63 + i / 3) % 1;
        puff.visible = !still;
        puff.position.set(
          0.09 * Math.sin(phase * 6),
          0.606 + phase * 0.691,
          0.07,
        );
        puff.scale.setScalar(Math.sin(Math.PI * phase));
      });
      pet.actor.rotation.y = -0.24 + 0.48 * (forward ? u : 1 - u);
      pet.actor.rotation.x = 0.29 + 0.23 * Math.sin(u * Math.PI);
      pet.signal(u < 1 ? (forward ? -1 : 1) : 0);
      pet.emote(u < 1 ? "happy" : "curious");
      hinge.visible = u < 1;
      hinge.rotation.y = -Math.PI * (forward ? u : 1 - u);
      ribbon.rotation.z = 0.17 * Math.sin(u * Math.PI * 2);
    },
    dispose() {
      clear();
      for (const s of sides) {
        s.photo.material.dispose();
        s.photo.geometry.dispose();
      }
    },
  };
}

export function printClip(k: Kit) {
  const { root, group, box, ball } = k;
  const clip = group(root);
  clip.visible = false;
  const tag = group(clip);
  // Enamel flower clasp. Its ribbon hangs outside the paper opening.
  ball(clip, gold, 0, 0, 0, 0.112, 0.112, 0.041);
  ball(clip, "#235950", 0, 0, 0.028, 0.098, 0.098, 0.032);
  for (let i = 0; i < 5; i++) {
    const a = (i * Math.PI * 2) / 5;
    ball(
      clip,
      cream,
      0.044 * Math.sin(a),
      0.044 * Math.cos(a),
      0.059,
      0.027,
      0.027,
      0.012,
    );
  }
  ball(clip, gold, 0, 0, 0.068, 0.031);
  box(tag, coral, 0, -0.144, 0, 0.19, 0.285, 0.03);
  for (const side of [-1, 1])
    box(
      tag,
      coral,
      side * 0.046,
      -0.292,
      0,
      0.098,
      0.082,
      0.026,
      0,
      0,
      side * 0.39,
    );
  let last = false,
    at = 0;
  return {
    clip,
    update(
      mesh: T.Mesh<T.PlaneGeometry> | undefined,
      saved: boolean,
      t: number,
      still: boolean,
      panel?: T.Group,
    ) {
      clip.visible = !!mesh;
      if (!mesh) return;
      if (last !== saved) {
        last = saved;
        at = t;
      }
      clip.position.set(
        (mesh.geometry.parameters.width * 0.5 + 0.154) * (panel?.scale.x ?? 1),
        (mesh.geometry.parameters.height * 0.5 - 0.165) * (panel?.scale.y ?? 1),
        0.102,
      );
      mesh.parent.localToWorld(clip.position.add(mesh.position));
      root.worldToLocal(clip.position);
      mesh.parent.getWorldQuaternion(clip.quaternion);
      clip.quaternion.premultiply(
        root.getWorldQuaternion(new T.Quaternion()).invert(),
      );
      const u = still ? 1 : T.MathUtils.smootherstep(t - at, 0, 0.34);
      tag.scale.y = 0.12 + 0.88 * (saved ? u : 1 - u);
      clip.rotateZ(0.025 + 0.071 * Math.sin(u * Math.PI * 2));
    },
  };
}
