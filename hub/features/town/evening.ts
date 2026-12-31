import * as T from "three";

// Real positions, including the vertical retreat of foreground buildings.
// Eight porch lanterns, four bridge posts and the centre of the home plinth.
export function townLights() {
  const lamps = Array.from({ length: 13 }, () => new T.Vector3());
  function locate(places: T.Group[]) {
    let i = 0;
    for (let j = 1; j < 5; j++) {
      const house = places[j];
      for (const s of [-1, 1]) {
        lamps[i++]
          .set(s * 1.42, 1.24, 1.31)
          .applyQuaternion(house.quaternion)
          .add(house.position);
      }
    }
    for (const s of [-1, 1])
      for (const d of [-1, 1])
        lamps[i++].set(
          d * 1.5,
          0.846,
          s * (places[2].position.z * 1.65 + 0.53),
        );
    lamps[12].copy(places[0].position).y += 0.84;
  }
  return { lamps, locate };
}

// The orthographic depth sample locates each visible surface in the miniature.
// Warm spill follows moving actors without adding shadow maps per lantern.
export const lanternShader = `
uniform mat4 townView;
uniform vec3 lamps[13];
uniform float outside;
vec3 lamplight(vec3 c,vec3 p,float night){
 float pool=0.,haze=0.;
 vec3 sight=normalize(townView[2].xyz);
 for(int i=0;i<12;i++){
   vec3 d=p-lamps[i];
   float a=max(0.,1.-dot(d,d)*.207);
   pool+=a*a*a;
   float behind=dot(sight,d);
   vec3 offset=d-behind*sight;
   float glow=max(0.,1.-dot(offset,offset)*2.75);
   haze+=glow*glow*glow*smoothstep(-.24,.08,behind)*(1.-smoothstep(1.8,3.,behind));
 }
 vec3 home=p-lamps[12];
 float porch=pow(max(0.,1.-.24*dot(home,home)),2.);
 float lit=min(1.,pool+.57*porch);
 float cool=night*(1.-lit)*(1.-smoothstep(.35,.88,c.r));
 c=mix(c,c*vec3(.52,.74,1.13)+vec3(.002,.006,.029),cool);
 c+=night*lit*(c*vec3(1.21,.56,.15)+vec3(.055,.014,.002));
 return c+night*vec3(.26,.079,.013)*haze;
}`;

// A seamless tile of tuft shadows, flecks and sunlit patches. Mipmaps
// filter the individual blades as the camera pulls away.
export function meadowTile() {
  const n = 256;
  const pixels = new Uint8Array(n * n * 4);
  let seed = 681;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const x = (i * Math.PI * 2) / n,
        y = (j * Math.PI * 2) / n;
      const wash =
        Math.sin(x + 1.42 * Math.sin(2 * y)) * 0.32 +
        Math.sin(3 * y + 1.52 * Math.cos(x * 2)) * 0.29 +
        Math.sin(5 * x - 4 * y + 0.83 * Math.sin(y * 6)) * 0.19 +
        0.2 * (random() - 0.5);
      const p = (j * n + i) * 4;
      pixels[p] = 223 + wash * 36;
      pixels[p + 1] = 234 + wash * 22;
      pixels[p + 2] = 219 - wash * 27;
      pixels[p + 3] = 255;
    }
  for (let i = 0; i < 530; i++) {
    const x = random() * n,
      y = random() * n,
      tilt = random() - 0.5,
      light = random() > 0.47;
    for (let blade = -1; blade <= 1; blade++) {
      const h = 2 + Math.floor(random() * 4);
      for (let j = 0; j < h; j++) {
        const a = Math.round(x + j * (tilt + blade * 0.59) + n) % n,
          b = Math.round(y + j + n) % n;
        const p = (a + b * n) * 4;
        const k = (light ? 1 : -1) * (1 - (j / h) * 0.54);
        for (let c = 0; c < 3; c++)
          pixels[p + c] = Math.max(
            0,
            Math.min(255, pixels[p + c] + k * (c === 1 ? 24 : 36)),
          );
      }
    }
  }
  const map = new T.DataTexture(pixels, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.repeat.set(46 / 5.6, 85 / 5.6);
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
