import assert from "node:assert/strict";
import test from "node:test";
import { village } from "./model";
import { routesByShell, walkers, cast } from "./cast";
import { passHeight } from "./outings";
import { workshop } from "./workshop";
import type { Object3D } from "three";
for (const compact of [true, false]) {
  test(
    "Six guides approach their actual door, turn back, then wait for input. Portrait " +
      compact,
    () => {
      const town = village(compact, "Original");
      const at = (t: number) => town.moves.forEach((f) => f(t));
      try {
        for (const shell of walkers) {
          const pet = town.residents.find((p) => p.userData.shell === shell);
          const site = routesByShell[shell];
          const door = town.places[site];
          town.outing.reset();
          at(3);
          assert.ok(town.outing.begin("guide", shell, 3, false));
          const actions = new Set<string>();
          let prev = pet.position.clone();
          for (let j = 0; j <= 180; j++) {
            at(3 + j * 0.05);
            assert.ok(prev.distanceTo(pet.position) < 0.97, shell + " jumped");
            actions.add(pet.userData.action);
            prev.copy(pet.position);
          }
          assert.deepEqual([...actions], ["guide", "look back", "point"]);
          assert.equal(town.outing.arrived, site);
          assert.ok(Math.abs(pet.position.x - door.position.x) < 0.55);
          const local = door.worldToLocal(pet.position.clone());
          assert.ok(Math.abs(local.x) > 1 && Math.abs(local.x) < 1.2);
          assert.ok(local.z > 2.45 && local.z < 2.7);
          assert.ok(pet.position.z > door.position.z + 1.72);
          at(125);
          assert.equal(pet.userData.action, "point");
          town.outing.reset();
          at(127);
          assert.equal(town.outing.destination, -1);
          town.outing.begin("guide", shell, 1, true);
          at(1);
          assert.equal(town.outing.arrived, site);
        }
      } finally {
        town.dispose();
      }
    },
  );
}
test("Catch starts with the selected player, bounces once, lands, accepts a return and yields to the regular town", () => {
  const town = village(true, "Original");
  const at = (t: number) => town.moves.forEach((f) => f(t));
  const game = town.outing;
  try {
    at(0);
    assert.equal(game.begin("catch", "Lunar", 0, false), false);
    game.begin("catch", "Ember", 0, false);
    at(0.8);
    assert.ok(game.toy.position.x < 0);
    assert.ok(game.pass(5, 1));
    assert.equal(game.pass(4, 1.02), false);
    at(1 + 1.18 * 0.56);
    assert.ok(Math.abs(game.toy.position.y - 0.45) < 0.001);
    for (let j = 0; j <= 100; j++)
      assert.ok(passHeight(j / 100) > 0.45 || j === 56);
    at(2.35);
    assert.equal(town.residents[5].userData.action, "caught");
    at(100);
    assert.ok(game.toy.position.x > 0);
    assert.ok(game.pass(4, 100));
    at(102);
    assert.ok(game.toy.position.x < 0);
    game.reset();
    at(44); // The second meeting is chess practice. Catch resumes on the fourth.
    assert.equal(town.residents[4].userData.action, "catch");
    game.begin("catch", "Volt", 1, true);
    game.pass(4, 1);
    at(1);
    assert.ok(game.toy.position.x < 0);
  } finally {
    town.dispose();
  }
});
test("The umbrella needs rain, both friends gather, shake off drops and split up when it clears", () => {
  const town = village(false, "Original");
  const at = (t: number) => town.moves.forEach((f) => f(t));
  try {
    const o = town.outing;
    assert.ok(!o.begin("rain", "Bubble", 0, false));
    town.season(4);
    at(0);
    assert.ok(o.shade.visible);
    o.begin("rain", "Bubble", 0, false);
    at(1.54);
    assert.equal(town.residents[2].userData.action, "shake");
    at(4);
    assert.ok(
      town.residents.slice(2, 4).every((p) => p.userData.action === "share"),
    );
    assert.ok(
      town.residents[2].position.distanceTo(town.residents[3].position) > 0.84,
    );
    town.season(1);
    at(6);
    assert.ok(!o.shade.visible);
    assert.equal(o.mode, "visit");
  } finally {
    town.dispose();
  }
});
test("All seven shells have moving details and repeatable poses with a fixed clock", () => {
  const k = workshop();
  const pets = cast.map((c, i) =>
    k.companion(k.root, c.color, 0.78, i, c.shell),
  );
  k.finish();
  try {
    for (const pet of pets) {
      const joints: Object3D[] = [];
      pet.actor.traverse((o) => {
        if (o.name.startsWith("joint:")) joints.push(o);
      });
      const pose = (t: number) => {
        k.moves.forEach((f) => f(t));
        return joints.map((j) => [
          ...j.rotation.toArray(),
          ...j.position.toArray(),
        ]);
      };
      assert.ok(joints.length > 0, pet.actor.userData.shell);
      pet.walk(true);
      const p = pose(1);
      assert.notDeepEqual(p, pose(1.27));
      assert.deepEqual(p, pose(1));
    }
  } finally {
    k.dispose();
  }
});

test("A guide keeps the route fraction and the correct door on rotation, even after arrival",()=>{
 const wide=village(false,"Original"),tall=village(true,"Original");
 const at=(v:typeof wide,t:number)=>v.moves.forEach(fn=>fn(t));
 try{
  for(const shell of walkers){
   wide.outing.reset();tall.outing.reset();
   at(wide,1);wide.outing.begin("guide",shell,1,false);
   at(wide,2);
   const saved=wide.outing.saveGuide(2)!;
   assert.ok(saved.fraction>0&&saved.fraction<1);
   at(tall,2);tall.outing.resumeGuide(saved,2,false);at(tall,2);
   assert.ok(Math.abs(tall.outing.saveGuide(2)!.fraction-saved.fraction)<1e-6);
   assert.equal(tall.outing.destination,routesByShell[shell]);
   at(tall,14);wide.outing.resumeGuide(tall.outing.saveGuide(14)!,14,false);at(wide,14.1);
   assert.equal(wide.outing.arrived,routesByShell[shell]);
   assert.equal(wide.residents.find(a=>a.userData.shell===shell)!.userData.action,"point");
   wide.outing.reset();assert.equal(wide.outing.saveGuide(15),null);
  }
 }finally{wide.dispose();tall.dispose()}
});
