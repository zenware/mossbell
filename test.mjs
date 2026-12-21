import test from "node:test";
import assert from "node:assert/strict";
import {
  create,
  travel,
  step,
  claim,
  areas,
  routes,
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
} from "./src/profile.ts";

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
      travel(w, dest);
      assert.equal(w.stage, dest);
      visit(dest);
      travel(w, n);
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
    { job: 4 },
    { level: 0 },
    { bag: [{}] },
  ])
    assert.throws(() => parse(JSON.stringify({ ...p, ...patch })));
});
test("each class can score kills, move and cast both skills", () => {
  for (let job = 0; job < 4; job++) {
    const w = create(profile("Tess", job));
    travel(w, 1);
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
    for (const n of [1, 4, 7, 8]) {
      travel(w, n);
      if (n < 7) continue;
      const boss = w.mobs.at(-1);
      w.x = 1190;
      for (let j = 0; j < 1000 && boss.hp; j++)
        tick(w, 1, { attack: true, skill: j % 105 === 0 ? 2 : 0 });
      assert.equal(boss.hp, 0);
      w.x = 40;
      tick(w, 1801);
      assert.equal(boss.hp, boss.life);
    }
    assert.equal(p.bosses, 3);
    assert.ok(p.coins > 100);
    travel(w, 0);
    assert.equal(w.hp, maxHP(p));
    return parse(JSON.stringify(p));
  }
  assert.deepEqual(run(), run());
});
test("bells persist and monsters respawn without duplicating bell rewards", () => {
  const w = create();
  travel(w, 1);
  w.x = w.bells[0].x;
  w.y = w.bells[0].y - 19;
  tick(w, 1);
  assert.equal(w.p.bells[1], 1);
  const gold = w.p.coins;
  travel(w, 0);
  travel(w, 1);
  assert.ok(w.bells[0].taken);
  assert.equal(w.p.coins, gold);
  w.x = 230;
  tick(w, 90, { attack: true });
  assert.equal(w.mobs[0].hp, 0);
  w.x = 30;
  tick(w, 541);
  assert.ok(w.mobs[0].hp);
});
