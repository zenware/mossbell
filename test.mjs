import test from "node:test";
import assert from "node:assert/strict";
import {
  create,
  travel,
  step,
  claim,
  areas,
  routes,
  gates,
  atGate,
  ride,
  fare,
  cartX,
  pickup,
  nearby,
  warningTicks,
  rescue,
  schools,
  schoolStart,
  door,
  train,
  interaction,
  trainerX,
  beasts,
} from "./src/world.ts";
import {
  profile,
  parse,
  maxHP,
  perk,
  loot,
  xp,
  points,
  sell,
  add,
  itemName,
  material,
} from "./src/profile.ts";

// Unit tests for unrelated systems can enter an area without simulating the walk.
function cross(w, n) {
  const origin = w.stage;
  const gate = gates[w.stage].find((g) => g.to === n);
  assert.ok(gate, "missing road " + w.stage + " to " + n);
  w.x = gate.x;
  w.y = 0;
  assert.ok(travel(w, n));
  assert.equal(atGate(w).to, origin);
}
function setup(w, n) {
  const p = w.p;
  p.stage = n;
  p.visited |= 1 << n;
  Object.assign(w, create(p));
}
const idle = { move: 0, jump: false, attack: false };
function tick(w, n, i = {}) {
  for (let j = 0; j < n; j++) step(w, { ...idle, ...i });
}
function fullJump(w) {
  tick(w, 1, { jump: true });
  tick(w, 28);
}
test("jump height, ladder, drop and extra jumps", () => {
  const w = create();
  fullJump(w);
  const h = w.y;
  assert.ok(h > 80);
  fullJump(w);
  const high = w.y;
  tick(w, 1, { jump: true });
  assert.ok(w.y <= high);
  tick(w, 90);
  assert.equal(w.y, 0);
  tick(w, 1, { jump: true, release: true });
  tick(w, 28);
  assert.ok(w.y < h);
  tick(w, 60);
  w.x = w.ledges[1][0] + 14;
  tick(w, 32, { up: true });
  assert.equal(w.y, w.ledges[1][2]);
  tick(w, 1, { jump: true, down: true });
  tick(w, 24);
  assert.equal(w.y, 0);
});
test("trails are bidirectional, cover 12 species and 2 bosses, and reject locked travel", () => {
  const w = create();
  travel(w, 8);
  assert.equal(w.stage, 0);
  const found = new Set(),
    seen = new Set();
  function visit(n) {
    if (seen.has(n)) return;
    seen.add(n);
    for (const m of w.mobs) found.add(m.kind);
    for (const dest of routes[n]) {
      assert.ok(routes[dest].includes(n));
      cross(w, dest);
      assert.equal(w.stage, dest);
      visit(dest);
      cross(w, n);
    }
  }
  visit(0);
  assert.equal(seen.size, areas.length);
  assert.equal(found.size, beasts.length);
});
test("quests only pay once and cloud boots unlock a hidden route in every wilderness", () => {
  for (let stage = 1; stage <= 8; stage++) {
    const p = profile();
    p.kills = 8;
    p.stage = stage;
    p.visited |= 1 << stage;
    const w = create(p);
    claim(w, 0, () => {});
    claim(w, 0, () => {});
    assert.equal(p.bag.length, 2);
    p.gear[2] = 1;
    assert.ok(perk(p, 0));
    w.x = 628;
    w.y = w.ledges[3][2];
    tick(w, 1);
    assert.ok(w.ground, "stage " + stage);
    for (let i = 0; i < 3; i++) fullJump(w);
    tick(w, 50);
    assert.equal(w.y, 282);
    for (const target of [875, 1050]) {
      tick(w, 1, { jump: true });
      for (let j = 0; j < 155; j++)
        tick(w, 1, {
          move: Math.abs(w.x - target) > 4 ? Math.sign(target - w.x) : 0,
          jump: j === 28,
        });
    }
    assert.equal(p.secrets, 1 << stage);
    pickup(w);
    assert.equal(p.bag.length, 3);
    const len = p.bag.length;
    tick(w, 120);
    assert.equal(p.bag.length, len);
  }
});
test("equipment indices, bag overflow, level cap and save validation", () => {
  const p = profile("Ivy", 2);
  for (let i = 0; i < 42; i++) add(p, loot(p, 12, true));
  assert.equal(p.bag.length, 40);
  const last = p.bag[39];
  p.gear[last.slot] = 39;
  sell(p, 1);
  assert.equal(p.bag[p.gear[last.slot]], last);
  xp(p, 1e6);
  assert.equal(p.level, 20);
  assert.equal(points(p, false), 57);
  assert.equal(points(p, true), 19);
  assert.deepEqual(parse(JSON.stringify(p)), p);
  for (const patch of [
    { name: "<script>" },
    { version: 3 },
    { gear: [44, 0, 0, 0] },
    { stage: 7 },
    { stats: [60, 0, 0, 0] },
    { job: 5 },
    { level: 0 },
    { bag: [{}] },
  ])
    assert.throws(() => parse(JSON.stringify({ ...p, ...patch })));
});
test("each class can score kills, move and cast both skills", () => {
  for (let job = 0; job < 4; job++) {
    const w = create(profile("Tess", job));
    cross(w, 1);
    w.x = 230;
    tick(w, 75, { attack: true });
    assert.ok(w.p.kills);
    for (const skill of [1, 2, 3]) {
      tick(w, 1, { skill });
      assert.ok(w.cool[skill] > 0);
    }
    assert.ok(w.energy < 45);
  }
});
test("both bosses can be defeated, respawn and award crowns; identical inputs reproduce the run", () => {
  function run() {
    const p = profile("Aster", 1);
    xp(p, 1e5);
    p.stats[0] = 36;
    p.stats[1] = 21;
    const w = create(p);
    for (const n of [1, 4, 12, 7, 8]) {
      cross(w, n);
      if (n !== 7 && n !== 8) continue;
      const boss = w.mobs.at(-1);
      w.x = 1190;
      for (let j = 0; j < 1000 && boss.hp; j++)
        tick(w, 1, { attack: true, skill: j % 105 === 0 ? 2 : 0 });
      assert.equal(boss.hp, 0);
      w.x = boss.x;
      tick(w, 65);
      pickup(w);
      w.x = 40;
      tick(w, 1801);
      assert.equal(boss.hp, boss.life);
    }
    assert.equal(p.bosses, 3);
    assert.ok(p.coins > 100);
    setup(w, 0);
    assert.equal(w.hp, maxHP(p));
    return parse(JSON.stringify(p));
  }
  assert.deepEqual(run(), run());
});
test("bells persist and monsters respawn without duplicating bell rewards", () => {
  const w = create();
  cross(w, 1);
  w.x = w.bells[0].x;
  w.y = w.bells[0].y - 19;
  tick(w, 1);
  assert.equal(w.p.bells[1], 1);
  tick(w, 35);
  pickup(w);
  assert.equal(w.p.coins, 20);
  const gold = w.p.coins;
  setup(w, 0);
  cross(w, 1);
  assert.ok(w.bells[0].taken);
  assert.equal(w.p.coins, gold);
  w.x = 230;
  tick(w, 90, { attack: true });
  assert.equal(w.mobs[0].hp, 0);
  w.x = 30;
  tick(w, 541);
  assert.ok(w.mobs[0].hp);
});
test("a new Traveler can fight but cannot cast a class skill before training", () => {
  const w = create();
  assert.equal(w.p.job, 4);
  assert.equal(train(w), false);
  cross(w, 1);
  tick(w, 1, { skill: 2 });
  assert.equal(w.energy, 100);
  assert.equal(w.cool[2], 0);
  w.x = 235;
  tick(w, 90, { attack: true });
  assert.ok(w.p.kills);
  assert.deepEqual(parse(JSON.stringify(w.p)), w.p);
});
test("every class requires visiting its hall and approaching its trainer", () => {
  const w = create();
  for (const [j, t] of schools.entries()) {
    setup(w, schoolStart + j);
    assert.equal(w.stage, schoolStart + j);
    assert.equal(w.mobs.length, 0);
    assert.equal(train(w), false);
    tick(w, Math.round((t.door - 80) / 2.4), { move: 1 });
    assert.equal(interaction(w), "Enter");
    assert.equal(train(w), false);
    door(w);
    assert.ok(w.inside);
    assert.equal(train(w), false);
    tick(w, Math.round((trainerX - w.x) / 2.4), { move: 1 });
    assert.equal(interaction(w), "Train");
    assert.equal(train(w), true);
    assert.equal(w.p.job, j);
    assert.equal(train(w), false);
    assert.deepEqual(parse(JSON.stringify(w.p)), w.p);
    tick(w, 85, { move: -1 });
    door(w);
    assert.ok(!w.inside);
    setup(w, 0);
  }
});
test("existing v2 heroes keep their class and refund ranks only after switching", () => {
  const legacy = profile("Aster", 2);
  Object.assign(legacy, {
    level: 6,
    skills: [2, 2, 1],
    stats: [3, 4, 4, 4],
    quests: 3,
    coins: 275,
    visited: 511,
  });
  const w = create(parse(JSON.stringify(legacy)));
  assert.equal(w.p.job, 2);
  for (const j of [2, 1]) {
    setup(w, schoolStart + j);
    w.x = schools[j].door;
    door(w);
    w.x = trainerX;
    train(w);
    assert.equal(points(w.p, true), j === 2 ? 0 : 5);
    assert.deepEqual(w.p.stats, legacy.stats);
    assert.deepEqual(w.p.bag, legacy.bag);
    assert.equal(w.p.quests, 3);
    assert.equal(w.p.coins, 275);
    setup(w, 0);
  }
});
test("both ambushers lock a warning, allow dodging and have a harmless recovery", () => {
  for (const kind of [5, 9]) {
    for (const dodge of [false, true]) {
      const w = create();
      setup(w, kind === 5 ? 2 : 1);
      const m = w.mobs.find((m) => m.kind === kind);
      w.mobs = [m];
      w.x = m.x + (kind === 9 ? 60 : 0);
      const initial = w.hp;
      tick(w, 1);
      assert.equal(m.target, w.x);
      const target = m.target;
      tick(w, warningTicks - 1, { move: dodge ? 1 : 0 });
      assert.equal(m.target, target);
      assert.equal(w.hp, initial);
      tick(w, 30);
      assert.equal(w.hp === initial, dodge);
      w.x = target;
      w.immune = 0;
      const hp = w.hp;
      tick(w, 69);
      assert.equal(w.hp, hp);
    }
  }
});
test("a Ranger must approach and collect each landed drop; full bags leave gear behind", () => {
  const w = create(profile("Pip", 1));
  setup(w, 7);
  const boss = w.mobs.at(-1);
  w.mobs = [boss];
  boss.hp = 1;
  w.x = boss.x - 90;
  tick(w, 1, { attack: true });
  while (!w.drops.length && w.t < 25) tick(w, 1);
  assert.equal(w.drops.length, 2);
  assert.equal(pickup(w), 0);
  tick(w, 60);
  assert.equal(pickup(w), 0);
  assert.equal(w.p.coins, 15);
  assert.equal(w.p.bag.length, 1);
  w.x = boss.x;
  assert.equal(nearby(w).length, 2);
  while (w.p.bag.length < 40) add(w.p, loot(w.p, 1));
  assert.ok(pickup(w) > 0);
  assert.equal(w.drops.length, 1);
  const gold = w.p.coins;
  w.p.bag.pop();
  assert.equal(pickup(w), 1);
  assert.equal(w.p.coins, gold);
  assert.equal(pickup(w), 0);
});
test("weapon material visibly advances independently of rarity", () => {
  for (const [i, power] of [1, 3, 5, 8, 12].entries()) {
    assert.equal(material(power), i);
    assert.ok(
      itemName(3, { slot: 0, power, tier: 0, perk: -1 }).includes(
        ["Copper", "Iron", "Steel", "Moonsteel", "Sunforged"][i],
      ),
    );
  }
});
test("new Travelers reach every school and return through real gates, with no recall or fare", () => {
  for (const path of [
    [3, 9],
    [2, 10],
    [2, 10, 5, 11],
    [1, 4, 12],
  ]) {
    const w = create();
    assert.ok(!routes[0].some((n) => n >= 9));
    assert.ok(!travel(w, 1));
    const legs = [...path, ...path.slice(0, -1).reverse(), 0];
    for (const dest of legs) {
      const from = w.stage,
        g = gates[from].find((g) => g.to === dest);
      for (let n = 0; n < 1200 && atGate(w)?.to !== dest && w.hp; n++) {
        const move = Math.sign(g.x - w.x);
        tick(w, 1, {
          move,
          attack: true,
          jump:
            w.ground && w.mobs.some((m) => m.hp && Math.abs(m.x - w.x) < 77),
        });
      }
      assert.ok(
        travel(w, dest),
        "blocked " + from + " to " + dest + " at " + w.x + " hp " + w.hp,
      );
      assert.equal(atGate(w).to, from);
    }
    assert.equal(w.stage, 0);
    assert.equal(w.p.coins, 15);
  }
});
test("cart charges once, only at a stop and only between known towns", () => {
  const w = create();
  w.x = cartX(0);
  w.p.coins = fare;
  assert.ok(!ride(w, 10));
  cross(w, 2);
  cross(w, 10);
  assert.ok(!ride(w, 0));
  w.x = cartX(10);
  assert.ok(!ride(w, 2));
  assert.ok(ride(w, 0));
  assert.equal(w.p.coins, 0);
  assert.ok(!ride(w, 10));
  assert.ok(!travel(w, 10));
  cross(w, 1);
  rescue(w);
  assert.equal(w.stage, 1);
  w.hp = 0;
  rescue(w);
  assert.equal(w.stage, 0);
});
