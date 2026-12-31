import * as T from "three";
import { dyes, type Format, type Billing } from "./billing";
import { cream, coral, gold, teal, wood, type workshop } from "./workshop";
import { ink } from "./arenaScore";

type Kit = ReturnType<typeof workshop>;
const plum = "#432b50";
// Each attraction is built once. Only the selected silhouette and moving part
// are drawn. The public ticket is the only destination of the roof ornament.
export function festival(k: Kit, tent: T.Group) {
  const { group, box, ball, part, cylinder, ring, cone } = k;
  const pedestal = group(tent, 0, 3.23, 0);
  pedestal.visible = false;
  cylinder(pedestal, plum, 0, 0, 0, 0.628, 0.16);
  cylinder(pedestal, gold, 0, 0.081, 0, 0.652, 0.05);
  for (let j = 0; j < 14; j++) {
    const a = (j * 2 * Math.PI) / 14;
    ball(pedestal, cream, 0.626 * Math.sin(a), 0, 0.626 * Math.cos(a), 0.042);
  }
  const head = group(pedestal, 0, 0.71, 0);
  const base = group(pedestal, 0, 0.031, 0.643);
  base.rotation.x = -0.55;
  box(base, gold, 0, 0, 0, 1.12, 0.362, 0.101);
  box(base, plum, 0, 0, 0.054, 1.056, 0.304, 0.049);
  const label = ink(base);
  label.face.position.z = 0.086;
  label.face.scale.set(0.97, 0.265, 1);
  const models = new Map<Format, { g: T.Group; move: (t: number) => void }>();
  for (const format of Object.keys(dyes) as Format[]) {
    const g = group(head),
      dye = dyes[format];
    const rotor = group(g);
    let move = (t: number) => {
      rotor.rotation.z = 0.12 * Math.sin(t * 2);
    };
    switch (format) {
      case "watch": {
        const cup = new T.LatheGeometry(
          [
            [0, -0.59],
            [0.43, -0.59],
            [0.43, -0.51],
            [0.16, -0.45],
            [0.097, -0.3],
            [0.125, -0.2],
            [0.364, -0.08],
            [0.47, 0.17],
            [0.49, 0.45],
            [0.53, 0.5],
            [0.53, 0.56],
            [0.42, 0.56],
            [0.4, 0.25],
            [0.3, 0.05],
            [0, -0.08],
          ].map(([x, y]) => new T.Vector2(x, y)),
          40,
        );
        part(g, cup, "#ffba31", 0, 0, 0, 1);
        for (const s of [-1, 1])
          part(g, ring, gold, 0.49 * s, 0.22, 0, 0.239, 0.255, 0.331);
        box(rotor, dye, 0, 0.219, 0.469, 0.24, 0.24, 0.052, 0, 0, 0.785);
        ball(rotor, cream, 0, 0.22, 0.501, 0.068);
        break;
      }
      case "focus": {
        const glass = new T.LatheGeometry(
          [
            [0, -0.493],
            [0.356, -0.493],
            [0.323, -0.29],
            [0.068, -0.025],
            [0.068, 0.025],
            [0.323, 0.29],
            [0.356, 0.493],
            [0, 0.493],
          ].map(([x, y]) => new T.Vector2(x, y)),
          32,
        );
        part(rotor, glass, "#a3e5ef", 0, 0, 0, 1);
        for (const s of [-1, 1]) {
          cylinder(rotor, dye, 0, s * 0.51, 0, 0.471, 0.128);
          cylinder(rotor, gold, 0, s * 0.458, 0, 0.457, 0.039);
          cylinder(rotor, wood, s * 0.419, 0, 0, 0.034, 0.974);
        }
        part(rotor, cone, gold, 0, -0.326, 0.186, 0.304, 0.293, 0.178);
        cylinder(rotor, gold, 0, -0.036, 0.114, 0.024, 0.36);
        move = (t) => {
          rotor.rotation.z =
            Math.PI * T.MathUtils.smootherstep(t % 5, 3.5, 4.6);
        };
        break;
      }
      case "hunt": {
        box(g, wood, 0, -0.224, 0, 1.21, 0.625, 0.7);
        box(g, plum, 0, 0.095, 0, 1.08, 0.049, 0.594);
        for (const s of [-1, 1]) {
          box(g, gold, s * 0.43, -0.225, 0.34, 0.098, 0.631, 0.084);
          box(rotor, gold, s * 0.43, 0.148, 0.36, 0.102, 0.308, 0.735);
        }
        box(rotor, dye, 0, 0.142, 0.351, 1.216, 0.292, 0.712);
        box(g, gold, 0, -0.039, 0.37, 0.266, 0.281, 0.069);
        ball(g, plum, 0, -0.031, 0.425, 0.051);
        for (let j = -2; j <= 2; j++)
          ball(
            g,
            j % 2 ? gold : teal,
            j * 0.18,
            0.14 + 0.05 * Math.cos(j * 1.5),
            0.09,
            0.129,
          );
        rotor.position.set(0, 0.1, -0.35);
        move = (t) => {
          rotor.rotation.x = -0.86 + 0.26 * Math.cos(t * 2);
        };
        break;
      }
      case "walk": {
        box(g, wood, 0, 0, 0, 1.29, 1.036, 0.189);
        box(g, gold, 0, 0, 0.104, 1.219, 0.97, 0.041);
        box(g, cream, 0, 0, 0.135, 1.16, 0.9, 0.035);
        box(g, "#61c6ca", 0, 0, 0.164, 1.03, 0.767, 0.033);
        ball(g, teal, -0.21, -0.21, 0.189, 0.307, 0.169, 0.055);
        ball(g, "#598f52", 0.157, -0.237, 0.207, 0.36, 0.139, 0.056);
        ball(rotor, "#ffda64", 0.207, 0.132, 0.191, 0.158, 0.158, 0.064);
        move = (t) => {
          rotor.position.y = 0.081 * Math.sin(t * 1.56);
        };
        break;
      }
      case "jam": {
        ball(g, "#f0ab58", 0, -0.04, 0, 0.651, 0.436, 0.182);
        for (let i = 0; i < 5; i++) {
          const a = 0.3 + i * 0.634;
          ball(
            g,
            [dye, cream, teal, "#845ad4", "#ffdf47"][i],
            0.508 * Math.cos(a),
            0.282 * Math.sin(a) - 0.04,
            0.126,
            0.093,
            0.093,
            0.067,
          );
        }
        rotor.position.set(0.139, 0.128, 0.235);
        cylinder(rotor, wood, 0, -0.154, 0, 0.062, 0.907);
        cylinder(rotor, gold, 0, 0.24, 0, 0.083, 0.204);
        ball(rotor, dye, 0, 0.445, 0, 0.121, 0.214, 0.121);
        move = (t) => {
          rotor.rotation.z = -0.83 + 0.21 * Math.sin(t * 3);
          rotor.position.x = 0.1 + 0.154 * Math.cos(t * 3);
        };
        break;
      }
      case "wheel": {
        part(g, ring, gold, 0, 0, 0, 0.618, 0.618, 0.516);
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4;
          part(
            rotor,
            new T.CircleGeometry(0.59, 9, a, Math.PI / 4),
            [dye, teal, cream, "#a566cc"][i % 4],
            0,
            0,
            0.06,
            1,
          );
          ball(
            rotor,
            gold,
            0.505 * Math.cos(a),
            0.505 * Math.sin(a),
            0.088,
            0.046,
          );
        }
        ball(g, plum, 0, 0, 0.11, 0.157, 0.157, 0.084);
        ball(g, gold, 0, 0, 0.2, 0.083);
        part(g, cone, plum, 0, 0.59, 0.16, 0.126, 0.294, 0.103, 0, 0, Math.PI);
        move = (t) => {
          rotor.rotation.z = t * 0.8 + 0.36 * Math.sin(t * 2);
        };
        break;
      }
      case "ama": {
        cylinder(g, plum, 0, -0.548, 0, 0.35, 0.099);
        cylinder(g, gold, 0, -0.356, 0, 0.058, 0.39);
        part(g, ring, gold, 0, 0.117, 0, 0.428, 0.455, 0.452);
        ball(rotor, dye, 0, 0.18, 0, 0.315, 0.442, 0.306);
        for (let i = -2; i <= 2; i++)
          box(
            rotor,
            cream,
            0,
            0.18 + i * 0.107,
            0.291,
            0.424 - 0.031 * i * i,
            0.047,
            0.043,
          );
        break;
      }
      case "standard": {
        for (const s of [-1, 1]) {
          ball(rotor, dye, s * 0.315, -0.318, 0, 0.205, 0.153, 0.125);
          cylinder(rotor, gold, s * 0.315 + 0.119, 0.069, 0, 0.058, 0.786);
        }
        box(rotor, dye, 0.125, 0.446, 0, 0.768, 0.155, 0.148, 0, 0, 0.113);
      }
    }
    models.set(format, { g, move });
  }
  let current: Billing | undefined;
  let revealedAt: number | undefined;
  const sparks = Array.from({ length: 9 }, (_, i) => {
    const spark = group(pedestal);
    ball(spark, i % 2 ? gold : cream, 0, 0, 0, 0.031, 0.103, 0.031);
    ball(spark, i % 2 ? gold : cream, 0, 0, 0, 0.088, 0.034, 0.034);
    spark.visible = false;
    return spark;
  });
  const cloth = tent.getObjectByName("Festival canvas")!;
  const mast = tent.getObjectByName("Festival mast")!;
  function show(next?: Billing) {
    if (
      next?.id === current?.id &&
      next?.live === current?.live &&
      next?.format === current?.format
    )
      return;
    revealedAt = undefined;
    current = next;
    pedestal.visible = !!next;
    mast.visible = !next;
    for (const [format, model] of models)
      model.g.visible = next?.format === format;
    const dye = new T.Color(dyes[next?.format ?? "standard"]);
    for (const m of cloth.children)
      if (m instanceof T.InstancedMesh) {
        for (let j = 0; j < m.count; j++) m.setColorAt(j, dye);
        m.instanceColor!.needsUpdate = true;
      }
    if (next)
      label.print(120, 34, [
        [next.live ? "LIVE" : "NEXT", 17, 27, next.live ? "#ffcb65" : cream],
      ]);
  }
  let lift = 0;
  return {
    afterFinish() {
      for (const root of [mast, pedestal])
        root.traverse((node) => {
          if (!(node instanceof T.Mesh)) return;
          const hit = node.raycast;
          node.raycast = function (ray, hits) {
            for (let p: T.Object3D | null = this; p; p = p.parent)
              if (!p.visible) return;
            hit.call(this, ray, hits);
          };
        });
    },
    pedestal,
    head,
    show,
    models,
    update(t: number, focus: number, reduced: boolean) {
      if (!current) return;
      const time = reduced ? 1 : t;
      revealedAt ??= t;
      if (reduced) revealedAt = t - 1;
      const u = T.MathUtils.clamp((t - revealedAt) / 0.82, 0, 1);
      const scale = 1 - 0.78 * Math.pow(1 - u, 3) * Math.cos(8 * u);
      head.scale.setScalar(scale);
      for (const [i, spark] of sparks.entries()) {
        spark.visible = u > 0 && u < 1;
        if (!spark.visible) continue;
        const angle = i * 2.4 + 0.62 * u,
          radius = 0.38 + u * 0.61;
        spark.position.set(
          radius * Math.cos(angle),
          0.22 + 0.69 * Math.sin(u * Math.PI) + u * (i % 3) * 0.18,
          radius * Math.sin(angle),
        );
        spark.scale.setScalar(Math.sin(u * Math.PI));
        spark.rotation.z = angle + u * 2;
      }
      head.rotation.set(
        -0.42,
        reduced ? 0 : 0.23 * Math.sin(time * 1.37) - 0.68 * (1 - u) ** 3,
        0,
        "YXZ",
      );
      lift = reduced ? 0 : lift + (focus - lift) * 0.15;
      head.position.y =
        0.75 * scale +
        (reduced ? 0 : 0.056 * Math.sin(time * 2) + lift * 0.091);
      models.get(current.format)?.move(time);
    },
    dispose() {
      label.dispose();
    },
  };
}
