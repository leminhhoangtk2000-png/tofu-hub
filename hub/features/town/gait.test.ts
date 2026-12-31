import test from "node:test";
import assert from "node:assert/strict";
import { workshop } from "./workshop";
import { walkers, costume } from "./cast";
import { salute } from "./gait";
import { village } from "./model";

test("Six distinct walking cycles follow distance, keep toes above the path and return to rest", () => {
  const kit = workshop();
  const pets = walkers.map((s) =>
    kit.companion(kit.root, costume(s).color, 0.78, 0, s),
  );
  kit.finish();
  try {
    const pose = () =>
      pets.map((p) => [
        p.body.position.x,
        p.body.position.y,
        p.body.rotation.x,
        p.body.rotation.z,
        ...p.feet.flatMap((f) => [f.position.y, f.position.z, f.rotation.x]),
      ]);
    const at = (t: number) => kit.moves.forEach((f) => f(t));
    at(3);
    const rest = pose();
    for (let j = 0; j <= 96; j++) {
      pets.forEach((p) => p.walk(true, j / 96));
      at(j / 30);
      const moving = pose();
      assert.equal(new Set(moving.map((p) => p.join(","))).size, 6);
      for (const pet of pets)
        for (const foot of pet.feet) assert.ok(foot.position.y >= 0.116);
      at(40 + j / 30);
      assert.deepEqual(pose(), moving);
    }
    pets.forEach((p) => p.walk(false));
    at(3);
    assert.deepEqual(pose(), rest);
  } finally {
    kit.dispose();
  }
});
test("Yuki bounces exactly twice and a reply starts after the greeting", () => {
  for (const shell of walkers) {
    let peaks = 0,
      up = false;
    for (let i = 0; i < 240; i++) {
      const h = salute(shell, i / 100, false);
      if (!up && h > 0) peaks++;
      up = h > 0;
      if (i < 32) assert.equal(salute(shell, i / 100, true), 0);
    }
    assert.equal(peaks, shell === "Frost" ? 2 : 1);
    assert.equal(salute(shell, 2.4, false), 0);
  }
});
for (const compact of [false, true])
  test(
    "Pass a heart to the other resident, reply, celebrate and leave, compact=" +
      compact,
    () => {
      const world = village(compact, "Original");
      const game = world.outing.play;
      const frame = (t: number) => world.moves.forEach((move) => move(t));
      try {
        frame(0);
        assert.equal(game.sendHeart(0), false);
        for (const [j, name] of ["Sprout", "Bubble", "Ember"].entries()) {
          const t = 1 + 10 * j;
          world.outing.begin("play", name, t, false);
          frame(t + 1);
          const actions = () =>
            world.residents
              .slice(j * 2, j * 2 + 2)
              .map((p) => p.userData.action);
          assert.equal(game.sendHeart(t + 1, 2), false);
          assert.ok(game.sendHeart(t + 1, 1));
          assert.ok(!game.sendHeart(t + 1.15));
          frame(t + 1.21);
          const start = game.affection.token.position.clone();
          assert.deepEqual(actions(), ["receive heart", "send heart"]);
          frame(t + 1.58);
          assert.ok(game.affection.token.position.y > start.y + 0.55);
          frame(t + 2.02);
          assert.ok(game.affection.token.position.x < start.x - 0.5);
          assert.ok(game.sendHeart(t + 2.5));
          frame(t + 2.72);
          assert.deepEqual(actions(), ["send heart", "receive heart"]);
          assert.ok(game.sendHeart(t + 4));
          frame(t + 5.65);
          assert.deepEqual(actions(), ["celebrate", "celebrate"]);
          frame(t + 6.6);
          assert.equal(game.affection.show.visible, false);
          game.sendHeart(t + 7);
          frame(t + 7.6);
          assert.ok(game.tap(t + 7.61));
          assert.equal(game.affection.show.visible, false);
          world.outing.reset();
          assert.equal(game.sendHeart(t + 9), false);
        }
      } finally {
        world.dispose();
      }
    },
  );
test("Reduced motion permits consecutive heart passes, a static celebration and a clean switch", () => {
  const world = village(true, "Original");
  const game = world.outing.play;
  const frame = () => world.moves.forEach((move) => move(1));
  try {
    frame();
    world.outing.begin("play", "Volt", 1, true);
    for (let j = 0; j < 3; j++) {
      assert.ok(game.sendHeart(1));
      frame();
    }
    assert.equal(world.residents[4].userData.action, "celebrate");
    const fixed = game.affection.token.position.clone();
    frame();
    assert.deepEqual(game.affection.token.position, fixed);
    world.outing.begin("play", "Bubble", 1, true);
    frame();
    assert.equal(game.affection.show.visible, false);
    assert.equal(game.affection.next, 0);
  } finally {
    world.dispose();
  }
});

test("Changing orientation preserves the game, partner, butterfly direction and third-pass celebration", () => {
  const old = village(false, "Original"),
    fresh = village(true, "Original");
  try {
    assert.equal(old.outing.savePlay(), null);
    old.moves.forEach((fn) => fn(1));
    old.outing.begin("play", "Frost", 1, false);
    old.moves.forEach((fn) => fn(2));
    old.outing.play.tap(2);
    old.outing.play.sendHeart(4);
    old.outing.play.sendHeart(6);
    old.outing.play.sendHeart(8);
    const saved = old.outing.savePlay();
    assert.equal(saved.shell, "Frost");
    fresh.moves.forEach((fn) => fn(9));
    fresh.outing.resumePlay(saved);
    fresh.moves.forEach((fn) => fn(9.6));
    assert.equal(fresh.outing.mode, "play");
    assert.equal(fresh.outing.play.pair, 0);
    assert.ok(fresh.outing.play.props[0].position.x > 0);
    assert.equal(fresh.outing.play.affection.next, 1);
    assert.equal(fresh.residents[1].userData.action, "celebrate");
    fresh.outing.reset();
    assert.equal(fresh.outing.savePlay(), null);
  } finally {
    old.dispose();
    fresh.dispose();
  }
});
