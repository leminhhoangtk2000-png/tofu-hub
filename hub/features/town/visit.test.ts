import test from "node:test";
import assert from "node:assert/strict";
import { village } from "./model";

for (const compact of [false, true]) {
  test(
    "Every visitor can send the pair's gift and receive a delayed reply, compact=" +
      compact,
    () => {
      const town = village(compact, "Original"),
        { visit, residents } = town;
      const frame = (t: number) => town.moves.forEach((f) => f(t));
      try {
        frame(1);
        residents.forEach((actor, i) => {
          const start = 2 + 12 * i;
          visit.begin(i, start, false);
          frame(start + 5);
          const other = residents[i ^ 1];
          assert.equal(actor.userData.action, "visit");
          assert.equal(other.userData.action, "watch");
          assert.ok(actor.position.distanceTo(other.position) > 1.3);
          const pos = actor.position.clone();
          visit.stroke(start + 6, 0);
          visit.drag(4);
          frame(start + 6.27);
          assert.equal(actor.userData.action, "pat");
          assert.equal(other.userData.action, "watch");
          const gift = visit.gift.site;
          assert.ok(gift.visible && gift.children[i >> 1].visible);
          const from = gift.position.distanceTo(other.position);
          frame(start + 6.8);
          assert.ok(gift.position.distanceTo(other.position) < from);
          assert.equal(other.userData.action, "echo");
          frame(start + 6.96);
          assert.ok(visit.gift.sparks.every((g) => g.visible));
          frame(start + 9);
          assert.ok(actor.position.distanceTo(pos) < 0.001);
          assert.ok(!gift.visible);
        });
        visit.end(80, true);
        frame(81);
        assert.equal(visit.selected, -1);
        assert.ok(
          residents.every(
            (a) =>
              !["pat", "echo", "visit", "watch"].includes(a.userData.action),
          ),
        );
      } finally {
        town.dispose();
      }
    },
  );
}
test("Reduced motion shows the shared gift in a single pose and cancels it before a guide starts", () => {
  const town = village(false, "Original"),
    { visit } = town;
  const frame = (t: number) => town.moves.forEach((f) => f(t));
  try {
    frame(23);
    visit.begin(2, 23, false);
    visit.motion(true, 1);
    frame(1);
    visit.stroke(1, 0);
    frame(1);
    assert.ok(visit.gift.site.visible);
    assert.equal(town.residents[3].userData.action, "echo");
    visit.stroke(1, 0);
    frame(1);
    assert.ok(!visit.gift.site.visible);
    visit.end(1);
    town.outing.begin("guide", "Bubble", 1, true);
    frame(1);
    assert.equal(town.outing.destination, 3);
    assert.ok(!visit.gift.site.visible);
  } finally {
    town.dispose();
  }
});
