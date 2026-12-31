import { frameBench } from "./frameBench";
import { victoryFilm } from "./victoryFilm";
import {postmark} from "./postmark";
import {draftMarks} from "./draftMarks";
import { questPrint } from "./questPrint";
import { pennant, plaque, salute, trophy } from "./laurels";
import { ballotBox } from "./ballotBox";
import { checkRail } from "./checkRail";
import { matColors } from "./feed";
import * as T from "three";
import { workshop, gold, cream, teal, coral, wood } from "./workshop";
import type { Podium, Paper } from "./feed";
import { costume } from "./cast";

type Kit = ReturnType<typeof workshop>;
const ink = "#352239";
function medal(k: Kit, g: T.Group, tint: string) {
  const { part, ring, ball, box } = k;
  for (const s of [-1, 1])
    box(
      g,
      s === 1 ? coral : "#a0304c",
      s * 0.15,
      -0.37,
      -0.06,
      0.19,
      0.56,
      0.048,
      0,
      0,
      s * 0.27,
    );
  ball(g, tint, 0, 0, 0, 0.42, 0.42, 0.1);
  part(g, ring, cream, 0, 0, 0.061, 0.35, 0.35, 0.35);
  for (let n = 0; n < 5; n++)
    box(
      g,
      cream,
      0.104 * Math.sin(n * 1.257),
      0.104 * Math.cos(n * 1.257),
      0.106,
      0.127,
      0.28,
      0.04,
      0,
      0,
      -n * 1.257,
    );
}
export function insignia(k: Kit) {
  const g = k.group(k.root, 0, 0.75, 3.36);
  k.cylinder(g, ink, 0, -0.57, 0, 0.66, 0.25);
  k.cylinder(g, gold, 0, -0.41, 0, 0.61, 0.08);
  const badge = k.group(g, 0, 0.27, 0);
  medal(k, badge, gold);
  k.moves.push((t) => {
    badge.position.y = 0.3 + 0.07 * Math.sin(t * 2);
    badge.rotation.y = 0.37 * Math.sin(t * 2);
    badge.rotation.x = -0.24;
  });
  return g;
}
export function ceremony(
  parent: T.Group,
  data: Podium,
  t0: number,
  seen = false,
  delay = 0,
  fromBell = false,
) {
  const k = workshop(),
    { box, part, ring, group, root, cylinder, ball, shade, companion } = k;
  parent.add(root);
  root.position.set(0, 0, 1.3);
  cylinder(root, ink, 0, 0.11, 0, 3.39, 0.18);
  cylinder(root, gold, 0, 0.21, 0, 3.34, 0.055);
  cylinder(root, "#69418e", 0, 0.249, 0, 3.27, 0.05);
  const flags = [-1, 1].map((s) => {
    const pole = group(root, s * 2.86, 0, -1.35);
    cylinder(pole, gold, 0, 2, 0, 0.047, 4);
    ball(pole, gold, 0, 4.08, 0, 0.12);
    return pennant(k, pole, s, !!data.battle);
  });
  const seats = [0, 1, 2].map((i) => {
    const row = data.lineup[i],
      rank = row?.rank || i + 1;
    const h = row ? Math.max(0.63, 1.55 - (rank - 1) * 0.37) : 0.45;
    const color = [gold, "#ade2fa", "#ef925b"][rank - 1] || teal;
    const seat = group(root, [0, -1.76, 1.76][i], 0, i ? 0 : 0.16);
    const trim = group(seat);
    cylinder(trim, ink, 0, h / 2, 0, 0.82, h);
    for (const y of [0.08, h - 0.11, h])
      cylinder(trim, color, 0, y, 0, 0.85, 0.064);
    for (let j = 0; j < 24; j++)
      cylinder(
        trim,
        "#714978",
        0.81 * Math.sin((j * Math.PI) / 12),
        h * 0.5,
        0.81 * Math.cos((j * Math.PI) / 12),
        0.021,
        Math.max(0.12, h - 0.27),
      );
    const mark = group(trim, 0, h * 0.52, 0.84);
    mark.scale.setScalar(Math.min(0.38, h * 0.42));
    mark.position.y = h - 0.21;
    mark.visible = !!row && h > 1;
    medal(k, mark, color);
    const halo = group(seat, 0, h + 0.045, 0);
    part(halo, ring, cream, 0, 0, 0, 0.83, 0.83, 0.83, Math.PI / 2);
    shade(seat, 0, h + 0.05, 0, 1.65);
    const look = costume(row?.shell);
    const pet = row && companion(seat, look.color, 1, i, look.shell);
    const sign = row && plaque(k, seat, row, !!data.weekly, color);
    const cup = pet && rank === 1 ? trophy(k, pet.body) : undefined;
    const film = victoryFilm(k,seat,row,!!data.weekly);
    return { seat, h, pet, halo, trim, reel:film.reel, film, sign, cup, rank };
  });
  const register=group(root,0,.295,3.64);
  const cover=group(register);
  box(register,wood,0,-.17,0,1.22,.22,.68);
  box(register,gold,0,-.075,0,1.16,.05,.66);
  shade(register,0,-.282,0,1.98,1.16);
  cover.rotation.x=-.91;
  box(cover,"#0d5f50",0,0,0,1.08,.88,.134);
  for(const side of [-1,1]){
    box(cover,cream,side*.245,0,.094,.48,.762,.081,0,.08*side);
    for(let j=-2;j<3;j++)box(cover,j===2?coral:"#b38855",side*.257,j*.105,.151,.309,.022,.016);
  }
  box(cover,"#cb3741",.062,-.263,.173,.076,.462,.028);
  for(let i=-2;i<=2;i++)part(cover,ring,gold,0,.135*i,.127,.081,.081,.072,Math.PI/2);
  const petals = Array.from({ length: 32 }, (_, i) => {
    const p = group(root);
    box(p, [cream, gold, teal, coral][i % 4], 0, 0, 0, 0.067, 0.128, 0.017);
    return p;
  });
  k.finish();
  for (const {reel} of seats) reel.traverse(o=>{o.castShadow=o.receiveShadow=false});
  let selected = seen ? data.pick : -1,
    changed = t0;
  return {
    root,
    seats,register,
    flags,
    present(camera:T.OrthographicCamera,w:number,h:number) {
      for(const {film} of seats) film.present(camera,w,h);
    },
    update(t: number, pick: number, still: boolean) {
      register.visible=!!data.lineup.length&&pick<0;
      cover.rotation.x=-.91+(still?0:.072*Math.sin(t*2.8));
      flags.forEach((f) => f.update(still ? 1 : t));
      if (pick !== selected) {
        changed = t;
        selected = pick;
      }
      const age = t < t0 ? 4 : t - t0 - delay;
      seats.forEach(({ seat, h, pet, halo, film }, i) => {
        const u = still
          ? 1
          : T.MathUtils.smootherstep(
              age,
              [0.39, 0.22, 0.09][i],
              [1, 0.85, 0.7][i],
            );
        const focus = i === pick;
        const rise = still ? 1 : T.MathUtils.smootherstep(t - changed, 0, 0.39);
        const sign = seats[i].sign;
        if (sign) {
          sign.g.rotation.x = -0.26 - (focus ? 0.12 * rise : 0);
          sign.g.position.y = 0.458 + (focus ? 0.225 * rise : 0);
        }

        // When a rehearsal starts the three empty drums are already in view.
        // Extend their sleeves from the existing height before revealing each pet.
        seat.position.y = 0.28 - (1 - u) * (fromBell ? h - .45 : h + .27);
        seat.visible = fromBell || u > 0.01;
        if (fromBell) {
          const visibleHeight = .45 + (h-.45)*u;
          seats[i].trim.scale.y = visibleHeight / h;
          seats[i].trim.position.y = h - visibleHeight;
          sign?.g.scale.setScalar(T.MathUtils.smootherstep(u,.42,.96));
          if (pet) {
            pet.actor.visible = u > .01;
            pet.actor.scale.setScalar(T.MathUtils.smootherstep(u,0,.54));
          }
        }
        halo.visible = focus;
        film.update(focus,t-changed,still);
        if (pet) {
          const jump =
            Math.sin(u * Math.PI) * 0.31 +
            (focus ? 0.27 * Math.sin(rise * Math.PI) : 0);
          pet.actor.position.y = h + 0.08 + jump;
          pet.actor.rotation.y = still ? 0 : Math.sin(t * 1.5 + i) * 0.19;
          // The neighbours follow the selected medal, then nod in sequence.
          const other = pick >= 0 && !focus;
          const side = other ? Math.sign(seats[pick].seat.position.x-seat.position.x) : 0;
          const nod = still || !other ? 0 : Math.sin(Math.PI*T.MathUtils.smootherstep(t-changed,.18+i*.09,.78+i*.09));
          pet.actor.rotation.y += side * rise * .49;
          pet.actor.rotation.x = focus ? -0.09 : 0.03+.21*nod;
          pet.look(side * rise * .67, other ? -.08 : 0);
          pet.signal(nod>.32 ? side : 0);
          pet.emote(
            focus && !still && t-changed<1.34
              ? "dance"
              : focus || nod>0 || seats[i].rank === 1
                ? "happy"
                : "curious",
          );
        }
      });
      petals.forEach((p, i) => {
        const f = (age - 0.55 - i * 0.019) / 1.7;
        p.visible = !still && data.lineup.length > 0 && f > 0 && f < 1;
        p.position.set(
          3.2 * Math.sin(i * 21 + f * 0.41),
          4.8 - 4.6 * f * f,
          1.54 + Math.cos(i * 3),
        );
        p.rotation.set(i + f * 7, f * 8, i + f * 5);
      });
      k.moves.forEach((move) => move(still ? 1 : t));
      seats.forEach(({ pet, cup, rank }, i) => {
        if (!pet) return;
        const entry = age - [1, 0.85, 0.7][i];
        const since = pick === i ? Math.min(entry, t - changed) : entry;
        salute(pet, cup, rank, since, still);
      });
    },
    dispose() {
      flags.forEach((f) => f.dispose());
      for (const seat of seats) {seat.sign?.dispose();seat.film.dispose();}
      parent.remove(root);
      k.dispose();
    },
  };
}

