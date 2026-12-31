import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { moments } from "../arena/moments";
import { projectorReel } from "./reel";
import { workshop } from "./workshop";

test("Replays use the final playable position, suppress live cues and keep two lead-in moves", () => {
  const frames = [
    "exd5",
    "h3",
    "a8=Q+",
    "Qe4+",
    "Qh7#",
    "Checkmate",
    "Checkmate",
  ].map((action) => ({ fen: "position", action, actor: 0 }));
  assert.deepEqual(moments(frames, true, "Checkmate"), []);
  assert.deepEqual(moments(frames, false, "Checkmate"), [
    { label: "Capture", index: 0, start: 0 },
    { label: "Promotion", index: 2, start: 0 },
    { label: "Check", index: 3, start: 1 },
    { label: "Final turn", index: 4, start: 2 },
  ]);
});
test("Shell Battle tracks lead changes through ties and identifies Burst", () => {
  const frames = [
    [100, 90],
    [90, 90],
    [85, 90],
    [62, 42],
    [35, 42],
    [0, 42],
  ].map((hp, i) => ({
    hp,
    action: i === 1 ? "Burst · 10 damage" : "Hit",
    actor: 0,
  }));
  assert.deepEqual(
    moments(frames, false).map((c) => c.label),
    ["Burst", "Lead change", "Lead change", "Lead change", "Final turn"],
  );
});
test("Both crank handles, strip selection, bookmark, instant motion and closing the reel", () => {
  const k = workshop(),
    r = projectorReel(k);
  k.finish();
  try {
    const initial = {
      marks: [0.25, 0.75],
      index: 0,
      position: 0.25,
      origin: 0,
      select: () => {},
    };
    r.update(initial, 1, false);
    k.root.position.z = 6;
    k.root.updateMatrixWorld(true);
    const cast = (x: number, z: number) =>
      new Raycaster(new Vector3(x, 5, 6 + z), new Vector3(0, -1, 0));
    assert.equal(r.hit(cast(-0.97, -0.14)), "prev");
    assert.equal(r.hit(cast(0.97, -0.14)), "next");
    assert.equal(r.hit(cast(0, -0.12)), "play");
    assert.equal(r.strip(cast(0.6, 0.69), initial.marks), 1);
    assert.equal(r.strip(cast(-0.5, 0.69), initial.marks), 0);
    assert.equal(r.strip(cast(0, 0), initial.marks), -1);
    const next = { ...initial, index: 1, position: 0.75 };
    r.update(next, 2, false);
    r.update(next, 2.22, false);
    assert.ok(r.reels[0].rotation.y > 0 && r.marker.position.x > 0);
    assert.equal(r.bookmark.position.x, -1.3);
    r.update(initial, 3, true);
    assert.equal(r.marker.position.x, -0.65);
    r.update(undefined, 4, false);
    assert.equal(r.hit(cast(0, -0.12)), undefined);
  } finally {
    k.dispose();
  }
});
