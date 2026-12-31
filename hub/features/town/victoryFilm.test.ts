import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { ceremony } from "./ceremony";
import { filmLines } from "./victoryFilm";
import {
  keepPodium,
  podiumReturn,
  replayRow,
  type PublicWin,
} from "../arena/podiumReplay";

const row = {
  name: "Yuki",
  shell: "Frost",
  replay: "win",
  wins: 2,
  draws: 1,
  losses: 0,
  count: 7,
  mine: false,
  rank: 1,
};
const win: PublicWin = {
  id: "win",
  game: "Chess",
  at: 1734000000000,
  live: false,
  winner: 1,
  pair: [{ name: "Pip" }, { name: "Yuki" }],
  frames: [{}],
};
test("Film credits come from a finished public win in the selected game", () => {
  const valid = replayRow(row, "Chess", [win], false);
  assert.equal(valid.credit.opponent, "Pip");
  assert.equal(filmLines(valid, true)[0], "Yuki · 2W 1D 0L");
  for (const change of [
    { live: true },
    { frames: [] },
    { winner: -1 },
    { at: NaN },
    { reason: "tie · draw of lots" },
    { pair: [] },
    { id: "other" },
  ]) {
    assert.equal(
      replayRow(row, "Chess", [{ ...win, ...change }], false).replay,
      undefined,
    );
  }
  assert.equal(replayRow(row, "Shell Battle", [win], false).credit, undefined);
  assert.equal(
    replayRow({ ...row, replay: "sample-1" }, "Chess", [], true).credit.sample,
    true,
  );
  assert.equal(
    replayRow({ ...row, replay: "sample-1" }, "Chess", [], false).credit,
    undefined,
  );
});
test("Pending rank changes follow the public win, never a namesake", () => {
  const current = ["a", "b", "c", "d", "win"].map((replay, i) => ({
    ...row,
    replay,
    rank: i + 1,
  }));
  assert.ok(keepPodium([row], current, 0));
  const route = "win/from/podium/week/chess/0/1";
  assert.equal(
    podiumReturn(route, { weekly: { Chess: current } }),
    "podium/week/chess/2/2",
  );
  current.pop();
  assert.ok(!keepPodium([row], current, 0));
  assert.equal(
    podiumReturn(route, { weekly: { Chess: current } }),
    "podium/week/chess/0",
  );
});
test("Film unwinds, neighbours turn and the play key remains reachable clear of medals", () => {
  const lineup = [0, 1, 2].map((i) =>
    replayRow(
      { ...row, rank: i + 1, replay: "sample-" + i },
      "Chess",
      [],
      true,
    ),
  );
  const stage = ceremony(
    new T.Group(),
    { kind: "podium", key: "film", lineup, pick: -1 },
    0,
  );
  try {
    const { film } = stage.seats[1];
    stage.update(2, 1, false);
    assert.ok(film.spool.rotation.z > 0);
    stage.update(2.35, 1, false);
    assert.ok(film.tape.scale.x > 0 && film.tape.scale.x < 1);
    stage.update(3, 1, false);
    assert.ok(stage.seats[0].pet.actor.rotation.y < 0);
    for (const [w, h] of [
      [390, 844],
      [960, 660],
      [844, 390],
      [320, 568],
      [768, 1024],
    ]) {
      const width = Math.max(6.34, (7.68 * w) / h),
        top = (width * h) / (2 * w);
      const cam = new T.OrthographicCamera(
        -width / 2,
        width / 2,
        top,
        -top,
        0.1,
        100,
      );
      const aim = new T.Vector3(0, 1.81, 1.43);
      cam.position.set(0, 25 * Math.sin(0.23), 25 * Math.cos(0.23)).add(aim);
      cam.lookAt(aim);
      cam.updateMatrixWorld();
      stage.present(cam, w, h);
      stage.root.updateMatrixWorld(true);
      const key = film.play.getWorldPosition(new T.Vector3()).project(cam);
      const ray = new T.Raycaster();
      ray.setFromCamera(new T.Vector2(key.x, key.y), cam);
      assert.ok(
        Math.abs(key.x) < 1 &&
          Math.abs(key.y) < 1 &&
          ray.intersectObject(film.play).length,
      );
      function bounds(group: T.Object3D) {
        const box = new T.Box3();
        group.traverseVisible((o) => {
          if (o instanceof T.Mesh) {
            const pos = o.geometry.attributes.position;
            for (
              let j = 0;
              j < (o instanceof T.InstancedMesh ? o.count : 1);
              j++
            ) {
              const instance = new T.Matrix4();
              if (o instanceof T.InstancedMesh) o.getMatrixAt(j, instance);
              for (let i = 0; i < pos.count; i++)
                box.expandByPoint(
                  new T.Vector3()
                    .fromBufferAttribute(pos, i)
                    .applyMatrix4(instance)
                    .applyMatrix4(o.matrixWorld)
                    .project(cam),
                );
            }
          }
        });
        return box;
      }
      const tape = bounds(film.tape);
      for (const seat of stage.seats)
        assert.ok(tape.max.y < bounds(seat.sign.g).min.y, w + "x" + h);
    }
    stage.update(4, 2, true);
    assert.ok(!film.reel.visible);
    assert.equal(stage.seats[2].film.spool.rotation.z, 0);
  } finally {
    stage.dispose();
  }
});
