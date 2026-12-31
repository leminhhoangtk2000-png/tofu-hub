import { rabbitSeal } from "./waxSeal";
import type { PickupPose } from "./questPickup";
import { binding, cornerTurn, paperSurface, paperPoint } from "./paperCurl";
import * as T from "three";
import { cream, gold, coral, type workshop } from "./workshop";
import { printFont, type QuestPrint } from "../gallery/questPages";
type Kit = ReturnType<typeof workshop>;
export function printBounds(w: number, h: number) {
  const low = h <= 540 && w > h;
  const shortPortrait = w <= h && h <= 740;
  const height = Math.min(
    w * (low ? 0.377 : 1.12),
    h * (low ? 0.75 : 0.66),
    h - (low ? 76 : shortPortrait ? 230 : 214),
    740,
  );
  return {
    height,
    x: low ? 0 : w > h ? Math.min(w * 0.065, 60) : 0,
    y: shortPortrait
      ? 58
      : low
        ? -14
        : w < h && h > 740
          ? 1
          : Math.max(8, Math.min(40, (h - height - 150) * 0.3)),
  };
}
function draw(ctx: CanvasRenderingContext2D, d: QuestPrint, back: boolean) {
  const c = ctx;
  const wash = c.createLinearGradient(0, 0, 1024, 1290);
  wash.addColorStop(0, "#fff1cf");
  wash.addColorStop(0.5, "#fff9e9");
  wash.addColorStop(1, "#ffe5b8");
  c.fillStyle = wash;
  c.fillRect(0, 0, 1024, 1290);
  c.fillStyle = "#ad713613";
  for (let i = 1; i < 7000; i++)
    c.fillRect((i * 947) % 1021, (i * i * 47) % 1289, 2 + (i % 4), 2);
  // Short flax fibres sit under the print, never on top of the cover photo.
  c.strokeStyle = "#a0643517";
  c.lineWidth = 1.4;
  c.beginPath();
  for (let i = 1; i < 2100; i++) {
    const x = (i * 613) % 1024,
      y = (i * i * 17 + 91 * i) % 1291;
    c.moveTo(x, y);
    c.quadraticCurveTo(
      x + 4,
      y + (i % 7) - 3,
      x + 6 + (i % 9),
      y + 4 * Math.sin(i),
    );
  }
  c.stroke();
  c.strokeStyle = "#d99d5b";
  c.lineWidth = 3;
  c.beginPath();
  c.roundRect(20, 20, 984, 1250, 34);
  c.stroke();
  const ratio = d.compact ? 1.6 : 1;
  c.save();
  c.scale(1, ratio);
  c.fillStyle = "#166457";
  c.font = "800 41px system-ui";
  c.fillText(d.heading.toUpperCase(), 59, d.compact ? 69 : 91, 760);
  c.fillStyle = "#482818";
  c.font = "900 67px system-ui";
  if (d.entry) {
    const titleY = d.compact ? 561 : 977;
    c.fillText(d.title, 55, titleY, 910);
    c.font = "600 46px system-ui";
    c.fillStyle = "#286256";
    c.fillText("@" + d.entry.author, 55, titleY + 64, 905);
    c.fillStyle = "#d19758";
    c.fillRect(55, 1085 / ratio, 910, 3);
    c.font = "bold 40px system-ui";
    c.fillStyle = "#774126";
    c.fillText("View entry ↗", 56, 1190 / ratio, 650);
    c.fillText(d.page + 1 + " / " + d.count, 735, 1190 / ratio, 169);
    if (!d.entry.image) c.fillText("Linked artwork", 350, 524 / ratio, 468);
    c.restore();
    return;
  }
  c.fillText(
    d.title,
    55,
    d.compact ? (back ? 145 : 445) : back ? 191 : 719,
    910,
  );
  if (!back) {
    const top = d.compact ? 97 : 122,
      height = d.compact ? 278 : 502;
    c.fillStyle = "#c289493d";
    c.fillRect(49, top + 7, 929, height);
    c.fillStyle = "#fffdf4";
    c.fillRect(50, top, 924, height);
    c.strokeStyle = "#dab876";
    c.strokeRect(50, top, 924, height);
    for (const x of [50, 974])
      for (const y of [top, top + height]) {
        c.save();
        c.translate(x, y);
        c.scale(x === 50 ? 1 : -1, (y === top ? 1 : -1) / ratio);
        c.fillStyle = "#ad6134";
        c.beginPath();
        c.moveTo(-6, -6);
        c.lineTo(65, -6);
        c.lineTo(-6, 65);
        c.fill();
        c.fillStyle = "#ffce65";
        c.beginPath();
        c.arc(11, 11, 7, 0, Math.PI * 2);
        c.fill();
        c.restore();
      }
  }
  c.font = printFont;
  c.fillStyle = "#38281d";
  d.lines.forEach((line, i) =>
    c.fillText(
      line,
      56,
      (d.compact ? (back ? 211 : 505) : back ? 265 : 800) + i * 59,
      912,
    ),
  );
  c.fillStyle = "#d19758";
  c.fillRect(55, 1085 / ratio, 910, 3);
  c.font = "bold 40px system-ui";
  c.fillStyle = "#89372a";
  c.fillText(d.deadline, back ? 178 : 56, 1152 / ratio, back ? 799 : 832);
  if (d.prepare && !back) {
    c.fillStyle = "#195e55";
    c.beginPath();
    c.roundRect(42, 1170 / ratio, 604, 89 / ratio, 18);
    c.fill();
    c.font = "800 42px system-ui";
    c.fillStyle = cream;
    c.fillText("Prepare entry", 282, 1230 / ratio, 340);
  }
  c.font = "800 35px system-ui";
  c.fillStyle = "#286256";
  if (!d.prepare || back)
    c.fillText(
      d.submission
        ? "My entry · " + d.submission
        : back
          ? "Turn to front ↶"
          : "Turn for rules ↷",
      back ? 178 : 55,
      1230 / ratio,
      back ? 543 : 635,
    );
  c.fillText(d.page + 1 + " / " + d.count, 765, 1230 / ratio, 135);
  c.restore();
}
export function questPrint(
  k: Kit,
  sheet: T.Group,
  pet: ReturnType<Kit["companion"]>,
) {
  const { group, part, ball, box, ring } = k;
  const root = group(sheet),
    ribbon = group(root, 0.635, 0.851, 0.13),
    tails = group(ribbon);
  const tag = group(root);
  const corner = cornerTurn(sheet);
  const edge = new T.Vector3();
  const mark = group(tag);
  ball(mark, "#cd7029", 0, 0, 0, 0.102, 0.102, 0.012);
  ball(mark, gold, 0, 0, 0.007, 0.092, 0.092, 0.013);
  ball(mark, "#89442d", 0, -0.019, 0.021, 0.04, 0.028, 0.006);
  for (const i of [-1, 0, 1])
    ball(
      mark,
      "#89442d",
      i * 0.038,
      0.037 - 0.02 * Math.abs(i),
      0.021,
      0.014,
      0.018,
      0.005,
    );
  const pencil = group(root, -0.51, -0.84, 0.044);
  const barrel = group(pencil);
  barrel.rotation.z = 1.42;
  k.cylinder(barrel, "#ffb129", 0, 0, 0, 0.031, 0.197);
  box(barrel, "#ffcf67", 0.008, 0, 0.028, 0.013, 0.193, 0.009);
  k.cylinder(barrel, "#c6e7df", 0, -0.094, 0, 0.033, 0.037);
  k.cylinder(barrel, "#de6051", 0, -0.127, 0, 0.032, 0.034);
  part(barrel, k.cone, "#f9d18b", 0, 0.133, 0, 0.031, 0.075, 0.031);
  part(barrel, k.cone, "#3a2433", 0, 0.166, 0, 0.012, 0.028, 0.012);
  const localRay = new T.Ray(),
    inverse = new T.Matrix4();
  const label = new T.Box3(
    new T.Vector3(-0.717, -0.956, -0.003),
    new T.Vector3(0.207, -0.764, 0.1),
  );
  let ready = false,
    over = false;
  function hitPencil(ray: T.Raycaster) {
    if (!root.visible || !pencil.visible || !ready) return false;
    root.updateWorldMatrix(true, false);
    return localRay
      .copy(ray.ray)
      .applyMatrix4(inverse.copy(root.matrixWorld).invert())
      .intersectsBox(label);
  }
  let bend = 0;
  let grip = false,
    spread = 1.05;
  const gripPoint = new T.Vector3(),
    gripOrientation = new T.Quaternion();
  // The companion rig resets its idle pose before this final hand placement.
  k.moves.push(() => {
    if (!grip || !root.visible) {
      pet.paws.position.x = pet.paws.position.z = 0;
      pet.paws.rotation.x = 0;
      pet.paws.scale.setScalar(1);
      return;
    }
    pet.paws.position.copy(pet.body.worldToLocal(target.copy(gripPoint)));
    pet.body.getWorldQuaternion(rotation);
    pet.paws.quaternion.copy(rotation.invert().multiply(gripOrientation));
    pet.paws.scale.set(spread, 0.69, 0.92);
  });
  const face = (side: number) => {
    const canvas =
      typeof document !== "undefined" ? document.createElement("canvas") : null;
    if (canvas) {
      canvas.width = 1024;
      canvas.height = 1290;
    }
    const map = canvas ? new T.CanvasTexture(canvas) : null;
    if (map) {
      map.colorSpace = T.SRGBColorSpace;
      map.minFilter = T.LinearFilter;
      map.generateMipmaps = false;
    }
    const surface = paperSurface(side);
    const mesh = new T.Mesh(
      surface.geo,
      new T.MeshBasicMaterial({ map, vertexColors: true, toneMapped: false }),
    );
    if (side < 0) mesh.rotation.y = Math.PI;
    root.add(mesh);
    const ctx = canvas?.getContext("2d");
    let last = "";
    return {
      geo: surface.geo,
      curl: surface.curl,
      paint(d: QuestPrint) {
        mesh.position.z = d.entry ? 0.055 * side : 0;
        if (!ctx) return;
        const key = JSON.stringify(d);
        if (key !== last) {
          draw(ctx, d, side < 0);
          map.needsUpdate = true;
          last = key;
        }
      },
      dispose() {
        map?.dispose();
        mesh.geometry.dispose();
        mesh.material.dispose();
      },
    };
  };
  const front = face(1),
    back = face(-1);
  const bindingEdge = binding(front.geo, back.geo);
  root.add(bindingEdge.shadow, bindingEdge.rim);
  for (const s of [-1, 1]) {
    box(
      tails,
      "#bc3533",
      s * 0.054,
      -0.158,
      -0.023,
      0.101,
      0.32,
      0.026,
      0,
      0,
      s * 0.18,
    );
    ball(tails, coral, s * 0.088, 0, 0.016, 0.104, 0.076, 0.045);
  }
  const seal = rabbitSeal(k, ribbon);
  const needle = group(ribbon);
  ball(needle, gold, 0, 0, 0.049, 0.104, 0.104, 0.046);
  ball(needle, "#bc3533", 0, 0, 0.087, 0.078, 0.078, 0.03);
  part(needle, ring, cream, 0, 0, 0.111, 0.047, 0.047, 0.037);
  ball(needle, cream, 0, 0, 0.118, 0.036, 0.036, 0.01);
  const stack = group(root);
  for (const s of [-1, 1])
    box(
      stack,
      s < 0 ? "#f2bd74" : "#f7dfab",
      s * 0.011,
      0,
      -0.078 - 0.026 * s,
      1.53,
      1.92,
      0.032,
      0,
      0,
      0.066 * s,
    );
  const target = new T.Vector3(),
    right = new T.Vector3();
  let pageKey = "",
    moved = -1,
    dir = 1,
    page = 0;
  let compact = false;
  const rotation = new T.Quaternion();
  let previous = "",
    pinned = false,
    changed = -1,
    arrived = -1,
    flipAt = -1,
    prior = false;
  root.visible = false;
  return {
    root,
    ribbon,
    tails,
    tag,
    corner,
    pencil,
    hitPencil,
    hitSeal(ray: T.Raycaster) {
      if (!root.visible || !ribbon.visible) return false;
      return [needle, tails, seal.wax].some(
        (g) => g.visible && ray.intersectObject(g, true).length > 0,
      );
    },
    hoverPencil(value: boolean) {
      over = value;
    },
    needle,
    seal,
    update(
      d: QuestPrint | undefined,
      id: string,
      reverse: boolean,
      t: number,
      still: boolean,
    ) {
      root.visible = !!d;
      grip = false;
      spread = 1.05;
      ready = false;
      pencil.visible = !!d?.prepare && !d.entry && !reverse;
      if (!pencil.visible) over = false;
      if (!d) {
        corner.reset(false, t);
        previous = "";
        return;
      }
      compact = !!d.compact;
      const next = (d.entry?.id || "quest") + ":" + d.page;
      if (next !== pageKey) {
        dir = d.page >= page ? 1 : -1;
        moved = previous === id ? t : -1;
        pageKey = next;
        page = d.page;
      }
      stack.visible = !!d.entry && d.count > 1;
      if (id !== previous) {
        previous = id;
        corner.reset(reverse, t);
        bend = 0;
        arrived = t;
        pinned = !!d.pinned;
        changed = -1;
        prior = reverse;
        flipAt = -1;
      }
      if (prior !== reverse) {
        flipAt = t;
        prior = reverse;
      }
      if (pinned !== !!d.pinned) {
        pinned = !!d.pinned;
        changed = t;
      }
      const tie =
        still || changed < 0
          ? 1
          : T.MathUtils.smootherstep(t - changed, 0, 0.42);
      const knot = pinned ? tie : 1 - tie;
      tails.visible = knot > 0;
      tails.scale.setScalar(0.001 + knot + 0.13 * Math.sin(knot * Math.PI));
      ribbon.visible = d.pinned !== undefined;
      ribbon.position.z = 0.13 + 0.16 * Math.sin(tie * Math.PI);
      ribbon.rotation.z = -0.14 + 0.38 * Math.sin(tie * Math.PI);
      seal.update(knot, pinned && changed >= 0 ? t - changed : -1, still);
      needle.visible = knot < 0.42;
      tag.visible = !d.entry;

      ribbon.scale.x = compact ? 0.625 : 1;
      (reverse ? back : front).paint(d);
    },
    present(
      camera: T.OrthographicCamera,
      w: number,
      h: number,
      t: number,
      still: boolean,
      pickup?: PickupPose,
    ) {
      if (!root.visible) return;
      const { height, x, y } = printBounds(w, h);
      const scale = (2 * camera.right) / w;
      const u =
        pickup?.travel ??
        (still ? 1 : T.MathUtils.smootherstep(t - arrived, 0.14, 0.86));
      const a =
        still || flipAt < 0 ? 1 : T.MathUtils.smootherstep(t - flipAt, 0, 0.55);
      const curl = corner.update(prior, t, still, tag.visible && u > 0.96);
      const turn = curl.turn;
      ready = pencil.visible && u > 0.98 && turn < 0.01 && !corner.held;
      const lift = ready && over && !still ? 1 : 0;
      barrel.position.y = T.MathUtils.lerp(
        barrel.position.y,
        lift * 0.042,
        still ? 1 : 1 - Math.exp(-curl.dt * 22),
      );
      barrel.rotation.z = 1.42 - 3 * barrel.position.y;
      pencil.scale.x = compact ? 0.78 : 1;
      bend = T.MathUtils.lerp(
        bend,
        pickup ? 0.57 * (1 - u) + curl.desired * u : curl.desired,
        still || !tag.visible ? 1 : 1 - Math.exp(-curl.dt * 21),
      );
      if (Math.abs(curl.desired - bend) < 0.001) bend = curl.desired;
      front.curl(bend);
      back.curl(bend);
      bindingEdge.update(bend, turn, tag.visible);
      const side = prior ? -1 : 1;
      paperPoint(edge, 0.639, -0.83, side, bend);
      tag.position.copy(edge);
      const width = 0.16 + 0.31 * Math.abs(bend);
      const angle =
        bend *
        1.56 *
        Math.max(0, 1 - ((1.705 - 0.639 - 0.83) * Math.SQRT1_2) / width);
      tag.quaternion.setFromAxisAngle(
        right.set(-Math.SQRT1_2, -Math.SQRT1_2, 0),
        angle,
      );
      mark.rotation.y = prior ? Math.PI : 0;
      if (compact) mark.scale.x = 0.625;
      else mark.scale.x = 1;
      target.set(x * scale, y * scale, -18).applyMatrix4(camera.matrixWorld);
      sheet.parent.worldToLocal(target);
      const slide =
        still || moved < 0 ? 1 : T.MathUtils.smootherstep(t - moved, 0, 0.36);
      target.addScaledVector(
        right.set(1, 0, 0).applyQuaternion(camera.quaternion),
        dir * (1 - slide) * height * scale * 0.37,
      );
      if (pickup) {
        sheet.parent.worldToLocal(sheet.position.copy(pickup.start));
        sheet.position.z += 0.11 * pickup.size;
        sheet.quaternion.copy(pickup.rotation);
        sheet.rotateX(-0.105);
      }
      sheet.position.lerp(target, u);
      sheet.position.y += Math.sin(u * Math.PI) * (pickup ? -0.23 : 0.43);
      rotation.copy(camera.quaternion);
      sheet.quaternion.slerp(rotation, u);
      sheet.rotateY(Math.PI * turn);
      sheet.rotateZ(-dir * (1 - slide) * 0.12);
      sheet.rotateZ(
        0.085 * Math.sin(u * Math.PI) - 0.046 * Math.sin(a * Math.PI),
      );
      sheet.scale.setScalar(
        T.MathUtils.lerp(pickup?.size ?? 1, (height * scale) / 1.94, u) *
          (1 + 0.04 * Math.sin(a * Math.PI)),
      );
      if (compact) sheet.scale.x *= 1 + 0.6 * u;
      const celebrating = !still && pinned && changed >= 0 && t - changed < 1;
      const hop = celebrating
        ? Math.abs(Math.sin((t - changed) * Math.PI * 2))
        : 0;
      if (h > w && h > 740) {
        // Let Yuki peek over the top edge with enough room below the navigation.
        const size = Math.min(75, (h - height) * 0.18);
        target
          .set(
            -w * 0.04 * scale,
            (y + height * 0.5 + 4 + hop * 10) * scale,
            -20,
          )
          .applyMatrix4(camera.matrixWorld);
        pet.actor.parent.worldToLocal(target);
        pet.actor.position.lerp(target, u);
        pet.actor.scale.setScalar(T.MathUtils.lerp(1.05, size * scale, u));
        pet.actor.rotation.y = 0.09;
        grip =
          u > 0.98 &&
          tag.visible &&
          Math.abs(turn - Math.round(turn)) < 0.06 &&
          slide > 0.97 &&
          !celebrating;
        if (grip) {
          gripPoint
            .set(-w * 0.04 * scale, (y + height * 0.49 + 3) * scale, -17.86)
            .applyMatrix4(camera.matrixWorld);
          gripOrientation.copy(camera.quaternion);
        }
      } else pet.actor.position.y += 0.22 * hop;
      pet.look(
        T.MathUtils.lerp(0.63, -0.4, turn),
        -0.22 - (still ? 0 : 0.32 * corner.pull),
      );
      if (!still && corner.held)
        pet.actor.rotation.z = side * 0.16 * corner.pull;
      else pet.actor.rotation.z = 0;
      pet.signal(celebrating ? 1 : a < 1 ? -1 : 0);
      pet.emote(celebrating ? "happy" : prior ? "curious" : "idle");
      if (pickup) {
        const { pin, reach, side, release, size } = pickup;
        const height = 0.6 * size;
        const slideIn = 1 - reach;
        const lift = Math.sin(release * Math.PI);
        const pose = pet.actor;
        target.copy(pin);
        target.x += side * (0.75 + slideIn * 0.65) * height;
        target.y += (-0.66 - slideIn * 1.35 + 0.09 * lift) * height;
        target.z += 0.36 * height;
        pose.parent.worldToLocal(target);
        pose.position.lerp(target, 1 - u);
        // Follow the top seam over the desk instead of crossing behind the
        // middle of the letter. On a wide desk Yuki lands beside the sheet.
        if (u > 0 && u < 1) {
          if (h > w && h > 740) {
            const catchUp =
              T.MathUtils.smootherstep(u, 0, 0.31) *
              (1 - T.MathUtils.smootherstep(u, 0.74, 1));
            sheet.localToWorld(target.set(side * 0.25 * (1 - u), 0.96, -0.23));
            pose.position.lerp(pose.parent.worldToLocal(target), catchUp);
          } else {
            pose.position.x += side * Math.sin(Math.PI * u) * size * 0.85;
          }
        }
        pose.scale.setScalar(
          T.MathUtils.lerp(height * (0.01 + 0.99 * reach), pose.scale.x, u),
        );
        pose.rotation.y = T.MathUtils.lerp(-side * 0.24, pose.rotation.y, u);
        pose.rotation.z = -side * 0.16 * (1 - u) * Math.sin(Math.PI * reach);
        if (u < 0.7) {
          pet.look(-side * 0.79, 0.14 - 0.43 * release);
          pet.emote(release === 1 ? "happy" : "curious");
          pet.signal(0);
        }
        if (h > w && h > 740 && u > 0.2 && u < 0.98) {
          // Press the sheet outwards from the middle, then settle into
          // the normal reading grip as the last curl relaxes.
          const sweep = T.MathUtils.smootherstep(u, 0.2, 0.98);
          grip = true;
          spread = 1.05 - 0.48 * (1 - sweep) + 0.26 * Math.sin(Math.PI * sweep);
          sheet.localToWorld(
            gripPoint.set(side * 0.25 * (1 - u) - 0.067 * sweep, 0.954, 0.06),
          );
          sheet.getWorldQuaternion(gripOrientation);
        }
        if (reach > 0.94 && release < 1) {
          grip = true;
          gripPoint.copy(pin);
          gripPoint.x += side * 0.6 * height;
          gripPoint.y += 0.08 * lift;
          gripPoint.z += 0.17 * lift + 0.09;
          gripOrientation.copy(pickup.rotation);
        }
      }
    },
    dispose() {
      bindingEdge.dispose();
      front.dispose();
      back.dispose();
    },
  };
}
