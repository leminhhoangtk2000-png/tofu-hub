import test from "node:test";
import assert from "node:assert/strict";
import { village } from "./model";
import { squareIndex } from "./openings";
for (const compact of [true, false])
  test(
    "Bridge • alternate openings and hand control to visitors " + compact,
    () => {
      const v = village(compact, "Original");
      try {
        const at = (t: number) => v.moves.forEach((fn) => fn(t));
        const { practice: p } = v.outing.play;
        at(1);
        assert.equal(p.root.visible, false);
        for (const [start, file] of [
          [8.5, "e"],
          [72.5, "d"],
        ] as const) {
          at(start + 1.28);
          assert.ok(p.root.visible);
          assert.ok(p.movers.get(squareIndex(file + "2"))!.position.y > 0.31);
          assert.equal(v.residents[4].userData.action, "move-piece");
          at(start + 2.47);
          assert.equal(v.residents[5].userData.action, "move-piece");
          at(start + 7.6);
          assert.ok(
            Math.abs(
              p.movers.get(squareIndex(file + "2"))!.position.x + 0.075,
            ) < 0.001,
          );
          at(start + 9.2);
          assert.ok(!p.root.visible);
        }
        at(107);
        v.greet(4, 107);
        at(107.2);
        assert.ok(!p.root.visible);
        v.endGreeting();
        at(108);
        assert.ok(p.root.visible);
        assert.ok(v.outing.begin("chess", "Ember", 108, false));
        at(109);
        assert.ok(!p.root.visible);
      } finally {
        v.dispose();
      }
    },
  );
