import {trailScroll} from "./trailScroll";
import {festival} from "./festival";
import {meadowTile} from "./evening";
import { townOutfit } from "./townOutfit";
import { orchard, type Tree } from "./orchard";
import {bankButterflies} from "./bankButterflies";
import {footbridges} from "./shoreline";
import { entrances } from "./entrances";
import { landmarks } from "./landmarks";
import { onExhibitRug } from "./hanging";
import { townFlags } from "./flags";
import { facades } from "./craft";
import { garden } from "./garden";
import * as T from "three";
import { costume } from "./cast";
import { neighbors } from "./residents";

import { workshop, cream, gold, coral, teal, wood, violet } from "./workshop";
export function village(compact: boolean, shell: string) {
  const kit = workshop();
  const {
    root,
    moves,
    box,
    cylinder,
    ball,
    group,
    part,
    cone,
    pane,
    companion,
    shade,
  } = kit;
  const X = compact ? 2.58 : 4.65,
    Z = compact ? 5.3 : 3.35;
  const sites = [
    [0, 0],
    [-X, -Z],
    [-X, Z],
    [X, -Z],
    [X, Z],
  ];
  const places = sites.map(([x, z], i) => {
    const g = group(root, x, 0, z);
    g.userData.homeX = x;
    g.rotation.y = i ? -Math.sign(x) * 0.24 : 0;
    return g;
  });
  const landscape = garden(kit, sites);
  const turf = group(root);
  const soil = new T.BoxGeometry(1,1,1);
  for(const side of [-1,1]){
    part(turf,soil,"#ffffff",side*24.4,-.53,0,46,1,85);
  }
  const trees:Tree[]=[];
  footbridges(kit, Z*1.65);
  for (const [x, z] of sites.slice(1)) {
    box(
      root,
      "#ffe6ae",
      x / 2,
      0.022,
      z / 2,
      Math.hypot(x, z),
      0.05,
      1.12,
      0,
      -Math.atan2(z, x),
    );
    cylinder(root, "#ffe6ae", x, 0.02, z, compact ? 1.53 : 2.04, 0.085, 2.04);
  }
  cylinder(root, wood, 0, 0.08, 0, 1.78, 0.14);
  cylinder(root, "#ff9852", 0, 0.2, 0, 1.74, 0.19);
  cylinder(root, cream, 0, 0.32, 0, 1.6, 0.09);
  shade(root, 0, 0.38, 0, 3.1, 2.55);
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    ball(
      root,
      i % 2 ? gold : coral,
      1.46 * Math.cos(a),
      0.377,
      1.46 * Math.sin(a),
      0.062,
      0.025,
      0.062,
    );
  }
  if (compact) {
    for (const d of [-1, 1]) {
      for (let j = 0; j < 15; j++) {
        const z = -8.14 + 1.13 * j;
        if (Math.abs(z) < 1.8) continue;
        const x = d * (1.27 + 0.05 * Math.cos(j * 2));
        ball(
          root,
          j % 2 ? "#efc993" : "#ffdda1",
          x,
          0.023,
          z,
          0.27,
          0.097,
          0.627,
        );
      }
    }
  }
  const social = neighbors(kit, X, Z, compact);
  const chosen = costume(shell),
    skin = chosen.color;
  const main = companion(places[0], skin, 1.46, 0, chosen.shell);
  townOutfit(kit, main);
  main.actor.position.y = 0.38;
  moves.push((t) => {
    main.actor.rotation.y = 0.18 * Math.sin(t * 0.74);
    main.emote(Math.sin(t * 0.76) > 0.88 ? "happy" : "idle");
  });
  const colors = [skin, coral, "#ee8093", teal, violet];
  for (let i = 1; i <= 4; i++) {
    const g = places[i],
      c = colors[i];
    shade(g, 0, 0.07, 0, 5.7, 5.5);
    for (const s of [-1, 1]) {
      const lamp = group(g, s * 1.42, 0, 1.31);
      part(
        g,
        kit.lightPool,
        "#ffffff",
        s * 1.42,
        0.084,
        1.52,
        2.64,
        2.64,
        1,
        -Math.PI / 2,
      );
      cylinder(lamp, wood, 0, 0.59, 0, 0.046, 1.16);
      cylinder(lamp, wood, 0, 0.15, 0, 0.148, 0.18);
      part(lamp, pane, "#fff7b3", 0, 1.24, 0, 0.267, 0.359, 0.267);
      for(const d of [-1,1]){
        cylinder(lamp,"#74402a",0,1.24+d*.174,0,.195,.034);
        cylinder(lamp,gold,0,1.24+d*.149,0,.169,.017);
        for(const e of [-1,1])
          cylinder(lamp,"#75402a",d*.117,1.24,e*.117,.016,.329);
      }
      part(lamp, cone, c, 0, 1.48, 0, 0.24, 0.19, 0.24);
      ball(lamp, gold, 0, 1.6, 0, 0.06);
      kit.bakeStatic(lamp);
      for (let n = 0; n < 5; n++) {
        const x = s * (1.68 + 0.14 * n),
          z = 0.95 - 0.34 * n;
        ball(g, n % 2 ? "#62af54" : "#458e5b", x, 0.21, z, 0.32, 0.32, 0.33);
        ball(g, n % 2 ? cream : gold, x, 0.51, z, 0.084);
      }
    }
    cylinder(g, c, 0, 0.17, 0, 1.68, 0.22);
    cylinder(g, c, 0, 1.66, 0, i===3?1.47:1.76, 0.2);
    if (i === 4) {
      cylinder(g, "#625390", 0, 1.77, 0, 1.51, 0.1);
      for (let j = 0; j < 12; j++)
        box(
          g,
          cream,
          Math.sin((j * Math.PI) / 6) * 1.58,
          1.96,
          Math.cos((j * Math.PI) / 6) * 1.58,
          0.55,
          0.51,
          0.33,
          0,
          (j * Math.PI) / 6,
        );
    } else if (i !== 3) {
      part(
        g,
        new T.CylinderGeometry(0.46, 1.77, 0.819, 48),
        i === 1 ? "#ac3f23" : "#dc5275",
        0,
        2.084,
        0,
        1,
      );
      for (let j = 0; j < 18; j++)
        ball(
          g,
          j % 2 ? cream : c,
          Math.sin((j * Math.PI) / 9) * 1.63,
          1.65,
          Math.cos((j * Math.PI) / 9) * 1.63,
          0.31,
          0.21,
          0.31,
        );
    }
  }
  const portals = entrances(kit, places);
  const animateRoofs = landmarks(kit, places);
  const scroll=trailScroll(kit,places[1]);
  const festivalRoof=festival(kit,places[3]);
  const flags = townFlags(kit, places, facades(kit, places));
  for (let i = -18; i <= 18; i++) {
    const s = i % 2 ? 1 : -1;
    ball(root, "#80b56b", s * 1.32, 0.04, i * 0.56, 0.23, 0.125, 0.3);
  }
  // Low orchard fences and flowers frame the paths, leaving doorways clear.
  for (const [x, z] of sites.slice(1)) {
    const fence = group(root, x + Math.sign(x) * 1.94, 0, z);
    fence.rotation.y = Math.sign(x) * 0.25;
    for (const k of [-1, 0, 1]) {
      box(fence, wood, 0, 0.34, k * 0.67, 0.14, 0.66, 0.14);
      ball(fence, cream, 0, 0.67, k * 0.67, 0.105, 0.06, 0.105);
    }
    for (const y of [0.22, 0.48])
      box(fence, "#e59a56", 0, y, 0, 0.09, 0.11, 1.5);
  }
  const pollinators=bankButterflies(kit,X,Z);
  // Keep the high-resolution toy and face geometry for close-ups. The
  // orchard uses smooth normals on a lighter mesh even for distant fruit.

  const berry=new T.SphereGeometry(1,8,6);
  const trunk=new T.CylinderGeometry(.9,1,1,10);
  function orchardPart(g:T.Group,c:string,x:number,y:number,z:number,w:number,h=w,d=w){
    part(g,berry,c,x,y,z,w,h,d);
  }
  let seed = 39;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 660; i++) {
    const x = (rand() - 0.5) * 34,
      z = (rand() - 0.5) * 26,
      a = Math.abs(x),
      b = Math.abs(z);
    if (
      a < 1.45 ||
      Math.hypot(a - X, b - Z) < 2.16 ||
      Math.hypot(a, b) < 2.1 ||
      (a < X && b < Z && Math.abs(a * Z - b * X) / Math.hypot(X, Z) < 0.73)
    )
      continue;
    if (
      (a > X + 2.63 ||
        b > Z + 4.6 ||
        z < -Z - 2.3 ||
        (a > X + 1.6 && b < Z - 2)) &&
      rand() < 0.55
    ) {
      const h = (0.7 + rand() * 1.3) * (a < X + 2.63 && z > -Z - 4.6 ? 0.42 : 1);
      // Keep the tree crowns clear of the bench behind the upstream bridge.
      if(compact && a < 1.38 + h*.58 && Math.abs(z + Z*1.65 + 1.62) < 1.15+h*.57) continue;
      if (a<5.72 && z>-.82 && z<1.32+h*1.65) continue;
      if (Math.abs(a - X) < 2.58 && z > Z + 2 && z < Z + 5 + h * 1.94) continue;
      if(compact && Math.hypot(a-2.81,z+Z*1.65+.39)<.85)continue;
      shade(root, x, 0.008, z, h * 1.94, h * 1.6);
      part(root,trunk,wood,x,h*.39,z,.115,h*.8,.115);
      trees.push({x,z,h,seed:i});
    } else {
      if (onExhibitRug(x, z, X, Z) || (a>1.88 && a<4.86 && b<.72)) {
        // Preserve the seeded positions of trees beyond the courtyard.
        for (let n = 0; n < 6; n++) rand();
        continue;
      }
      orchardPart(root, "#7fbf54", x, 0.055, z, 0.24, 0.14, 0.19);
      for (let j = 0; j < 3; j++)
        orchardPart(
          root,
          [cream, gold, "#ff987c"][i % 3],
          x + rand() * 0.31 - 0.15,
          0.2,
          z + rand() * 0.22 - 0.11,
          0.069,
        );
    }
  }
  if(compact)for(const side of [-1,1]){
    const x=side*2.81,z=-Z*1.65-.39,h=side<0?1.17:1.31;
    trees.push({x,z,h,seed:side<0?662:663});
    part(root,trunk,wood,x,h*.39,z,.116,h*.8,.116);
    shade(root,x,.008,z,h*1.94,h*1.6);
  }
  kit.finish();
  festivalRoof.afterFinish();
  social.visit.bell.frame.traverse(o=>{o.castShadow=o.receiveShadow=false});
  const colorsBySeason = [
    "#97c356",
    "#a6d169",
    "#d5e4ed",
    "#c1af50",
    "#76ac79",
  ];
  const foliageMaterials = new Set<T.MeshStandardMaterial>();
  function tint(g: T.Group) {
    const mat = (
      g.children[0] as T.InstancedMesh<T.BufferGeometry, T.MeshStandardMaterial>
    ).material.clone();
    foliageMaterials.add(mat);
    for (const m of g.children)
      if (m instanceof T.InstancedMesh) m.material = mat;
    return mat;
  }
  const meadow = tint(turf), grove=orchard(root,trees);
  const grass=meadowTile();
  meadow.map=grass;
  function season(id: number) {
    social.outing.setRain(id === 4);
    pollinators.season(id);
    meadow.color.set(colorsBySeason[id]);
    landscape.tintBank(meadow.color);
    grove.season(id);
    landscape.rain.value = id===4?1:0;
    landscape.snow.visible = id === 2;
    landscape.nature.visible = id !== 2;
  }
  season(1);
  return {
    ...kit, grove,
    sunlight(day:boolean,dark=day?0:1){
      kit.sunlight(day,dark);
      landscape.dusk.value=dark;
    },
    brook:landscape.brook,
    places,
    flags,
    animateRoofs,festivalRoof,scroll,
    ...social,
    ...portals,
    season,
    dispose() {
      grass.dispose();
      foliageMaterials.forEach((m) => m.dispose());
      social.outing.chess?.dispose();
      social.outing.play.dispose();
      social.outing.exhibit.dispose();
      scroll.dispose();
      festivalRoof.dispose();
      flags.dispose();
      grove.dispose();
      landscape.dispose();
      kit.dispose();
    },
  };
}
