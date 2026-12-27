import {
  mark,
  marked,
  branches,
  circuit,
  levels,
  edges,
  summits,
  basement,
  openGates,
  townStages,
  isTownStage,
  spurs,
} from "./src/regions.ts";
import { vistas, platforms, vistaFor, platformFor } from "./src/themes.ts";
import { vistaThemeCount } from "./src/scenery.ts";
import {
  clampStick,
  stickDirection,
  STICK_DEADZONE,
  STICK_RELEASE,
} from "./src/touch.ts";
import test from "node:test";
import assert from "node:assert/strict";
import {
  create,
  travel,
  step,
  areas,
  routes,
  gates,
  atGate,
  ride,
  fare,
  cartX,
  pickup,
  drink,
  nearby,
  warningTicks,
  bossStatus,
  rescue,
  schools,
  schoolStart,
  door,
  train,
  interaction,
  trainerX,
  beasts,
  tower,
  contract,
  towns,
  residents,
  ring,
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
  transfer,
  equip,
  usable,
  stock,
  stat,
  heldArm,
  attack,
} from "./src/profile.ts";

// Unit tests for unrelated systems can enter an area without simulating the walk.
function cross(w, n) {
  const origin = w.stage;
  const gate = gates[w.stage].find((g) => g.to === n);
  assert.ok(gate, "missing road " + w.stage + " to " + n);
  w.x = gate.x;
  w.y = gate.y ?? 0;
  assert.ok(travel(w, n));
  assert.equal(atGate(w).to, origin);
}
function setup(w, n) {
  const p = w.p;
  p.stage = n;
  p.visited = mark(p.visited, n);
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
  const w = create({ ...profile(), level: 5 });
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
test("trails are bidirectional, cover 12 species and 3 bosses, and reject locked travel", () => {
  const w = create();
  w.p.level = 20;
  equipExpedition(w.p);
  travel(w, 8);
  assert.equal(w.stage, 0);
  const found = new Set(),
    seen = new Set();
  function visit(n) {
    if (seen.has(n)) return;
    seen.add(n);
    for (const m of w.mobs) found.add(m.kind);
    for (const { to: dest } of openGates(n, w.p.towerFrom)) {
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
test("cloud routes and treasure are restricted to three locations", () => {
  for (let stage = 0; stage < areas.length; stage++) {
    if (![1, 8, 35].includes(stage)) {
      const w = create();
      setup(w, stage);
      assert.equal(w.clouds.length, 0);
      w.x = 1050;
      w.y = 300;
      tick(w, 1);
      assert.equal(w.p.secrets, 0);
      continue;
    }
    const p = profile();
    const w = create(p);
    w.x = 375;
    contract(w, 0);
    p.contracts[0] = 8;
    contract(w, 0);
    contract(w, 0);
    setup(w, stage);
    assert.equal(p.bag.length, 2);
    p.gear[2] = 1;
    p.level = 20;
    assert.ok(perk(p, 0));
    w.mobs = []; // Isolate the platform geometry from combat knockback.
    w.x = 628;
    w.y = w.ledges[3][2];
    tick(w, 1);
    assert.ok(w.ground, "stage " + stage);
    for (let i = 0; i < 3; i++) fullJump(w);
    tick(w, 50);
    assert.equal(w.y, 282, "stage " + stage);
    for (const target of [875, 1050]) {
      tick(w, 1, { jump: true });
      for (let j = 0; j < 155; j++)
        tick(w, 1, {
          move: Math.abs(w.x - target) > 4 ? Math.sign(target - w.x) : 0,
          jump: j === 28,
        });
    }
    assert.equal(p.secrets, 2 ** stage, "stage " + stage);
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
  xp(p, 1e6);
  if (last.weapon !== undefined) p.job = last.weapon;
  assert.ok(equip(p, 39));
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
    for (const n of [1, 14, 24, 25, 7, 25, 24, 14, 2, 10, 15, 16, 26, 27, 8]) {
      cross(w, n);
      if (n !== 7 && n !== 8) continue;
      const boss = w.mobs.find((m) => m.boss);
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
test("ordinary trails have no bells and enemies still respawn", () => {
  const w = create();
  cross(w, 1);
  assert.equal(w.bells.length, 0);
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
    if (!j) {
      assert.equal(train(w), false);
      w.p.level = 4;
      assert.equal(train(w), false);
      w.p.level = 5;
    }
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
    assert.deepEqual(w.p.stats, [0, 4, 4, 4, 0, 0]);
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
  const boss = w.mobs.find((m) => m.boss);
  w.mobs = [boss];
  boss.hp = 1;
  w.x = boss.x - 90;
  tick(w, 1, { attack: true });
  while (!w.drops.length && w.t < 25) tick(w, 1);
  assert.equal(w.drops.length, 3);
  assert.equal(pickup(w), 0);
  tick(w, 60);
  assert.equal(pickup(w), 0);
  assert.equal(w.p.coins, 15);
  assert.equal(w.p.bag.length, 1);
  w.x = boss.x;
  assert.equal(nearby(w).length, 3);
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
      itemName({ weapon: 3, slot: 0, power, tier: 0, perk: -1 }).includes(
        ["Copper", "Iron", "Steel", "Moonsteel", "Sunforged"][i],
      ),
    );
  }
});
test("new Travelers reach every school and return through real gates, with no recall or fare", () => {
  for (const path of [
    [23, 22, 21, 9],
    [1, 14, 2, 10],
    [1, 14, 2, 10, 15, 16, 5, 11],
    [23, 22, 21, 9, 3, 20, 19, 12],
  ]) {
    const w = create();
    assert.ok(routes[0].every((n) => levels[n] > 0));
    assert.ok(!travel(w, 1));
    const legs = [...path, ...path.slice(0, -1).reverse(), 0];
    for (const dest of legs) {
      if (!w.level && w.hp < maxHP(w.p)) tick(w, 1500);
      const from = w.stage,
        g = gates[from].find((g) => g.to === dest);
      if (from === 22) {
        const dir = Math.sign(g.x - w.x);
        const climb = dir > 0 ? 119 : 1372;
        for (let f = 0; f < 120 && Math.abs(w.x - climb) > 5; f++)
          tick(w, 1, { move: dir });
        tick(w, 88, { up: true });
        assert.equal(w.y, 169);
        for (let f = 0; f < 650 && dir * (w.x - (dir > 0 ? 660 : 830)) < 0; f++)
          tick(w, 1, { move: dir });
        tick(w, 1, { jump: true, move: dir });
        tick(w, 32, { move: dir });
        tick(w, 1, { jump: true, move: dir });
      }
      for (let n = 0; n < 1200 && atGate(w)?.to !== dest && w.hp; n++) {
        if (w.hp < 24) drink(w);
        const move = Math.sign(g.x - w.x);
        tick(w, 1, {
          move,
          attack: true,
          jump:
            w.ground && w.mobs.some((m) => m.hp && Math.abs(m.x - w.x) < 77),
        });
      }
      if (edges.has(from) && w.hp < maxHP(w.p)) tick(w, 1500);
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
  cross(w, 1);
  cross(w, 14);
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

test("every town has a mixed population, a local hunt and limited stock", () => {
  for (const [i, t] of towns.entries()) {
    const p = profile(),
      w = create(p);
    setup(w, t.stage);
    const npcs = residents(t.stage);
    assert.equal(npcs.filter((r) => r.kind === t.kind).length, 4);
    assert.equal(npcs.length, 7);
    assert.equal(
      stock(p, i ? i - 1 : undefined)[0].weapon,
      i ? i - 1 : undefined,
    );
    assert.ok(stock(p).every((it) => it.tier === 0 && it.perk === -1));
    assert.ok(routes[t.stage].includes(t.trail));
    const x = npcs.find((n) => n.role === "Keeper").x;
    w.x = x;
    assert.ok(contract(w, i));
    cross(w, t.trail);
    const m = w.mobs.find((m) => t.targets.includes(m.kind));
    w.x = m.x - 28;
    m.hp = 1;
    tick(w, 10, { attack: true });
    assert.equal(p.contracts[i], 1);
    p.contracts[i] = t.count;
    assert.ok(!contract(w, i));
    cross(w, t.stage);
    w.x = x;
    assert.ok(contract(w, i));
    assert.ok(!contract(w, i));
    assert.deepEqual(parse(JSON.stringify(p)), p);
  }
});
test("a Knight can bank a dropped bow for a Ranger but cannot wear it", () => {
  const p = profile("Knight", 0),
    r = profile("Ranger", 1),
    bank = [];
  p.level = 20;
  const all = Array.from({ length: 400 }, () => loot(p, 12, true)).filter(
    (it) => !it.slot,
  );
  assert.equal(new Set(all.map((it) => it.weapon)).size, 5);
  const bow = all.find((it) => it.weapon === 1);
  add(p, bow);
  assert.ok(!equip(p, 1));
  assert.ok(!transfer(p, bank, 0, true));
  assert.ok(transfer(p, bank, 1, true));
  assert.ok(transfer(r, bank, 0, false));
  assert.ok(!equip(r, 1));
  r.level = bow.minLevel;
  assert.ok(equip(r, 1));
  assert.match(itemName(r.bag[1]), /bow/);
  assert.equal(bank.length, 0);
  assert.throws(() => parse(JSON.stringify({ ...r, job: 0 })));
  assert.deepEqual(parse(JSON.stringify(r)), r);
});
test("different classes scale from different stats", () => {
  const a = [0, 1, 2, 3].map((j) => {
    const p = profile("Test", j);
    const initial = attack(p);
    p.stats[5] = 10;
    return attack(p) - initial;
  });
  assert.ok(a[2] > a[0] && a[0] === a[1] && a[1] === a[3]);
});
test("climb the canopy, ascend and descend the tower, ring it only once", () => {
  const w = create();
  cross(w, 1);
  cross(w, 14);
  cross(w, 24);
  cross(w, 25);
  cross(w, 7);
  w.mobs = [];
  function walk(x) {
    for (let i = 0; i < 900 && Math.abs(w.x - x) > 3; i++)
      tick(w, 1, { move: Math.sign(x - w.x) });
    tick(w, 8);
    assert.ok(Math.abs(w.x - x) < 7);
  }
  function climb(a, up) {
    walk(a.x);
    tick(w, Math.ceil((a.top - a.base) / 2), { up, down: !up });
    assert.equal(w.y, up ? a.top : a.base);
  }
  assert.ok(!travel(w, tower));
  for (const a of w.climbs.slice(5, -1)) climb(a, true);
  walk(1240);
  assert.ok(travel(w, tower));
  assert.equal(w.bells.length, 8);
  for (const a of w.climbs) {
    climb(a, true);
    walk(w.bells[w.climbs.indexOf(a)].x);
  }
  walk(370);
  assert.equal(w.p.chimes, 255);
  assert.equal(w.drops.length, 0);
  assert.ok(ring(w));
  assert.deepEqual(
    w.drops.map((d) => d.kind),
    ["gear"],
  );
  assert.ok(!ring(w));
  assert.deepEqual(parse(JSON.stringify(w.p)), w.p);
  for (const a of w.climbs.slice().reverse()) climb(a, false);
  walk(48);
  assert.ok(travel(w, 7));
  assert.equal(w.y, 460);
  assert.ok(travel(w, tower));
  assert.ok(w.bells.every((b) => b.taken));
});
test("retraining stows a restricted weapon without losing it or duplicating it", () => {
  const p = profile("Kit", 1);
  p.level = 6;
  const bow = stock(p, 1)[0];
  add(p, bow);
  assert.ok(equip(p, 1));
  const w = create(p);
  setup(w, 9);
  w.x = schools[0].door;
  door(w);
  w.x = trainerX;
  assert.ok(train(w));
  assert.equal(p.gear[0], -1);
  assert.equal(heldArm(p), "sword");
  assert.equal(p.bag[1], bow);
  assert.ok(!equip(p, 1));
  assert.deepEqual(parse(JSON.stringify(p)), p);
});
test("a full vault or bag refuses transfers without changing either side", () => {
  const p = profile();
  const vault = Array.from({ length: 60 }, () => loot(p, 12));
  while (p.bag.length < 40) add(p, loot(p, 1));
  const state = JSON.stringify([p, vault]);
  assert.equal(transfer(p, vault, 1, true), false);
  assert.equal(transfer(p, vault, 0, false), false);
  assert.equal(JSON.stringify([p, vault]), state);
});

test("walking off an edge has six ticks of grace before consuming the air jump", () => {
  for (const delay of [0, 4, 6, 7]) {
    const w = create();
    w.p.level = 5;
    const [, edge, h] = w.ledges[1];
    w.x = edge + 4;
    w.y = h;
    tick(w, 1);
    assert.ok(w.ground);
    tick(w, 1, { move: 1 });
    assert.ok(!w.ground);
    tick(w, delay);
    tick(w, 1, { jump: true });
    assert.ok(w.vy > 0);
    assert.equal(w.jumps, delay < 6 ? 1 : 0);
  }
});
test("a road, town or cart never resets wounds or combat delay", () => {
  const w = create();
  cross(w, 1);
  cross(w, 14);
  cross(w, 2);
  w.x = w.mobs[0].x;
  w.immune = 0;
  tick(w, 1);
  assert.ok(w.hp < maxHP(w.p));
  const after = w.hp;
  cross(w, 10);
  assert.equal(w.hp, after);
  w.x = cartX(10);
  w.p.coins = fare;
  assert.ok(ride(w, 0));
  assert.equal(w.hp, after);
  tick(w, 300);
  assert.equal(w.hp, after);
  tick(w, 30);
  assert.ok(w.hp > after && w.hp < maxHP(w.p));
  w.hp = 2;
  w.p.rest = 300;
  assert.ok(drink(w));
  assert.equal(w.p.potions, 2);
  assert.equal(w.hp, 2 + Math.ceil(maxHP(w.p) * 0.4));
  tick(w, 1500);
  assert.equal(w.hp, maxHP(w.p));
  assert.ok(!drink(w));
});
test("ordinary weapons grant distinct bonuses and creature loot respects the source", () => {
  const p = profile();
  const names = ["stick", "sword", "axe", "club"];
  for (const [i, it] of stock(p).slice(0, 4).entries()) {
    p.bag[0] = it;
    assert.match(itemName(it), new RegExp("Wooden " + names[i]));
    const idx = [5, 4, 0, 1][i];
    assert.equal(stat(p, idx), 1);
    it.tier = 2;
    it.power = 8;
    assert.equal(stat(p, idx), 5);
  }
  for (const [kind, key] of [
    [0, "stick"],
    [1, "club"],
    [2, "shortsword"],
    [4, "axe"],
  ]) {
    const all = Array.from({ length: 200 }, () =>
      loot(p, 5, false, kind),
    ).filter((it) => it.slot === 0 && it.weapon === undefined);
    assert.ok(all.length && all.every((it) => it.form === key));
  }
});
test("two-handed weapons stow shields and tomes, including after a reload", () => {
  for (const job of [0, 2]) {
    const p = profile("A", job);
    p.level = 10;
    p.bag = stock(p, job);
    const heavy = job === 0 ? 1 : 0;
    assert.ok(equip(p, 1 - heavy));
    assert.ok(equip(p, 2));
    assert.equal(p.gear[4], 2);
    assert.ok(equip(p, heavy));
    assert.equal(p.gear[4], -1);
    assert.ok(!equip(p, 2));
    assert.deepEqual(parse(JSON.stringify(p)), p);
    p.gear[4] = 2;
    assert.throws(() => parse(JSON.stringify(p)));
  }
});
test("knockback varies by target mass and hit source", () => {
  function strike(kind, player) {
    const w = create();
    cross(w, 1);
    const m = w.mobs[0];
    m.kind = kind;
    w.immune = 0;
    w.x = m.x - (player ? 12 : 32);
    tick(w, 1, { attack: !player });
    return Math.abs(player ? w.push : m.push);
  }
  assert.ok(strike(0, false) > strike(10, false));
  assert.ok(strike(4, true) > strike(0, true));
});
test("raining arrows land after windup and fireballs have a piercing projectile", () => {
  const w = create(profile("Test", 1));
  cross(w, 1);
  const m = w.mobs[0];
  w.x = m.x - 70;
  tick(w, 1, { skill: 3 });
  assert.equal(m.life, m.hp);
  tick(w, 17);
  assert.ok(m.hp < m.life);
  const mage = create(profile("Test", 2));
  tick(mage, 1, { skill: 2 });
  assert.equal(mage.shots[0].style, "fire");
  assert.ok(mage.shots[0].pierce);
});
test("each region has its own score and motif", async () => {
  const { scores } = await import("./src/sound.ts");
  assert.equal(scores.length, areas.length);
  assert.equal(new Set(scores.map((s) => s.melody.join())).size, areas.length);
});
test("0.5 saves migrate hand slots and retain item rolls", () => {
  const p = profile("Legacy", 1);
  p.gear = p.gear.slice(0, 4);
  for (const key of ["health", "rest", "potions"]) delete p[key];
  p.bag[0] = { slot: 0, tier: 2, power: 9, perk: 1 };
  const migrated = parse(JSON.stringify(p));
  assert.equal(migrated.gear[4], -1);
  assert.equal(migrated.potions, 3);
  assert.deepEqual(migrated.bag, p.bag);
  assert.match(itemName(migrated.bag[0]), /stick/);
  assert.deepEqual(parse(JSON.stringify(migrated)), migrated);
});
test("five towns form a cycle with three trails between them and one branch per midpoint", () => {
  assert.equal(circuit.length, 20);
  assert.equal(branches.length, 5);
  const core = [
    ...circuit,
    ...branches.flatMap((b) => b.slice(1)),
    tower,
    basement,
  ];
  assert.equal(new Set(core).size, 37);
  for (const [i, id] of circuit.entries()) {
    assert.ok(routes[id].includes(circuit[(i + 1) % 20]));
    assert.equal(routes[id].length, i % 4 === 2 ? 3 : 2);
    if (i % 4 === 0) assert.equal(levels[id], 0);
    else if (i % 2 === 1) assert.ok(edges.has(id) && levels[id] <= 2);
    else {
      const branch = branches[(i - 2) / 4];
      assert.equal(branch[0], id);
      assert.deepEqual(
        branch.map((n) => levels[n]),
        [4, 7, 11, 16],
      );
      for (let j = 1; j < branch.length; j++)
        assert.ok(routes[branch[j - 1]].includes(branch[j]));
    }
  }
  assert.equal(spurs.length, 8);
  for (const [id, parent, x, level] of spurs) {
    assert.ok(id > basement && id < areas.length);
    assert.ok(core.includes(parent));
    assert.ok(!core.includes(id));
    assert.ok(!isTownStage(id));
    assert.equal(levels[id], level);
    assert.ok(gates[id].some((g) => g.to === parent && g.x === 48));
    assert.ok(gates[parent].some((g) => g.to === id && g.x === x));
  }
  assert.equal(
    new Set([...core, ...spurs.map(([id]) => id)]).size,
    areas.length,
  );
});
test("render themes are decoupled from stage IDs and cover every area", () => {
  assert.equal(vistas.length, areas.length);
  assert.equal(platforms.length, areas.length);
  for (const [stage, view] of vistas.entries()) {
    assert.ok(
      Number.isInteger(view) && view >= 0 && view < vistaThemeCount,
      "stage " + stage + " vista",
    );
    assert.equal(vistaFor(stage), view);
  }
  for (const [stage, look] of platforms.entries()) {
    assert.ok(platforms.length > stage);
    assert.equal(platformFor(stage), look);
  }
  const towns = [0, 9, 10, 11, 12];
  assert.deepEqual([...townStages], towns);
  for (let i = 0; i < areas.length; i++)
    assert.equal(isTownStage(i), towns.includes(i), areas[i]);
  assert.equal(isTownStage(-1), false);
});
test("touch stick uses radial deadzone, hysteresis and dominant-axis output", () => {
  assert.equal(stickDirection(0, 0), "");
  assert.equal(stickDirection(STICK_DEADZONE - 0.02, 0), "");
  assert.equal(stickDirection(STICK_DEADZONE + 0.02, 0), "right");
  assert.equal(stickDirection(-0.5, 0), "left");
  assert.equal(stickDirection(0, -0.5), "up");
  assert.equal(stickDirection(0, 0.5), "down");
  assert.equal(stickDirection(0.3, 0.3), "right");
  assert.equal(stickDirection(0.25, 0.4), "down");
  assert.equal(stickDirection(-0.25, -0.4), "up");
  // Hysteresis keeps a held direction until the finger passes the release ring.
  assert.equal(stickDirection(STICK_RELEASE + 0.01, 0, "right"), "right");
  assert.equal(stickDirection(STICK_DEADZONE - 0.01, 0, "right"), "right");
  assert.equal(stickDirection(STICK_RELEASE - 0.01, 0, "right"), "");
  assert.equal(stickDirection(STICK_DEADZONE - 0.01, 0, ""), "");
  // The unit is the stick radius, so small screens and large screens behave alike.
  assert.equal(stickDirection(12, 0, "", 40), "right");
  assert.equal(stickDirection(6, 0, "", 40), "");
  assert.deepEqual(clampStick(30, 40, 40), { x: 24, y: 32, distance: 40 });
  assert.deepEqual(clampStick(3, 4, 40), { x: 3, y: 4, distance: 5 });
  assert.deepEqual(clampStick(3, 4, 0), { x: 3, y: 4, distance: 5 });
});
test("each summit has a climbable secret gate that remembers its return address across reloads", () => {
  for (const summit of summits) {
    let w = create();
    setup(w, summit);
    w.mobs = [];
    function walk(x) {
      for (let f = 0; f < 900 && Math.abs(w.x - x) > 3; f++)
        tick(w, 1, { move: Math.sign(x - w.x) });
      tick(w, 8);
    }
    for (const a of w.climbs.slice(5, -1)) {
      walk(a.x);
      tick(w, Math.ceil((a.top - a.base) / 2), { up: true });
      assert.equal(w.y, a.top, areas[summit]);
    }
    walk(1240);
    assert.ok(travel(w, tower));
    w = create(parse(JSON.stringify(w.p)));
    assert.equal(atGate(w).to, summit);
    assert.deepEqual(
      openGates(w.stage, w.p.towerFrom).map((g) => g.to),
      [summit, basement],
    );
    assert.ok(travel(w, summit));
    assert.equal(w.y, 460);
    assert.ok(marked(w.p.visited, summit));
  }
});
test("the last region and its cache do not alias the first 32 bits", () => {
  const p = profile();
  for (let n = 0; n < areas.length; n++) p.visited = mark(p.visited, n);
  p.stage = 35;
  p.secrets = mark(0, 35);
  assert.ok(!marked(p.secrets, 3));
  assert.deepEqual(parse(JSON.stringify(p)), p);
  assert.equal(mark(p.secrets, 35), p.secrets);
});
test("town gates shelter an idle player and have ladders at both ends", () => {
  for (const id of edges) {
    const w = create();
    setup(w, id);
    for (const x of [48, 1440]) {
      w.x = x;
      w.immune = 0;
      w.hp = 12;
      w.p.rest = 0;
      w.shots.push({ x, y: 18, v: 0, vy: 0, hostile: true, dmg: 60, ttl: 1 });
      tick(w, 60);
      assert.ok(w.hp > 12);
      assert.ok(w.climbs.some((a) => !a.rope && Math.abs(a.x - x) < 100));
    }
  }
});
test("class hand gear is most common near its own town, without excluding other drops", () => {
  for (let job = 0; job < 4; job++) {
    for (const id of routes[schoolStart + job]) {
      const middle = routes[id].find((n) => levels[n] === 4);
      const p = profile("Survey"),
        q = profile("Survey");
      let adjacent = 0,
        far = 0,
        hands = 0;
      const types = new Set();
      for (let n = 0; n < 10000; n++) {
        const item = loot(p, levels[id], false, 0, id),
          other = loot(q, levels[middle], false, 0, middle);
        if (item.slot === 0 || item.slot === 4) {
          hands++;
          types.add(item.weapon);
          if (item.weapon === job) adjacent++;
          if (other.weapon === job) far++;
        }
      }
      assert.equal(types.size, 5);
      assert.ok(adjacent / hands > 0.44 && adjacent / hands < 0.51);
      assert.ok(adjacent > far);
    }
  }
});
test("Slime Tree has elevated slimes and a continuous slime farming route", () => {
  const w = create();
  for (const n of [1, 14, 24, 25, 7]) {
    setup(w, n);
    assert.ok(w.mobs.some((m) => m.kind === 0));
    if (n === 24) {
      assert.ok(w.mobs.every((m) => m.kind === 0));
      tick(w, 120);
      assert.equal(
        w.mobs.filter((m) => m.floor > 0 && m.y >= m.floor).length,
        4,
      );
    }
  }
});

test("grounded rope and ladder approaches are forgiving from both sides, air grabs stay narrow", () => {
  for (const rope of [true, false])
    for (const side of [-1, 1]) {
      for (const [y, ground, offset, grab] of [
        [0, true, 31, true],
        [80, true, 31, true],
        [0, true, 32, false],
        [80, true, 32, false],
        [40, false, 13, false],
        [40, false, 12, true],
        [80, false, 20, false],
      ]) {
        const w = create();
        w.climbs = [{ x: 250, base: 0, top: 80, rope }];
        Object.assign(w, { x: 250 + side * offset, y, ground });
        tick(w, 1, { up: y !== 80, down: y === 80 });
        assert.equal(w.rope, grab);
        if (grab) assert.equal(w.x, 250);
      }
    }
});
test("five-slot saves expand without changing worn items", () => {
  const p = profile();
  p.bag.push({ slot: 1, tier: 1, power: 4, perk: -1 });
  p.gear = [0, 1, -1, -1, -1];
  const upgraded = parse(JSON.stringify(p));
  assert.deepEqual(upgraded.gear, [...p.gear, ...Array(6).fill(-1)]);
  assert.equal(maxHP(upgraded), maxHP(p));
  assert.deepEqual(upgraded.bag, p.bag);
});
test("all slots, tailored equipment, bank transfers and retraining", async () => {
  const { armor, validateItem, wearer } = await import("./src/profile.ts");
  const p = profile("Mia", 2);
  p.level = 15;
  const start = stat(p, 5);
  for (const it of stock(p, 2)) {
    if (it.form === "staff") continue;
    add(p, it);
    assert.ok(equip(p, p.bag.length - 1));
  }
  assert.equal(p.gear.length, 11);
  assert.ok(p.gear.every((i) => i >= 0));
  assert.ok(stat(p, 5) > start);
  assert.ok(armor(p) > 0);
  assert.deepEqual(parse(JSON.stringify(p)), p);
  const chest = p.bag[p.gear[1]];
  assert.equal(wearer(chest), 2);
  assert.throws(() => validateItem({ ...chest, design: "unknown" }));
  assert.throws(() => validateItem({ ...chest, slot: 5 }));
  const w = create(p);
  setup(w, schoolStart);
  w.x = schools[0].door;
  door(w);
  w.x = trainerX;
  assert.ok(train(w));
  assert.equal(p.gear[1], -1);
  assert.ok(!usable(p, chest));
  const bank = [];
  assert.ok(transfer(p, bank, p.bag.indexOf(chest), true));
  const mage = profile("Em", 2);
  mage.level = 15;
  assert.ok(transfer(mage, bank, 0, false));
  assert.ok(equip(mage, 1));
  assert.deepEqual(parse(JSON.stringify(mage)).bag[1], chest);
});
test("cosmetic hats work for everyone and add no combat stats", async () => {
  const { armor } = await import("./src/profile.ts");
  const { party } = await import("./src/wardrobe.ts");
  for (let job = 0; job < 5; job++) {
    const p = profile("Kit", job);
    const hats = stock(p).filter((it) => party.includes(it.design));
    assert.equal(hats.length, 4);
    const before = p.stats.map((_, i) => stat(p, i));
    for (const it of hats) {
      add(p, it);
      assert.ok(equip(p, p.bag.length - 1));
      assert.equal(armor(p), 0);
      assert.deepEqual(
        p.stats.map((_, i) => stat(p, i)),
        before,
      );
    }
  }
});
test("boss jewelry and low-level drops have distinct stat budgets", async () => {
  const { wearableBonus, validateItem } = await import("./src/profile.ts");
  const { jewelry } = await import("./src/wardrobe.ts");
  const p = profile();
  for (const boss of [false, true]) {
    const values = new Set();
    for (let i = 0; i < 3000; i++) {
      const it = loot(p, boss ? 16 : 1, boss, boss ? 12 : 0);
      assert.deepEqual(validateItem(it), it);
      assert.doesNotMatch(itemName(it), /^(Plain|Fine|Rare) /);
      if (jewelry.includes(it.slot)) values.add(wearableBonus(it));
    }
    assert.deepEqual(values, new Set(boss ? [5, 6] : [1, 2]));
  }
});
test("regional scores stay in mode across ornaments and chord changes", async () => {
  const { compose, scores, modes } = await import("./src/sound.ts");
  assert.equal(scores[4].style.mode, "Phrygian");
  assert.equal(scores[10].style.mode, "Dorian");
  scores.forEach((s, i) => {
    assert.deepEqual(compose(i), s);
    for (const n of [...s.grace, ...s.melody, ...s.bass, ...s.arp]) {
      if (n !== null)
        assert.ok(modes[s.style.mode].includes(((n % 12) + 12) % 12));
    }
    assert.equal(s.melody.filter((n) => n !== null).at(-1), 0);
  });
});

test("all locations have distinct traversable platforms and working climbs", () => {
  const signatures = new Set();
  for (let stage = 0; stage < areas.length; stage++) {
    const w = create();
    setup(w, stage);
    w.mobs = [];
    signatures.add(JSON.stringify(w.ledges));
    const support = (x, y) =>
      w.ledges.some(([l, r, h]) => l <= x && x <= r && h === y);
    for (const gate of gates[stage])
      assert.ok(support(gate.x, gate.y ?? 0), areas[stage]);
    for (const a of w.climbs) {
      const where = areas[stage] + " at " + a.x;
      assert.ok(support(a.x, a.base) && support(a.x, a.top), where);
      Object.assign(w, {
        x: a.x,
        y: a.base,
        vx: 0,
        vy: 0,
        ground: true,
        rope: false,
      });
      const frames = Math.ceil((a.top - a.base) / 2);
      tick(w, frames, { up: true });
      assert.equal(w.y, a.top, where);
      tick(w, frames, { down: true });
      assert.equal(w.y, a.base, where);
    }
    for (const [l, r, y] of w.ledges.slice(1))
      assert.ok(
        w.climbs.some((a) => a.x >= l && a.x <= r && a.top === y),
        areas[stage],
      );
  }
  assert.equal(signatures.size, areas.length);
});
test("each training hall isolates outdoor collision geometry and restores its rooftop routes", () => {
  for (let j = 0; j < 4; j++) {
    const w = create();
    setup(w, schoolStart + j);
    const original = w.ledges;
    w.x = schools[j].door;
    door(w);
    assert.ok(w.inside);
    assert.equal(w.ledges.length, 1);
    assert.equal(w.climbs.length, 0);
    door(w);
    assert.deepEqual(w.ledges, original);
  }
});

test("upper patrols stay on their own platforms, including after knockback", () => {
  for (let id = 0; id < areas.length; id++) {
    const w = create();
    setup(w, id);
    for (const m of w.mobs.filter((m) => m.floor)) {
      const shelf = w.ledges.find(
        ([a, b, h]) => h === m.floor && a <= m.home && b >= m.home,
      );
      assert.ok(shelf);
      w.x = m.home + 55;
      w.immune = 5000;
      m.push = 28;
      for (let i = 0; i < 180; i++) {
        tick(w, 1);
        assert.ok(
          m.x >= shelf[0] && m.x <= shelf[1] && m.y >= m.floor,
          areas[id],
        );
      }
    }
  }
});

function facingEncounter(kind) {
  const w = create();
  setup(w, 1);
  const m = w.mobs[0];
  Object.assign(m, { x: 500, home: 500, kind, boss: kind >= 12 });
  w.mobs = [m];
  w.x = 600;
  return { w, m };
}

test("all enemy types turn when the player crosses sides", () => {
  for (let kind = 0; kind < 14; kind++) {
    const { w, m } = facingEncounter(kind);
    tick(w, 1);
    assert.equal(m.facing, 1, "right " + kind);
    w.x = 400;
    if (kind === 6) m.t = 85; // returning on its patrol
    tick(w, 1);
    assert.equal(m.facing, -1, "left " + kind);
  }
});
test("hopping slimes turn in flight and retain their heading at overlap", () => {
  const { w, m } = facingEncounter(0);
  m.t = 59;
  tick(w, 3);
  assert.ok(m.x > 500 && m.y > 0 && m.facing === 1);
  w.x = 400;
  tick(w, 1);
  assert.equal(m.facing, -1);
  w.x = m.x;
  tick(w, 1);
  assert.equal(m.facing, -1);
});
test("charges, patrols and burrows keep facing their path after the player moves", () => {
  for (const [kind, frames] of [
    [4, 1],
    [6, 1],
    [9, 20],
  ]) {
    const { w, m } = facingEncounter(kind);
    if (kind === 4) m.t = 68;
    tick(w, frames);
    const x = m.x;
    w.x = 400;
    tick(w, 2);
    assert.ok(m.x > x && m.facing === 1, "heading " + kind);
  }
});

import {
  advanceRelay,
  contact,
  refer,
  deliver,
  fletch,
  eat,
  packs,
  atCart,
} from "./src/world.ts";
import { harvest, relay } from "./src/lore.ts";
test("all town services stand clear of carts, portals, doors and one another", () => {
  for (const t of towns) {
    const w = create();
    setup(w, t.stage);
    const people = residents(t.stage);
    assert.equal(new Set(people.map((n) => n.role)).size, 7);
    for (const n of people) {
      for (const offset of [-45, 0, 45]) {
        w.x = n.x + offset;
        assert.equal(contact(w)?.role, n.role);
        assert.ok(
          !atGate(w) && !atCart(w) && !interaction(w),
          t.stage + " " + n.role,
        );
      }
    }
  }
});
test("ferry circuit takes local materials once and persists across reloads", () => {
  let p = profile();
  for (const [j, stop] of relay.entries()) {
    const w = create(p),
      stage = towns[stop.town].stage;
    setup(w, stage);
    assert.equal(advanceRelay(w), false);
    w.x = residents(stage).find((a) => a.role === stop.role).x;
    if (stop.count) {
      assert.ok(routes[stage].includes(stop.trail));
      assert.ok(
        packs[stop.trail].some((k) => harvest(k, stop.trail) === stop.id),
      );
      assert.equal(advanceRelay(w), false);
      p.materials[stop.id] = stop.count;
    }
    assert.ok(advanceRelay(w));
    assert.equal(p.materials[stop.id], 0);
    assert.equal(advanceRelay(w), false);
    p = parse(JSON.stringify(p));
    assert.equal(p.relay, j + 1);
  }
});
test("any mayor refers a level five character to each trainer, once per letter", () => {
  for (const t of towns)
    for (let j = 0; j < 4; j++) {
      const w = create();
      setup(w, t.stage);
      w.x = residents(t.stage).find((n) => n.role === "Mayor").x;
      assert.equal(refer(w, j), false);
      w.p.level = 4;
      assert.ok(!refer(w, j));
      w.p.level = 5;
      assert.ok(refer(w, j));
      assert.equal(deliver(w), false);
      setup(w, j + schoolStart);
      w.x = schools[j].door;
      door(w);
      w.x = trainerX;
      assert.ok(deliver(w));
      assert.equal(deliver(w), false);
      assert.equal(w.p.job, 4);
      setup(w, t.stage);
      w.x = residents(t.stage).find((n) => n.role === "Mayor").x;
      assert.equal(refer(w, j), false);
    }
});
test("Ranger spends arrows only on successful ranged casts, including crossbows", () => {
  for (const [skill, cost] of [
    [0, 1],
    [1, 0],
    [2, 3],
    [3, 5],
  ]) {
    const w = create(profile("Pip", 1));
    w.p.arrows = cost;
    tick(w, 1, { skill, attack: true });
    assert.equal(w.p.arrows, 0);
    if (cost) {
      const dry = create(profile("Pip", 1));
      dry.p.arrows = cost - 1;
      tick(dry, 1, { skill, attack: true });
      assert.equal(dry.p.arrows, cost - 1);
      assert.equal(dry.energy, 100);
      assert.equal(dry.cool[skill], 0);
      assert.equal(dry.shots.length, 0);
      assert.ok(!dry.rain);
    }
  }
  const w = create(profile("Pip", 1));
  w.p.bag = stock(w.p, 1);
  w.p.gear[0] = w.p.bag.findIndex((i) => i.form === "crossbow");
  assert.equal(heldArm(w.p), "crossbow");
  tick(w, 1, { attack: true });
  assert.equal(w.p.arrows, 119);
});
test("three slime varieties drop matching stacks that can be fletched", () => {
  const w = create();
  for (const [stage, id] of [
    [1, 0],
    [24, 14],
    [25, 15],
  ]) {
    setup(w, stage);
    w.p.seed = 1;
    const m = w.mobs.find((m) => m.kind === 0);
    w.mobs = [m];
    w.x = m.x - 20;
    m.hp = 1;
    tick(w, 1, { attack: true });
    tick(w, 50);
    w.x = m.x;
    w.p.materials[id] = 1;
    pickup(w);
    assert.equal(w.p.materials[id], 2);
    assert.ok(fletch(w.p, id));
    assert.equal(w.p.materials[id], 1);
  }
  assert.equal(w.p.arrows, 210);
});
test("old saves get supplies, empty quivers stay empty and meals heal only when needed", () => {
  const p = profile();
  for (const key of [
    "meals",
    "materials",
    "arrows",
    "relay",
    "referral",
    "letters",
  ])
    delete p[key];
  const w = create(parse(JSON.stringify(p)));
  assert.equal(w.p.arrows, 120);
  w.p.meals[0] = 1;
  assert.ok(!eat(w, 0));
  w.hp = 1;
  assert.ok(eat(w, 0));
  assert.ok(w.hp > 1);
  assert.equal(w.p.meals[0], 0);
  w.p.arrows = 0;
  assert.equal(parse(JSON.stringify(w.p)).arrows, 0);
  w.p.materials[1] = -1;
  assert.throws(() => parse(JSON.stringify(w.p)));
});

import {
  collections,
  equippedPieces,
  specialty,
  validateItem,
} from "./src/profile.ts";
import {
  craft,
  result,
  kitVisit,
  artisan,
  localRecipes,
} from "./src/workshop.ts";
import { takeShortcut, atShortcut, specialize } from "./src/world.ts";

test("all workshop recipes debit once, respect town, bag and inventory, and survive reload", () => {
  for (const set of collections) {
    const w = create(profile("Pip", set.stage ? set.stage - 9 : 4)),
      p = w.p;
    setup(w, set.stage);
    p.level = 5;
    if (set.stage) {
      w.x = artisan(set, set.pieces[0]).x;
      assert.deepEqual(localRecipes(w), []);
      assert.ok(!kitVisit(w));
      enterTrainer(w, p.job);
      assert.ok(kitVisit(w));
      assert.ok(!kitVisit(w));
      setup(w, set.stage);
    }
    for (const r of set.pieces) {
      const [, a, n, b, q] = r;
      p.materials[a] = n;
      p.materials[b] = q;
      w.x = 100;
      assert.ok(!craft(w, set, r));
      w.x = artisan(set, r).x;
      if (set.stage) assert.deepEqual(localRecipes(w), [r]);
      const length = p.bag.length;
      while (p.bag.length < 40) p.bag.push(p.bag[0]);
      assert.ok(!craft(w, set, r));
      p.bag.length = length;
      assert.ok(craft(w, set, r));
      assert.ok(!craft(w, set, r));
      assert.equal(p.materials[a] + p.materials[b], 0);
      assert.deepEqual(validateItem(result(r)), p.bag.at(-1));
      assert.ok(equip(p, length));
    }
    assert.equal(equippedPieces(p, set), set.pieces.length);
    const score = stat(p, set.stage ? set.stat : 3);
    p.gear[set.stage ? 7 : 10] = -1;
    assert.equal(equippedPieces(p, set), set.pieces.length - 1);
    assert.ok(score >= stat(p, set.stage ? set.stat : 3) + (set.stage ? 4 : 3));
    assert.deepEqual(parse(JSON.stringify(p)), p);
  }
});
test("every class shortcut reaches its shelf and Rangers spend one arrow", () => {
  let count = 0;
  for (let stage = 0; stage < areas.length; stage++)
    for (let job = 0; job <= 4; job++) {
      const w = create(profile("Pip", job));
      setup(w, stage);
      const a = w.shortcut;
      if (!a) continue;
      w.x = a.x;
      w.mobs = [];
      if (job === 4) {
        assert.ok(!atShortcut(w));
        count++;
        continue;
      }
      if (job === 1) {
        w.p.arrows = 0;
        assert.ok(!takeShortcut(w));
        w.p.arrows = 1;
      }
      assert.ok(takeShortcut(w));
      assert.ok(!takeShortcut(w));
      if (job === 1) {
        assert.equal(w.p.arrows, 0);
        tick(w, Math.ceil(a.y / 2), { up: true });
      } else tick(w, 45);
      assert.equal(w.y, a.y, areas[stage]);
      assert.ok(
        w.ledges.some(([l, r, h]) => w.x >= l && w.x <= r && w.y === h),
      );
    }
  assert.equal(count, 12);
});
test("highest ledge crates can be broken in melee and at range just once per character", () => {
  for (const [job, seed, kind] of [
    [0, 1, "coins"],
    [1, 5, "gear"],
    [0, 100000, null],
  ]) {
    const w = create(profile("Pip", job));
    setup(w, 35);
    w.p.seed = seed;
    w.mobs = [];
    const a = w.cache;
    w.x = a.x + 23;
    w.y = a.y;
    w.dir = -1;
    tick(w, 32, { attack: true });
    assert.ok(a.open);
    assert.deepEqual(
      w.drops.map((d) => d.kind),
      kind ? [kind] : [],
    );
    if (kind === "gear") assert.ok(w.drops[0].item.tier >= 2);
    assert.ok(create(parse(JSON.stringify(w.p))).cache.open);
  }
});
test("elite enemies yield a guaranteed rare item, extra coins and twice the XP", () => {
  const w = create();
  setup(w, 16);
  w.p.kills = 0;
  const m = w.mobs.find((v) => v.elite);
  assert.ok(m);
  w.mobs = [m];
  m.hp = 1;
  m.x = 250;
  m.y = 0;
  w.x = 224;
  w.dir = 1;
  tick(w, 1, { attack: true });
  assert.equal(w.p.xp, (12 + w.level * 5) * 2);
  assert.equal(
    w.drops.find((d) => d.kind === "coins").amount,
    3 * (w.level + 3),
  );
  assert.ok(w.drops.find((d) => d.kind === "gear").item.tier >= 2);
});
test("basic combo ends with a stagger and stronger hit pause, then expires", () => {
  const w = create();
  setup(w, 1);
  const m = w.mobs[0];
  m.hp = m.life = 500;
  w.mobs = [m];
  w.x = m.x - 25;
  for (let i = 0; i < 3; i++) {
    w.cool[0] = 0;
    w.freeze = 0;
    w.immune = 90;
    m.x = w.x + 25;
    m.push = 0;
    tick(w, 1, { attack: true });
    assert.equal(w.finisher, i === 2);
  }
  assert.ok(m.stun > 0);
  assert.equal(w.freeze, 4);
  assert.equal(w.trauma, 1);
  w.mobs = [];
  tick(w, 28);
  tick(w, 1, { attack: true });
  assert.equal(w.chain, 1);
  tick(w, 66);
  assert.equal(w.chain, 0);
  assert.equal(w.trauma, 0);
});
test("boss special attacks lock a target, warn, hit once, and can be dodged", () => {
  for (const stage of [7, 8])
    for (const dodge of [true, false]) {
      const w = create();
      setup(w, stage);
      const m = w.mobs.find((v) => v.boss);
      w.mobs = [m];
      w.x = m.x - 150;
      m.hp = Math.floor(m.life / 2);
      w.immune = 0;
      const hp = w.hp;
      tick(w, 60);
      assert.equal(m.storm, 60);
      assert.equal(w.hp, hp);
      if (dodge) {
        if (stage === 7) {
          w.y = 62;
          w.ground = false;
        } else w.x += 39;
      }
      tick(w, 2);
      assert.equal(w.hp === hp, dodge);
    }
});
test("boss status exposes health, phase and the dodge warning for the HUD bar", () => {
  for (const stage of [7, 8]) {
    const w = create();
    setup(w, stage);
    const m = w.mobs.find((v) => v.boss);
    w.mobs = [m];
    const full = bossStatus(w);
    assert.equal(full.name, beasts[m.kind]);
    assert.equal(full.phase, 1);
    assert.equal(full.hp, m.life);
    assert.equal(full.warning, "");
    m.hp = Math.floor(m.life / 2);
    w.x = m.x - 150;
    w.immune = 0;
    const hp = w.hp;
    tick(w, 20);
    const warned = bossStatus(w);
    assert.equal(warned.phase, 2);
    assert.equal(
      warned.warning,
      stage === 7
        ? "Jump the marked spores"
        : "Step between the lightning lanes",
    );
    assert.equal(w.hp, hp);
    m.hp = 0;
    assert.equal(bossStatus(w), null);
  }
  const w = create();
  setup(w, basement);
  const m = w.mobs[0];
  w.x = m.x - 200;
  w.immune = 0;
  tick(w, 56);
  const wave = bossStatus(w);
  assert.equal(wave.name, beasts[14]);
  assert.equal(wave.phase, 1);
  assert.equal(wave.warning, "Jump the flood");
});
test("all eight specializations require level 12 and the right trainer, persist and swap", () => {
  for (let j = 0; j < 4; j++) {
    const w = create(profile("Pip", j));
    setup(w, j + 9);
    w.x = schools[j].door;
    door(w);
    w.x = trainerX;
    assert.ok(!specialize(w, 0));
    w.p.level = 12;
    for (const k of [0, 1]) {
      assert.ok(specialize(w, k));
      assert.equal(
        specialty(parse(JSON.stringify(w.p))),
        stock(w.p, j)[k].form,
      );
    }
    assert.ok(!specialize(w, 2));
    w.x = 50;
    assert.ok(!specialize(w, 0));
  }
});
test("specialized weapons alter actual hits, not just labels", () => {
  for (const j of [0, 1, 2, 3])
    for (const k of [0, 1]) {
      const w = create(profile("Pip", j));
      setup(w, 1);
      const p = w.p;
      p.level = 12;
      p.masteries[j] = k;
      p.bag = stock(p, j);
      p.gear[0] = k;
      const m = w.mobs[0];
      w.mobs = [m];
      m.hp = m.life = 1000;
      w.hp = 30;
      w.energy = 50;
      w.x = m.x - (j === 0 && k === 1 ? 119 : 30);
      w.chain = j === 1 && k === 1 ? 0 : 2;
      tick(w, 1, j === 2 && k === 0 ? { skill: 2 } : { attack: true });
      if (j === 3 && k === 1) {
        assert.ok(w.shots[0].pierce);
        assert.equal(w.shots[0].ttl, 57);
      }
      tick(w, 4);
      assert.ok(m.hp < 1000);
      if (j === 0 && !k) assert.ok(w.hp > 30);
      if (j === 1) assert.ok(k ? m.stun > 0 : p.arrows === 120);
      if (j === 2) assert.ok(k ? w.energy > 56 : 1000 - m.hp > attack(p) * 3);
      if (j === 3 && !k) assert.ok(1000 - m.hp >= attack(p) * 1.55);
    }
});

function wispEncounter(dx, y) {
  const w = create();
  setup(w, 5);
  const m = w.mobs.find((m) => m.kind === 7);
  w.mobs = [m];
  w.x = m.x + dx;
  w.y = y;
  w.ledges = [[0, 1500, y]];
  m.t = 74;
  return { w, m };
}

test("wisp bolts travel at the same speed on flat, steep and vertical paths", () => {
  for (const [dx, y] of [
    [100, 16],
    [-50, 94],
    [0, 116],
    [31, 112],
  ]) {
    const { w, m } = wispEncounter(dx, y);
    tick(w, 30);
    assert.ok(m.aim);
    assert.equal(w.shots.length, 0);
    tick(w, 1);
    assert.equal(w.shots.length, 1);
    const b = w.shots[0];
    assert.ok(Math.abs(Math.hypot(b.v, b.vy) - 1.75) < 1e-8);
    assert.equal(Math.sign(b.v), Math.sign(dx));
    assert.equal(m.aim, null);
  }
});
test("wisps cannot fire across floors, skip a warning or retarget mid-charge", () => {
  for (const [dx, y] of [
    [31, 360],
    [5, 140],
    [185, 20],
    [165, 110],
  ]) {
    const { w, m } = wispEncounter(dx, y);
    tick(w, 30);
    assert.equal(m.aim, null);
    w.y = 0;
    w.x = m.x + 75;
    tick(w, 1);
    assert.equal(w.shots.length, 0);
  }
  const { w, m } = wispEncounter(110, 16);
  tick(w, 1);
  const x = m.aim.x;
  w.x = m.x - 65;
  tick(w, 29);
  assert.equal(m.aim.x, x);
  tick(w, 1);
  assert.ok(w.shots[0].v > 0);
});
test("breaking wisp range or stunning it cancels the shot until the next warning", () => {
  for (const stun of [true, false]) {
    const { w, m } = wispEncounter(90, 0);
    tick(w, 10);
    assert.ok(m.aim);
    if (stun) m.stun = 1;
    else w.y = 360;
    tick(w, 1);
    assert.equal(m.aim, null);
    w.y = 0;
    tick(w, 21);
    assert.equal(w.shots.length, 0);
  }
});
test("Sky Warden aimed shot also has bounded speed and preserves its two side bolts", () => {
  const w = create();
  setup(w, 8);
  const m = w.mobs.find((m) => m.boss);
  w.mobs = [m];
  w.x = m.x + 32;
  w.y = 350;
  m.t = 51;
  tick(w, 1);
  assert.equal(w.shots.length, 3);
  assert.ok(Math.abs(Math.hypot(w.shots[0].v, w.shots[0].vy) - 2) < 1e-8);
  assert.deepEqual(
    w.shots.slice(1).map((b) => b.vy),
    [1, -1],
  );
});

test("projectiles test their swept path and recycle into the shot pool", () => {
  const w = create();
  setup(w, 1);
  const m = w.mobs[0];
  w.mobs = [m];
  m.x = 600;
  m.y = 0;
  m.floor = 0;
  m.hp = m.life = 500;
  w.x = 80;
  w.y = 0;
  w.immune = 90;
  // The shot starts in front of the target and ends behind it.
  w.shots.push({
    x: 570,
    y: 14,
    v: 60,
    vy: 0,
    dmg: 20,
    hostile: false,
    pierce: false,
    ttl: 5,
    hit: [],
  });
  tick(w, 1);
  assert.ok(m.hp < 500);
  assert.equal(w.shots.length, 0);
  assert.equal(w.shotPool.length, 1);
});

test("boots unlock the second jump early but never a third before 20", () => {
  for (const [level, boots, count] of [
    [1, false, 1],
    [2, true, 1],
    [3, true, 2],
    [4, false, 1],
    [5, false, 2],
    [19, true, 2],
    [20, false, 3],
    [20, true, 3],
  ]) {
    const p = profile();
    p.level = level;
    if (boots) p.bag[0].perk = 0;
    const w = create(p);
    for (let i = 0; i < count; i++) {
      const y = w.y;
      fullJump(w);
      assert.ok(w.y > y + 80);
    }
    const y = w.y;
    tick(w, 1, { jump: true });
    assert.ok(w.y <= y);
  }
});

test("empty kills still grant XP and healthy follow-ups stack with a saved potion", () => {
  const w = create();
  setup(w, 1);
  const m = w.mobs[0];
  w.mobs = [m];
  function kill() {
    w.p.seed = 5;
    m.x = w.x + 20;
    m.hp = 1;
    w.cool[0] = 0;
    const before = w.p.xp;
    tick(w, 1, { attack: true });
    assert.equal(m.hp, 0);
    assert.equal(w.drops.length, 0);
    return w.p.xp - before;
  }
  const base = 12 + 5 * w.level;
  assert.equal(kill(), base);
  w.hp--;
  assert.ok(drink(w));
  assert.equal(parse(JSON.stringify(w.p)).boostedKills, 50);
  w.p.stats[0] = 6;
  assert.equal(kill(), Math.round(base * 1.55));
  assert.equal(w.p.boostedKills, 49);
  w.hp = 1;
  assert.equal(kill(), Math.round(base * 1.3));
  w.hp = maxHP(w.p);
  w.t += 300;
  w.p.boostedKills = 0;
  assert.equal(kill(), base);
});

import { errands, landings, observations, materials } from "./src/lore.ts";
import { parcel, inspectPost, postX } from "./src/world.ts";
import { advanceWeaving, hasRequest } from "./src/workshop.ts";
import { itemStory } from "./src/profile.ts";

function visitResident(w, name) {
  const town = towns.find((t) =>
    residents(t.stage).some((n) => n.name === name),
  );
  setup(w, town.stage);
  const npc = residents(w.stage).find((n) => n.name === name);
  w.x = npc.x;
  assert.equal(contact(w)?.name, name);
  return npc;
}

test("parcels travel between distinct towns, survive reloads and pay only once", () => {
  let w = create();
  for (const [i, job] of errands.entries()) {
    const to = visitResident(w, job.to),
      end = w.stage;
    assert.ok(!parcel(w, i));
    const from = visitResident(w, job.from);
    assert.notEqual(w.stage, end);
    assert.ok(hasRequest(w, from));
    assert.ok(parcel(w, i));
    assert.ok(!parcel(w, i));
    w = create(parse(JSON.stringify(w.p)));
    visitResident(w, job.to);
    assert.ok(hasRequest(w, to));
    const gold = w.p.coins;
    assert.ok(parcel(w, i));
    assert.equal(w.p.coins, gold + 35);
    assert.ok(!parcel(w, i));
  }
});

test("Thorn and Keel require silk, an actual craft and a return trip", () => {
  let w = create();
  assert.ok(hasRequest(w, visitResident(w, "Thorn")));
  assert.ok(advanceWeaving(w));
  w.p.materials[5] = 1;
  assert.ok(!advanceWeaving(w));
  w.p.materials[5]++;
  assert.ok(advanceWeaving(w));
  assert.equal(w.p.materials[5], 0);
  assert.ok(!advanceWeaving(w));
  w = create(parse(JSON.stringify(w.p)));
  visitResident(w, "Keel");
  assert.ok(advanceWeaving(w));
  assert.ok(!advanceWeaving(w));
  const set = collections.find((s) => s.stage === w.stage);
  const cuffs = set.pieces.find((r) => r[0] === "cuffs");
  assert.ok(!craft(w, set, cuffs));
  w.p.materials.fill(10);
  assert.ok(!craft(w, set, cuffs));
  assert.equal(w.p.weaving, 3);
  assert.ok(advanceWeaving(w));
  assert.equal(w.p.materials[5], 9);
  assert.equal(w.p.materials[11], 9);
  assert.equal(w.p.weaving, 4);
  w = create(parse(JSON.stringify(w.p)));
  visitResident(w, "Thorn");
  const gold = w.p.coins;
  assert.ok(advanceWeaving(w));
  assert.equal(w.p.coins, gold + 90);
  assert.equal(w.p.bag.length, 1);
  assert.ok(!advanceWeaving(w));
});

test("older saves start with no errands and reject corrupt quest progress", () => {
  const old = profile();
  delete old.parcels;
  delete old.weaving;
  assert.deepEqual(parse(JSON.stringify(old)), profile());
  for (const invalid of [{ parcels: [3] }, { parcels: [-1] }, { weaving: 6 }]) {
    assert.throws(() => parse(JSON.stringify({ ...old, ...invalid })));
  }
});

test("road clues require proximity and item clues cover supplies and crafted gear", () => {
  assert.equal(observations.length, materials.length);
  assert.ok(observations.every((s) => s.length > 20));
  for (const set of collections)
    for (const recipe of set.pieces)
      assert.ok(itemStory(result(recipe)).length > 20);
  const w = create();
  for (const id of Object.keys(landings).map(Number)) {
    setup(w, id);
    assert.ok(!inspectPost(w));
    w.x = postX;
    assert.ok(!atGate(w) && !atShortcut(w));
    assert.equal(inspectPost(w), landings[id]);
    w.y = 50;
    assert.ok(!inspectPost(w));
  }
});

import { summitDeck } from "./src/regions.ts";
import { undertow, basementLock } from "./src/world.ts";

function equipExpedition(p) {
  p.bag[0].power = 10;
  p.bag[0].tier = 2;
  for (const [slot, design] of [
    [1, "mail"],
    [2, "clogs"],
    [5, "straw"],
    [7, "mitts"],
    [10, "shawl"],
  ]) {
    p.gear[slot] = p.bag.length;
    p.bag.push({ slot, design, power: 9, tier: 2, perk: -1 });
  }
}

test("summit landings connect every pair above the original tower doors", () => {
  for (const from of summits) {
    const w = create();
    setup(w, from);
    const gatesAbove = gates[from].filter((g) => g.y === summitDeck);
    assert.deepEqual(
      gatesAbove.map((g) => g.to),
      summits.filter((id) => id !== from),
    );
    const ladder = w.climbs.at(-1);
    assert.equal(ladder.base, 460);
    w.x = ladder.x;
    w.y = ladder.base;
    tick(w, 70, { up: true });
    assert.equal(w.y, summitDeck);
    for (const g of gatesAbove) {
      for (let f = 0; f < 600 && atGate(w)?.to !== g.to; f++)
        tick(w, 1, { move: Math.sign(g.x - w.x) });
      assert.ok(travel(w, g.to));
      assert.equal(w.y, summitDeck);
      assert.equal(atGate(w)?.to, from);
      assert.ok(travel(w, from));
    }
  }
});

test("basement checks level and armor, preserves the return summit and allows retreat", () => {
  for (const from of summits) {
    const w = create();
    setup(w, from);
    cross(w, tower);
    w.x = gates[tower].find((g) => g.to === basement).x;
    w.p.level = 19;
    assert.match(basementLock(w.p), /level/);
    assert.ok(!travel(w, basement));
    w.p.level = 20;
    assert.match(basementLock(w.p), /armor/);
    assert.ok(!travel(w, basement));
    equipExpedition(w.p);
    assert.ok(travel(w, basement));
    const loaded = create(parse(JSON.stringify(w.p)));
    assert.equal(loaded.p.towerFrom, from);
    assert.ok(travel(loaded, tower));
    assert.equal(loaded.p.towerFrom, from);
    cross(loaded, from);
    assert.equal(loaded.y, 460);
  }
});

test("the Ferryman locks the warning before changing phase and limits potion use", () => {
  const w = create();
  w.p.level = 20;
  equipExpedition(w.p);
  setup(w, basement);
  const m = w.mobs[0];
  w.x = m.x - 60;
  tick(w, 54);
  const warning = undertow(m);
  assert.ok(warning.wave);
  m.hp = m.life / 2;
  tick(w, warning.windup - 2);
  assert.equal(w.hp, maxHP(w.p));
  tick(w, 1);
  assert.ok(w.hp < maxHP(w.p));
  assert.ok(drink(w));
  assert.ok(!drink(w));
  w.p.meals[0] = 1;
  assert.ok(!eat(w, 0));
  tick(w, 48);
  assert.equal(undertow(m).lanes.length, 3);
  assert.ok(undertow(m).windup < warning.windup);
  w.immune = 500;
  tick(w, 252);
  w.hp--;
  assert.ok(drink(w));
});

test("all four classes can beat the Ferryman with timed dodges, but trading hits loses", () => {
  for (let job = 0; job < 4; job++)
    for (const dodge of [false, true]) {
      const p = profile("Pip", job);
      p.level = 20;
      p.stats[1] = 17;
      p.stats[[0, 4, 5, 4][job]] = 40;
      p.skills = [0, 10, 9];
      p.arrows = 300;
      equipExpedition(p);
      const w = create(parse(JSON.stringify(p)));
      setup(w, basement);
      const m = w.mobs[0];
      let attacks = 0;
      for (let i = 0; i < 7200 && w.hp && m.hp; i++) {
        const { wave, windup } = undertow(m);
        if (m.storm === 1) attacks++;
        // Miss every fifth warning, so armor and healing still matter.
        const react = dodge && attacks % 5 && m.storm && m.storm < windup;
        const dist = m.x - w.x;
        const move =
          react && !wave
            ? Math.abs(w.x - m.target) < 62
              ? m.target > m.x
                ? -1
                : 1
              : 0
            : Math.abs(dist) > 32
              ? Math.sign(dist)
              : 0;
        if (w.hp < maxHP(w.p) * 0.65) drink(w);
        tick(w, 1, {
          move,
          attack: true,
          jump: !!react && wave && windup - m.storm === 22,
          skill: Math.abs(dist) < 55 && !w.cool[2] && w.energy >= 20 ? 2 : 0,
        });
      }
      if (!dodge) {
        assert.equal(w.hp, 0);
        assert.ok(m.hp > 0);
        continue;
      }
      assert.equal(m.hp, 0);
      assert.ok(w.hp > 0);
      assert.equal(w.p.bosses, 0);
      assert.equal(w.drops.length, 2);
      tick(w, 1850);
      assert.equal(m.hp, 0);
      w.x = m.x;
      pickup(w);
      assert.equal(w.p.bag.at(-1).design, "toll");
      assert.deepEqual(parse(JSON.stringify(w.p)), w.p);
    }
});

import { drinkMana } from "./src/world.ts";
import { manaPerSecond } from "./src/profile.ts";

test("level ten Mage exhausts mana on repeated fireballs but keeps free basics", () => {
  const p = profile("Ivy", 2);
  p.level = 10;
  p.stats[5] = 17;
  assert.equal(stat(p, 5), 18);
  const w = create(p);
  assert.equal(manaPerSecond(p), 5.8);
  for (let i = 0; i < 7; i++) {
    tick(w, 1, { skill: 2 });
    assert.equal(w.cool[2], 80);
    tick(w, 79);
  }
  tick(w, 1, { skill: 2 });
  assert.equal(w.cool[2], 0);
  assert.ok(w.energy < 20);
  tick(w, 1, { attack: true });
  assert.ok(w.cool[0] > 0);
  const left = w.energy;
  cross(w, 1);
  assert.equal(w.energy, left);
  tick(w, 60);
  assert.ok(Math.abs(w.energy - left - 5.8) < 1e-8);
  tick(w, 1200);
  assert.equal(w.energy, 100);
  p.stats[5] = 55;
  assert.equal(manaPerSecond(p), 8);
  assert.equal(manaPerSecond(profile("Kit", 0)), 19.2);
});
test("mana potions restore up to 50, never spend at full or revive, and leave XP alone", () => {
  const w = create(profile("Ivy", 2));
  w.p.manaPotions = 2;
  assert.ok(!drinkMana(w));
  w.energy = 12;
  assert.ok(drinkMana(w));
  assert.equal(w.energy, 62);
  w.hp = 0;
  assert.ok(!drinkMana(w));
  w.hp = 1;
  assert.ok(drinkMana(w));
  assert.equal(w.energy, 100);
  assert.equal(w.p.manaPotions, 0);
  assert.equal(w.p.boostedKills, 0);
  assert.equal(w.hp, 1);
  w.energy = 0;
  assert.ok(!drinkMana(w));
});
test("auto potions are opt-in, independent and only trigger on dangerous maps", () => {
  const w = create(profile("Ivy", 2));
  const p = w.p;
  p.manaPotions = 3;
  w.hp = 1;
  w.energy = 5;
  tick(w, 1);
  p.autoHealth = 30;
  p.autoMana = 20;
  tick(w, 1);
  assert.equal(p.potions, 3);
  assert.equal(p.manaPotions, 3);
  cross(w, 1);
  w.energy = 39;
  tick(w, 1, { skill: 2 });
  assert.equal(p.potions, 2);
  assert.equal(p.manaPotions, 2);
  assert.ok(w.energy > 69 && w.energy < 70);
  tick(w, 20);
  assert.equal(p.potions, 2);
  assert.equal(p.manaPotions, 2);
  p.autoMana = 0;
  w.energy = 1;
  tick(w, 1);
  assert.equal(p.manaPotions, 2);
  w.hp = 0;
  tick(w, 1);
  assert.equal(p.potions, 2);
});
test("auto health wins the shared basement cooldown", () => {
  const w = create(profile("Ivy", 2));
  w.p.level = 20;
  equipExpedition(w.p);
  setup(w, basement);
  w.p.autoHealth = 40;
  w.p.autoMana = 50;
  w.p.manaPotions = 2;
  w.energy = 0;
  w.hp = 1;
  tick(w, 1);
  assert.equal(w.p.potions, 2);
  assert.ok(!drinkMana(w));
  tick(w, 299);
  assert.equal(w.p.manaPotions, 2);
  tick(w, 1);
  assert.equal(w.p.manaPotions, 1);
});
test("mana and potion settings migrate, round-trip and reject invalid saves", () => {
  const old = profile();
  for (const key of ["mana", "manaPotions", "autoHealth", "autoMana"])
    delete old[key];
  assert.deepEqual(parse(JSON.stringify(old)), profile());
  const next = {
    ...old,
    mana: 23,
    manaPotions: 17,
    autoHealth: 30,
    autoMana: 20,
  };
  const p = parse(JSON.stringify(next));
  assert.deepEqual(p, next);
  assert.equal(create(p).energy, 23);
  for (const invalid of [
    { mana: 101 },
    { manaPotions: 1000 },
    { autoHealth: 50 },
    { autoMana: -1 },
  ])
    assert.throws(() => parse(JSON.stringify({ ...next, ...invalid })));
});

import {
  wearer,
  classSet,
  fullKit,
  veteran,
  trialGoal,
  bonus,
  wearableBonus,
} from "./src/profile.ts";
import { eatSpecial } from "./src/world.ts";
import { customs } from "./src/lore.ts";

function enterTrainer(w, j) {
  setup(w, schoolStart + j);
  w.x = schools[j].door;
  door(w);
  w.x = trainerX;
}
test("every class assembles its own set, then earns a veteran bonus on hard trails", () => {
  for (let j = 0; j < 4; j++) {
    const w = create(),
      p = w.p,
      set = classSet(j);
    p.level = 5;
    p.materials.fill(100);
    enterTrainer(w, j);
    assert.ok(!kitVisit(w));
    assert.ok(train(w));
    assert.ok(kitVisit(w));
    setup(w, set.stage);
    for (const r of set.pieces) {
      w.x = artisan(set, r).x;
      assert.ok(!fullKit(p));
      assert.ok(craft(w, set, r));
      const piece = p.bag.at(-1);
      assert.ok((piece.design ? wearableBonus(piece) : bonus(piece)) >= 1);
      assert.equal(wearer(piece), j);
      assert.ok(!craft(w, set, r));
      assert.ok(equip(p, p.bag.length - 1));
      assert.deepEqual(parse(JSON.stringify(p)), p);
    }
    assert.ok(fullKit(p));
    const score = stat(p, set.stat);
    p.level = 10;
    const weapon = p.bag[p.gear[0]];
    for (let level = 1; level <= 7; level++) {
      for (let i = 0; i < 100; i++) {
        const it = loot(p, level, true);
        assert.ok(it.power <= weapon.power);
        assert.equal(it.issue, undefined);
      }
    }
    assert.ok(attack(p) > attack({ ...p, gear: p.gear.map(() => -1) }) + 20);
    assert.ok(fullKit(p));
    const kill = (stage) => {
      setup(w, stage);
      const m = w.mobs[0];
      w.mobs = [m];
      m.hp = 1;
      m.x = w.x + 20;
      m.y = 0;
      tick(w, 1, { attack: true });
      tick(w, 8);
      assert.equal(m.hp, 0);
    };
    kill(25);
    assert.equal(p.kits[j], 5);
    p.level = 11;
    kill(24);
    assert.equal(p.kits[j], 5);
    const index = p.gear[7];
    p.gear[7] = -1;
    kill(25);
    assert.equal(p.kits[j], 5);
    p.gear[7] = index;
    for (let i = 0; i < 20; i++) kill(25);
    assert.equal(p.kits[j], trialGoal);
    assert.ok(!kitVisit(w));
    enterTrainer(w, j);
    assert.ok(kitVisit(w));
    assert.ok(!kitVisit(w));
    assert.equal(p.kits[j], veteran);
    assert.equal(stat(p, set.stat), score + 5);
    assert.deepEqual(parse(JSON.stringify(p)), p);
    enterTrainer(w, (j + 1) % 4);
    assert.ok(train(w));
    assert.ok(!fullKit(p));
    assert.equal(p.kits[j], veteran);
    assert.ok(!usable(p, weapon));
    setup(w, set.stage);
    w.x = artisan(set, set.pieces[0]).x;
    assert.deepEqual(localRecipes(w), []);
  }
});

test("regional meals heal and each specialty lasts five active minutes without stacking", () => {
  const w = create(),
    p = w.p;
  for (const [i, dish] of customs.entries()) {
    p.meals[i] = 1;
    w.hp = 1;
    assert.ok(eat(w, i));
    assert.equal(w.hp, 1 + Math.ceil(maxHP(p) / 4));
    const value = () =>
      dish.foodStat < 0 ? manaPerSecond(p) : stat(p, dish.foodStat);
    const base = value();
    p.specials[i] = 1;
    assert.ok(eatSpecial(w, i));
    assert.ok(!eatSpecial(w, i));
    assert.equal(value(), base + dish.boost);
    assert.deepEqual(parse(JSON.stringify(p)), p);
    tick(w, 17999);
    assert.equal(value(), base + dish.boost);
    tick(w, 1);
    assert.equal(value(), base);
    assert.equal(p.dish, -1);
  }
  p.specials.fill(1);
  assert.ok(eatSpecial(w, 0));
  cross(w, 1);
  assert.equal(stat(p, 3), 2);
  assert.ok(eatSpecial(w, 1));
  assert.equal(stat(p, 3), 0);
  assert.equal(stat(p, 0), 4);
});

test("earlier saves retain their class and new fields validate", () => {
  const old = profile("Ivy", 2);
  old.level = 3;
  for (const k of ["kits", "dish", "dishTicks", "specials"]) delete old[k];
  const p = parse(JSON.stringify(old));
  assert.equal(p.job, 2);
  assert.equal(p.kits[2], -1);
  assert.equal(p.dish, -1);
  for (const invalid of [
    { dish: 0 },
    { dishTicks: 18001 },
    { kits: [-1, 0, -1, -1] },
    { specials: [-1] },
  ]) {
    assert.throws(() => parse(JSON.stringify({ ...p, ...invalid })));
  }
});

test("banked, replacement and ordinary pieces cannot skip class commissions", () => {
  const w = create(profile("Ivy", 2)),
    p = w.p,
    set = classSet(2);
  p.level = 5;
  p.materials.fill(20);
  const first = set.pieces[0];
  setup(w, set.stage);
  w.x = artisan(set, first).x;
  assert.ok(!craft(w, set, first));
  enterTrainer(w, 2);
  assert.ok(kitVisit(w));
  setup(w, set.stage);
  w.x = artisan(set, first).x;
  assert.ok(craft(w, set, first));
  const vault = [];
  assert.ok(transfer(p, vault, 1, true));
  const old = validateItem(vault[0]);
  assert.ok(craft(w, set, first));
  assert.equal(p.kits[2], 1);
  assert.deepEqual(p.bag.at(-1), old);
  assert.ok(!craft(w, set, first));
  for (const recipe of set.pieces.slice(1)) {
    w.x = artisan(set, recipe).x;
    assert.ok(craft(w, set, recipe));
  }
  for (let i = 1; i < p.bag.length; i++) assert.ok(equip(p, i));
  assert.ok(fullKit(p));
  const item = p.bag[p.gear[5]];
  delete item.issue;
  assert.ok(!fullKit(p));
  assert.equal(equippedPieces(p, set), 4);
  assert.throws(() => validateItem({ ...old, issue: 1 }));
});

import { guideGoal } from "./src/lore.ts";

test("Field Guide tracks each character and species, including elites and slime variants", () => {
  let w = create();
  const other = profile();
  for (const [index, stage] of [1, 24, 25, 1, 24, 25].entries()) {
    setup(w, stage);
    const m = w.mobs.find((m) => m.kind === 0);
    w.mobs = [m];
    m.elite = index === 4;
    m.hp = 1;
    w.x = m.x - 20;
    tick(w, 1, { attack: true });
    assert.equal(w.p.guideKills[0], index + 1);
    assert.equal(w.p.guideKills[1], 0);
    assert.deepEqual(w.unlocked, index === 4 ? [0] : []);
    tick(w, 1);
    assert.deepEqual(w.unlocked, []);
    w = create(parse(JSON.stringify(w.p)));
  }
  assert.equal(guideGoal(0), 5);
  assert.equal(other.guideKills[0], 0);
});

test("one Nova can unlock two species without crediting a living target", () => {
  const w = create(profile("Ivy", 2));
  setup(w, 1);
  w.mobs = w.mobs.slice(0, 3);
  w.p.guideKills[0] = w.p.guideKills[2] = 4;
  w.p.kills = 8;
  for (const [i, m] of w.mobs.entries()) {
    m.x = w.x + 30;
    m.hp = i === 2 ? 1000 : 1;
  }
  tick(w, 1, { skill: 3 });
  assert.deepEqual(w.unlocked, [0, 2]);
  assert.equal(w.p.guideKills[0], 5);
  assert.equal(w.p.guideKills[2], 5);
  assert.ok(w.mobs[2].hp > 0);
});

test("each boss unlocks on the first victory including the Ferryman", () => {
  for (const stage of [7, 8, basement]) {
    const w = create();
    w.p.level = 20;
    setup(w, stage);
    const m = w.mobs.find((m) => m.boss);
    w.mobs = [m];
    m.hp = 1;
    w.x = m.x - 25;
    tick(w, 1, { attack: true });
    assert.equal(guideGoal(m.kind), 1);
    assert.deepEqual(w.unlocked, [m.kind]);
    assert.equal(parse(JSON.stringify(w.p)).guideKills[m.kind], 1);
  }
});

test("legacy guides recover earned crowns only and reject malformed kill counts", () => {
  const old = profile();
  old.kills = 350;
  delete old.guideKills;
  for (const bosses of [0, 1, 2, 3]) {
    const p = parse(JSON.stringify({ ...old, bosses }));
    assert.deepEqual(
      p.guideKills,
      beasts.map((_, k) =>
        k === 12 ? bosses & 1 : k === 13 ? bosses >> 1 : 0,
      ),
    );
  }
  for (const guideKills of [
    [-1],
    [1.5],
    ["5"],
    null,
    Array(beasts.length + 1).fill(0),
  ])
    assert.throws(() => parse(JSON.stringify({ ...old, guideKills })));
});
