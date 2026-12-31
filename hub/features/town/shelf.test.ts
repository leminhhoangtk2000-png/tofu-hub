import test from "node:test";
import assert from "node:assert/strict";
import { Raycaster, Vector3 } from "three";
import { arrange, shelfOrigin, type ShelfFeed } from "./shelfState";
import { personalShelf } from "./shelfServer";
import { seed } from "../gallery/server";
import { workshop } from "./workshop";
import { shelf } from "./shelf";
function fixture() {
  const gallery = seed(true);
  const print = gallery.entries.find(
    (x) => x.image && x.status === "published",
  )!;
  gallery.clips = [
    { user: "a", key: "abc", entry: print.id },
    { user: "b", key: "def", entry: print.id },
  ];
  const c: any = {
    me: {
      id: "a",
      role: "member",
      badges: ["First battle"],
      grants: [{ shell: "Ember", expires: 0 }],
    },
    can: () => false,
    demo: true,
  };
  const arena = {
    cups: [
      { id: "x", champion: "a", round: "Published", name: "Town Cup" },
      { id: "y", champion: "b", round: "Published" },
      { id: "z", champion: "a", round: "Under review" },
    ],
  };
  const s = { core: {}, arena, gallery },
    flags = { arena: true, gallery: true, collection: true };
  const read = () => personalShelf(s, c, flags)!;
  const write = (slots: unknown, revision = 0) =>
    personalShelf(s, c, flags, { slots, revision })!;
  return { c, read, write, print, arena, flags };
}
test("Shelf accepts only owned items and published prizes, with per-member revisions", () => {
  const { c, read, write } = fixture();
  for (const slots of [
    ["cup:y", "", ""],
    ["cup:z", "", ""],
    ["print:def", "", ""],
    ["badge:Pioneer", "", ""],
    ["cup:x", "cup:x", ""],
    ["figure:Volt", "", ""],
    ["figure:Ember"],
    ["", "", "", ""],
  ])
    assert.throws(() => write(slots), /unavailable/);
  const slots = ["cup:x", "print:abc", "figure:Ember"];
  write(slots);
  assert.deepEqual(read().slots, slots);
  assert.throws(() => write(["", "", ""]), /another window/);
  c.me.id = "b";
  assert.deepEqual(read().slots, ["", "", ""]);
  assert.equal(read().revision, 0);
  c.me = null;
  assert.throws(() => write(slots), /Sign in/);
});
test("Recheck withdrawn art, expired shell grants and cancelled cups during save", () => {
  const { c, read, write, print, arena } = fixture();
  const slots = ["cup:x", "print:abc", "figure:Ember"];
  write(slots);
  print.status = "rejected";
  arena.cups[0].round = "Cancelled";
  c.me.grants[0].expires = 1;
  assert.deepEqual(read().slots, ["", "", ""]);
  assert.throws(() => write(slots, 1), /unavailable/);
  assert.equal(write(["", "", "badge:First battle"], 1).revision, 2);
});
test("Moving, exchanging, returning and replacing keepsakes preserve the undo snapshot", () => {
  const row = ["left", "middle", ""];
  assert.deepEqual(arrange(row, "left", 1), ["middle", "left", ""]);
  assert.deepEqual(arrange(row, "middle", -1), ["left", "", ""]);
  assert.deepEqual(arrange(row, "new", 0), ["new", "middle", ""]);
  assert.deepEqual(row, ["left", "middle", ""]);
});
test("Shelf hit areas, placement arc, removal and reduced motion", () => {
  const k = workshop(),
    rack = shelf(k, "Original");
  k.finish();
  try {
    const items = fixture().read().items.slice(0, 4);
    const feed: ShelfFeed = {
      kind: "shelf",
      objects: items,
      held: "",
      pick() {},
      drop() {},
      cycle() {},
    };
    rack.update(feed, 0, false);
    k.root.updateMatrixWorld(true);
    assert.equal(rack.objects.size, 4);
    const ray = (x: number, y: number) =>
      new Raycaster(new Vector3(x, y, 10), new Vector3(0, 0, -1));
    for (const [i, x] of [-2.11, 0, 2.11].entries())
      assert.equal(rack.target(ray(x, 2.5)), i);
    assert.equal(rack.target(ray(0, 1)), 3);
    assert.equal(rack.target(ray(0, 0)), -1);
    const cup = rack.objects.get("cup:x")!;
    feed.objects = [items[3], items[1], items[2], items[0]];
    rack.update(feed, 1, false);
    rack.update(feed, 1.22, false);
    assert.ok(cup.root.position.z > 1);
    rack.update(feed, 1.23, true);
    assert.ok(cup.root.position.y < 1);
    rack.update(null, 2, true);
    assert.equal(rack.objects.size, 0);
  } finally {
    rack.dispose();
    k.dispose();
  }
});