export function clerk(k: Kit) {
  const { root, group, box, cylinder, ball, companion, shade } = k;
  const desk = group(root, 0, 0, 2.14);
  desk.visible = false;
  box(desk, wood, 0, 0.56, 0, 5.8, 1.16, 2.43);
  box(desk, gold, 0, 1.1, 0, 5.99, 0.095, 2.64);
  box(desk, "#efab68", 0, 1.23, 0, 6.04, 0.2, 2.7);
  box(desk, "#316d69", 0, 1.34, 0, 4.98, 0.046, 2.26);
  const pet = companion(desk, costume("Frost").color, 1.05, 0, "Frost");
  const ballot = ballotBox(k, desk);
  const rail = checkRail(k, desk);
  const sheet = group(desk);
  const letter = questPrint(k, sheet, pet);
  const draft = draftMarks(k,sheet);
  const clip = group(sheet, -0.555, 0.812, 0.07);
  for (const x of [-0.059, 0.059]) cylinder(clip, gold, x, 0, 0, 0.017, 0.33);
  for (const side of [-1, 1])
    box(clip, gold, 0, side * 0.163, 0, 0.135, 0.032, 0.033);
  const post = postmark(k,desk,sheet);
  const {stub, seal, stamp} = post;
  const backing=group(sheet);
  box(backing, "#fff2cf", 0, 0, 0, 1.54, 1.94, 0.054);
  box(backing, "#b94532", 0, -0.79, 0.035, 1.27, 0.033, 0.02);
  for (let i = 0; i < 3; i++)
    box(
      backing,
      "#c88050",
      -0.21,
      -0.43 - 0.1 * i,
      0.041,
      0.79 - i * 0.15,
      0.036,
      0.02,
    );
  for (let i = 0; i < 7; i++)
    box(
      backing,
      i === 0 ? coral : "#af7547",
      0,
      0.68 - i * 0.204,
      -0.044,
      i === 0 ? 0.8 : 1.23 - i * 0.031,
      i === 0 ? 0.1 : 0.033,
      0.013,
    );
  const pin = group(sheet, 0, 0.89, 0.07);
  ball(pin, coral, 0, 0, 0, 0.091);
  const pic = new T.Mesh(
    new T.PlaneGeometry(1.32, 1.08),
    new T.MeshBasicMaterial({ color: 0xffffff, toneMapped:false }),
  );
  const bench=frameBench(k,pic.material);
  sheet.add(pic);
  pic.position.set(0, 0.232, 0.04);
  const frames = matColors.map((color) => {
    const rim = group(sheet, 0, 0.232, 0.068);
    for (const s of [-1, 1]) {
      box(rim, color, 0, s * 0.58, 0, 1.48, 0.081, 0.064);
      box(rim, color, s * 0.7, 0, 0, 0.081, 1.09, 0.064);
      box(rim, gold, 0, s * 0.548, 0.031, 1.36, 0.014, 0.009);
      box(rim, gold, s * 0.668, 0, 0.031, 0.014, 1.08, 0.009);
      for (const r of [-1, 1]) ball(rim, gold, r * 0.7, s * 0.58, 0.033, 0.023);
    }
    return rim;
  });
  let activeMat = "",
    fittedAt = 0;
  for (const side of [-1, 1]) {
    box(desk, "#cfb475", 0, 1.365, side * 1.04, 4.69, .005, .016);
    box(desk, "#cfb475", side * 2.34, 1.365, 0, .016, .005, 2.08);
    for (const end of [-1, 1]) ball(desk, gold, side * 2.34, 1.37, end * 1.04, .052, .018, .052);
  }
  for (let i = 0; i < 3; i++) {
    const book = group(desk, -2.02, 1.46 + i * .16, -.46);
    book.rotation.y = i * .139;
    const cover = [coral, gold, teal][i];
    box(book, cream, 0, 0, 0, .71, .124, 1.04);
    for (const side of [-1,1]) box(book, cover, 0, side * .064, 0, .76, .029, 1.1);
    box(book, cover, -.345, 0, 0, .079, .15, 1.1);
    box(book, i === 1 ? teal : coral, .1 + i * .04, 0, .55, .098, .019, .21);
    box(book, gold, 0, .08, 0, .32, .009, .36);
    box(book, cream, 0, .085, 0, .283, .009, .321);
  }
  shade(desk, -0.96, 1.37, -0.56, 1.39);
  const pencils = group(desk);
  for (let i = 0; i < 2; i++)
    box(
      pencils,
      i ? gold : coral,
      1.69 + i * 0.19,
      1.392,
      0.34,
      0.085,
      0.082,
      1.18,
      0,
      0.22,
    );
  let key = "",
    cover = "",
    rotation = 0,
    began = 0;
  return {
    desk,
    pet, draft, post, bench, pic,
    ballot,
    rail,
    stub,
    clip,
    stamp,
    frames,
    seal,
    sheet,
    letter,
    update(d: Paper | null, t: number, still: boolean) {
      pet.actor.rotation.z=0;
      pet.actor.scale.setScalar(1.05);
      pet.look(0, 0);
      desk.visible = !!d;
      const drawing = draft.update(d,t,still);
      const release = post.update(d,t,still);
      pencils.visible = !draft.root.visible && !d?.post;
      backing.visible=!d?.print || !!d.print.entry;
      letter.update(d?.print, d?.id || "", d?.status === "rules", t, still);
      sheet.scale.setScalar(1);
      pic.position.set(
        0,
        d?.print?.entry ? 0.206 : d?.print ? 0.4 : 0.232,
        d?.print ? (d.print.entry ? .065 : .009) : .04,
      );
      pic.visible = !(d?.print || d?.draft) || !!d?.cover;
      if (d?.print) {
        const tex = pic.material.map?.image;
        const ratio = d.print.compact ? 1.6 : 1;
        const fit = tex?.width
          ? Math.min(
              (1.345 * ratio) / tex.width,
              (d.print.entry ? 1.068 : d.print.compact ? 0.626 : 0.724) /
                tex.height,
            )
          : 0;
        pic.scale.set(
          (fit * (tex?.width || 0)) / 1.32 / ratio,
          (fit * (tex?.height || 0)) / 1.08,
          1,
        );
      } else if (pic.material.map?.image?.width) {
        const img = pic.material.map.image;
        const ratio = img.width / img.height / (1.32 / 1.08);
        pic.scale.set(Math.min(1, ratio), Math.min(1, 1 / ratio), 1);
      }
      ballot.update(d, t, still);
      rail.update(
        d?.status === "prepare" ? d.leaf : undefined,
        d?.checked || [],
        t,
        still,
      );
      clip.visible = !!d?.revision;
      if (!d) {
        key = "";
        if (cover) {
          pic.material.map?.dispose();
          pic.material.map = null;
          pic.material.needsUpdate = true;
          cover = "";
        }
        activeMat = "";
        return;
      }
      if (d.id !== key) {
        key = d.id;
        began = t;
        rotation = 0;
      }
      const mat = d.mat || "";
      if (mat !== activeMat) {
        activeMat = mat;
        fittedAt = t;
      }
      frames.forEach((rim, i) => {
        rim.visible = matColors[i] === mat && !!d.cover && (d.reveal ?? 1) > 0;
        if (!rim.visible) return;
        const amount = T.MathUtils.clamp(d.reveal ?? 1, 0, 1);
        const lift = still
          ? 0
          : 1 - T.MathUtils.smootherstep(t - fittedAt, 0, 0.42);
        rim.position.set((1 - amount) * 1.65, 0.232, 0.068 + 0.38 * lift);
        rim.rotation.z = 0.18 * lift;
      });
      // A local sample texture is never a draft attachment.
      const textureSrc=d.cover || d.bench?.sample || "";
      if (cover !== textureSrc) {
        cover = textureSrc;
        pic.material.map?.dispose();
        pic.material.map = null;
        if (typeof document !== "undefined" && textureSrc) {
          pic.material.map = new T.TextureLoader().load(textureSrc, (tex) => {
            tex.colorSpace = T.SRGBColorSpace;
            const ratio = tex.image.width / tex.image.height / (1.32 / 1.08);
            if (pic.material.map === tex)
              pic.scale.set(Math.min(1, ratio), Math.min(1, 1 / ratio), 1);
          });
          pic.material.map.colorSpace = T.SRGBColorSpace;
        }
        pic.material.needsUpdate = true;
      }
      const u = still ? 1 : T.MathUtils.smootherstep(t - began, 0.08, 0.93);
      const received = d.status === "received", ready = d.status === "sending" || d.post==="checking";
      sheet.position.set(
        0.45 * u,
        2.66 - 1.2 * u + 0.42 * Math.sin(u * Math.PI),
        -2.72 + u * 3,
      );
      const z = d.status === "rules" && !d.print ? 1 : 0;
      rotation = still ? z : T.MathUtils.lerp(rotation, z, 0.24);
      sheet.position.y += 0.87 * Math.sin(rotation * Math.PI);
      sheet.rotation.set(
        -1.55 * u,
        rotation * Math.PI,
        -0.15 + 0.25 * Math.sin(Math.PI * u),
      );
      pin.position.z = 0.04 + u * 0.58;
      pin.visible = u < 0.48 && !d.print;
      pet.actor.position.set(-1.01, 1.37 + 0.28 * Math.sin(Math.PI * u), -0.38);
      pet.actor.rotation.y =
        0.63 -
        0.39 * u +
        (rail.root.visible ? 0.24 + 0.19 * rail.lamp.position.x : 0);
      pet.signal(ready ? 1 : 0);
      pet.actor.rotation.x = ready
        ? 0.14
        : received && !still
          ? -0.21 * Math.sin(Math.PI * release)
          : 0;
      pet.emote(received ? "happy" : ready ? "idle" : "curious");
      if (draft.root.visible) {
        const cheer = drawing >= .67 ? Math.sin(Math.PI*(drawing-.67)/.41) : 0;
        pet.look(.62,-.12);
        pet.actor.position.y += .142 * cheer;
        pet.actor.rotation.x = -.17 * cheer;
        pet.signal(drawing >= 0 ? 1 : 0);
        pet.emote(drawing >= .67 ? "happy" : "curious");
      }
      if(d.post==="closed"&&!ready){
        pet.look(.8,-.42);
        pet.actor.rotation.z=-.12;
        pet.signal(1);
        pet.emote("curious");
      }
      if (d.post && (ready || received || d.post==="verify")) {
        pet.look(d.receipt?.raised ? .38 : .65, d.receipt?.raised ? .12 : -.22);
        pet.signal(ready ? 1 : 0);
        pet.emote(received ? "happy" : "curious");
        pet.actor.rotation.z = d.post==="verify" ? -.15 : 0;
      }
    },
    dispose() {
      post.dispose();
      bench.dispose();
      draft.dispose();
      letter.dispose();
      rail.dispose();
      pic.material.map?.dispose();
      pic.material.dispose();
      pic.geometry.dispose();
    },
  };
}
