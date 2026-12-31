import {fireflies} from "./fireflies";
import {streamBed,widthAt,tintShore} from "./shoreline";
import { brook, bank } from "./brook";
import { onExhibitRug } from "./hanging";
import * as T from "three";
import { type workshop, cream, gold } from "./workshop";
type Kit = ReturnType<typeof workshop>;
export function garden(kit: Kit, sites: number[][]) {
  const { root, part, moves, ball, box, cone, group } = kit;
  const nature = new T.Group();
  root.add(nature);
  let seed = 341;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const stone = new T.IcosahedronGeometry(1, 0);
  const leaf = new T.SphereGeometry(1, 7, 5);
  const grass = new T.ConeGeometry(1, 1, 5);
  const water = new T.PlaneGeometry(2.15, 48, 14, 170);
  const pos = water.getAttribute("position");
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i),
      x = pos.getX(i);
    pos.setX(i,bank(-y)+x*widthAt(-y)/1.075);
  }
  const bed=new T.Mesh(streamBed(),new T.MeshStandardMaterial({vertexColors:true,roughness:.91}));
  bed.receiveShadow=true;
  root.add(bed);
  const shoal = brook(kit, sites[2][1] * 1.65);
  const rain = { value: 0 };
  const stream = new T.MeshStandardMaterial({
    color: "#2ac2bc",
    transparent: true,
    depthWrite: false,
    opacity: 0.39,
    roughness: 0.28,
    metalness: 0.085,
  });
  const river = new T.Mesh(water, stream);
  river.rotation.x = -Math.PI / 2;
  river.position.y = 0.009;
  river.receiveShadow = true;
  root.add(river);
  const dusk={value:0},sailing={value:0};
  const lights=fireflies(root,shoal,sites[2][1]*1.65);
  const tick = { value: 0 };
  stream.onBeforeCompile = (shader) => {
    shader.uniforms.dusk=dusk;
    shader.uniforms.sailing=sailing;
    shader.uniforms.crossing={value:sites[2][1]*1.65+.53};
    shader.uniforms.boat={value:shoal.skiff.wake};
    shader.uniforms.tick = tick;
    shader.uniforms.touchWave = { value: shoal.pulse };
    shader.uniforms.rain = rain;
    shader.vertexShader =
      "varying vec2 flow;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n flow=position.xy;",
      );
    shader.fragmentShader =
      "varying vec2 flow; uniform float tick,rain,dusk,crossing,sailing; uniform vec4 touchWave, boat;\n" +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
    vec2 p=flow;
    float age=clamp(tick-touchWave.z,0.,2.);
    float radius=distance(vec2(p.x,-p.y),touchWave.xy);
    float wake=sin(radius*29.-age*13.)*exp(-abs(radius-age*.88)*5.)*(1.-smoothstep(.52,1.98,age))*step(.5,touchWave.w);
    vec2 cell=p*2.;
    float offset=fract(sin(dot(floor(cell),vec2(12.9898,78.233)))*43758.5453);
    float life=fract(tick*.86+offset);
    float drip=rain*(1.-smoothstep(.012,.048,abs(length(fract(cell)-.5)-life*.45)))*(1.-life);
    p.y+=.052*wake+.049*sin(4.*p.x+tick);
    vec2 q=vec2(p.x*8.,p.y*6.+tick*.87);
    q+=.87*vec2(sin(q.y+tick*.62),cos(q.x-tick*.33));
    float lace=cos(q.x)+cos(q.y)+.52*cos(q.x+q.y-tick*.4);
    float ray=smoothstep(1.15,1.65,lace);
    float wave=smoothstep(.82,1.,sin(p.y*11.+tick*1.3+sin(p.x*8.-tick)));
    float edge=smoothstep(.66,1.08,abs(p.x-.092*sin(p.y*2.4)-.12*sin(p.y*.85)));
    diffuseColor.rgb=mix(vec3(.013,.27,.46),vec3(.09,.78,.61),edge);
    diffuseColor.rgb+=vec3(.23,.52,.48)*(.5*ray+.27*wave)+vec3(.58,.81,.74)*(max(wake,0.)+drip);
    float rim=abs(p.x-.092*sin(p.y*2.4)-.12*sin(p.y*.85))/(1.075*(1.+.047*cos(p.y*3.74)));
    float foam=(1.-smoothstep(.006,.038,abs(rim-.949-.018*sin(p.y*11.+tick))))*smoothstep(-.28,.61,sin(p.y*4.4-tick*.52));
    vec2 drift=vec2(flow.x,-flow.y)-boat.xy;
    vec2 facing=vec2(sin(boat.z),cos(boat.z));
    float back=-dot(drift,facing);
    float across=abs(dot(drift,vec2(facing.y,-facing.x)));
    float trail=boat.w*(1.-smoothstep(.007,.036,abs(across-.154-.24*back-.013*sin(31.*back-6.*tick))))*smoothstep(-.16,.15,back)*(1.-smoothstep(.25,.79,back));
    foam+=trail;
    diffuseColor.rgb+=vec3(.6,.76,.57)*foam;
    // Ripples break the reflected light into short horizontal slivers.
    float ripple=.065*sin(21.*p.y+1.5*tick)+.038*sin(53.*p.y-tick)+.12*wake+.07*trail;
    float spec=smoothstep(.54,.96,sin(39.*p.y+tick+1.4*sin(11.*p.x+tick*.73)+.7*lace));
    spec*=smoothstep(-.34,.91,sin(7.31*p.y+1.6*lace+tick*.52)+.37*cos(14.*p.x+tick));
    float moon=1.-smoothstep(.012,.31,abs(p.x-.16-.14*sin(p.y*1.8)-ripple));
    float gold=(1.-smoothstep(.0,2.35,abs(abs(p.y)-crossing)))*smoothstep(.47,1.1,abs(p.x+ripple));
    totalEmissiveRadiance+=dusk*(vec3(.41,.81,1.)*moon*(.048+.78*spec)+vec3(1.,.48,.089)*gold*(.4+1.08*spec)+vec3(.18,.68,.73)*(foam+abs(wake)*.5+drip));
    float lantern=sailing*exp(-dot(drift,drift)*4.);
    totalEmissiveRadiance+=dusk*vec3(1.,.5,.084)*lantern*(.75+spec*1.8);
    diffuseColor.a+=.3*foam+.14*ray+.24*edge+.11*wave+.36*drip;`,
      );
  };
  moves.push((t) => {
    tick.value=t;
    sailing.value=shoal.skiff.root.visible?1:0;
    lights.update(t,dusk.value,rain.value)
  });
  for (let i = 0; i < 135; i++) {
    const z = i * 0.202 - 13.5,
      s = i % 2 ? 1 : -1,
      x = s * (1.224 + 0.081 * Math.cos(z * 3.74)) + bank(z);
    const r = 0.074 + rand() * 0.135;
    part(
      root,
      stone,
      ["#a6b49b", "#fff1b5", "#b99f82", "#81957c"][i % 4],
      x,
      0.05,
      z,
      r,
      r * 0.76,
      r * 1.27,
      0,
      rand() * 6,
    );
    if (i % 4 === 1)
      for (let j = 0; j < 4; j++)
        part(
          root,
          grass,
          j % 2 ? "#73a343" : "#4f9753",
          x + s * 0.15,
          0.164,
          z + 0.063 * j,
          0.046,
          0.268 + rand() * 0.366,
          0.053,
          0,
          0,
          s * (rand() - 0.64),
        );
  }
  for (const [x, z] of sites.slice(1)) {
    const path = group(root);
    path.rotation.y = Math.atan2(x, z);
    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1]) {
        box(
          path,
          i % 2 ? "#f9d595" : "#fff0be",
          0.226 * s,
          0.053,
          1.81 + i * 0.386 + s * 0.046,
          0.401,
          0.031,
          0.321,
          0,
          rand() * 0.113,
        );
      }
  }
  for (let i = 0; i < 1250; i++) {
    const x = rand() * 26 - 13,
      z = rand() * 21 - 10.5;
    if (
      Math.abs(x) < 1.56 ||
      sites.some(([a, b]) => Math.hypot(x - a, z - b) < 2.08)
    )
      continue;
    if (
      Math.abs(Math.abs(x * sites[1][1]) - Math.abs(z * sites[1][0])) < 4.15 &&
      Math.abs(z) < Math.abs(sites[1][1])
    )
      continue;
    if (onExhibitRug(x, z, -sites[2][0], sites[2][1])) {
      for (let n = 0; n < 3; n++) rand();
      continue;
    }
    for (let j = -1; j <= 1; j++)
      part(
        nature,
        grass,
        j ? "#7caf4d" : "#a1c951",
        x + j * 0.066,
        0.025,
        z,
        0.042,
        0.124 + rand() * 0.196,
        0.043,
        0,
        0,
        -j * 0.54,
      );
    if (i % 7 === 0) {
      for (let j = 0; j < 5; j++) {
        const a = j * Math.PI * 0.4;
        part(
          nature,
          leaf,
          i % 2 ? cream : "#ffb5ac",
          x + Math.sin(a) * 0.091,
          0.138,
          z + Math.cos(a) * 0.091,
          0.068,
          0.048,
          0.092,
          0,
          a,
        );
      }
      part(nature, leaf, gold, x, 0.173, z, 0.065);
    }
  }
  const evergreen = group(root),
    snow = group(root);
  for (let j = 0; j < 42; j++) {
    const a = j * 2.4,
      r = 8.1 + rand() * 4.8,
      x = Math.sin(a) * r,
      z = Math.cos(a) * r;
    if (Math.abs(x) < 2 || (Math.abs(x) < 5 && z > 0 && z < 9.5)) continue;
    const h = 1.48 + rand() * 1.81;
    // Keep the easel and both residents in view from the elevated Town camera.
    const [gx, gz] = sites[2];
    if (
      Math.abs(Math.abs(x) - Math.abs(gx)) < 2.65 &&
      z > gz + 2 &&
      z < gz + 5 + h * 1.94
    )
      continue;
    for (let level = 0; level < 3; level++) {
      const radius = h * (0.275 - 0.044 * level),
        y = h * (0.31 + level * 0.223);
      part(
        evergreen,
        cone,
        ["#237761", "#368761", "#5ba660"][level],
        x,
        y,
        z,
        radius,
        h * 0.518,
        radius,
      );
      part(
        snow,
        cone,
        "#e9f7ff",
        x,
        y + 0.033 * h,
        z,
        radius * 0.931,
        h * 0.475,
        radius * 0.931,
      );
    }
  }
  snow.visible = false;
  return {
    nature,dusk,
    brook: shoal,
    tintBank(lawn:T.Color){tintShore(bed.geometry,lawn)},
    rain,
    snow,
    dispose() {
      lights.dispose();
      shoal.lilies.dispose();
      bed.geometry.dispose();bed.material.dispose();
      water.dispose();
      stream.dispose();
    },
  };
}
