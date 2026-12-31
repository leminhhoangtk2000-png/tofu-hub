import * as T from "three";
import { test } from "node:test";
import assert from "node:assert/strict";
import { workshop } from "./workshop";
import { questPost } from "./questPost";
import { postGesture, pullLength } from "./postGesture";

test("only a deliberate downward pull releases a quest", () => {
  assert.equal(postGesture(2, 5), "open");
  for (const [dx, dy] of [
    [0, 8],
    [0, pullLength - 1],
    [65, 75],
    [1, -80],
  ])
    assert.equal(postGesture(dx, dy), "cancel");
  assert.equal(postGesture(-5, pullLength), "release");
});
test("flight, tether and hit target share the same projected point, including rotated views", () => {
  const k = workshop(),
    letter = questPost(k);
  k.finish();
  try {
    const house = new T.Group();
    house.position.set(-2.58, 0, -5.3);
    const camera = new T.OrthographicCamera(-5, 5, 10, -10, 0.1, 100);
    camera.position.set(3, 16, 18);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();
    function frame(t: number, pull = 0, still = false) {
      const result = letter.frame(
        camera,
        house,
        390,
        780,
        t,
        still,
        pull,
        false,
      );
      const pos = letter.flight.position.clone().project(camera);
      assert.ok(Math.abs(result.x - (1 + pos.x) * 195) < 1e-6);
      assert.ok(Math.abs(result.y - (1 - pos.y) * 390) < 1e-6);
      return result;
    }
    const start = frame(1);
    frame(1.51);
    assert.ok(letter.trail.some((g) => g.visible));
    const end = frame(3);
    assert.ok(!letter.trail.some((g) => g.visible) && end.y < start.y);
    const pull = frame(3, pullLength);
    assert.ok(letter.cord.visible && letter.clasp.visible);
    assert.ok(Math.abs(pull.y - end.y - pullLength) < 1e-6);
    assert.ok(Math.abs(letter.clasp.position.y * 39 - pullLength) < 1e-6);
    frame(3.55);
    assert.ok(!letter.cord.visible);
    letter.hide();
    assert.ok(!letter.flight.visible);
    const still = frame(4, 0, true);
    assert.deepEqual(still, frame(9, 0, true));
    assert.ok(!letter.trail.some((g) => g.visible));
    frame(10, 40, true);
    assert.deepEqual(still, frame(10, 0, true));
  } finally {
    k.dispose();
  }
});
