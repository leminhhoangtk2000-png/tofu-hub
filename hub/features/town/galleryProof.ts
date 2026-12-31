import * as T from "three";
import { cream, gold, type workshop } from "./workshop";

type Print = T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>;

// A temporary contact print. Both meshes borrow the same image and GPU resources.
// Nothing is copied into the player's collection or persisted between rooms.
export function galleryProof(
  k: ReturnType<typeof workshop>,
  stage: T.Group,
  z: number,
) {
  const { group, box, ball } = k;
  const card = group(stage);
  box(card, "#244e4c", 0, 0, 0, 1.25, 1.04, 0.09);
  box(card, gold, 0, 0, 0.049, 1.2, 0.99, 0.027);
  box(card, cream, 0, 0, 0.068, 1.145, 0.93, 0.024);
  for (const side of [-1, 1]) {
    box(card, "#ac5734", side * 0.608, 0, 0, 0.12, 0.24, 0.104);
    ball(card, gold, side * 0.607, 0, 0.056, 0.036);
    for (const edge of [-1, 1])
      box(
        card,
        gold,
        side * 0.528,
        edge * 0.409,
        0.094,
        0.136,
        0.032,
        0.018,
        0,
        0,
        -side * edge * 0.78,
      );
  }
  const sparks = [-1, 1].map((side) => {
    const star = group(card, side * 0.66, 0.55, 0);
    ball(star, gold, 0, 0, 0, 0.053, 0.168, 0.04);
    ball(star, cream, 0, 0, 0, 0.117, 0.049, 0.04);
    return star;
  });
  card.visible = false;
  let remembered: { id: string; url: string } | undefined;
  let photo: Print | undefined;
  let slot = -1;
  let began = 0;
  function clear() {
    if (photo) card.remove(photo);
    photo = undefined;
    card.visible = false;
    remembered = undefined;
    slot = -1;
  }
  function remember(id: string, url: string) {
    if (remembered?.id === id && remembered.url === url) return;
    clear();
    if (id && url) remembered = { id, url };
  }
  function validate(ids: string[], urls: string[]) {
    if (!remembered) return -1;
    const i = ids.indexOf(remembered.id);
    if (i < 0 || urls[i] !== remembered.url) {
      clear();
      return -1;
    }
    slot = i;
    return i;
  }
  function display(source: Print | undefined, t: number) {
    if (slot < 0 || !source?.material.map?.image?.width) return;
    if (photo) return;
    photo = new T.Mesh(source.geometry, source.material);
    const size = source.geometry.parameters;
    const w = size.width * source.scale.x,
      h = size.height * source.scale.y;
    const fit = Math.min(1.015 / w, 0.804 / h);
    photo.scale.set(source.scale.x * fit, source.scale.y * fit, 1);
    photo.position.z = 0.089;
    card.add(photo);
    began = t;
    card.visible = true;
  }
  function pose(t: number, still: boolean) {
    if (!photo) return -1;
    const age = still ? 3 : Math.max(0, t - began);
    const ease = T.MathUtils.smootherstep;
    const raise = ease(age, 0.18, 0.94);
    const present = ease(age, 0.88, 1.42);
    const bob = still ? 0 : Math.sin(age * 2.1) * 0.018;
    card.position.set(
      -0.31 * (1 - raise),
      0.22 + 0.67 * raise + 0.13 * Math.sin(raise * Math.PI) + bob,
      z + 0.42 + 0.21 * present,
    );
    card.rotation.set(
      -1.25 + 0.99 * raise,
      0.68 * (1 - present),
      -0.29 * (1 - raise) + bob,
    );
    card.scale.setScalar(0.001 + 0.999 * ease(age, 0.14, 0.65));
    sparks.forEach((star, i) => {
      const u = (age - 1.16 - i * 0.16) / 0.56;
      star.visible = u > 0 && u < 1;
      if (!star.visible) return;
      star.rotation.z = u * 0.89;
      star.position.y = 0.44 + 0.36 * u;
      star.scale.setScalar(Math.sin(Math.PI * u));
    });
    return age;
  }
  return {
    card,
    remember,
    validate,
    display,
    pose,
    clear,
    get selection() {
      return remembered;
    },
    get ready() {
      return card.visible && card.scale.x > 0.7 ? slot : -1;
    },
    get pending() {
      return !!remembered && !photo;
    },
    pick(ray: T.Raycaster) {
      return card.visible &&
        card.scale.x > 0.7 &&
        ray.intersectObject(card, true).length
        ? slot
        : -1;
    },
  };
}
