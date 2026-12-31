import * as T from "three";
import type { brook } from "./brook";
import { bank } from "./shoreline";

// Two small colonies over the banks. The same single instanced draw handles
// the bright cores and their soft halos. Lights don't intercept water taps.
export function fireflies(
  root: T.Group,
  water: ReturnType<typeof brook>,
  bridge: number,
) {
  const count = 44;
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    vertexShader: `
 varying vec2 v;
 varying vec3 tint;
 void main(){
 v=uv*2.-1.;
 tint=instanceColor;
 vec4 center=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
 center.xy+=position.xy*instanceMatrix[0].x;
 gl_Position=projectionMatrix*center;
 }`,
    fragmentShader: `
 varying vec2 v;
 varying vec3 tint;
 void main(){
 float r=dot(v,v);
 float core=1.-smoothstep(.009,.039,r);
 float halo=exp(-5.6*r)*(1.-smoothstep(.6,1.,r));
 gl_FragColor=vec4(tint*(core*1.68+halo*.31),1.);
 }`,
  });
  const swarm = new T.InstancedMesh(new T.PlaneGeometry(), material, count);
  swarm.name = "river-fireflies";
  swarm.raycast = () => {};
  swarm.frustumCulled = false;
  swarm.renderOrder = 4;
  swarm.visible = false;
  swarm.instanceMatrix.setUsage(T.DynamicDrawUsage);
  root.add(swarm);
  const matrix = new T.Matrix4(),
    color = new T.Color();
  const seeds = Array.from({ length: count }, (_, i) => {
    const side = i % 2 ? 1 : -1,
      phase = i * 2.399963;
    const z = side * (2.05 + (bridge - 2.67) * (((i * 13) % 43) / 43));
    const x = bank(z) + (i % 4 < 2 ? 1 : -1) * (0.71 + Math.sin(i * 71) * 0.46);
    const tint = new T.Color(i % 5 === 1 ? "#9affc8" : "#ffdc68");
    swarm.setColorAt(i, tint);
    return { side, x, z, phase, tint };
  });
  swarm.instanceColor!.setUsage(T.DynamicDrawUsage);
  const boat = water.skiff.root,
    pulse = water.pulse;
  const ease = T.MathUtils.smootherstep;
  let escort = 0,
    last = -1;
  function update(t: number, dark: number, rain: number) {
    const dt = last < 0 ? 0 : Math.min(0.12, Math.max(0, t - last));
    last = t;
    const power = ease(dark, 0.26, 0.88) * (1 - rain);
    swarm.visible = power > 0.002;
    if (!swarm.visible) {
      escort = 0;
      return;
    }
    const fixed = pulse.w === 2;
    const target = boat.visible ? 1 : 0;
    escort = fixed
      ? target
      : escort + (target - escort) * (1 - Math.exp(-3.3 * dt));
    const age = t - pulse.z;
    const ring =
      pulse.w === 0
        ? 0
        : fixed
          ? 1
          : ease(age, 0, 0.84) * (1 - ease(age, 1.3, 2.82));
    seeds.forEach(({ x, z, phase, tint, side }, i) => {
      const angle = phase + 0.88 * t,
        drift = Math.sin(t * 0.74 + phase * 1.6);
      let px = x + 0.185 * Math.sin(angle),
        pz = z + 0.27 * drift;
      let height = 0.24 + 0.16 * Math.sin(phase * 3 + t * 1.42);
      let interest = 0;
      if (i % 4 < 2 && side * pulse.y > 0) {
        interest = ring;
        const a = phase + t * 1.52,
          r = 0.34 + 0.14 * Math.sin(phase * 3 + 0.9 * t);
        px += (pulse.x + r * Math.cos(a) - px) * ring;
        pz += (pulse.y + r * Math.sin(a) - pz) * ring;
        height += ring * (0.16 + 0.12 * drift);
      } else if (i % 4 >= 2 && side * boat.position.z > 0 && escort > 0.001) {
        interest = escort;
        const a = phase + t * 0.93;
        px += (boat.position.x + 0.52 * Math.cos(a) - px) * escort;
        pz += (boat.position.z + 0.58 * Math.sin(a) - pz) * escort;
        height += escort * (0.18 + 0.09 * drift);
      }
      const glow = (0.5 + 0.5 * Math.sin(phase + t * 2.4 + 0.74 * drift)) ** 2;
      const size = 0.22 + 0.18 * glow + 0.056 * interest;
      matrix.makeScale(size, size, size).setPosition(px, height, pz);
      swarm.setMatrixAt(i, matrix);
      swarm.setColorAt(
        i,
        color
          .copy(tint)
          .multiplyScalar(power * (0.09 + 0.86 * glow + 0.25 * interest)),
      );
    });
    swarm.instanceMatrix.needsUpdate = true;
    swarm.instanceColor!.needsUpdate = true;
  }
  return {
    swarm,
    update,
    dispose() {
      swarm.removeFromParent();
      swarm.geometry.dispose();
      material.dispose();
      swarm.dispose();
    },
  };
}
