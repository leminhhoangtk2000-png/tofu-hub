import * as T from "three";
import { cream, gold, type workshop } from "./workshop";
type Kit = ReturnType<typeof workshop>;
type Pet = ReturnType<Kit["companion"]>;
const smooth = T.MathUtils.smootherstep;
const arc = (f: number) => Math.sin(Math.PI * f);
export function starDuet(
  k: Kit,
  lumi: Pet,
  boba: Pet,
  star: (
    g: T.Group,
    x: number,
    y: number,
    z: number,
    size: number,
    c: string,
  ) => void,
) {
  const { group, root, ball, part, ring } = k;
  // A sloped cone per lamp, fading across the fabric and into the footlights.
  const geo = new T.CylinderGeometry(0.12, 0.96, 1, 32, 1, true);
  const axis = new T.Vector3(0, 1, 0);
  const beams = [0, 1, 2].map((i) => {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: {
        tint: { value: new T.Color(["#ffa97c", "#ffe4a2", "#88e8ff"][i]) },
        strength: { value: 0 },
      },
      vertexShader:
        "varying vec2 tex; void main(){ tex=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:
        "varying vec2 tex; uniform vec3 tint; uniform float strength; void main(){float edge=abs(cos(tex.x*6.283185)); gl_FragColor=vec4(tint,strength*edge*(.26+.74*tex.y));}",
    });
    const beam = new T.Mesh(geo, material);
    beam.raycast = () => {};
    root.add(beam);
    const top = new T.Vector3((i - 1) * 1.75, 3.43, 0.78);
    const foot = new T.Vector3(),
      dir = new T.Vector3();
    const pool = group(root);
    part(pool, k.lightPool, "#ffd892", 0, 0, 0, 1.82, 1.26, 1, -Math.PI / 2);
    return { beam, pool, top, foot, dir };
  });
  // Tiny punched stars and alternating brass beads sewn across the midnight backdrop.
  for (let j = 0; j < 25; j++) {
    const x = (j - 12) * 0.19,
      y = 3.17 - 0.36 * Math.abs(Math.sin(x * 1.38));
    ball(root, gold, x, y, -1.067, 0.035);
    if (j % 4 === 0)
      star(
        root,
        x,
        y - 0.18,
        -1.04,
        j === 12 ? 0.21 : 0.096,
        j % 8 ? cream : gold,
      );
  }
  const gem = group(root);
  star(gem, 0, 0, 0, 0.238, gold);
  star(gem, 0, 0, 0.065, 0.155, cream);
  part(gem, ring, gold, 0, 0, 0, 0.3, 0.3, 0.045);
  const tail = Array.from({ length: 7 }, (_, i) => {
    const g = group(root);
    ball(g, i % 2 ? gold : cream, 0, 0, 0, 0.067 - i * 0.007);
    return g;
  });
  let seen = 0,
    begin = -10;
  function flight(v: T.Vector3, f: number) {
    v.set(
      0.25 + 1.61 * arc(f),
      2.22 + 0.76 * arc(Math.min(1, f * 2)) + 0.76 * arc(Math.max(0, f * 2)),
      1.21,
    );
  }
  return {
    gem,
    beams,
    tail,
    update(turns: number[], age: number, cue: number, reduced: boolean) {
      const done = turns.every((n) => n % 4 === 0);
      if (!done || !cue) {
        seen = 0;
        begin = -10;
      } else if (cue !== seen) {
        seen = cue;
        begin = Math.max(2.69, age);
      }
      const elapsed = age - begin;
      const play =
        done && seen > 0 && elapsed >= 0 && elapsed < 2.6 && !reduced;
      const f = T.MathUtils.clamp((elapsed - 0.22) / 2, 0, 1);
      const pose = reduced && done && seen > 0;
      const turn = play
        ? smooth(elapsed, 0, 0.23) * (1 - smooth(elapsed, 2.24, 2.6))
        : pose
          ? 1
          : 0;
      const catchBeat = play
        ? Math.exp(-Math.pow((elapsed - 1.22) / 0.135, 2))
        : 0;
      lumi.actor.rotation.y = 0.81 * turn;
      boba.actor.rotation.y -= 0.66 * turn;
      const lift = pose ? 0 : Math.abs(Math.sin(f * Math.PI * 2));
      lumi.look(turn, turn * (0.05 + lift * 0.19));
      boba.look(-turn, turn * (0.12 + lift * 0.21));
      lumi.signal(turn > 0.3 && f < 0.5 ? 1 : 0);
      boba.signal(turn > 0.3 && f >= 0.46 ? -1 : 0);
      boba.actor.position.y += 0.28 * catchBeat;
      boba.actor.rotation.z = -0.16 * catchBeat;
      if (play) {
        lumi.emote(f < 0.5 ? "sing" : "happy");
        boba.emote(f < 0.45 ? "curious" : "sing");
      }
      gem.visible = play || pose;
      if (gem.visible) {
        flight(gem.position, pose ? 0.5 : f);
        gem.rotation.z = pose ? 0 : f * Math.PI * 4;
        gem.scale.setScalar(
          pose
            ? 1
            : smooth(elapsed, 0, 0.22) * (1 - smooth(elapsed, 2.22, 2.6)) +
                0.26 * catchBeat,
        );
      }
      tail.forEach((g, i) => {
        const progress = f - 0.018 * (i + 1);
        g.visible = play && progress > 0 && f < 1;
        if (g.visible) flight(g.position, progress);
      });
      beams.forEach(({ beam, top, dir, foot, pool }, i) => {
        const lit = turns[i] % 4 === 0;
        beam.visible = pool.visible = lit;
        if (!lit) return;
        const x =
          (i - 1) * 1.42 +
          (i === 1 && gem.visible ? gem.position.x * 0.8 * turn : 0);
        foot.set(x, 0.699, 0.55);
        pool.position.copy(foot);
        dir.subVectors(top, foot);
        beam.scale.y = dir.length();
        beam.position.lerpVectors(foot, top, 0.5);
        beam.quaternion.setFromUnitVectors(axis, dir.normalize());
        beam.material.uniforms.strength.value = 0.178 + 0.06 * turn;
      });
    },
    dispose() {
      geo.dispose();
      beams.forEach(({ beam }) => beam.material.dispose());
    },
  };
}
