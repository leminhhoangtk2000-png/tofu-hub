import { questSigns } from "./questSigns";
import { questCharms } from "./questCharms";
import { questCord } from "./questCord";
import { questRoll } from "./questRoll";
import { questKit, type KitCard } from "./questKit";
import { questPickup } from "./questPickup";
import * as T from "three";
import type { Campaign } from "../gallery/types";
import { phase } from "../gallery/types";
import { workshop, gold, teal, cream, wood, coral } from "./workshop";

export type Notice = {
  kit?: KitCard;
  id: string;
  title: string;
  cover: string;
  stage: string;
  when: string;
  type: "letter" | "poster" | "print";
};
export type Line = {
  kind: "line";
  gallery?: boolean;
  expanded?: boolean;
  play?: number;
  pinned?: string;
  items: Notice[];
  pick: number;
  prints?: Notice[];
};
export function noticeList(campaigns: Campaign[], now: number): Notice[] {
  const day = (n: number) =>
    new Date(n).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
  const groups = [[], [], []] as Notice[][];
  for (const q of campaigns) {
    if (!q.live) continue;
    const stage = phase(q, now);
    const voting =
      q.mode !== "off" &&
      !q.resultsAt &&
      q.voteFrom <= now &&
      now < q.voteUntil;
    const slot =
      stage === "Upcoming"
        ? 0
        : stage === "Results" || stage === "Under review"
          ? 2
          : 1;
    const when =
      slot === 0
        ? "Opens " + day(q.starts)
        : stage === "Open"
          ? "Enter by " + day(q.ends)
          : voting
            ? "Vote by " + day(q.voteUntil)
            : stage === "Voting soon"
              ? "Vote from " + day(q.voteFrom)
              : stage === "Results"
                ? "See winners"
                : "View entries";
    groups[slot].push({
      id: q.id,
      title: q.title,
      kit: questKit(q, stage),
      cover: q.cover,
      stage: voting && stage === "Open" ? "Enter + vote" : stage,
      when,
      type: slot === 0 ? "letter" : slot === 1 ? "poster" : "print",
    });
  }
  return groups.flat();
}
export function lineSlots(n: number, pick: number) {
  return [-1, 0, 1].map((i) =>
    i === 0
      ? pick
      : n < 2 || (n === 2 && i === (pick ? 1 : -1))
        ? -1
        : (pick + i + n) % n,
  );
}
function caption(d: Notice, miniature: boolean) {
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 374;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff1ca";
  ctx.fillRect(0, 0, 640, 374);
  ctx.textAlign = "center";
  ctx.fillStyle = "#236858";
  if (miniature) {
    ctx.font = "bold 128px sans-serif";
    ctx.fillText(d.stage === "Sample" ? "Sample" : "View", 320, 184, 605);
    ctx.fillStyle = "#a24323";
    ctx.font = "bold 132px sans-serif";
    ctx.fillText("↗", 320, 329);
  } else {
    ctx.font = "bold 46px sans-serif";
    ctx.fillText(d.stage.toUpperCase(), 320, 60, 589);
    ctx.fillStyle = "#492919";
    ctx.font = "bold 59px sans-serif";
    const words = d.title.split(/\s+/);
    let first = words.shift() || "";
    while (words.length && ctx.measureText(first + " " + words[0]).width < 585)
      first += " " + words.shift();
    function fit(s: string) {
      if (ctx.measureText(s).width <= 590) return s;
      const chars = Array.from(s);
      while (chars.length && ctx.measureText(chars.join("") + "…").width > 590)
        chars.pop();
      return chars.join("") + "…";
    }
    ctx.fillText(fit(first), 320, words.length ? 146 : 184);
    if (words.length) ctx.fillText(fit(words.join(" ")), 320, 216);
    ctx.fillStyle = "#a24323";
    ctx.font = "bold 48px sans-serif";
    ctx.fillText(d.when, 320, 329, 590);
  }
  const tex = new T.CanvasTexture(canvas);
  tex.colorSpace = T.SRGBColorSpace;
  return tex;
}
export function line(k: ReturnType<typeof workshop>, board: T.Group) {
  const { group, box, ball } = k;
  const root = group(board, 0, 0, 0.16);
  root.visible = false;
  for (let j = -8; j <= 8; j++) {
    const x = j * 0.234;
    box(
      root,
      wood,
      x,
      1.09 + 0.063 * x * x,
      0.013,
      0.263,
      0.032,
      0.038,
      0,
      0,
      x * 0.126,
    );
  }
  for (const sign of [-1, 1]) {
    ball(root, gold, sign * 1.932, 1.315, 0.041, 0.073);
    for (let j = 0; j < 3; j++) {
      const flag = group(
        root,
        sign * (1.823 - j * 0.235),
        1.11 - j * 0.049,
        0.052,
      );
      box(
        flag,
        [coral, teal, gold][j],
        0,
        0,
        0,
        0.168,
        0.168,
        0.028,
        0,
        0,
        0.77,
      );
    }
  }
  function flat(parent: T.Group, w: number, h: number, y: number) {
    const m = new T.Mesh(
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ toneMapped: false }),
    );
    m.position.set(0, y, 0.041);
    m.visible = false;
    parent.add(m);
    return m;
  }
  const cards = [-1, 0, 1].map((i) => {
    const holder = group(root, i * 1.304, 0, 0.136);
    const string = group(root);
    string.visible = false;
    if (i) {
      k.cylinder(string, wood, 0, 0.5, 0, 0.014, 1);
      ball(string, gold, 0, 1, 0, 0.037);
    }
    const page = group(holder, 0, -0.134, 0);
    box(page, cream, 0, 0, 0, 1.462, 2.075, 0.055);
    box(page, "#ecb679", 0, 0.43, 0.029, 1.303, 0.961, 0.016);
    const art = flat(page, 1.286, 0.954, 0.43);
    const text = flat(page, 1.32, 0.773, -0.55);
    const flap = group(page, 0, 0.03, 0.067);
    box(flap, "#ffe4a3", 0, 0.216, 0, 1.346, 0.575, 0.02);
    for (const s of [-1, 1])
      box(
        flap,
        "#d39257",
        s * 0.33,
        0.318,
        0.018,
        0.77,
        0.026,
        0.022,
        0,
        0,
        s * 0.59,
      );
    ball(flap, coral, 0, 0.117, 0.024, 0.117, 0.117, 0.04);
    const badge = group(page, 0.506, 0.789, 0.067);
    ball(badge, gold, 0, 0, 0, 0.16, 0.16, 0.037);
    ball(badge, cream, 0, 0, 0.034, 0.106, 0.106, 0.02);
    const shadow = group(holder);
    shadow.visible = false;
    box(shadow, "#905437", 0, 0, 0, 1.454, 2.061, 0.009);
    const peg = group(holder, 0, -0.134, 0);
    box(peg, wood, 0, 1.012, 0.081, 0.154, 0.361, 0.12, 0, 0, 0.043);
    ball(peg, gold, 0, 1.021, 0.147, 0.053);
    const knot = group(peg);
    for (const s of [-1, 1])
      ball(knot, coral, 0.084 * s, 1.074, 0.146, 0.091, 0.062, 0.039);
    ball(knot, gold, 0, 1.074, 0.185, 0.056);
    const ribbon = group(page, 0.57, 0.896, 0.122);
    for (const s of [-1, 1]) {
      box(
        ribbon,
        "#b83635",
        s * 0.052,
        -0.15,
        -0.016,
        0.108,
        0.31,
        0.026,
        0,
        0,
        0.17 * s,
      );
      ball(ribbon, coral, s * 0.076, 0, 0, 0.1, 0.073, 0.047);
    }
    ball(ribbon, gold, 0, 0, 0.042, 0.097, 0.097, 0.04);
    ball(ribbon, "#ab3724", 0, 0, 0.078, 0.064, 0.064, 0.024);
    ball(ribbon, cream, 0, 0, 0.104, 0.031, 0.031, 0.009);
    return {
      holder,
      string,
      page,
      peg,
      shadow,
      art,
      text,
      flap,
      badge,
      ribbon,
      knot,
      lift: 0,
      key: "",
      index: -1,
    };
  });
  const roll = questRoll(k, cards[1].page);
  const signs = questSigns(k, root, roll.spindle);
  const charms = questCharms(k, root);
  const cord = questCord(k, root);
  let pulse = 0;
  function clear(c: (typeof cards)[number]) {
    c.lift = 0;
    c.key = "";
    c.index = -1;
    for (const m of [c.art, c.text]) {
      m.visible = false;
      m.material.map?.dispose();
      m.material.map = null;
    }
  }
  let pointed = "",
    last = 0;
  function pick(ray: T.Raycaster) {
    if (!root.visible) return;
    const hit = ray
      .intersectObjects(
        cards.filter((c) => c.holder.visible).map((c) => c.holder),
        true,
      )
      .find((h) => {
        let node: T.Object3D = h.object;
        while (node && node !== root) {
          if (!node.visible) return false;
          node = node.parent;
        }
        return true;
      });
    return hit && cards.find((c) => c.holder.getObjectById(hit.object.id));
  }
  let at = 0,
    previous = "",
    direction = 1;
  return {
    root,
    cards,
    roll,
    cord,
    signs,
    charms,
    pickup: questPickup(cards),
    pick,
    hover(ray?: T.Raycaster) {
      roll.hover(!!ray && roll.hit(ray) === "pull");
      pointed = ray ? pick(ray)?.key || "" : "";
      const sign = signs.aim(ray);
      const charm = charms.aim(ray);
      return !!cord.aim(ray) || !!charm || !!sign || !!pointed;
    },
    update(d: Line | null, t: number, still: boolean, wide = true) {
      const dt = Math.max(0, t - last);
      last = t;
      root.visible = !!d?.items.length;
      charms.update(
        !!d && !!d.items.length && (d.items.length === 1 || !!d.expanded),
        wide,
        t,
        still,
      );
      cord.update(
        d?.items[d.pick]?.id || "",
        !!d && d.items.length > 1 && !d.expanded,
        wide,
        t,
        still,
      );
      if (!root.visible) {
        signs.update(0, 0, false, false, 0, t, still);
        roll.reset();
        if (previous) cards.forEach(clear);
        pointed = previous = "";
        return;
      }
      const current = d.items[d.pick]?.id;
      const main = d.items[d.pick];
      roll.update(
        JSON.stringify([current, main?.kit]),
        main?.kit,
        !!d.expanded,
        t,
        still,
      );
      signs.update(
        d.items.length,
        d.pick,
        !!d.gallery,
        d.pinned === current,
        roll.amount,
        t,
        still,
      );
      if (pulse !== (d.play || 0)) {
        pulse = d.play || 0;
        if (pulse) roll.play(t);
      }
      if (current !== previous) {
        direction = cards[0].key && cards[0].index === d.pick ? -1 : 1;
        at = previous ? t : -10;
        pointed = "";
        previous = current;
      }
      const u = still ? 1 : T.MathUtils.smootherstep(t - at, 0, 0.44);
      const slots = lineSlots(d.items.length, d.pick);
      let free = 0;
      cards.forEach((c, i) => {
        const idx = slots[i] < 0 ? -++free : slots[i],
          entry = idx < 0 ? d.prints?.[-idx - 1] : d.items[idx];
        const small = !wide && idx < 0;
        c.string.visible = !!entry && small;
        c.holder.visible = !!entry;
        if (!entry) {
          if (c.key) clear(c);
          return;
        }
        const id = (small ? "mini" : "") + JSON.stringify(entry);
        if (c.key !== id) {
          clear(c);
          c.key = id;
          c.flap.visible = entry.type === "letter";
          c.badge.visible = idx >= 0 && entry.type === "print";
          if (typeof document !== "undefined") {
            c.text.material.map = caption(entry, small);
            c.text.material.needsUpdate = true;
            c.text.visible = true;
            if (entry.cover) {
              const tex = new T.TextureLoader().load(entry.cover, () => {
                if (c.art.material.map !== tex) return;
                const ratio =
                  tex.image.width / tex.image.height / (1.286 / 0.954);
                tex.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
                tex.offset.set(
                  (1 - tex.repeat.x) *
                    (entry.cover === "/hero.webp" ? 0.85 : 0.5),
                  (1 - tex.repeat.y) / 2,
                );
                c.art.visible = true;
              });
              tex.colorSpace = T.SRGBColorSpace;
              c.art.material.map = tex;
              c.art.material.needsUpdate = true;
            }
          }
        }
        c.index = idx;
        const side = i - 1;
        c.knot.visible = !side && d.pinned !== entry.id;
        c.ribbon.visible =
          idx >= 0 &&
          d.pinned === entry.id &&
          (side !== 0 || roll.amount < 0.12);
        c.ribbon.rotation.z = -0.13 + (still ? 0 : 0.052 * Math.sin(t * 2.8));
        c.lift =
          still || roll.held || (!side && roll.amount > 0.01)
            ? 0
            : T.MathUtils.lerp(
                c.lift,
                Number(c.key === pointed),
                1 - Math.exp(-dt * 16),
              );
        c.holder.scale.setScalar(
          (small ? 0.326 : side ? 0.713 : 1.035) * (1 + c.lift * 0.044),
        );
        c.peg.scale.x = 1 + c.lift * 0.18;
        c.holder.position.set(
          side * (small ? 1.044 : 1.399) -
            0.77 * cord.shift +
            direction * 0.41 * (1 - u),
          (small ? 0.16 : side ? 0.395 : 0.046) + c.lift * 0.044,
          side ? 0.057 : 0.222 + 0.127 * Math.sin(u * Math.PI),
        );
        c.holder.rotation.z =
          side * 0.086 +
          (still ? 0 : cord.shift * 0.22) +
          0.04 * c.lift +
          direction * 0.17 * Math.sin(u * Math.PI * 2) * (1 - u) +
          (still ? 0 : 0.013 * Math.sin(t * 1.37 + i));
        if (small) {
          const height = 0.88 * c.holder.scale.y;
          const x =
            c.holder.position.x - height * Math.sin(c.holder.rotation.z);
          const y =
            c.holder.position.y + height * Math.cos(c.holder.rotation.z);
          c.string.position.set(x, y, 0.068);
          c.string.scale.y = 1.09 + 0.063 * x * x - y;
        }
      });
    },
    dispose() {
      signs.dispose();
      charms.dispose();
      roll.dispose();
      for (const c of cards) {
        clear(c);
        for (const m of [c.art, c.text]) {
          m.material.dispose();
          m.geometry.dispose();
        }
      }
    },
  };
}
