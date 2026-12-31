import test from "node:test";
import assert from "node:assert/strict";
import { Chess } from "chess.js";
import { seed, tick, act, view } from "./server";
import type { Context, Member } from "../contract";
const users: Record<string, Member> = {};
const ctx = (id: string): Context => ({
  users,
  me: (users[id] ??= {
    id,
    role: "member",
    shell: "Original",
    name: id,
    badges: [],
  }),
  demo: true,
  can: () => id === "host",
  ai: async () => null,
});
import { bracket, crowned, rehearsal, publishedFinal } from "./bracket";
import { tournament } from "../town/tournament";
import { table } from "../town/table";
import { knightOptions } from "./lesson";
import * as T from "three";
test("practice bracket and trophy use separate models and release stage", () => {
  const t = rehearsal("Chess"),
    b = bracket(t)[0],
    parent = new T.Group();
  assert.equal(crowned(t), undefined);
  const model = tournament(
    parent,
    { kind: "cup", key: "a", branch: b, pick: 0 },
    0,
  );
  model.update(1, 2, false);
  assert.equal(model.strands.length, 2);
  assert.ok(model.sites[2].trim.visible);
  assert.equal(model.sites[0].trim.visible, false);
  model.dispose();
  const ceremony = tournament(
    parent,
    {
      kind: "cup",
      key: "b",
      branch: { ...b, connected: false, nodes: [] },
      pick: 0,
      champion: t.seats[0],
    },
    0,
  );
  ceremony.update(2, 0, true);
  assert.ok(ceremony.cup && ceremony.winner);
  ceremony.dispose();
  assert.equal(parent.children.length, 0);
});
test("legal knight targets, ghost, spectators and return to table", () => {
  const chess = new Chess();
  chess.move("e4");
  chess.move("e5");
  const moves = knightOptions(chess.fen());
  assert.deepEqual(moves.map((x) => x.name).sort(), ["e2", "f3", "h3"]);
  const model = table(new T.Group(), ["Ember", "Bubble"]);
  const d = {
    kind: "duel" as const,
    game: "Chess" as const,
    key: "a",
    index: 1,
    shells: [],
    duration: 1,
  };
  model.update(
    { ...d, lesson: { targets: moves.map((m) => m.tile), guess: 45 } },
    1,
    true,
  );
  assert.ok(model.ghost.visible);
  model.chess.updateMatrixWorld(true);
  const x = model.targets[0].getWorldPosition(new T.Vector3());
  x.y += 3;
  assert.equal(model.select(new T.Raycaster(x, new T.Vector3(0, -1, 0))), 0);
  model.update({ ...d, seat: true, cheers: 1 }, 2, false);
  assert.ok(model.crowd.visible && !model.ghost.visible);
  model.update(d, 3, false);
  assert.ok(!model.crowd.visible);
  model.dispose();
});
test("eight entrants, both formats, no result before reveal or prize before publish", async () => {
  const original = Date.now;
  let time = original();
  Date.now = () => time;
  try {
    for (const group of [false, true]) {
      const s = seed(true),
        host = ctx("host"),
        viewer = ctx("viewer");
      await act(s, host, "create", {
        game: "Shell Battle",
        limit: 8,
        name: "Cedar",
        minutes: 0,
        group,
        automatic: ["Groups", "Quarterfinals", "Semifinals", "Final"],
      });
      const args = { id: s.cups[0].id };
      const read = () => view(s, viewer).cups[0];
      assert.equal(bracket(read()).length, 3);
      for (const id of "abcdefgh") await act(s, ctx(id), "join", args);
      await act(s, host, "start", args);
      assert.ok(
        read().rounds.every((m) => m.live && m.winner === -2 && !m.lots),
      );
      assert.equal(bracket(read()).length, group ? 5 : 3);
      const id = read().rounds[0].id;
      await act(s, viewer, "cheer", { id });
      await act(s, viewer, "cheer", { id });
      assert.equal(view(s, viewer).matches.find((m) => m.id === id).cheers, 1);
      await assert.rejects(act(s, viewer, "cheer", { id: "missing" }));
      for (let j = 0; j < 3; j++) {
        time += 75000;
        tick(s, host);
      }
      const before = read();
      assert.equal(before.round, "Under review");
      assert.equal(before.champion, undefined);
      assert.equal(crowned(before), undefined);
      assert.ok(view(s, host).cups[0].champion);
      assert.equal(bracket(before).at(-1).nodes[2].stage, "Final");
      assert.equal(
        new Set(bracket(before).flatMap((b) => b.nodes.map((m) => m.id))).size,
        group ? 15 : 7,
      );
      await act(s, host, "confirm", args);
      assert.equal(crowned(read()).name, read().champion);
    }
  } finally {
    Date.now = original;
  }
});

