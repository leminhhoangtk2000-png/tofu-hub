import * as T from "three";
import { cream, gold, wood, type workshop } from "./workshop";

type Kit = ReturnType<typeof workshop>;
const jade = "#155c54",
  ink = "#472431",
  ruby = "#ac3341";
const ease = T.MathUtils.smootherstep;

// DOM buttons remain the focus, announcement and input targets. A single
// orthographic unit here is a CSS pixel. The knobs follow the same targets
// after wrapping, rotation, text resizing and changes to available actions.
export function curatorTools(k: Kit) {
  const { group, root, box, ball, part, ring } = k;
  const rig = group(root);
  rig.visible = false;
  const slots: {
    node: T.Group;
    selector: string;
    button?: HTMLElement;
    home: number;
    homeY?: number;
    hover: number;
    press: number;
    spin: number;
    direction: number;
    shaft?: T.Group;
  }[] = [];
  function slot(selector: string, home = 0, direction = 0) {
    const node = group(rig);
    node.visible = false;
    const entry: (typeof slots)[number] = {
      selector,
      node,
      home,
      hover: 0,
      press: 0,
      spin: 1,
      direction,
    };
    slots.push(entry);
    return entry;
  }

  for (const name of ["collection", "order"]) {
    const selector = '.game-dial[aria-label="' + name + '"]';
    const { node } = slot(selector);
    box(node, wood, 0, -0.05, -0.18, 1.012, 1.07, 0.28);
    box(node, gold, 0, 0, -0.075, 1, 1, 0.18);
    box(node, ink, 0, 0, 0, 0.978, 0.904, 0.11);
    box(node, cream, 0, 0, 0.078, 0.73, 0.772, 0.072);
    for (const s of [-1, 1]) {
      box(node, "#ba7854", 0, s * 0.334, 0.129, 0.58, 0.022, 0.02);
      const knob = slot(
        selector + (s === 1 ? " button:last-child" : " button:first-child"),
        0.19,
        s,
      );
      const shaft = (knob.shaft = group(knob.node));
      ball(shaft, gold, 0, 0, 0, 0.465, 0.467, 0.143);
      ball(
        shaft,
        name === "order" ? "#704052" : jade,
        0,
        0,
        0.09,
        0.417,
        0.414,
        0.125,
      );
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        ball(
          shaft,
          i % 3 === 0 ? cream : gold,
          Math.cos(a) * 0.37,
          Math.sin(a) * 0.37,
          0.16,
          0.023,
          0.023,
          0.022,
        );
      }
    }
  }
  const post = slot(".art-tools > button").node;
  box(post, wood, 0, -0.063, -0.1, 1, 1, 0.3);
  box(post, gold, 0, 0, 0, 1, 1, 0.15);
  box(post, ruby, 0, 0, 0.092, 0.924, 0.902, 0.103);
  for (const s of [-1, 1])
    ball(post, cream, s * 0.41, 0.33, 0.17, 0.022, 0.039, 0.043);

  for (const s of [-1, 1]) {
    const { node } = slot(s < 0 ? "[data-prev-art]" : "[data-next-art]", 0, s);
    ball(node, wood, 0, -0.064, 0, 0.52, 0.514, 0.18);
    ball(node, cream, 0, 0, 0.08, 0.48, 0.48, 0.15);
    part(node, ring, gold, 0, 0, 0.134, 0.454, 0.454, 0.318);
    for (const end of [-1, 1])
      ball(node, wood, 0, end * 0.338, 0.19, 0.037, 0.037, 0.039);
  }

  const shelf = slot(".art-caption", -0.37).node;
  box(shelf, wood, 0, -0.046, -0.165, 1, 1, 0.35);
  box(shelf, gold, 0, 0, -0.04, 0.996, 0.995, 0.154);
  box(shelf, "#573127", 0, 0, 0.021, 0.986, 0.937, 0.09);
  for (const s of [-1, 1])
    for (const v of [-1, 1])
      ball(shelf, gold, s * 0.478, v * 0.346, 0.1, 0.008, 0.032, 0.024);
  for (const [selector, color] of [
    ["[data-lantern]", "#34635c"],
    ["[data-zoom]", jade],
    [".pick-lens", "#2c5461"],
    ["[data-clip-art]", "#77475d"],
    ["[data-art-like]", ruby],
    ["[data-art-vote]", "#67478d"],
    ["[data-art-share]", jade],
    ["[data-read-note]", "#85512e"],
    ["[data-note-prev]", jade],
    ["[data-note-next]", jade],
    ["[data-artist-cart]", ruby],
    ["[data-back-cart]",jade],
    ["[data-note-album]", "#77475d"],
    ["[data-note-quest]", jade],
  ]) {
    const { node } = slot(selector, 0.04);
    box(node, "#381e22", 0, -0.047, 0, 1, 0.95, 0.13);
    box(node, gold, 0, 0.014, 0.045, 0.995, 0.94, 0.11);
    box(node, color, 0, 0.028, 0.109, 0.936, 0.845, 0.11);
  }
  let host: HTMLElement | null = null,
    dirty = true,
    last = 0;
  const refresh = () => {
    dirty = true;
  };
  const press = (event: Event) => {
    for (const item of slots)
      if (
        item.button &&
        item.button === (event.target as Element).closest("button,summary") &&
        !item.button.matches(":disabled")
      ) {
        item.spin = 0;
      }
  };
  const changes =
    typeof MutationObserver === "undefined"
      ? undefined
      : new MutationObserver(refresh);
  const observer =
    typeof ResizeObserver === "undefined"
      ? undefined
      : new ResizeObserver(refresh);
  function disengage() {
    observer?.disconnect();
    changes?.disconnect();
    host?.removeEventListener("click", press, true);
    host?.removeAttribute("data-fitted");
    host?.removeEventListener("scroll", refresh, true);
    for (const item of slots) {
      item.node.visible = false;
      item.button = undefined;
    }
    host = null;
    rig.visible = false;
  }
  function mount(tour: HTMLElement | null, canvas: HTMLCanvasElement) {
    if (host !== tour) {
      disengage();
      if (!tour) return;
      host = tour;
      host.setAttribute("data-fitted", "");
      host.addEventListener("scroll", refresh, true);
      host.addEventListener("click", press, true);
      changes?.observe(host, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["aria-pressed", "open"],
      });
      observer?.observe(canvas);
      dirty = true;
    }
    if (!host || !dirty) return;
    dirty = false;
    const bounds = canvas.getBoundingClientRect();
    const caption = host.querySelector<HTMLElement>(".art-caption");
    const clip =
      caption && caption.scrollHeight > caption.clientHeight + 1
        ? caption.getBoundingClientRect()
        : null;
    for (const item of slots) {
      const el = host.querySelector<HTMLElement>(item.selector);
      if (item.button && item.button !== el) observer?.unobserve(item.button);
      item.button = el ?? undefined;
      item.node.visible = false;
      // A closed details element can retain stale descendant bounds in Chrome.
      if (!el || (el.closest("details:not([open])") && !el.matches("summary")))
        continue;
      observer?.observe(el);
      const r = el.getBoundingClientRect();
      if (
        !r.width ||
        !r.height ||
        el.ownerDocument.defaultView?.getComputedStyle(el).visibility ===
          "hidden"
      )
        continue;
      if (
        clip &&
        caption !== el &&
        caption?.contains(el) &&
        (r.top < clip.top || r.bottom > clip.bottom)
      )
        continue;
      item.node.visible = true;
      item.node.scale.set(r.width, r.height, 1);
      item.node.position.x =
        r.left + r.width / 2 - bounds.left - bounds.width / 2;
      item.homeY = bounds.top + bounds.height / 2 - r.top - r.height / 2;
    }
  }
  function update(
    camera: T.OrthographicCamera,
    width: number,
    t: number,
    still: boolean,
  ) {
    rig.visible = !!host;
    if (!host) return;
    rig.position
      .set(0, 0, -camera.near - 0.003)
      .applyMatrix4(camera.matrixWorld);
    rig.quaternion.copy(camera.quaternion);
    const pixel = (2 * camera.right) / width;
    rig.scale.set(pixel, pixel, 0.005);
    const dt = Math.max(0, Math.min(0.1, t - last));
    last = t;
    for (const item of slots) {
      const { node, button } = item;
      if (!node.visible || !button) continue;
      const down = button.matches(":active:not(:disabled)");
      const hover = button.matches(":is(:hover,:focus-visible):not(:disabled)");
      if (down && !item.press) item.spin = 0;
      item.press = down ? 1 : 0;
      item.spin = still ? 1 : Math.min(1, item.spin + dt * 3);
      item.hover = still
        ? 0
        : T.MathUtils.lerp(item.hover, hover ? 1 : 0, 1 - Math.exp(-18 * dt));
      const pulse = Math.sin(item.spin * Math.PI);
      node.position.y = (item.homeY ?? 0) + item.hover * 2 - pulse * 2;
      node.position.z = item.home + item.hover * 0.035 - pulse * 0.06;
      if (item.shaft)
        item.shaft.rotation.z =
          (-item.direction * ease(item.spin, 0, 1) * Math.PI) / 2;
      else if (item.direction)
        node.rotation.z = -item.direction * item.hover * 0.085;
    }
  }
  return { rig, slots, mount, update, dispose: disengage };
}