test("renaming badges and shells updates shelf labels without losing saved positions", () => {
  const { c, read, write } = fixture();
  const slots = ["badge:First battle", "figure:Ember", "figure:Original"];
  write(slots);
  c.config = {
    badges: [{ id: "award-0", icon: "★", name: "First step" }],
    catalog: [{ id: "Ember", name: "Spark" }],
  };
  assert.deepEqual(read().slots, slots);
  assert.deepEqual(
    slots.map((id) => read().items.find((x) => x.id === id).title),
    ["★ First step", "Spark", "Original"],
  );
});

test("Keepsake destinations require a matching visible or verified source", () => {
  const {read, print} = fixture();
  const [cup, badge, art] = read().items;
  const shell = read().items.find(x=>x.id==="figure:Ember")!;
  assert.equal(shelfOrigin(cup,[],[],[])?.id,"cups/x/award");
  const ticket = {id:"day", badge:"First battle", mine:{verified:10}};
  assert.equal(shelfOrigin(badge,[],[],[ticket])?.id,"day");
  assert.equal(shelfOrigin(badge,[],[],[ticket,{...ticket,id:"other"}]),undefined);
  assert.equal(shelfOrigin(badge,[],[],[{...ticket,cancelled:true}]),undefined);
  assert.equal(shelfOrigin(art,[{...print,showGallery:true}],[],[])?.id,print.id);
  assert.equal(shelfOrigin(art,[{...print,showGallery:false}],[],[]),undefined);
  assert.equal(shelfOrigin(shell,[],[{shell:"Ember",owned:false}],[]),undefined);
  assert.equal(shelfOrigin(shell,[],[{shell:"Ember",owned:true}],[])?.shell,"Ember");
});

for (const still of [false,true]) test("Turntable lifts, rotates, returns and releases a revoked item, still="+still,()=>{
  const kit=workshop(), rack=shelf(kit,"Original");
  kit.finish();
  const objects=fixture().read().items.slice(0,4);
  const feed:ShelfFeed={kind:"shelf",objects,held:objects[0].id,pick(){},drop(){},cycle(){}};
  try {
    rack.update(feed,0,still);
    const item=rack.objects.get(feed.held)!;
    feed.inspect={angle:Math.PI/2,rotate(){}};
    for(let i=1;i<=14;i++)rack.update(feed,i/15,still);
    assert.ok(rack.stage.visible);
    assert.ok(item.root.position.distanceTo(rack.stage.position)<.001);
    assert.ok(Math.abs(item.root.rotation.y-Math.PI/2)<.001);
    feed.inspect=undefined;
    for(let i=15;i<=27;i++)rack.update(feed,i/15,still);
    assert.equal(rack.stage.visible,false);
    assert.equal(item.root.scale.x,1);
    feed.inspect={angle:0,rotate(){}};
    rack.update(feed,2,still);
    rack.update({...feed,objects:[],held:""},2.1,still);
    assert.equal(rack.stage.visible,false);
    assert.equal(item.root.parent,null);
  } finally {rack.dispose();kit.dispose()}
});
