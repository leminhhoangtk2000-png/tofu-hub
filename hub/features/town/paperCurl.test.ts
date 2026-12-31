import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { binding, cornerTurn, paperPoint, paperSurface } from "./paperCurl";
import { interior } from "./interiors";
import type { Paper } from "./feed";

test("Free corner rolls up with a flat photo, two separate faces and no texture stretch along the diagonal", () => {
  const at = (x: number, y: number, side = 1) =>
    paperPoint(new T.Vector3(), x, y, side, 1);
  assert.deepEqual(at(0.68, 0.1).toArray(), [0.68, 0.1, 0.004]);
  assert.ok(at(0.755, -0.95).z > 0.28);
  assert.ok(
    Math.abs(at(0.63, -0.83).distanceTo(at(0.63, -0.83, -1)) - 0.008) < 1e-7,
  );
  assert.ok(
    Math.abs(at(0.63, -0.83).distanceTo(at(0.64, -0.82)) - Math.SQRT2 * 0.01) <
      1e-7,
  );
  const { geo, curl } = paperSurface(1);
  const initial = geo.attributes.position.array.slice();
  const uv = geo.attributes.uv.array.slice();
  curl(1);
  assert.notDeepEqual(geo.attributes.position.array, initial);
  assert.deepEqual(geo.attributes.uv.array, uv);
  curl(0);
  assert.deepEqual(geo.attributes.position.array, initial);
  geo.dispose();
});

test("A short lift cancels, a full lift flips in either direction and the page centre stays free for swipes", () => {
  const sheet = new T.Group(),
    turn = cornerTurn(sheet);
  sheet.scale.set(1.6, 1, 1);
  const ray = (x: number) =>
    new T.Raycaster(new T.Vector3(x, -0.83, 5), new T.Vector3(0, 0, -1));
  turn.reset(false, 0);
  turn.update(false, 0.1, false, true);
  assert.ok(!turn.begin(ray(0)));
  assert.ok(turn.begin(ray(1)));
  turn.move(-28, -6, 430);
  const partial = turn.update(false, 0.2, false, true);
  assert.ok(partial.turn > 0 && partial.turn < 0.2);
  assert.equal(turn.release(false), false);
  assert.equal(turn.update(false, 0.6, false, true).turn, 0);
  turn.update(false, 0.7, false, true);
  assert.ok(turn.begin(ray(1)));
  turn.move(-160, -40, 430);
  assert.equal(turn.update(false, 0.8, false, true).turn, 0.26);
  assert.ok(turn.release(false));
  assert.equal(turn.update(true, 0.9, false, true).turn, 0.26);
  assert.equal(turn.update(true, 1.6, false, true).turn, 1);
  sheet.rotation.y = Math.PI;
  turn.update(true, 1.7, true, true);
  assert.ok(!turn.begin(ray(1)));
  assert.ok(turn.begin(ray(-1)));
  turn.move(165, 0, 430);
  assert.equal(turn.update(true, 2, true, true).turn, 1);
  assert.ok(turn.release(false));
  assert.equal(turn.update(false, 2.1, true, true).turn, 0);
  turn.update(false, 2.2, true, false);
  assert.ok(!turn.begin(ray(-1)));
});

test("Only the open front offers a pencil and portrait grasp, never a photo, reverse or submission desk", () => {
  const room = interior(1, true, "Frost");
  const camera = new T.OrthographicCamera(-2, 2, 4, -4, 0.1, 60);
  camera.position.z = 25;
  camera.updateMatrixWorld();
  const y = room.yuki;
  const print = {
    title: "Desk",
    lines: ["Your desk"],
    heading: "Open",
    page: 0,
    count: 1,
    deadline: "Soon",
    prepare: true,
  };
  const paper: Paper = {
    kind: "paper",
    id: "demo",
    cover: "",
    status: "read",
    print,
  };
  function sample(d: Paper) {
    y.update(d, 1, true);
    y.letter.present(camera, 390, 800, 1, true);
    room.moves.forEach((move) => move(1));
    const source = y.sheet.localToWorld(new T.Vector3(-0.51, -0.84, 0));
    source.z += 3;
    return y.letter.hitPencil(new T.Raycaster(source, new T.Vector3(0, 0, -1)));
  }
  try {
    assert.ok(sample(paper));
    assert.ok(y.pet.paws.scale.y < 1);
    assert.equal(sample({ ...paper, status: "rules" }), false);
    assert.equal(
      sample({ ...paper, print: { ...print, prepare: false } }),
      false,
    );
    assert.equal(
      sample({
        ...paper,
        print: { ...print, entry: { id: "entry", image: "", author: "Jane" } },
      }),
      false,
    );
    assert.ok(!y.letter.tag.visible);
    assert.equal(
      sample({ ...paper, status: "prepare", print: undefined }),
      false,
    );
    assert.deepEqual(y.pet.paws.scale.toArray(), [1, 1, 1]);
  } finally {
    room.dispose();
  }
});

test("the paper edge joins mirrored faces all the way around the lifted corner", () => {
  const front = paperSurface(1),
    back = paperSurface(-1);
  const bindingEdge = binding(front.geo, back.geo);
  const position = bindingEdge.rim.geometry.attributes.position;
  const a = new T.Vector3(),
    b = new T.Vector3();
  try {
    for (const angle of [0, 0.2, 1, -0.86]) {
      front.curl(angle);
      back.curl(angle);
      bindingEdge.update(angle, 0.5, true);
      assert.equal(bindingEdge.shadow.visible, false);
      assert.equal(position.count, 2 * (30 + 38) * 2);
      for (let i = 0; i < position.count; i += 2) {
        a.fromBufferAttribute(position, i);
        b.fromBufferAttribute(position, i + 1);
        assert.ok(Math.abs(a.distanceTo(b) - 0.008) < 1e-6);
      }
    }
    bindingEdge.update(0, 1, false);
    assert.equal(bindingEdge.rim.visible, false);
  } finally {
    bindingEdge.dispose();
    front.geo.dispose();
    back.geo.dispose();
  }
});
