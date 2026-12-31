import {pile,plushMaterial,runningStitch} from "./plush";
import { embroidery, foxBrush } from "./couture";
import { gait, stridePhase } from "./gait";
import { grain } from "./finish";
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const cream = "#fff2cb",
  gold = "#ffb328",
  coral = "#fa6239",
  wood = "#ad633c",
  teal = "#24b7a6",
  violet = "#8b76cf";
export function workshop(miniature = false) {
  const root = new T.Group(),
    moves: ((t: number) => void)[] = [];
  const cube = new RoundedBoxGeometry(1, 1, 1, 2, 0.14),
    sphere = new T.SphereGeometry(1, miniature ? 8 : 16, miniature ? 6 : 12),
    disc = new T.CylinderGeometry(1, 1, 1, 40),
    cone = new T.CylinderGeometry(0.14, 1, 1, 40),
    ring = new T.TorusGeometry(1, 0.105, 8, 32);
  const pane = cube.clone();
  const oak = grain("oak"),
    felt = grain("felt"),
    ceramic = grain("ceramic");
  const plank = cube.clone(),
    cloth = disc.clone(),
    brass = disc.clone(),
    brassRing = ring.clone();
  const material = new T.MeshStandardMaterial({
    roughness: 0.66,
    map: ceramic,
  });
  const timber = new T.MeshStandardMaterial({
    map: oak,
    bumpMap: oak,
    bumpScale: 0.016,
    roughness: 0.57,
  });
  const textile = new T.MeshStandardMaterial({
    map: felt,
    bumpMap: felt,
    bumpScale: 0.012,
    roughness: 0.92,
  });
  const brassMat = new T.MeshStandardMaterial({
    metalness: 0.52,
    roughness: 0.31,
  });
  const brassCone = cone.clone();
  const brassBall = sphere.clone();
  const metals = new Set<T.BufferGeometry>([
    brassCone,
    brassRing,
    brass,
    brassBall,
  ]);

  // Batch the toy parts within each moving group by geometry.
  const batches = new Map<
    T.Group,
    Map<T.BufferGeometry, { color: T.Color; matrix: T.Matrix4 }[]>
  >();
  function group(parent: T.Group, x = 0, y = 0, z = 0) {
    const g = new T.Group();
    parent.add(g);
    g.position.set(x, y, z);
    return g;
  }
  function part(
    g: T.Group,
    geo: T.BufferGeometry,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
    rx = 0,
    ry = 0,
    rz = 0,
  ) {
    if (c === gold) {
      if (geo === disc) geo = brass;
      if (geo === cone) geo = brassCone;
      if (geo === sphere) geo = brassBall;
      if (geo === ring) geo = brassRing;
    }
    if (
      geo === cube &&
      (c === wood || w === 4.69 || c === "#dc8d4c" || c === "#f9b868")
    )
      geo = plank;
    if (geo === disc && w > 3) geo = cloth;
    if (!batches.has(g)) batches.set(g, new Map());
    const batch = batches.get(g)!;
    if (!batch.has(geo)) batch.set(geo, []);
    const obj = new T.Object3D();
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(rx, ry, rz);
    obj.updateMatrix();
    batch.get(geo)!.push({ color: new T.Color(c), matrix: obj.matrix });
  }
  const ball = (
    g: T.Group,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) => part(g, sphere, c, x, y, z, w, h, d);
  const cylinder = (
    g: T.Group,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d = w,
  ) => part(g, disc, c, x, y, z, w, h, d);
  const box = (
    g: T.Group,
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    rx = 0,
    ry = 0,
    rz = 0,
  ) => part(g, cube, c, x, y, z, w, h, d, rx, ry, rz);
  // Soft contact shadows remain visible under the toys in both lighting modes.
  const pixels = new Uint8Array(64 * 64 * 4).fill(255);
  for (let i = 0; i < 4096; i++) {
    const r = Math.hypot((i % 64) - 31.5, Math.floor(i / 64) - 31.5) / 32;
    pixels[i * 4 + 3] = Math.round(118 * Math.max(0, 1 - r * r) ** 2);
  }
  const shadowMap = new T.DataTexture(pixels, 64, 64);
  shadowMap.magFilter = T.LinearFilter;
  shadowMap.needsUpdate = true;
  const shadowMat = new T.MeshBasicMaterial({
    map: shadowMap,
    transparent: true,
    color: "#50262a",
    depthWrite: false,
  });
  const shadowPlane = new T.PlaneGeometry(1, 1);
  const lightPool = shadowPlane.clone();
  const lightMat = new T.MeshBasicMaterial({
    map: shadowMap,
    color: "#ffb360",
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: 0,
  });
  function shade(
    g: T.Group,
    x: number,
    y: number,
    z: number,
    w: number,
    d = w,
  ) {
    part(g, shadowPlane, "#ffffff", x, y, z, w, d, 1, -Math.PI / 2);
  }
  let brush: T.BufferGeometry[] | undefined;
  const visor = new RoundedBoxGeometry(1, 1, 1, miniature ? 2 : 5, 0.435);
  const hood = new RoundedBoxGeometry(1, 1, 1, miniature ? 2 : 5, 0.446);
  let fuzz:T.BufferGeometry | undefined, seam:T.BufferGeometry | undefined;
  const gleam = sphere.clone();
  const smileArc = new T.TorusGeometry(1, 0.36, 8, 16, Math.PI);
  const bigEar = new T.CylinderGeometry(0.06, 1, 1, 16, 1);
  function companion(
    parent: T.Group,
    skin: string,
    size: number,
    phase: number,
    shell = "Original",
    splitPaws = false,
    splitEyes = false,
    customBack = false,
    closeupFleece = false,
  ) {
    const actor = group(parent),
      body = group(actor, 0, 0.65, 0),
      face = group(body);
    actor.scale.setScalar(size);
    actor.userData.shell = shell;
    face.rotation.x = -0.31;
    const warm = "#fff3dc",
      pink = "#ff9f9d",
      night = "#25213b";
    part(face, hood, skin, 0, 0, 0, 1.25, 1.136, 1.06);
    part(
      face,
      hood,
      shell === "Original" ? "#f35b0e" : warm,
      0,
      -0.036,
      0.33,
      1.078,
      0.862,
      0.53,
    );
    const fleece=closeupFleece ? group(face) : null;
    if(fleece)fleece.visible=false;
    if(!miniature && (size>=1.3||fleece)){
      fuzz??=pile(hood);
      part(fleece??face,fuzz,skin,0,0,0,1.25,1.136,1.06);
    }
    if(!miniature && size>=.62){
      seam??=runningStitch();
      const cotton:Record<string,string>={Original:"#ffb364",Frost:"#dd9aa4",Volt:"#c78a3a",Lunar:"#ac82bc",Sprout:"#82b85e",Bubble:"#60b4db",Ember:"#d98262"};
      part(face,seam,cotton[shell]||warm,0,0,0,1);
    }
    part(face, visor, "#15192c", 0, -0.036, 0.422, 0.965, 0.76, 0.39);
    const eyes = group(face, 0, -0.014, 0.621);
    const smiles = group(eyes);
    const pupils = group(eyes);
    const lids = splitEyes ? [group(pupils),group(pupils)] : [];
    const paws = group(body);
    // Anchor accessories at their seams. Offsets keep the original rest pose.
    const hinges: T.Group[] = [];
    const rig = size >= 0.62;
    function hinge(x: number, y: number, z: number) {
      if (!rig) return face;
      const pivot = group(face, x, y, z);
      hinges.push(pivot);
      pivot.name = "joint:" + shell;
      const mount=group(pivot, -x, -y, -z);
      mount.name="shell-mount";
      return mount;
    }
    const feet = [-1, 1].map((s) => {
      part(lids[s<0?0:1]??pupils, gleam, "#fffdf0", s * 0.183, 0.006, 0, 0.078, 0.146, 0.036);
      part(smiles, smileArc, cream, s * 0.18, -0.054, 0, 0.084, 0.087, 0.084);
      for (const edge of [-1, 1])
        part(smiles, gleam, cream, s * 0.18 + edge * 0.084, -0.054, 0, 0.03);
      ball(face, pink, s * 0.312, -0.16, 0.596, 0.059, 0.03, 0.026);
      ball(splitPaws ? group(paws) : paws, skin, 0.573 * s, -0.038, 0, 0.155, 0.215, 0.172);
      const foot = group(actor, s * 0.226, 0.11, 0);
      ball(foot, skin, 0, 0, 0, 0.169, 0.116, 0.208);
      if (shell === "Original") {
        const joint = hinge(s * 0.196, 0.46, 0);

        part(
          joint,
          cone,
          skin,
          s * 0.268,
          0.548,
          0.03,
          0.107,
          0.245,
          0.104,
          0,
          0,
          -s * 0.83,
        );
      } else if (shell === "Sprout") {
        ball(face, skin, s * 0.327, 0.453, 0.02, 0.238, 0.238, 0.22);
        ball(face, warm, s * 0.328, 0.501, 0.182, 0.146, 0.151, 0.098);
        ball(face, night, s * 0.328, 0.513, 0.257, 0.078, 0.089, 0.043);
        part(face, gleam, warm, s * 0.328 - 0.02, 0.552, 0.299, 0.023);
        for (let j = 0; j < 3; j++)
          ball(
            face,
            "#51a860",
            s * (0.16 + j * 0.056),
            0.459,
            -0.28,
            0.041,
            0.048,
            0.043,
          );
      } else if (shell === "Frost") {
        const joint = hinge(s * 0.225, 0.47, 0);

        part(
          joint,
          sphere,
          skin,
          0.285 * s,
          0.806,
          0,
          0.179,
          0.431,
          0.155,
          0,
          0,
          -s * 0.168,
        );
        part(
          joint,
          sphere,
          pink,
          0.292 * s,
          0.83,
          0.109,
          0.087,
          0.302,
          0.062,
          0,
          0,
          -s * 0.17,
        );
        ball(face, "#a7e4f2", s * 0.554, -0.018, 0, 0.165, 0.236, 0.247);
        ball(face, warm, s * 0.673, -0.018, 0.003, 0.069, 0.178, 0.18);
      } else if (shell === "Ember" || shell === "Lunar") {
        const joint = hinge(s * 0.31, 0.42, 0);

        part(
          joint,
          bigEar,
          shell === "Lunar" ? night : skin,
          s * 0.38,
          0.569,
          0.012,
          0.231,
          0.478,
          0.206,
          0,
          0,
          -s * 0.26,
        );
        part(
          joint,
          bigEar,
          shell === "Lunar" ? gold : warm,
          s * 0.384,
          0.556,
          0.112,
          0.131,
          0.314,
          0.11,
          0,
          0,
          -s * 0.26,
        );
        ball(face, warm, s * 0.443, -0.162, 0.348, 0.128, 0.174, 0.115);
        if (shell === "Ember")
          part(
            face,
            sphere,
            cream,
            s * 0.207,
            0.399,
            0.368,
            0.119,
            0.046,
            0.065,
            0,
            0,
            -s * 0.25,
          );
        else
          for (let j = 0; j < 2; j++)
            box(
              face,
              gold,
              s * 0.54,
              -0.144 + j * 0.089,
              0.382,
              0.206,
              0.023,
              0.027,
              0,
              0,
              s * (j - 0.5) * 0.45,
            );
      } else if (shell === "Volt") {
        part(
          face,
          disc,
          night,
          s * 0.224,
          0.645,
          0,
          0.023,
          0.326,
          0.023,
          0,
          0,
          -s * 0.45,
        );
        ball(face, night, s * 0.286, 0.788, 0, 0.092);

        const joint = hinge(s * 0.36, 0.13, -0.33);
        part(
          joint,
          sphere,
          "#dcf8ff",
          s * 0.531,
          0.291,
          -0.36,
          0.222,
          0.381,
          0.085,
          0,
          0,
          -s * 0.83,
        );
        part(face, sphere, night, s * 0.579, 0.02, -0.11, 0.074, 0.414, 0.149);
      } else if (shell === "Bubble") {
        const joint = hinge(s * 0.51, -0.07, 0);

        part(
          joint,
          sphere,
          skin,
          s * 0.637,
          -0.112,
          0,
          0.247,
          0.119,
          0.191,
          0,
          0,
          s * 0.48,
        );
        part(
          face,
          sphere,
          skin,
          s * 0.129,
          0.752,
          -0.209,
          0.109,
          0.241,
          0.1,
          0,
          0,
          -s * 0.91,
        );
        ball(face, warm, s * 0.322, 0.372, 0.335, 0.042);
      }
      return foot;
    });
    if (shell === "Sprout") {
      const flower = hinge(-0.483, 0.622, 0.208);
      for (let i = 0; i < 6; i++)
        ball(
          flower,
          warm,
          -0.483 + 0.111 * Math.sin((i * Math.PI) / 3),
          0.622 + 0.107 * Math.cos((i * Math.PI) / 3),
          0.208,
          0.079,
          0.076,
          0.049,
        );
      ball(flower, gold, -0.483, 0.622, 0.25, 0.082);
    }
    if (shell === "Lunar") {
      const moon = new T.Shape();
      moon.moveTo(0.045, 0.159);
      moon.bezierCurveTo(-0.24, 0.15, -0.16, -0.245, 0.133, -0.081);
      moon.bezierCurveTo(-0.024, -0.109, -0.065, 0.074, 0.045, 0.159);
      part(
        face,
        new T.ExtrudeGeometry(moon, {
          depth: 0.026,
          bevelThickness: 0.009,
          bevelSize: 0.009,
          bevelSegments: 3,
        }),
        gold,
        0,
        0.48,
        0.383,
        0.88,
        0.88,
        1,
        -0.54,
      );

      part(
        hinge(0, 0.95, -0.12),
        ring,
        gold,
        0,
        0.95,
        -0.12,
        0.478,
        0.478,
        0.45,
        Math.PI / 2 + 0.17,
      );
    }
    if (shell === "Ember") {
      const tail = hinge(0.23, -0.15, -0.58);
      brush ??= foxBrush();
      part(tail,brush[0],skin,0,0,0,1);
      part(tail,brush[1],warm,0,0,0,1);
    }
    if (shell === "Volt")
      for (const z of [-0.259, 0.009])
        part(face, ring, night, 0, 0, z, 0.596, 0.538, 0.9);
    if (shell === "Bubble") ball(face,skin,0,.557,-.192,.115,.166,.109);
    if (shell === "Bubble")
      for (let i = 0; i < 3; i++)
        ball(
          face,
          "#abecff",
          0.065 + i * 0.103,
          0.798 + i * 0.107,
          0.065,
          0.046 + i * 0.016,
        );
    // Rear seam and brass fastening stud on each removable hood.
    part(
      face,
      ring,
      shell === "Original" ? "#dc541d" : warm,
      0,
      0,
      -0.36,
      0.485,
      0.43,
      0.152,
    );
    if(!customBack) ball(face, gold, 0, -0.31, -0.478, 0.045);
    if (shell === "Volt")
      for (const s of [-1, 1])
        part(face, sphere, night, 0, s * 0.143, -0.517, 0.39, 0.055, 0.03);
    if (shell === "Frost") ball(face, warm, 0, -0.185, -0.551, 0.197);
    if(size>=1 && !customBack) embroidery({ball,part,box,ring},face,shell,sphere);
    shade(actor, 0, 0.014, 0, 1.82, 1.32);
    let gazeX = 0, gazeY = 0;
    let stride: number | undefined;
    let walking = false,
      pointing = 0;
    type Mood = "idle" | "happy" | "sleep" | "curious" | "dance" | "sing";
    let mood: Mood = "idle";
    const tempo =
      { Volt: 11, Frost: 9, Ember: 10, Lunar: 6, Sprout: 7, Bubble: 8 }[
        shell
      ] || 8;
    const mouth = group(face, 0, -0.157, 0.62);
    ball(mouth, pink, 0, 0, 0, 0.049, 0.061, 0.023);
    moves.push((t) => {
      const beat = stride ?? tempo * t + phase,
        sleep = mood === "sleep",
        dancing = mood === "dance",
        happy = mood === "happy" || dancing;
      const energy = walking || dancing ? 1 : happy ? 0.74 : 0.26;
      hinges.forEach((hinge, i) => {
        const side = i ? 1 : -1;
        hinge.rotation.set(0,0,0);
        hinge.scale.setScalar(1);
        const sway = Math.sin(beat - 0.56 - i * 0.49);
        const flick = Math.max(0, Math.sin(phase + t * 1.87 + i * 0.68)) ** 18;
        if (shell === "Volt")
          hinge.rotation.y =
            side * (0.25 + (0.2 + 0.39 * energy) * Math.sin(20 * t + phase));
        else if (shell === "Ember" && i === 2) {
          hinge.rotation.y = 0.44 * Math.sin(beat * 0.55) * energy;
          hinge.rotation.z = 0.17 * Math.cos(beat * 0.55);
        } else if (shell === "Lunar" && i === 2) {
          hinge.position.y = 0.95 + 0.056 * Math.sin(t * 2.8 + phase);
          hinge.rotation.z = 0.15 * Math.sin(t * 1.9);
        } else if (shell === "Frost") {
          hinge.rotation.x = 0.24 * energy * sway - 0.08;
          hinge.rotation.z = side * (0.09 * energy * sway + 0.23 * flick);
        } else if (shell === "Bubble")
          hinge.rotation.z = side * (0.16 + 0.43 * energy * sway);
        else if (shell === "Sprout") hinge.rotation.z = 0.36 * energy * sway;
        else hinge.rotation.z = side * (0.26 * flick + 0.11 * energy * sway);
      });
      for (const lid of lids) lid.scale.y=1;
      smiles.visible = happy;
      pupils.visible = !happy;
      mouth.visible = mood === "sing";
      mouth.scale.y = 0.55 + Math.sin(t * 10) * 0.38;
      eyes.scale.y = sleep
        ? 0.12
        : Math.max(
            0.075,
            Math.min(1, Math.abs(Math.sin(t * 0.91 + phase)) * 17),
          );
      eyes.position.x = gazeY ? gazeX*.057 : mood === "curious" ? 0.047 * Math.sin(t * 4) : 0;
      const wave = Math.sin(walking || dancing ? beat : t * 2 + phase);
      body.rotation.z = sleep
        ? 0.21
        : mood === "curious"
          ? -0.235
          : wave * (dancing ? 0.29 : walking ? 0.102 : 0.038);
      face.rotation.x = sleep ? 0.065 : -0.33 + 0.038 * wave - gazeY;
      body.position.y =
        0.69 +
        (walking
          ? 0.074 * Math.abs(Math.cos(beat))
          : (dancing ? 0.098 : sleep ? 0.046 : 0.025) *
            Math.sin(phase + t * (dancing ? 10 : 2)));
      paws.rotation.z = wave * (dancing ? 0.47 : walking ? 0.16 : 0.028);
      paws.position.y = happy ? 0.117 : 0;
      if (pointing) paws.rotation.z = pointing * (0.58 + 0.11 * wave);
      if (walking) {
        body.rotation.y = 0.1 * wave;
        face.rotation.y = -0.065 * wave;
      } else {
        body.rotation.y = 0;
        face.rotation.y = gazeX*.139;
      }
      body.position.x = body.rotation.x = face.rotation.z = paws.rotation.y = 0;
      feet.forEach((foot, i) => {
        foot.rotation.x = 0;
        const a = beat + i * Math.PI;
        foot.position.z = walking ? 0.158 * Math.sin(a) : 0;
        foot.position.y =
          0.11 + (walking || dancing ? 0.134 * Math.max(0, Math.cos(a)) : 0);
      });
      if (rig && walking && !pointing) gait(shell, body, face, paws, feet, beat);
    });
    return {
      actor,
      feet,
      fleece, hinges, face, eyes, smiles, pupils, lids, mouth,
      paws,
      body,
      look(x:number,y:number){gazeX=x;gazeY=y;},
      signal(side: number) {
        pointing = side;
      },
      walk(value: boolean, distance?: number) {
        walking = value;
        stride = value && distance !== undefined
          ? stridePhase(shell, distance / size)
          : undefined;
      },
      emote(value: Mood) {
        mood = value;
        actor.userData.mood = value;
      },
    };
  }
  const glass = new T.MeshStandardMaterial({
    roughness: 0.16,
    metalness: 0.14,
  });
  const velour=plushMaterial(felt),tips=plushMaterial(felt,true);
  const cottonMat=new T.MeshStandardMaterial({roughness:.9});
  const glow = new T.MeshBasicMaterial();
  const windowMaterial = new T.MeshStandardMaterial();

  // Fold stationary child transforms into their parent's instanced batches.
  // Only call on decorative groups that never move or receive input separately.
  function bakeStatic(g:T.Group) {
    const parent=g.parent as T.Group;
    const pending=batches.get(g);
    if(!pending || !parent || g.children.length) throw new Error("Expected a static leaf group");
    g.updateMatrix();
    if(!batches.has(parent)) batches.set(parent,new Map());
    const dest=batches.get(parent)!;
    for(const [geometry,items] of pending){
      if(!dest.has(geometry))dest.set(geometry,[]);
      const collection=dest.get(geometry)!;
      for(const item of items){
        item.matrix.premultiply(g.matrix);
        collection.push(item);
      }
    }
    batches.delete(g);
    g.removeFromParent();
  }
  function finish() {
    for (const [g, map] of batches)
      for (const [geo, parts] of map) {
        const contact = geo === shadowPlane || geo === lightPool;
        const mesh = new T.InstancedMesh<T.BufferGeometry, T.Material>(
          geo,
          geo === lightPool
            ? lightMat
            : contact
              ? shadowMat
              : metals.has(geo)
                ? brassMat
                : geo === plank
                  ? timber
                  : geo === cloth
                    ? textile
                    : geo === visor
                      ? glass
                      : geo===fuzz ? tips : geo===seam ? cottonMat
                      : geo === hood || brush?.includes(geo)
                        ? velour
                        : geo === gleam || geo === smileArc
                          ? glow
                          : geo === pane
                            ? windowMaterial
                            : material,
          parts.length,
        );
        parts.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, color);
        });
        if (contact||geo===fuzz) mesh.raycast = () => {};
        mesh.castShadow = !contact && geo !== fuzz && geo !== seam;
        mesh.receiveShadow = !contact;
        g.add(mesh);
      }
    batches.clear();
  }
  return {
    finish,bakeStatic,plank,
    box,
    cylinder,
    ball,
    group,
    part,
    cone,
    sphere,
    ring,
    pane,
    companion,
    shade,
    lightPool,
    root,

    moves,
    sunlight(day: boolean, dark = day ? 0 : 1) {
      lightMat.opacity = dark * 1.32;
      windowMaterial.emissive.set(0xffa32c).multiplyScalar(dark * 2.1);
    },
    dispose() {
      windowMaterial.dispose();
      glass.dispose();
      glow.dispose();
      velour.dispose();tips.dispose();cottonMat.dispose();
      const used = new Set<T.BufferGeometry>();
      root.traverse((obj) => {
        if (obj instanceof T.InstancedMesh) {
          obj.dispose();
          used.add(obj.geometry);
        }
      });
      lightMat.dispose();
      lightPool.dispose();
      shadowMat.dispose();
      shadowMap.dispose();
      used.forEach((geo) => geo.dispose());
      material.dispose();
      timber.dispose();
      textile.dispose();
      brassMat.dispose();
      oak.dispose();
      felt.dispose();
      ceramic.dispose();
    },
  };
}
