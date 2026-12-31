import test from "node:test";
import assert from "node:assert/strict";
import { OrthographicCamera, Raycaster, Vector3 } from "three";
import { village } from "./model";
for (const compact of [false, true]) {
  test(
    "Residents · independent routines and greeting priority, compact=" +
      compact,
    () => {
      const world = village(compact, "Original"),
        { play } = world.outing;
      const at = (t: number) => world.moves.forEach((fn) => fn(t));
      try {
        const seen = world.residents.map(() => new Set<string>());
        for (let frame = 0; frame < 48 * 10; frame++) {
          const t = frame / 10;
          at(t);
          world.residents.forEach((pet, i) => seen[i].add(pet.userData.action));
          for (let j = 0; j < 3; j++) {
            const a = world.residents[j * 2],
              b = world.residents[j * 2 + 1];
            assert.ok(
              a.position.distanceTo(b.position) > 0.88,
              "overlap " + j + " at " + t,
            );
          }
        }
        ["offer", "flutter", "blow", "pop", "fly", "twirl"].forEach(
          (action, i) => {
            assert.ok(seen[i].has(action));
            assert.ok(
              seen[i].has(["flowers", "duet", "catch"][Math.floor(i / 2)]),
            );
          },
        );
        at(22);
        assert.ok(play.scenes[0].visible);
        world.greet(0, 22);
        at(22.1);
        assert.ok(!play.scenes[0].visible);
        assert.deepEqual(
          world.residents.slice(0, 2).map((a) => a.userData.action),
          ["hello", "reply"],
        );
      } finally {
        world.dispose();
      }
    },
  );
  test(
    "Residents · each prop is pickable and has a different response, compact=" +
      compact,
    () => {
      const world = village(compact, "Original"),
        { play } = world.outing;
      const at = (t: number) => world.moves.forEach((fn) => fn(t));
      try {
        for (const [j, shell] of ["Sprout", "Bubble", "Volt"].entries()) {
          const t = 2 + j * 4;
          at(t);
          assert.ok(world.outing.begin("play", shell, t, false));
          at(t + 1.2);
          const prop = play.props[j];
          assert.equal(play.pair, j);
          world.root.updateMatrixWorld(true);
          const target = prop.getWorldPosition(new Vector3());
          const ray = new Raycaster(
            target.clone().add(new Vector3(0, 4, 4)),
            new Vector3(0, -1, -1).normalize(),
          );
          assert.equal(play.hit(ray), j);
          if (j < 2)
            for (const a of world.residents.slice(j * 2, j * 2 + 2))
              assert.ok(Math.abs(a.position.x) > 2.21, "feet clear of plinth");
          const before = prop.position.clone();
          assert.ok(play.tap(t + 1.21));
          assert.ok(!play.tap(t + 1.22));
          at(t + 1.59);
          if (j === 1) assert.ok(prop.scale.x < 0.5);
          if (j === 2) assert.ok(prop.position.y > 2.38);
          assert.equal(world.residents[j * 2].userData.mood, "happy");
          at(t + 2.25);
          if (j === 0) assert.ok(before.x < 0 && prop.position.x > 0);
          if (j === 1) assert.ok(prop.scale.x > 0.6);
          const p = world.residents[j * 2].position.clone();
          world.outing.reset();
          at(t + 2.265);
          assert.ok(world.residents[j * 2].position.distanceTo(p) < 0.025);
          assert.ok(!play.tap(t + 2.4));
        }
      } finally {
        world.dispose();
      }
    },
  );
}
test("Residents · reduced motion gives an immediate handoff with no timed wait", () => {
  const world = village(true, "Ember"),
    { play } = world.outing;
  const pose = () => world.moves.forEach((f) => f(1));
  try {
    pose();
    world.outing.begin("play", "Frost", 1, true);
    pose();
    const x = () => play.props[0].position.x;
    assert.ok(x() < 0);
    play.tap(1);
    pose();
    assert.ok(x() > 0);
    play.tap(1);
    pose();
    assert.ok(x() < 0);
    world.outing.reset();
    pose();
    assert.equal(play.pair, -1);
    assert.equal(play.scenes[0].visible, false);
  } finally {
    world.dispose();
  }
});
test("Kite · grip offset, bounded pull, released string and cancelled gesture", () => {
  const world = village(false, "Original"),
    { play } = world.outing;
  const at = (t: number) => {
    world.moves.forEach((f) => f(t));
    world.root.updateMatrixWorld(true);
  };
  const ray = (x: number, y: number) =>
    new Raycaster(new Vector3(x, y, 5), new Vector3(0, 0, -1));
  try {
    at(3);
    world.outing.begin("play", "Ember", 3, false);
    at(4.2);
    const pos = play.props[2].position;
    assert.ok(!play.hold(ray(5, 2)));
    assert.ok(play.hold(ray(pos.x + 0.05, pos.y)));
    play.drag(ray(1, 2.9));
    at(4.55);
    assert.ok(Math.abs(pos.x - 0.95) < 0.001);
    assert.ok(Math.abs(pos.y - 2.9) < 0.001);
    play.drag(ray(40, 40));
    at(4.8);
    assert.ok(pos.x <= 1.34 && pos.y <= 3.06);
    assert.ok(play.release(true));
    at(5.2);
    assert.equal(world.residents[4].userData.mood, "happy");
    at(6.8);
    assert.ok(Math.abs(pos.x) < 0.8);
    assert.ok(play.hold(ray(pos.x, pos.y)));
    world.outing.reset();
    assert.ok(!play.release(true));
  } finally {
    world.dispose();
  }
});

test("Off-screen props pause and rejoin the ambient town clock on return", () => {
  const town = village(false, "Original"),
    play = town.outing.play;
  const camera = new OrthographicCamera(-2, 2, 2, -2, 0.1, 60);
  function see(x: number, t: number) {
    camera.position.set(x, 1, 12);
    camera.updateMatrixWorld(true);
    play.frame(camera);
    town.moves.forEach((fn) => fn(t));
  }
  try {
    see(-3.38, 21);
    assert.equal(play.scenes[0].visible, true);
    const before = play.props[0].position.clone();
    see(14, 22);
    assert.equal(play.scenes[0].visible, false);
    assert.deepEqual(play.props[0].position, before);
    see(-3.38, 23);
    assert.equal(play.scenes[0].visible, true);
    assert.ok(play.props[0].position.distanceTo(before) > 0.38);
  } finally {
    town.dispose();
  }
});
