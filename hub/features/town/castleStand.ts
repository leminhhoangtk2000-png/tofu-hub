import * as T from "three";
import { workshop, teal, coral, gold, cream } from "./workshop";
import { ink } from "./arenaScore";
import { trophy } from "./laurels";
import { costume } from "./cast";
import { townOutfit } from "./townOutfit";
import type { ArenaNotice } from "./arenaNotice";

// This miniature cast is only built when someone visits the battlements.
// Keep it outside the building's raycast tree so a cheer cannot open the door.
export function castleStand() {
  const k = workshop(true);
  const { group, box, ball, part, ring, root } = k;
  const plum = "#42234e",
    berry = "#b62a4c";
  const star = new T.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5,
      r = i % 2 ? 0.51 : 1;
    if (i === 0) star.moveTo(0, 1);
    else star.lineTo(r * Math.sin(a), r * Math.cos(a));
  }
  star.closePath();
  const badge = new T.ExtrudeGeometry(star, {
    depth: 0.14,
    bevelEnabled: true,
    bevelSize: 0.04,
    bevelThickness: 0.04,
    bevelSegments: 2,
  });
  const foot = group(root, 0, 2.06, 1.853);
  const medal = group(foot);
  const disc = new T.CylinderGeometry(1, 1, 1, 40);
  for (const side of [-1, 1]) {
    box(
      medal,
      berry,
      0.201 * side,
      -0.211,
      -0.077,
      0.214,
      0.57,
      0.068,
      0,
      0,
      side * 0.44,
    );
    box(
      medal,
      gold,
      0.241 * side,
      -0.3,
      -0.034,
      0.057,
      0.338,
      0.027,
      0,
      0,
      side * 0.44,
    );
  }
  for (const [r, z, color] of [
    [0.407, 0, plum],
    [0.386, 0.043, gold],
    [0.313, 0.082, "#753877"],
  ] as const)
    part(medal, disc, color, 0, 0, z, r, 0.067, r, Math.PI / 2);
  part(medal, ring, cream, 0, 0, 0.131, 0.314, 0.314, 0.129);
  const prize = trophy(k, medal);
  prize.position.set(0, -0.192, 0.155);
  prize.scale.setScalar(0.893);
  const rank = group(medal);
  part(rank, badge, gold, 0, 0, 0.127, 0.248, 0.248, 0.222, 0, 0, 0.11);
  const broadcast = group(medal);
  const triangle = new T.Shape();
  triangle.moveTo(-0.125, 0.21);
  triangle.lineTo(0.206, 0);
  triangle.lineTo(-0.125, -0.21);
  triangle.closePath();
  part(
    broadcast,
    new T.ExtrudeGeometry(triangle, {
      depth: 0.03,
      bevelSize: 0.013,
      bevelThickness: 0.02,
    }),
    cream,
    0,
    0,
    0.129,
    1,
  );
  const plaque = group(foot, 0, -0.46, 0.233);
  box(plaque, gold, 0, 0, 0, 1.748, 0.497, 0.101);
  box(plaque, plum, 0, 0, 0.061, 1.682, 0.446, 0.06);
  const words = ink(plaque);
  words.face.position.z = 0.095;
  words.face.scale.set(1.56, 0.396, 1);
  const hosts = [-1, 1].map((side, i) => {
    const home = group(root, side * 0.996, 2.076, 1.335);
    const stage = group(home);
    const skin = costume(i ? "Volt" : "Ember");
    const fan = k.companion(stage, skin.color, 0.517, i * 2, skin.shell, true);
    townOutfit(k, fan);
    const staff = group(stage, side * 0.29, 0.175, 0.231);
    const dye = i ? coral : teal;
    k.cylinder(staff, plum, 0, 0.224, 0, 0.02, 0.725);
    ball(staff, gold, 0, 0.605, 0, 0.049);
    const tail = group(staff, 0, 0.415, 0);
    for (let j = 0; j < 4; j++)
      box(
        tail,
        dye,
        side * (0.063 + j * 0.103),
        0.023 * Math.sin(j * 1.4),
        0,
        0.121,
        0.296 - 0.025 * j,
        0.04,
        0,
        0,
        0.112 * side * Math.cos(j * 1.4),
      );
    part(tail, badge, cream, side * 0.179, 0.021, 0.031, 0.091, 0.091, 0.089);
    for (let j = 0; j < 3; j++)
      box(
        home,
        j === 1 ? gold : plum,
        0,
        0.025 + j * 0.053,
        -0.031,
        0.779,
        0.061,
        0.661,
      );
    const drape = group(home, 0, 0.064, 0.327);
    box(drape, gold, 0, -0.16, 0, 0.49, 0.348, 0.045);
    box(drape, dye, 0, -0.15, 0.022, 0.431, 0.329, 0.038);
    for (const sign of [-1, 1]) {
      box(
        drape,
        gold,
        0.115 * sign,
        -0.377,
        0,
        0.258,
        0.043,
        0.05,
        0,
        0,
        sign * 0.42,
      );
      box(
        drape,
        dye,
        0.081 * sign,
        -0.305,
        0.019,
        0.188,
        0.113,
        0.029,
        0,
        0,
        sign * 0.42,
      );
    }
    part(drape, badge, cream, 0, -0.16, 0.046, 0.102, 0.102, 0.114);
    ball(drape, gold, 0, -0.455, 0, 0.039, 0.067, 0.042);
    const sparks = Array.from({ length: 7 }, (_, j) => {
      const g = group(home);
      part(g, badge, [gold, cream, dye][j % 3], 0, 0, 0, 0.059, 0.059, 0.066);
      g.visible = false;
      return g;
    });
    return { home, stage, staff, fan, tail, drape, sparks, side };
  });
  k.finish();
  let notice: ArenaNotice | undefined,
    elapsed = 2,
    leader = 0,
    arrival = 0;
  root.visible = false;
  function set(next?: ArenaNotice) {
    if (next?.path !== notice?.path) {
      elapsed = 2;
      arrival = 0;
    }
    notice = next;
    root.visible = !!next;
    if (!next) return;
    prize.visible = next.kind === "gold";
    rank.visible = next.kind === "ranks";
    broadcast.visible = next.kind === "live";
    if (rank.visible) words.print(186, 39, [["Podium", 19, 31, cream]]);
    else
      words.print(186, 39, [
        [prize.visible ? "CHAMPION" : "LIVE", 9, 17, "#ffce5e"],
        [next.caption, 28, 21, cream],
      ]);
  }
  function wave(i: number) {
    if (notice && (i === 0 || i === 1)) {
      elapsed = 0;
      leader = i;
    }
  }
  function step(t: number, dt: number, still: boolean) {
    if (!notice) return;
    elapsed += dt / 1000;
    arrival = still ? 1 : Math.min(1, arrival + dt / 630);
    const ease = T.MathUtils.smootherstep(arrival, 0, 1);
    const time = still ? 1 : t;
    foot.rotation.x = -0.4;
    medal.rotation.y = still ? 0 : (1 - ease) * Math.PI * 2;
    medal.rotation.z = still ? 0 : 0.071 * Math.sin(time * 2.8);
    foot.scale.setScalar(0.01 + ease * 0.99);
    for (const [
      i,
      { stage, fan, staff, tail, drape, side, sparks },
    ] of hosts.entries()) {
      const age = elapsed - (i === leader ? 0 : 0.308);
      const u = T.MathUtils.clamp(age / 0.788, 0, 1);
      const cheer = Math.sin(Math.PI * u);
      const jump = still ? 0 : cheer * (1 - 0.22 * Math.sin(Math.PI * 2 * u));
      const turn = still
        ? 0
        : (0.5 + 0.5 * Math.sin(time * 1.64 + i * 0.6)) ** 6;
      stage.position.y = 0.136 - 0.56 * (1 - ease) + 0.346 * jump;
      stage.rotation.z = still
        ? 0
        : side * (0.046 * Math.sin(time * 2 + i) + 0.14 * jump);
      fan.actor.rotation.y = -side * (0.245 + 0.49 * turn);
      fan.look(-side * (0.18 + turn * 0.65), 0.19);
      fan.emote(cheer > 0.08 || (!still && turn > 0.73) ? "happy" : "idle");
      staff.rotation.z =
        -side *
        (0.276 +
          (still
            ? 0
            : 0.153 * Math.sin(time * 3.4 + i) +
              0.34 * jump * Math.cos(10 * u)));
      drape.rotation.x = still
        ? -0.18
        : -0.18 - 0.1 * Math.sin(t * 3 + i) - 0.34 * jump;
      tail.rotation.y = still ? 0 : 0.23 * Math.sin(time * 4 + i);
      for (const [j, spark] of sparks.entries()) {
        const a = (j - 3) * 0.408;
        spark.visible = age >= 0 && age < 0.788;
        if (!spark.visible) continue;
        const reach = still ? 0.64 : 0.3 + u * 0.567;
        spark.position.set(
          Math.sin(a) * reach,
          0.766 + Math.cos(a) * reach - (still ? 0 : 0.39 * u * u),
          0.227,
        );
        spark.rotation.z = still ? 0 : a + u * 4;
        spark.scale.setScalar(still ? 1 : cheer);
      }
    }
    k.moves.forEach((move) => move(time));
  }
  const v = new T.Vector3();
  function draw(
    stage: HTMLElement,
    house: T.Group,
    camera: T.OrthographicCamera,
    w: number,
    h: number,
    t: number,
    dt: number,
    still: boolean,
  ) {
    root.position.copy(house.position);
    root.quaternion.copy(house.quaternion);
    step(t, dt, still);
    function project(
      button: HTMLButtonElement | null,
      anchor: T.Group,
      y: number,
      width: number,
      height: number,
    ) {
      if (!button) return;
      button.hidden = !notice || arrival < 0.89;
      if (button.hidden) return;
      anchor.localToWorld(v.set(0, y, 0.14)).project(camera);
      const unit = w / (2 * camera.right);
      button.style.left = (1 + v.x) * 50 + "%";
      button.style.top = (1 - v.y) * 50 + "%";
      button.style.width = Math.max(44, unit * width) + "px";
      button.style.height = Math.max(44, unit * height) + "px";
    }
    project(
      stage.querySelector("[data-arena-medal]"),
      foot,
      -0.166,
      1.53,
      1.16,
    );
    for (const [i, { home }] of hosts.entries())
      project(
        stage.querySelector('[data-stand-fan="' + i + '"]'),
        home,
        0.533,
        0.965,
        1.05,
      );
  }
  return {
    root,
    hosts,
    prize,
    broadcast,
    rank,
    step,
    wave,
    set,
    draw,
    dispose() {
      words.dispose();
      k.dispose();
    },
  };
}
