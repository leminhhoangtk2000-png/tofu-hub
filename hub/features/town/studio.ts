import * as T from "three";
import { workshop, cream, wood, coral, teal, gold } from "./workshop";
import { bookGarden, amaTheatre } from "./amaTheatre";
import { costume } from "./cast";
import type { Letter } from "../events/ama";
export type StudioFeed = {
  kind: "ama";
  view: "stage" | "write" | "book" | "reply";
  mic: string;
  flipPage?: (by: number) => void;
  handoff?: -1 | 0 | 1;
  applause?: number;
  latest?: string;
  letter: string;
  entry?: Letter;
  touch: (target: "post" | "mic" | "book") => void;
};
export function wrapInk(
  text: string,
  measure: (s: string) => number,
  max: number,
) {
  const lines: string[] = [];
  let row = "";
  for (const word of text.split(/\s+/)) {
    if (measure(row + " " + word) > max && row) {
      lines.push(row);
      row = "";
    }
    if (row) row += " ";
    for (const ch of Array.from(word)) {
      if (row && measure(row + ch) > max) {
        lines.push(row);
        row = "";
      }
      row += ch;
    }
  }
  if (row) lines.push(row);
  return lines;
}
function inkPage() {
  const sheet = new T.Mesh(
    new T.PlaneGeometry(2.9, 3.47),
    new T.MeshBasicMaterial({ toneMapped: false }),
  );
  let texture: T.CanvasTexture;
  if (typeof document !== "undefined") {
    const canvas = document.createElement("canvas");
    canvas.width = 986;
    canvas.height = 1180;
    texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    sheet.material.map = texture;
  }
  function print(q: Letter) {
    if (!texture) return;
    const c = (texture.image as HTMLCanvasElement).getContext("2d");
    c.fillStyle = "#fff4cf";
    c.fillRect(0, 0, 986, 1180);
    c.fillStyle = "#b1492c";
    c.font = "bold 35px sans-serif";
    c.fillText("✦   T O F U   T O W N    /    Q & A", 30, 66);
    c.fillRect(30, 98, 920, 4);
    let size = 60,
      ask: string[],
      answer: string[];
    for (; size > 16; size--) {
      c.font = "bold " + size + "px sans-serif";
      ask = wrapInk(q.text, (s) => c.measureText(s).width, 910);
      c.font = size + "px sans-serif";
      answer = wrapInk(q.answer, (s) => c.measureText(s).width, 910);
      if ((ask.length + answer.length) * size * 1.22 <= 922) break;
    }
    let y = 142;
    c.textBaseline = "top";
    for (const [i, lines] of [ask, answer].entries()) {
      c.fillStyle = i ? "#432b35" : "#13645c";
      c.font = (i ? "" : "bold ") + size + "px sans-serif";
      for (const l of lines) {
        c.fillText(l, 30, y);
        y += size * 1.22;
      }
      y += 46;
    }
    c.textBaseline = "alphabetic";
    texture.needsUpdate = true;
    return y < 820;
  }
  return {
    sheet,
    print,
    dispose() {
      texture?.dispose();
      sheet.material.dispose();
      sheet.geometry.dispose();
    },
  };
}
export function studio() {
  const k = workshop(),
    { root, group, cylinder, box, ball, part, ring } = k;
  const pine = "#1b5756",
    ink = "#40273e",
    wine = "#a03442",
    honey = "#ffc359";
  root.position.set(0, 0, 2.13);
  const stage = group(root);
  cylinder(stage, wood, 0, 0.176, 0, 2.85, 0.34, 1.52);
  cylinder(stage, gold, 0, 0.368, 0, 2.86, 0.07, 1.536);
  cylinder(stage, pine, 0, 0.433, 0, 2.81, 0.089, 1.48);
  for (let i = 0; i < 25; i++) {
    const a = (i * Math.PI) / 24;
    ball(stage, honey, 2.84 * Math.cos(a), 0.197, 1.513 * Math.sin(a), 0.048);
  }
  const crowd = amaTheatre(k, stage);
  const guests = [-1, 1].map((s, i) => {
    const couch = group(stage, 1.52 * s, 0.46, -0.312);
    const colour = i ? pine : wine;
    box(couch, colour, 0, 0.725, -0.477, 1.736, 1.57, 0.392);
    ball(couch, colour, 0, 1.427, -0.467, 0.871, 0.373, 0.215);
    box(couch, i ? teal : coral, 0, 0.321, 0, 1.72, 0.405, 1.16);
    for (const x of [-0.793, 0.793]) {
      box(couch, wood, x, 0.164, 0.2, 0.123, 0.352, 0.137);
      box(couch, colour, x, 0.533, 0.012, 0.24, 0.677, 1.183);
      ball(couch, gold, x, 0.615, 0.61, 0.064);
    }
    const shell = i ? "Lunar" : "Sprout";
    const pet = k.companion(
      couch,
      costume(shell).color,
      1.05,
      i * 0.676,
      shell,
    );
    return { pet, s };
  });
  const table = group(stage, 0, 0.47, 0.8);
  cylinder(table, wood, 0, 0.347, 0, 0.164, 0.67);
  cylinder(table, gold, 0, 0.112, 0, 0.41, 0.187);
  cylinder(table, wood, 0, 0.656, 0, 1.14, 0.195, 0.624);
  cylinder(table, gold, 0, 0.717, 0, 1.156, 0.042, 0.638);
  const post = group(table, -0.524, 0.744, 0);
  box(post, wine, 0, 0.341, 0, 0.799, 0.69, 0.602);
  box(post, coral, 0, 0.696, 0, 0.877, 0.134, 0.679);
  box(post, ink, 0, 0.513, 0.31, 0.602, 0.089, 0.03);
  box(post, cream, 0, 0.269, 0.323, 0.34, 0.185, 0.033);
  ball(post, gold, 0, 0.259, 0.351, 0.054);
  const envelope = group(post, 0, 0.514, 0.483);
  box(envelope, cream, 0, 0, 0, 0.524, 0.029, 0.391);
  ball(envelope, coral, 0, 0.026, 0.032, 0.057, 0.025, 0.057);
  const pile = group(table, 0.562, 0.786, 0);
  for (let i = 0; i < 3; i++) {
    const b = group(pile, 0, 0.167 * i, 0);
    b.rotation.y = (i - 1) * 0.16;
    box(b, [coral, pine, ink][i], 0, 0, 0, 0.781, 0.163, 0.59);
    box(b, cream, 0.04, 0, 0.291, 0.65, 0.087, 0.026);
  }
  box(pile, gold, 0, 0.427, 0, 0.38, 0.023, 0.226);
  box(pile, coral, 0.183, 0.273, 0.326, 0.087, 0.234, 0.036);
  const mic = group(stage);
  cylinder(mic, ink, 0, -0.332, 0, 0.086, 0.565);
  cylinder(mic, gold, 0, -0.164, 0, 0.134, 0.105);
  ball(mic, gold, 0, 0.11, 0, 0.265, 0.326, 0.261);
  for (let n = -2; n < 3; n++)
    box(
      mic,
      ink,
      0,
      0.108 + n * 0.077,
      0.236 - Math.abs(n) * 0.026,
      0.333,
      0.03,
      0.05,
    );
  ball(mic, teal, 0, -0.314, 0.084, 0.036);
  const stand = group(stage, 0, 1.216, 1.016);
  cylinder(stand, ink, 0, 0.058, 0, 0.164, 0.116);
  cylinder(stand, gold, 0, 0.273, 0, 0.046, 0.39);
  const guide = group(stage);
  for (const s of [-1, 1])
    box(
      guide,
      honey,
      0.098,
      s * 0.094,
      0,
      0.076,
      0.276,
      0.071,
      0,
      0,
      s * 0.773,
    );
  const lamp = group(stage, 0, 3.455, -0.53);
  box(lamp, ink, 0, 0, 0, 1.766, 0.427, 0.223);
  const bulbs = Array.from({ length: 9 }, (_, i) => {
    const g = group(lamp, (i - 4) * 0.176, 0, 0.125);
    box(g, i % 2 ? honey : coral, 0, 0, 0, 0.087, 0.254, 0.079);
    return g;
  });
  for (const s of [-1, 1])
    cylinder(lamp, gold, s * 0.668, 0.975, 0, 0.026, 1.87);
  const folio = group(root, 0, 2.036, 2.16);
  box(folio, pine, 0, 0, -0.118, 3.42, 3.894, 0.204);
  box(folio, gold, 0, 0, -0.039, 3.357, 3.81, 0.083);
  box(folio, cream, 0, 0, 0.05, 3.209, 3.696, 0.172);
  for (let i = -3; i <= 3; i++)
    part(
      folio,
      ring,
      gold,
      -1.603,
      0.473 * i,
      0.152,
      0.132,
      0.117,
      0.105,
      Math.PI / 2,
    );
  box(folio, wine, 1.17, -1.812, 0.141, 0.236, 0.438, 0.046);
  const garden = bookGarden(k, folio);
  let short = false;
  const page = inkPage();
  page.sheet.position.set(0.05, 0, 0.146);
  folio.add(page.sheet);
  const leaf = group(folio, -1.486, 0, 0.178);
  box(leaf, cream, 1.48, 0, 0, 2.96, 3.492, 0.025);
  const pad = group(root);
  pad.visible = false;
  box(pad, wine, 0, 0, -0.024, 1.033, 1.044, 0.035);
  box(pad, cream, 0, 0, 0.002, 1, 1, 0.013);
  for (let i = 0; i < 18; i++) {
    for (const d of [-1, 1])
      box(
        pad,
        i % 2 ? pine : coral,
        (i - 8.5) * 0.054,
        0.465 * d,
        0.014,
        0.023,
        0.034,
        0.005,
        0,
        0,
        0.45,
      );
  }
  for (const s of [-1, 1])
    ball(pad, gold, s * 0.47, 0, 0.023, 0.018, 0.029, 0.007);
  let writing = false,
    opened = -5;
  function stationery(
    camera: T.OrthographicCamera,
    w: number,
    h: number,
    t: number,
    still: boolean,
  ) {
    pad.visible = writing;
    if (!writing) return;
    const wide = w / h >= 1.23;
    const pw = wide ? Math.min(460, 0.406 * w) : Math.min(0.91 * w, 550);
    const ph = wide ? Math.min(0.696 * h, 360) : Math.min(h * 0.41, 320);
    const scale = (camera.right * 2) / w;
    const progress = still ? 1 : T.MathUtils.smootherstep(t - opened, 0, 0.42);
    pad.position.set(
      wide ? 0.259 * w * scale : 0,
      (wide ? -0.056 : -0.223) * h * scale - (1 - progress) * scale * h * 0.46,
      -12,
    );
    pad.position.applyQuaternion(camera.quaternion).add(camera.position);
    pad.quaternion.copy(camera.quaternion);
    pad.rotateZ(-0.18 * (1 - progress));
    pad.scale.set(pw * scale, ph * scale, pw * scale);
  }
  k.finish();
  pad.traverse((m) => {
    m.castShadow = false;
    m.receiveShadow = false;
  });
  let last = "",
    lastMic = "",
    lastEntry = "",
    passed = -20,
    posted = -20,
    turned = -20,
    from = 0,
    side = 0,
    to = 0;
  let applause = 0,
    latest: string | undefined,
    clock = 0;
  let bookmark: number | undefined,
    slide = 0;
  let restingX = 0,
    restingY = 0,
    lastTime = 0;
  let held = false,
    grabX = 0,
    dragX = 0,
    dragY = 0,
    grabY = 0;
  const plane = new T.Plane(new T.Vector3(0, 0, 1), -1.33);
  function cursor(ray: T.Raycaster) {
    return ray.ray
      .clone()
      .applyMatrix4(stage.matrixWorld.clone().invert())
      .intersectPlane(plane, new T.Vector3());
  }
  function cancel() {
    if (held) {
      restingX = dragX;
      restingY = dragY;
    }
    bookmark = undefined;
    slide = 0;
    held = false;
    dragX = dragY = 0;
  }
  function update(f: StudioFeed, t: number, still: boolean) {
    clock = still ? performance.now() / 1000 : t;
    if ((f.view !== "stage" || !f.handoff) && held) cancel();
    if (f.view !== "book" && bookmark !== undefined) cancel();
    const dt = Math.max(0, t - lastTime);
    lastTime = t;
    if (!held) {
      restingX = still ? 0 : T.MathUtils.damp(restingX, 0, 11, dt);
      restingY = still ? 0 : T.MathUtils.damp(restingY, 0, 11, dt);
    }
    if ((f.applause ?? 0) !== applause) {
      applause = f.applause ?? 0;
      crowd.cheer((applause - 1) % 4, clock);
    }
    if (latest !== undefined && f.latest && latest !== f.latest)
      crowd.cheer(3, clock);
    latest = f.latest;
    const write = f.view === "write" || f.view === "reply";
    if (write && !writing) opened = t;
    writing = write;
    const read = f.view === "book" && !!f.entry;
    folio.visible = read;
    stage.visible = !read;
    if (read && lastEntry !== f.entry.key) {
      turned = t;
      short = !!page.print(f.entry);
    }
    lastEntry = read ? f.entry.key : "";
    const turn = still ? 1 : T.MathUtils.smootherstep(t - turned, 0, 0.58);
    garden.update(read && short, turn, t, still);
    leaf.visible = turn < 1;
    leaf.rotation.y = -turn * Math.PI;
    folio.rotation.z = (1 - turn) * -0.044;
    folio.rotation.y = slide * 0.19;
    const returnToHost = !!lastMic || (to === 1 && !f.handoff);
    const nextSide = f.view === "reply" ? 1 : f.mic ? -1 : returnToHost ? 1 : 0;
    if (f.mic !== lastMic || nextSide !== to) {
      cancel();
      lastMic = f.mic;
      if (f.mic && f.view === "stage") crowd.cheer(0, clock);
      // Continue from the released position instead of jumping back to the stand.
      from = side + restingX / 0.7;
      restingX = 0;
      to = nextSide;
      passed = t;
    }
    if (f.letter !== last) {
      last = f.letter;
      posted = t;
    }
    const u = still ? 1 : T.MathUtils.smootherstep(t - passed, 0, 0.852);
    side = T.MathUtils.lerp(from, to, u);
    const arc = Math.sin(u * Math.PI) * Math.min(1, Math.abs(to - from));
    const freeX = held ? dragX : restingX,
      freeY = held ? dragY : restingY;
    mic.position.set(
      0.7 * side + freeX,
      2.321 + 0.058 * Math.abs(side) + arc * 0.823 + freeY,
      1.33,
    );
    guide.visible = !!f.handoff && f.view === "stage" && u > 0.95;
    guide.scale.x = f.handoff || 1;
    guide.position.set(
      (f.handoff || 0) * (0.78 + (still ? 0 : 0.07 * Math.sin(5 * t))),
      2.77,
      1.1,
    );
    stand.scale.y = held ? 0.15 : Math.max(0.15, 1 - Math.abs(side) - arc);
    crowd.update(clock, still, held ? Math.sign(dragX) : side, !!f.mic);
    mic.rotation.z = -side * 0.44 + arc * 0.26 - freeX * 0.33;
    const send = still ? 1 : T.MathUtils.smootherstep(t - posted, 0, 0.768);
    envelope.visible = !!f.letter && send < 1;
    envelope.position.set(
      0,
      0.52 + 1.277 * (1 - send) ** 2,
      0.125 + 1.018 * (1 - send),
    );
    envelope.rotation.x = (1 - send) * 0.889;
    post.rotation.z = 0.074 * Math.sin(send * Math.PI * 2);
    bulbs.forEach(
      (g, i) =>
        (g.scale.y = still
          ? 0.67
          : 0.2 + 0.72 * Math.abs(Math.sin(t * (lastMic ? 6 : 2) + i * 0.641))),
    );
    guests.forEach(({ pet, s }) => {
      const active = s * side > 0.35;
      pet.actor.position.y = 0.51 + (active ? 0.131 * arc : 0);
      pet.actor.rotation.y = -s * (0.28 + 0.17 * arc);
      pet.actor.rotation.z =
        s * (0.071 * arc + (active && !still ? 0.034 * Math.sin(t * 5) : 0));
      pet.signal(active ? -s : 0);
      pet.look(
        held
          ? T.MathUtils.clamp(mic.position.x - s * 1.52, -1, 1)
          : active
            ? 0
            : -s * 0.4,
        0.07,
      );
      pet.emote(active ? (lastMic ? "sing" : "happy") : "curious");
    });
    k.moves.forEach((fn) => fn(still ? 1 : t));
  }
  return {
    root,
    pad,
    stationery,
    post,
    pile,
    mic,
    folio,
    leaf,
    envelope,
    update,
    crowd,
    guide,
    begin(ray: T.Raycaster, f: StudioFeed) {
      cancel();
      if (
        f.view === "book" &&
        f.flipPage &&
        ray.intersectObject(folio, true).length
      ) {
        bookmark = cursor(ray)?.x;
        return;
      }
      if (
        f.view !== "stage" ||
        !f.handoff ||
        !ray.intersectObject(mic, true).length
      )
        return;
      const p = cursor(ray);
      if (!p) return;
      held = true;
      restingX = restingY = 0;
      grabX = p.x;
      grabY = p.y;
    },
    move(ray: T.Raycaster, f: StudioFeed) {
      if (bookmark !== undefined) {
        slide = T.MathUtils.clamp(
          (cursor(ray)?.x ?? bookmark) - bookmark,
          -1,
          1,
        );
        return "grabbing";
      }
      if (held) {
        const p = cursor(ray);
        if (p) {
          dragX = T.MathUtils.clamp(p.x - grabX, -1.93, 1.93);
          dragY = T.MathUtils.clamp(p.y - grabY, -0.25, 0.63);
        }
        return "grabbing";
      }
      if (f.view === "book") return "pointer";
      if (f.view !== "stage") return "";
      if (f.handoff && ray.intersectObject(mic, true).length) return "grab";
      return ray.intersectObjects([pile, post], true).length ||
        crowd.hit(ray) >= 0
        ? "pointer"
        : "";
    },
    cancel,
    release(ray: T.Raycaster, f: StudioFeed, tap: boolean) {
      const leafTurn =
        bookmark !== undefined && Math.abs(slide) > 0.39
          ? -Math.sign(slide)
          : 0;
      const pass =
        held && f.view === "stage" && dragX * (f.handoff || 0) > 0.68;
      cancel();
      if (leafTurn && f.view === "book") f.flipPage?.(leafTurn);
      else if (pass) f.touch("mic");
      else if (tap) this.hit(ray, f);
    },
    hit(ray: T.Raycaster, f: StudioFeed) {
      if (folio.visible) {
        if (ray.intersectObject(folio, true).length) f.touch("book");
        return;
      }
      if (f.view !== "stage") return;
      const guest = crowd.hit(ray);
      if (guest >= 0) {
        crowd.cheer(guest, clock, true);
        return;
      }
      for (const [node, key] of [
        [mic, "mic"],
        [post, "post"],
        [pile, "book"],
      ] as const) {
        if (ray.intersectObject(node, true).length) {
          f.touch(key);
          return;
        }
      }
    },
    dispose() {
      root.removeFromParent();
      page.dispose();
      k.dispose();
    },
  };
}
