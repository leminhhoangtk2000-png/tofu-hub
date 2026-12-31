import {vacantHook} from "./vacantHook";
import {studioTools,hangingGarden} from "./firstFrame";
import {parquet,blossomLamp} from "./parquet";
import {courtHall} from "./court";
import {marquee} from "./marquee";
import {artistTrolley,trolleyKey} from "./artistTrolley";
import {refereeBook} from "./rankBook";
import {playTrain} from "./playTrain";
import {challengeWheel} from "./challengeWheel";
import { wallLabel } from "./wallLabel";
import { ceremonyBell } from "./ceremonyBell";
import { honourWalk } from "./honourWalk";
import {letterTools} from "./letterTools";
import {curatorTools} from "./curatorTools";
import {gramophone} from "./gramophone";
import {balconySeats} from "./grandstand";
import {galleryFriends} from "./galleryFriends";
import {questLodge} from "./questLodge";
import {sketchDesk} from "./sketchDesk";
import {quiet} from "./quiet";
import {landscape,moulding} from "./salon";
import {pictureLight} from "./pictureLight";
import {artistNote} from "./artistNote";
import { keepsake, type KeepsakeFeed } from "./keepsake";
import { foldMap } from "./foldMap";
import { fittingStage } from "./fittingStage";
import { quilt } from "./quilt";
import {studio,type StudioFeed} from "./studio";
import {treasures,type TrailFeed} from "./treasures";
import {carousel,type CarouselFeed} from "./carousel";
import {mosaic} from "./mosaic";
import {line} from "./notices";
import { projector } from "./projector";
import { lantern } from "./lantern";
import { booth } from "./booth";
import { rehearsalStage } from "./rehearsal";
import { tournament, type Tournament } from "./tournament";
import { dressingTools } from "./portrait";
import {shelf} from "./shelf";
import {album,printClip} from "./album";
import { mailbox } from "./mailbox";
import { journal } from "./journal";
import { atelier } from "./atelier";
import { ceremony, clerk, insignia } from "./ceremony";
import { loupe } from "./loupe";
import type { Podium } from "./feed";
import { table } from "./table";
import type { Duel } from "./feed";
import { writingSurface } from "./props";
import { arenaSeats, cast, costume } from "./cast";
import * as T from "three";
import { workshop, cream, wood, teal, coral, gold, violet } from "./workshop";

const ink = "#34324b",
  rose = "#ee7294",
  mint = "#68d8b5";