test("Finalist comes from the opposite recorded seat, only after publication", () => {
  const cup = rehearsal("Chess");
  cup.gold = 2;
  const match = cup.rounds[2];
  match.winner = 1;
  match.players = [{ name: "Tea", shell: "Ember" }, { name: "Tea", shell: "Frost" }];
  cup.round = "Under review";
  assert.equal(publishedFinal(cup), undefined);
  cup.round = "Published";
  match.live = true;
  assert.equal(publishedFinal(cup), undefined);
  match.live = false;
  match.winner = -1;
  assert.equal(publishedFinal(cup), undefined);
  match.winner = 1;
  assert.equal(publishedFinal(cup)?.runner.shell, "Ember");
  match.winner = 0;
  assert.equal(publishedFinal(cup)?.runner.shell, "Frost");
});

test("Finalists bow, then celebrate again without remounting the drum", () => {
  const parent = new T.Group();
  const t = rehearsal("Chess");
  const stage = tournament(parent, {
    kind: "cup", key: "award", pick: 0,
    branch: { label: "Champion", connected: false, nodes: [] },
    champion: t.seats[0], runner: t.seats[2],
  }, 0);
  try {
    stage.update(.9, 0, false);
    assert.ok(stage.runner.actor.rotation.x > .3 && stage.winner.actor.rotation.x > .3);
    assert.ok(stage.runner.actor.rotation.y > 0 && stage.winner.actor.rotation.y < 0);
    stage.update(2.3, 0, false);
    assert.ok(stage.cup.position.y > 2.6 && stage.paper.every(p => p.visible));
    stage.update(8, 0, false, 1);
    assert.equal(stage.root.children[1].rotation.y, 0);
    assert.ok(stage.cup.position.y < 2 && stage.paper.every(p => !p.visible));
    stage.update(8.9, 0, false, 1);
    assert.ok(stage.runner.actor.rotation.x > .3);
    stage.update(9, 0, true, 2);
    assert.ok(stage.cup.position.y > 2.6 && stage.paper.every(p => !p.visible));
    assert.equal(stage.runner.actor.rotation.x, 0);
  } finally {
    stage.dispose();
  }
  assert.equal(parent.children.length, 0);
});

test("Match nameplates follow their platform and only a watchable pair lights its jewel",()=>{
 const parent=new T.Group();
 const branch=bracket(rehearsal("Chess"))[0];
 branch.nodes[1].watch=false;
 const model=tournament(parent,{kind:"cup",key:"test",pick:0,branch},0);
 try{
   model.update(1,0,true);
   assert.deepEqual(model.sites.map(s=>s.signal.visible),[true,false,false]);
   model.update(2,1,true);
   assert.ok(model.sites[1].selected.visible);
   assert.ok(model.sites.every(s=>!s.signal.visible));
   model.update(3,2,true);
   assert.ok(model.sites[2].selected.visible&&model.sites[2].signal.visible);
   parent.updateMatrixWorld(true);
   const view=new T.Vector3(0,Math.sin(.49),Math.cos(.49));
   for(const [index,site] of model.sites.entries()){
     const point=site.label.getWorldPosition(new T.Vector3());
     const ray=new T.Raycaster(point.addScaledVector(view,10),view.clone().negate());
     assert.equal(model.hit(ray),index);
   }
   assert.ok(model.sites[2].label.getWorldPosition(new T.Vector3()).y > model.sites[0].label.getWorldPosition(new T.Vector3()).y + 1);
 }finally{model.dispose()}
});
