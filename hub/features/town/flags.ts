import {porchPrint} from "./porchPrint";
import {questPost} from "./questPost";
import * as T from "three";
import { type workshop, coral, gold, teal, cream } from "./workshop";
import type { Signal } from "./signals";
export function townFlags(
  k: ReturnType<typeof workshop>,
  places: T.Group[],
  frame: T.Group,
) {
  const { group, ball, box, cylinder, part, ring } = k;
  const [, quest, , event, arena] = places;
  const letter=questPost(k);
  const pin = group(quest, -0.79, 1.53, 1.65);
  ball(pin, coral, 0, 0, 0, 0.17);
  ball(pin, cream, -0.04, 0.05, 0.124, 0.045);
  const ribbon = group(quest, 0.91, 1.7, 1.74);
  for (const s of [-1, 1]) {
    ball(ribbon, "#ce3c45", s * 0.148, 0, 0, 0.187, 0.121, 0.098);
    box(
      ribbon,
      "#bf343c",
      s * 0.109,
      -0.24,
      0,
      0.148,
      0.524,
      0.054,
      0,
      0,
      s * 0.245,
    );
    box(
      ribbon,
      cream,
      s * 0.151,
      -0.413,
      0.032,
      0.147,
      0.044,
      0.017,
      0,
      0,
      s * 0.245,
    );
  }
  ball(ribbon, gold, 0, 0, 0.074, 0.128);
  const glow = group(event);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ball(
      glow,
      i % 2 ? "#fff8a1" : "#ffb247",
      Math.cos(a) * 1.94,
      1.69,
      Math.sin(a) * 1.94,
      0.112,
    );
  }
  part(glow, ring, gold, 0, 3, 0, 0.65, 0.65, 0.41, Math.PI / 2);
  const flag = group(arena, -1.53, 3.46, -0.37);
  cylinder(flag, gold, 0, 0.16, 0, 0.036, 1.34);
  ball(flag, gold, 0, 0.884, 0, 0.078);
  const fabric = group(flag, 0, 0.573, 0);
  box(fabric, "#b62a4c", -0.414, 0, 0, 0.828, 0.412, 0.071);
  for (const s of [-1, 1])
    box(fabric, cream, -0.414, 0, 0.053, 0.06, 0.32, 0.027, 0, 0, s * 0.71);
  const print=porchPrint(k,frame);
  function update(items: Signal[], tracked: boolean) {
    pin.visible = !tracked && items.some((x) => x.site === 1);
    ribbon.visible = tracked;
    if(!tracked)letter.hide();
    glow.visible = items.some((x) => x.site === 3);
    flag.visible = items.some((x) => x.site === 4);
  }
  update([], false);
  k.moves.push((t) => {
    if (pin.visible) pin.position.y = 1.53 + 0.085 * Math.sin(t * 3);
    if (ribbon.visible) ribbon.rotation.z = 0.093 * Math.sin(t * 3);
    if (flag.visible) fabric.rotation.y = 0.24 * Math.sin(t * 4);
    if (glow.visible) glow.rotation.y = 0.52 * t;
  });
  return {
    pin,
    letter,
    ribbon,
    glow,
    flag,
    print,
    update,
    dispose(){print.dispose()}
  };
}