const palettes = [
  ["#ffe7bc", "#ed9052", "#fbc598", "#af5e3a"],
  ["#ffda9e", "#d44931", "#f8c283", "#8a3c27"],
  ["#ffe3bd", "#58a894", "#dfa879", "#205552"],
  ["#273654", "#198e8a", "#b46a57", "#164e60"],
  ["#8274c0", "#524891", "#ad97d9", "#392e6b"],
];
export function interior(
  index: number,
  compact: boolean,
  shell: string,
  art: string[] = [],
  owned: string[] = ["Original"],
  resizedPrints?: ReadonlyMap<string, HTMLImageElement>,
) {
  const k = workshop(),
    {
      box,
      ball,
      part,
      cylinder,
      group,
      root,
      shade,
      moves,
      companion,
      cone,
      ring,
    } = k;
  const [wall, accent, oak, dark] = palettes[index];
  const W = compact ? 5.1 : 8.7,
    X = compact ? 2.48 : 4.18;
  const balcony = balconySeats();
  const foreground: T.Group[] = [];
  const places = [
    group(root, -X, 0, 1),
    group(root, 0, 0, compact ? -2 : -0.74),
    group(root, X, 0, 1),
  ];
  // Keep artwork IDs in feed order. Only the physical positions change.
  const heroSlot=index===2&&art[0]?0:1;
  if(heroSlot===0)[places[0],places[1]]=[places[1],places[0]];
  const reliefs: ReturnType<typeof landscape>[] = [];
  const pictureLights = new Map<T.Group,ReturnType<typeof pictureLight>>();
  const prints = new Map<
    T.Group,
    T.Mesh<T.PlaneGeometry, T.MeshBasicMaterial>
  >();
  const frames: { mount: T.Group; width: number; height: number; y: number }[] =
    [];
  function hang(
    mount: T.Group,
    width: number,
    height: number,
    y: number,
  ) {
    const url = art[3 + frames.length];
    mount.userData.restZ = mount.position.z;
    mount.userData.restScale = compact && frames.length > 0 ? 0.38 : 1;
    mount.scale.setScalar(mount.userData.restScale);
    mount.position.y = y * (1 - mount.scale.y);
    frames.push({ mount, width, height, y });
    if (!url) {
      const slot=frames.length-1;
      reliefs.push(art.length<=3 && [1,3,4,6].includes(slot) ? hangingGarden(k,mount,y,slot) : landscape(k,mount,width,height,y,art.length<=3&&slot===5?1:slot));
      return;
    }
    print(mount, url, width, height, y, 0);
  }
  const resources: Array<{ dispose(): void }> = [];
  const colors = [gold, teal, rose, violet, coral];
  function plant(parent: T.Group, x: number, y: number, z: number, size = 1) {
    const p = group(parent, x, y, z);
    p.scale.setScalar(size);
    if(index===2)foreground.push(p);
    shade(p, 0, 0.01, 0, 1.65);
    cylinder(p, cream, 0, 0.38, 0, 0.44, 0.75);
    cylinder(p, accent, 0, 0.69, 0, 0.48, 0.125);
    cylinder(p, wood, 0, 0.76, 0, 0.38, 0.045);
    for (let i = -2; i <= 2; i++) {
      part(
        p,
        new T.SphereGeometry(1, 10, 8),
        i % 2 ? "#339075" : "#6ec776",
        0.22 * i,
        1.17 + (2 - Math.abs(i)) * 0.18,
        Math.cos(i) * 0.16,
        0.19,
        0.65,
        0.16,
        0,
        0,
        -i * 0.49,
      );
    }
  }
  function trophy(g: T.Group, x: number, y: number, z: number, size: number) {
    const cup = group(g, x, y, z);
    cup.scale.setScalar(size);
    cylinder(cup, dark, 0, 0.09, 0, 0.52, 0.18);
    cylinder(cup, gold, 0, 0.34, 0, 0.16, 0.46);
    part(cup, cone, gold, 0, 0.88, 0, 0.63, 0.83, 0.63, Math.PI);
    cylinder(cup, "#d78718", 0, 1.3, 0, 0.59, 0.035);
    part(cup, ring, "#ffdc71", 0, 1.32, 0, 0.615, 0.615, 0.61, Math.PI / 2);
    for (const d of [-1, 1])
      part(cup, ring, gold, d * 0.56, 0.99, 0, 0.31, 0.3, 0.3);
    ball(cup, cream, 0, 0.95, 0.4, 0.115);
  }
  function desk(g: T.Group, w: number, c: string, h = 1.04) {
    shade(g, 0, 0.012, 0, w * 1.55, 2.72);
    box(g, dark, 0, 0.15, 0, w - 0.24, 0.26, 1.19);
    box(g, c, 0, h / 2, 0, w - 0.19, h - 0.14, 1.2);
    box(g, cream, 0, h, 0, w, 0.17, 1.4);
    box(g, gold, 0, h - 0.21, 0.61, w - 0.22, 0.047, 0.036);
    for (const s of [-1, 1])
      ball(g, gold, s * (w / 2 - 0.31), h * 0.51, 0.62, 0.064);
  }
  // Parquet, inset wall panels, trim and a large round window with scenery beyond the glass.
  box(root, dark, 0, -0.31, 0, 38, 0.4, 34);
  const court=index===4?courtHall(k,compact):null;
  if(index===2)parquet(k);
  else if(!court)for (let i = -7; i < 24; i++)
    for (let j = index===3?-5:-3; j < (index===3?5:3); j++)
      box(
        root,
        [oak, oak, index === 3 ? "#c57a58" : "#ffdaab"][
          Math.abs(i + 2 * j) % 3
        ],
        j * 4.7 + (i % 2) * 2.35,
        -0.065,
        i * 0.73,
        4.69,
        0.13,
        0.722,
      );
  box(root, wall, 0, 4, -5.5, 40, 26, 0.42);
  for (let j = -12; j <= 12; j++) {
    box(root, accent, j * 1.29, 0.82, -5.22, 1.27, 1.64, 0.19);
    box(root, dark, j * 1.29, 0.83, -5.1, 1.02, 1.29, 0.07);
    box(root, accent, j * 1.29, 0.83, -5.05, 0.95, 1.2, 0.06);
  }
  for (const y of [0.16, 1.71, index === 2 ? 7.66 : 6.77])
    box(root, dark, 0, y, -5.09, 32, 0.2, 0.36);
  box(root, gold, 0, 1.85, -5.08, 32, 0.066, 0.34);
  if (index === 0) {
    const window = group(root, 0, 4.03, -5.03);
    part(window, ring, cream, 0, 0, 0, 2.05, 2.05, 2);
    part(
      window,
      new T.CylinderGeometry(1, 1, 1, 64),
      "#90dafa",
      0,
      0,
      0,
      1.97,
      0.12,
      1.97,
      Math.PI / 2,
    );
    ball(window, "#ffe896", 0.78, 0.64, 0.09, 0.47, 0.47, 0.067);
    for (let i = -1; i <= 1; i++)
      ball(
        window,
        cream,
        -0.79 + i * 0.33,
        0.36 + (i === 0 ? 0.13 : 0),
        0.12,
        0.41,
        0.22,
        0.08,
      );
    for (const s of [-1, 1]) {
      ball(
        window,
        s > 0 ? teal : mint,
        0.55 * s,
        -0.94,
        0.12,
        0.93,
        0.58,
        0.085,
      );
      box(window, cream, s * 0.94, 0, 0.23, 0.076, 3.56, 0.1);
    }
    box(window, cream, 0, -0.19, 0.235, 4, 0.09, 0.12);
    box(root, cream, 0, 1.99, -4.83, 4.7, 0.18, 0.77);
  } else if (index === 1) {
    // Pinned treasure map with a dotted trail and brass tacks.
    box(root, wood, 0, 3.82, -5, 4.62, 3.72, 0.28);
    box(root, cream, 0, 3.82, -4.81, 4.31, 3.46, 0.14);
    for (const s of [-1, 1]) {
      for (const side of [-1, 1])
        ball(root, gold, s * 1.96, 3.82 + side * 1.48, -4.66, 0.095);
      ball(root, mint, s * 1.13, 3.82 - s * 0.68, -4.7, 0.81, 0.5, 0.08);
      box(root, coral, 1.28, 4.65, -4.49, 0.76, 0.15, 0.12, 0, 0, s * 0.79);
    }
    for (let j = 0; j < 16; j++)
      ball(
        root,
        wood,
        -1.53 + j * 0.16,
        2.98 + j * 0.093 + 0.37 * Math.sin(j * 0.52),
        -4.52,
        0.05,
      );
  } else if (index === 2) {
    const mural = group(root, 0, 0, -5);
    hang(mural, 4.15, 2.7, 3.74);
    box(root, gold, 0, 5.28, -4.6, 2.59, 0.13, 0.36);
  } else if (index === 3) {
    box(root, "#243e56", 0, 4, -5, 2 * W, 7, 0.14);
    for (let j = -12; j <= 12; j++) {
      const bar = group(root, j * 0.31, 1.85, -4.8);
      box(bar, colors[Math.abs(j) % 5], 0, 0.5, 0, 0.21, 1, 0.1);
      moves.push(
        (t) =>
          (bar.scale.y = 0.46 + 1.24 * Math.abs(Math.sin(t * 2.5 + j * 0.51))),
      );
    }
    for (const s of [-1, 1]) {
      ball(root, gold, s * 0.48, 3.91, -4.58, 0.33, 0.24, 0.13);
      box(root, gold, s * 0.48, 4.45, -4.58, 0.125, 1.16, 0.15);
    }
    box(root, gold, 0, 5, -4.58, 1.08, 0.24, 0.14);
  } else {
    // Team crest and polished crossed blades.
    const crestY=compact?4.79:3.81;
    part(root, ring, gold, 0, crestY, -4.84, 1.69, 1.69, 1.69);
    ball(root, ink, 0, crestY, -4.94, 1.68, 1.68, 0.19);
    for (const s of [-1, 1]) {
      const sword = group(root, 0, crestY+.02, -4.52 + s * 0.075);
      sword.rotation.z = s * 0.72;
      box(sword, cream, 0, 0.35, 0, 0.26, 2.16, 0.105);
      box(sword, gold, 0, -0.7, 0, 0.91, 0.16, 0.14);
      box(sword, coral, 0, -1, 0, 0.17, 0.47, 0.13);
      ball(sword, gold, 0, -1.27, 0, 0.16);
    }
  }
  for (const s of [-1, 1]) {
    const wing = group(root, s * W, 0, -5.21);
    if (index === 4) wing.visible=false;
    if (index === 3) wing.visible=false;
    wing.rotation.y = (-s * Math.PI) / 2;
    box(wing, wall, s * 6, 3, 0, 12, 7, 0.25);
    box(wing, accent, s * 6, 0.83, 0.14, 12, 1.66, 0.19);
    box(wing, dark, s * 6, 1.7, 0.18, 12, 0.13, 0.27);
    const shelf = group(root, (s * (W + 2.43)) / 2, 0, -4.9);
    const length = W - 2.85;
    if (index === 3) {
      for (let j = 0; j < 9; j++) {
        const x = s * (2.88 + ((W - 2.96) * j) / 8);
        box(
          root,
          j % 2 ? "#b52e55" : "#e24c60",
          x,
          3.14,
          -4.28 + 0.08 * (j % 2),
          length / 7,
          6.48,
          0.68,
          0,
          0,
          s * 0.11,
        );
        ball(root, gold, x, 2.49, -3.89, 0.136);
      }
    } else if (index === 4) {
      for (let j = 0; j < 2; j++) {
        const stand = group(shelf, 0, 1.89 + 1.42 * j, 0.92 - j * 0.56);
        box(stand, dark, 0, 0, 0, length, 0.48, 1.33);
        box(stand, gold, 0, 0.17, 0.67, length, 0.065, 0.075);
        for (let n = 0; n < (compact ? 2 : 5); n++) {
          const fan = companion(
            stand,
            cast[(n + 2 * j + s + 1) % 7].color,
            0.68,
            n,
            cast[(n + 2 * j + s + 1) % 7].shell,
          );
          fan.actor.position.x = (n - (compact ? 0.5 : 2)) * 1.13;
          balcony.audience.push({fan, side:s, row:j, column:n});
        }
      }
    } else if (index === 2) {
      for (let j = -1; j <= 1; j++) {
        const frame = group(shelf, j * length * 0.319, 0, 0);
        hang(
          frame,
          1.52,
          1.62 + 0.74 * (1 - Math.abs(j)),
          3.69,
        );
      }
    } else
      for (let j = 0; j < 2; j++) {
        const y = 2.32 + j * 1.58;
        box(shelf, dark, 0, y, 0, length, 0.14, 0.74);
        box(shelf, cream, 0, y + 0.105, 0, length, 0.08, 0.76);
        for (let i = 0; i < Math.floor(length / 0.26) - 4; i++) {
          const h = 0.52 + 0.41 * Math.abs(Math.sin(i * 4 + j));
          const x = -length / 2 + 0.2 + i * 0.253;
          box(
            shelf,
            colors[(i + j) % 5],
            x,
            y + 0.16 + h / 2,
            0,
            0.23,
            h,
            0.49,
          );
          box(shelf, cream, x, y + 0.29, 0.255, 0.21, 0.06, 0.025);
        }
        if (j) trophy(shelf, length / 2 - 0.55, y + 0.14, 0, 0.74);
        else plant(shelf, length / 2 - 0.54, y + 0.14, 0, 0.57);
      }
    if (index !== 4) plant(root, s * (W - 0.85), 0, -2.48, 1.48);
    if (compact && index !== 3 && index !== 4) {
      const seat = group(root, s * 3.24, 0, 6.45);
      foreground.push(seat);
      seat.rotation.y = -s * 0.49;
      shade(seat, 0, 0.01, 0, 3);
      if (index === 2) seat.visible = false;
      else {
        plant(seat, 0, 0, 0, 1.56);
        box(seat, wood, -s * 1.16, 0.38, 0.2, 0.96, 0.76, 0.85);
        box(seat, gold, -s * 1.16, 0.81, 0.2, 1.02, 0.14, 0.9);
      }
    }
    if(index===4)continue;
    const lamp = group(
      root,
      s * (index === 2 ? (compact ? 4.67 : 7.42) : compact ? 3.2 : 5.5),
      index === 2 ? 6.15 : 5.49,
      -2.54,
    );

    if(index===2){blossomLamp(k,lamp);foreground.push(lamp);continue}
    cylinder(lamp, dark, 0, 2.1, 0, 0.036, 4);
    part(lamp, cone, accent, 0, 0, 0, 0.72, 0.57, 0.72);
    cylinder(lamp, gold, 0, -0.28, 0, 0.74, 0.09);
    ball(lamp, "#fff8bd", 0, -0.3, 0, 0.28);
  }
  // Oval woven rug and garland
  for (const [i, c] of [dark, cream, accent].entries())
    cylinder(
      root,
      c,
      0,
      0.017 + i * 0.017,
      0.16,
      X + 1.84 - i * 0.15,
      0.026,
      3.85 - i * 0.15,
    );
  for (let i = 0; i < 48; i++) {
    const a = (i * Math.PI) / 24;
    box(
      root,
      cream,
      Math.sin(a) * (X + 1.24),
      0.073,
      Math.cos(a) * 3.27 + 0.16,
      0.19,
      0.022,
      0.057,
      0,
      a,
    );
  }
  if (index !== 2 && index !== 3 && index !== 4)
    for (let i = -12; i <= 12; i++) {
      const x = (i * W) / 12,
        y = 6.15 + 0.72 * Math.cos(i * 0.54);
      ball(root, i % 2 ? gold : cream, x, y, -4.48, 0.115);
      if (i < 12)
        box(
          root,
          dark,
          x + W / 24,
          (y + 6.15 + 0.72 * Math.cos((i + 1) * 0.54)) / 2,
          -4.5,
          W / 12 + 0.09,
          0.038,
          0.046,
          0,
          0,
          Math.atan2(
            0.72 * (Math.cos((i + 1) * 0.54) - Math.cos(i * 0.54)),
            W / 12,
          ),
        );
      if (i % 2)
        part(
          root,
          cone,
          colors[Math.abs(i) % 5],
          x,
          y - 0.32,
          -4.47,
          0.25,
          0.53,
          0.053,
          Math.PI,
        );
    }
  const [left, center, right] = places;
  places.forEach((p, i) => {
    p.position.y = 0.08;
    p.rotation.y = -Math.sign(p.position.x) * 0.24;
  });
  function print(
    g: T.Group,
    url: string,
    w: number,
    h: number,
    y: number,
    z: number,
  ) {
    const mount = g;
    if (index === 2) {
      const light = pictureLight(k, mount, w, h, y, z);
      pictureLights.set(mount, light);
      g = light.panel;
    }
    if (index===2) {
      const slot = places.indexOf(mount);
      moulding(k,g,w,h,y,z,slot<0?frames.length:slot);
      if(!url){studioTools(k,g,slot===heroSlot?1:slot,slot===heroSlot);return;}
    } else {
      box(g, wood, 0, y, z, w + 0.31, h + 0.31, 0.16);
      for (const sign of [-1, 1]) {
        box(
          g,
          gold,
          0,
          y + sign * (h / 2 + 0.11),
          z + 0.081,
          w + 0.26,
          0.033,
          0.035,
        );
        box(g, gold, sign * (w / 2 + 0.11), y, z + 0.081, 0.033, h + 0.21, 0.035);
        for (const side of [-1, 1])
          ball(
            g,
            gold,
            sign * (w / 2 + 0.11),
            y + side * (h / 2 + 0.11),
            z + 0.1,
            0.035,
          );
      }
      box(g, cream, 0, y, z + 0.095, w + 0.15, h + 0.15, 0.08);
    }
    // On rotation, borrow decoded pixels only for the same URL in the same
    // Gallery. Each new mount owns its texture, fit and disposal.
    const decoded = index === 2 ? resizedPrints?.get(url) : undefined;
    if (!decoded && typeof document === "undefined") return;
    const fit = (tex: T.Texture) => {
      const ratio = tex.image.width / tex.image.height / (w / h);
      if (places.includes(mount) || art.includes(url)) {
        // Preserve the entire artwork in its mat, including portrait pieces.
        mesh.scale.set(Math.min(1, ratio), Math.min(1, 1 / ratio), 1);
        pictureLights.get(mount)?.fit(mesh.scale);
        return;
      }
      tex.repeat.set(Math.min(1, 1 / ratio), Math.min(1, ratio));
      tex.offset.set((1 - tex.repeat.x) / 2, (1 - tex.repeat.y) / 2);
    };
    const texture = decoded ? new T.Texture(decoded) : new T.TextureLoader().load(url, fit);
    texture.name = url;
    texture.colorSpace = T.SRGBColorSpace;
    const geo = new T.PlaneGeometry(w, h),
      mat = new T.MeshBasicMaterial({ map: texture, transparent: true });
    const mesh = new T.Mesh(geo, mat);
    if (decoded) {
      fit(texture);
      texture.needsUpdate = true;
    }
    mesh.position.set(0, y, z + 0.146);
    (pictureLights.get(mount)?.paper ?? g).add(mesh);
    prints.set(mount, mesh);
    resources.push(geo, mat, texture);
  }
  function screen(g: T.Group, c: string) {
    desk(g, 2.24, c);
    box(g, dark, 0, 1.4, 0, 0.28, 0.76, 0.24);
    box(g, ink, 0, 1.97, 0, 2.05, 1.34, 0.29);
    box(g, c, 0, 1.97, 0.16, 1.82, 1.11, 0.07);
    for (let i = -1; i <= 1; i++)
      box(g, cream, 0, 1.97 + 0.24 * i, 0.21, 1.3 - 0.22 * i, 0.086, 0.032);
    box(g, dark, 0, 1.16, 0.44, 1.32, 0.079, 0.4);
  }
  const fitting = index===0 ? fittingStage(center,shell) : undefined;
  let duel: ReturnType<typeof table> | undefined;
  let lineup = "";
  let records: ReturnType<typeof gramophone> | undefined;
  let concert:ReturnType<typeof marquee>|undefined;
  let counter: ReturnType<typeof booth> | undefined;
  function play(frame: Duel, t: number, reduced: boolean, portrait = false) {
    const names = frame.game + "/" + frame.shells.join("/");
    if (!duel || names !== lineup) {
      duel?.dispose();
      duel = table(center, frame.shells, arenaSeats(frame.game,frame.shells));
      lineup = names;
    }
    balcony.update(frame,t,reduced);
    duel.update(frame, t, reduced, portrait);
  }
  const sketchbook=index===2?atelier(k, compact, X):null;
  switch (index) {
    case 0:
      // Bed, dressing mirror and shell cabinet.
      box(center, wood, 0, 0.44, 0, 3.25, 0.79, 3.27);
      box(center, accent, 0, 1.11, -1.5, 3.39, 2.21, 0.31);
      box(center, cream, 0, 0.88, 0, 3.22, 0.44, 3.22);
      const bed = quilt(k,center);
      resources.push(bed);
      for (const side of [-1, 1]) {
        cylinder(center, wood, side * 1.58, 1.48, -1.56, 0.098, 2.09);
        ball(center, gold, side * 1.58, 2.56, -1.56, 0.133);
      }
      if(fitting) moves.push((t) => {
        fitting.move(t);
        bed.press(fitting.pressure, fitting.airborne);
      });
      desk(left, 2.32, accent);
      const rows=owned.length>4?2:1;
      const roof=1.14+rows*1.05;
      box(left, "#f2b465", 0, (roof+1.14)/2, -.424, 2.14, roof-1.14, .11);
      for (let j = 0; j < rows; j++) {
        box(left, dark, 0, 1.14 + j * 1.05, 0, 2.17, 0.12, 0.9);
        box(left, "#64bcb1", 0, 1.204 + j * 1.05, 0, 1.94, 0.016, .76);
      }
      for(const d of [-1,1]){
        box(left,wood,d*1.043,(roof+1.14)/2,0,.109,roof-1.1,.92);
        cylinder(left,cream,d*1.045,(roof+1.14)/2,.45,.058,roof-1.14);
        ball(left,gold,d*1.045,roof-.07,.45,.076);
        box(left,teal,d*.112,roof+.235,.24,.229,.109,.143,0,0,d*.52);
      }
      box(left,wood,0,roof,0,2.34,.177,1.13);
      box(left,cream,0,roof+.091,0,2.25,.071,1.06);
      for(let n=-5;n<=5;n++) ball(left,n%2?cream:"#ffb453",n*.198,roof-.071,.53,.108,.09,.045);
      owned.slice(0, 7).forEach((name, i) => {
        const look = costume(name),
          row = i < 4 ? 0 : 1,
          n = row ? owned.length - 4 : Math.min(4, owned.length);
        companion(
          left,
          look.color,
          n > 2 ? 0.32 : 0.52,
          i,
          look.shell,
        ).actor.position.set(
          ((i % 4) - (n - 1) / 2) * Math.min(0.94, 1.96 / n),
          1.21 + row * 1.05,
          0,
        );
      });
      desk(right, 1.98, teal);
      part(right, ring, gold, 0, 2.18, 0, 0.92, 1.09, 0.93);
      ball(right, "#abe7ef", 0, 2.18, 0, 0.91, 1.08, 0.11);
      ball(right, cream, -0.29, 2.63, 0.11, 0.19, 0.25, 0.03);
      break;
    case 1:
      desk(center, 3.14, coral);
      for (const d of [-1, 1])
        box(center, wood, d * 1.24, 1.61, -0.17, 0.18, 1.2, 0.14);

      desk(right,2.379,teal);
      break;
    case 2:
      foreground.push(...sketchbook!.foreground);
      places.forEach((g, i) => {
        for (const s of [-1, 1])
          box(g, wood, s * 0.65, 1.57, 0, 0.14, 3.55, 0.14, 0, 0, s * 0.25);
        const span = i === heroSlot ? 3.18 : 2.39;
        box(g, wood, 0, 0.88, 0.13, span, 0.18, 0.52);
        box(g, gold, 0, 0.91, 0.41, span - 0.07, 0.05, 0.046);
        for (const side of [-1, 1]) {
          ball(g, gold, side * (span / 2 - 0.09), 0.87, 0.43, 0.047);
          box(g, wood, side * 0.88, 0.46, -0.26, 0.123, 0.92, 0.12, -0.47);
        }
        box(g, wood, 0, i === heroSlot ? 3.53 : 3.08, 0, 0.55, 0.235, 0.25);
        ball(g, gold, 0, i === heroSlot ? 3.54 : 3.08, 0.17, 0.074);

        print(
          g,
          art[i],
          i === heroSlot ? 2.8 : 1.99,
          i === heroSlot ? 2.25 : 1.76,
          i === heroSlot ? 2.2 : 1.96,
          0.16,
        );
      });
      break;
    case 3:
      // Performance stage, ticket booth, record player.
      cylinder(center, dark, 0, 0.28, 0, 1.97, 0.54);
      cylinder(center, cream, 0, 0.56, 0, 1.9, 0.089);
      const singer = companion(center, cast[6].color, 1.33, 1, "Lunar");
      singer.actor.position.y = 0.62;
      concert=marquee(k,center,singer,compact);
      moves.push((t) => {
        singer.actor.rotation.y = 0.36 * Math.sin(t * 2);
        singer.emote(Math.sin(t * 2) > 0.4 ? "dance" : "sing");
      });
      for (const s of [-1, 1]) {
        box(center, ink, s * 1.36, 1.44, -0.44, 0.79, 1.75, 0.76);
        for (const y of [1.16, 1.89])
          ball(center, dark, s * 1.36, y, -0.044, 0.31, 0.31, 0.1);
      }
      desk(left, 2.31, teal);
      box(left, ink, 0, 0.74, 0.84, 1.24, 0.13, 0.16);
      const ticket = group(left);
      ticket.visible = false;
      for (const s of [-1, 1])
        cylinder(left, wood, s * 0.96, 1.82, 0, 0.054, 2.25);
      for (let i = -3; i <= 3; i++)
        box(
          left,
          i % 2 ? cream : coral,
          i * 0.36,
          2.95,
          0,
          0.36,
          0.26,
          1.61,
          0.17,
        );
      counter = booth(k, left, ticket);
      desk(right, 2.26, coral);
      records = gramophone(k,right);
      break;
    case 4:
      desk(center, 3.52, dark, 0.79);
      box(center, gold, 0, 0.99, 0, 3.31, 0.12, 3.31);
      play(
        {
          kind: "duel",
          key: "room",
          index: 0,
          game: "Chess",
          shells: [costume(shell).shell, "Lunar"],
          duration: 1,
        },
        0,
        true,
      );
      screen(left, violet);
      desk(right, 2.22, accent);
      trophy(right, 0, 1.13, 0, 1.3);
      break;
  }
  shade(root, 0, 0.081, -0.5, 5.8, 4.6);
  const resident = cast[[3, 5, 3, 0, 1][index]];
  const host = companion(root, resident.color, 0.83, 1, resident.shell);
  const lodge=index===1?questLodge(k,places,compact,host,art,print):null;
  const vacant=index===2?vacantHook(k):null;
  const caption = index===2 ? wallLabel(k) : null;
  const signatures = index===2 ? places.map(()=>wallLabel(k,true)) : [];
  const friends = index===2 ? galleryFriends(k,host,compact,!art.some(Boolean)) : null;
  host.walk(true);
  moves.push((t) => {
    if(index===4 || friends || (lodge&&lodge.selected>=0))return;
    if(lodge){host.signal(0);host.walk(true);host.emote("idle")}
    const x = Math.sin(t * 0.52);
    host.actor.position.set(x * (lodge ? 1.05 : concert ? 1.04 : X * 0.75), 0.085, (lodge ? 2.72 : concert ? 5.23 : 3.64) + 0.16 * Math.cos(t));
    host.actor.rotation.y = Math.cos(t * 0.52) * 0.87;
  });

  const { board, notes } =
    index === 1
      ? writingSurface(k)
      : { board: group(root), notes: group(root) };
  if (index === 1) {
    center.add(board);
    board.position.set(0, 2.52, 0);
    board.scale.setScalar(0.81);
  }
  const badge = index === 4 ? insignia(k) : null;
  const bell = badge ? ceremonyBell(k) : null;
  const procession = badge ? honourWalk(k,badge,host,compact) : null;
  const tools = index === 0 ? dressingTools(k) : null;
  const display=index===0?shelf(k,shell):null;
  const scrapbook=index===0?album(k,shell):null;
  const bookmark=index===2?printClip(k):null;
  const post = index === 0 ? mailbox(k, right,shell) : null;
  const notices=index===1?line(k,board):null;
  const book = index === 1 ? journal(k) : null;
  const atlas=index===1?foldMap(k):null;
  const mural=index===1?mosaic(k):null;
  const yuki = index === 1 ? clerk(k) : null;
  const stationery=index===1?letterTools(k):null;
  const curator = index === 2 ? curatorTools(k) : null;
  const artist = index === 2 ? artistNote(k) : null;
  const lens = index === 2 ? loupe(k) : null;
  let memory:ReturnType<typeof keepsake>|undefined;
  function recall(f:KeepsakeFeed|null,t:number,still:boolean){
    if(!f){memory?.dispose();memory=undefined;return}
    if(!memory){memory=keepsake();root.add(memory.root)}
    memory.update(f,t,still);
  }
  let talk:ReturnType<typeof studio>|undefined;
  function broadcast(f:StudioFeed|null,t:number,still:boolean){
    if(!f){talk?.dispose();talk=undefined;return}
    if(!talk){talk=studio();root.add(talk.root)}
    talk.update(f,t,still);
  }
  let trail:ReturnType<typeof treasures>|undefined,step=-1;
  function hunt(feed:TrailFeed|null,t:number,still:boolean){
    if((feed?.step??-1)!==step){
      trail?.dispose();
      step=feed?.step??-1;
      trail=feed?treasures(step):undefined;
      if(trail)root.add(trail.root);
    }
    if(feed)trail?.update(feed,t,still);
  }
  let trolley:ReturnType<typeof artistTrolley>|undefined,cartKey="";
  function rollCart(feed:import("../gallery/artistCart").CartFeed|null,t:number,still:boolean){
    const key=trolleyKey(feed);
    if(key!==cartKey){
      trolley?.dispose();
      trolley=feed?artistTrolley(root,feed):undefined;
      cartKey=key;
    }
    if(feed)trolley?.update(feed,t,still);
  }
  let ride:ReturnType<typeof carousel>|undefined, showKey="";
  function rotateShow(feed:CarouselFeed|null,t:number,still:boolean){
    const key=feed?.prints.length?JSON.stringify([feed.palette,feed.prints]):"";
    if(key!==showKey){
      ride?.dispose();
      ride=key?carousel(feed):undefined;
      if(ride)root.add(ride.root);
      showKey=key;
    }
    if(ride)ride.update(feed,t,still);
  }
  let guide: ReturnType<typeof lantern> | undefined;
  function tourGuide(enabled: boolean) {
    if (enabled) guide ??= lantern(root);
    else if (guide) {
      guide.dispose();
      guide = undefined;
    }
    return guide;
  }
  let film: ReturnType<typeof projector> | undefined;
  function projectFilm(
    playing: boolean | undefined,
    t: number,
    reduced: boolean,
    ready=true,pending=false,
  ) {
    if (playing === undefined) {

      film?.dispose();
      film = undefined;
      return;
    }
    film ??= projector(root);
    film.update(playing, t, reduced,ready,pending);
  }
  let easel:ReturnType<typeof sketchDesk>|undefined;
  function drawShell(d:import("../events/sketch").JamFeed|undefined,t:number,reduced:boolean,portrait:boolean){
    if(!d){easel?.dispose();easel=undefined;return}
    easel??=sketchDesk(root);
    easel.update(d,t,reduced,portrait);
  }
  let express:ReturnType<typeof playTrain>|undefined, carsKey="";
  function trainShow(d:import("../events/playStops").TrainFeed|null,t:number,still:boolean){
    const key=d?.cars.join("/")||"";
    if(key!==carsKey){
      express?.dispose();
      express=d&&key?playTrain(root,d.cars):undefined;
      carsKey=key;
    }
    if(d)express?.update(d,t,still);
  }
  let challenge:ReturnType<typeof challengeWheel>|undefined;
  function wheelShow(d:import("../events/wheel").WheelFeed|null,t:number,reduced:boolean){
    if(!d){challenge?.dispose();challenge=undefined;return}
    challenge??=challengeWheel(root);
    challenge.update(d,t,reduced);
  }
  let studyDesk: ReturnType<typeof quiet>|undefined;
  function study(clock:import("../events/focus").SandClock|undefined,t:number,reduced:boolean,enabled=true,print=false,poses?:number[],paper?:HTMLCanvasElement){
    if(!clock){studyDesk?.dispose();studyDesk=undefined;return}
    studyDesk??=quiet(root);
    if(paper && print)studyDesk.machine.develop(paper,t-1);
    studyDesk.update(clock,t,reduced,enabled,print,poses);
  }
  let lights: ReturnType<typeof rehearsalStage> | undefined;
  function lightShow(turns: number[] | undefined, t: number, reduced: boolean, cue=0) {
    if (!turns) {
      lights?.dispose();
      lights = undefined;
      return;
    }
    lights ??= rehearsalStage(root);
    lights.update(turns, t, reduced,cue);
  }
  let bracket: ReturnType<typeof tournament> | undefined,
    bracketKey = "";
  function showCup(d: Tournament | null, t: number, reduced: boolean) {
    if (bracketKey !== (d?.key || "")) {
      bracket?.dispose();
      bracket = d ? tournament(root, d, t) : undefined;
      bracketKey = d?.key || "";
    }
    if (d) bracket?.update(t, d.pick, reduced, d.encore);
  }
  let ledger:ReturnType<typeof refereeBook>|undefined;
  let podium: ReturnType<typeof ceremony> | undefined,
    ceremonyKey = "";
  function showPodium(d: Podium | null, t: number, reduced: boolean, seen = false) {
    if(d?.book){
      ledger??=refereeBook(root);
      ledger.update(d.book,t,reduced);
    }else if(ledger){ledger.dispose();ledger=undefined}
    if (!d || d.key !== ceremonyKey) {
      podium?.dispose();
      podium = undefined;
      ceremonyKey = d?.key || "";
      if (d) {
        const fromBell = !!bell?.mount.visible && !!d.lineup[0]?.credit?.sample;
        const skip = seen && !fromBell;
        podium = ceremony(root, d, skip ? t - 4 : t, skip, procession?.state.moving ? .35 : 0, fromBell);
      }
    }
    bell?.update(d,t,reduced,procession?.state.rise ?? 1);
    if (d) podium?.update(t, d.pick, reduced);
  }
  k.finish();
  signatures.forEach(tag=>tag.hook.traverse(o=>{o.castShadow=o.receiveShadow=false}));
  caption?.hook.traverse(o=>{o.castShadow=o.receiveShadow=false});
  bell?.mount.traverse(o=>{o.receiveShadow=false});
  stationery?.rig.traverse(o=>{o.castShadow=o.receiveShadow=false});
  curator?.rig.traverse(o=>{o.castShadow=o.receiveShadow=false});
  return {
    ...k,
    places,
    board,
    play,
    counter,concert,
    vacant,heroSlot,sketchbook,signatures,reliefs,pictureLights,prints,caption,
    artist, lens, curator,
    badge, procession, bell,
    tools,
    post,scrapbook,bookmark,display,
    notices,yuki,mural,atlas,stationery,
    book,
    balcony,court,
    get duel() {
      return duel;
    },
    records,
    recall,get memory(){return memory},
    broadcast,get talk(){return talk},
    hunt,get trail(){return trail},
    rollCart,get trolley(){return trolley},
    rotateShow,get ride(){return ride},
    tourGuide,
    get guide() {
      return guide;
    },
    projectFilm,
    get film() {
      return film;
    },
    trainShow,get express(){return express},
    wheelShow,get challenge(){return challenge},
    drawShell,get easel(){return easel},study,get studyDesk(){return studyDesk},lightShow,
    get lights() {
      return lights;
    },
    showCup,
    get bracket() {
      return bracket;
    },
    showPodium,
    get ledger(){return ledger},
    get podium() {
      return podium;
    },
    frames,
    foreground,

    notes,
    friends,lodge,host: host.actor,
    fitting,
    homeShell:shell,
    get model(){return fitting?.model},
    get showLook(){return fitting?.pose},
    dispose() {
      court?.dispose();
      concert?.dispose();
      fitting?.dispose();
      lodge?.dispose();
      records?.dispose();
      express?.dispose();challenge?.dispose();easel?.dispose();studyDesk?.dispose();counter?.dispose();
      film?.dispose();
      guide?.dispose();
      lights?.dispose();
      duel?.dispose();
      ledger?.dispose();
      podium?.dispose();
      bracket?.dispose();
      trolley?.dispose();
      ride?.dispose();
      memory?.dispose();
      talk?.dispose();
      trail?.dispose();
      mural?.dispose();
      notices?.dispose();
      yuki?.dispose();
      display?.dispose();
      scrapbook?.dispose();
      stationery?.dispose();
      curator?.dispose();
      pictureLights.forEach(lamp=>lamp.dispose());
      signatures.forEach(tag=>tag.dispose());
      caption?.dispose();
      artist?.dispose();
      lens?.dispose();
      resources.forEach((r) => r.dispose());
      k.dispose();
    },
  };
}
