import {
  beasts,
  guideGoal,
  errands,
  landings,
  customs,
  materials,
  relay,
  harvest,
} from "./lore.ts";
import { layout } from "./layout.ts";
import { rewards } from "./wardrobe.ts";
import {
  areas,
  levels,
  schoolStart,
  tower,
  basement,
  summitDeck,
  edges,
  end,
  gates,
  openGates,
  mark,
  marked,
  isTownStage,
} from "./regions.ts";
export {
  areas,
  levels,
  schoolStart,
  tower,
  end,
  gates,
  routes,
} from "./regions.ts";
import {
  profile,
  armor,
  stat,
  heldArm,
  arms,
  traveler,
  type Profile,
  type Item,
  random,
  loot,
  perk,
  power,
  add,
  maxHP,
  manaPerSecond,
  attack,
  bonusAttack,
  xp,
  itemName,
  trainingLevel,
  fullKit,
  kitSize,
  trialGoal,
  specialty,
  usable,
} from "./profile.ts";
// Stage numbers 0–8 and job numbers 0–3 are part of the existing save format.
export const schools = [
  {
    town: areas[schoolStart + 0],
    theme: "Fortress city",
    hall: "Lion Barracks",
    teacher: "Captain Orla",
    door: 440,
    trail: 3,
    color: "#ff7157",
    line: "Plant your feet. Let them come close, then break their guard.",
  },
  {
    town: areas[schoolStart + 1],
    theme: "Ancient forest",
    hall: "Yew Lodge",
    teacher: "Rowan",
    door: 580,
    trail: 2,
    color: "#8de478",
    line: "Watch the leaves. Loose your arrows before the wind turns.",
  },
  {
    town: areas[schoolStart + 2],
    theme: "Rainy canals",
    hall: "Tidal Observatory",
    teacher: "Mira",
    door: 510,
    trail: 5,
    color: "#6aeaff",
    line: "What looks like a puddle may be a door. Let me show you.",
  },
  {
    town: areas[schoolStart + 3],
    theme: "Desert bazaar",
    hall: "Veiled Lantern",
    teacher: "Kestrel",
    door: 690,
    trail: 4,
    color: "#ffc04a",
    line: "A footprint in sand lasts longer than a good ambush.",
  },
];
export const fare = 500;
export const cartX = (stage: number) => (stage === 0 ? 514 : 185);
type Reward =
  | { kind: "coins"; amount: number }
  | { kind: "gear"; item: Item }
  | { kind: "material"; id: number };
export type Drop = {
  stage: number;
  x: number;
  y: number;
  vy: number;
  floor: number;
  landed: boolean;
} & Reward;
type Shot = {
  x: number;
  y: number;
  v: number;
  vy: number;
  dmg: number;
  hostile: boolean;
  style?: "arrow" | "bolt" | "kunai" | "fire" | "magic";
  force?: number;
  finisher?: boolean;
  mastery?: ReturnType<typeof heldArm>;
  pierce: boolean;
  ttl: number;
  hit: number[];
};
export { beasts } from "./lore.ts";
export const packs = [
  [],
  [0, 2, 0, 9, 1, 2],
  [0, 1, 5, 0, 1, 1],
  [4, 4, 8, 6, 4, 6],
  [6, 7, 8, 6, 9, 7],
  [7, 5, 11, 7, 1, 11],
  [10, 10, 3, 5, 10, 8],
  [0, 1, 0, 1, 0, 12],
  [7, 3, 10, 11, 7, 13],
  [],
  [],
  [],
  [],
  [],
  [0, 1, 0, 5, 1, 0],
  [0, 1, 7, 0, 1, 7],
  [7, 0, 7, 11, 7, 5],
  [7, 1, 0, 7, 2, 7],
  [6, 7, 8, 6, 7, 6],
  [6, 4, 6, 8, 4, 6],
  [4, 6, 4, 8, 4, 4],
  [4, 6, 10, 4, 6, 4],
  [10, 6, 10, 3, 10, 8],
  [2, 0, 2, 1, 0, 2],
  [0, 0, 0, 0, 0, 0],
  [0, 1, 0, 0, 1, 0],
  [7, 7, 11, 7, 7, 7],
  [7, 3, 7, 7, 11, 7],
  [6, 6, 6, 8, 6, 6],
  [6, 8, 6, 8, 6, 8],
  [6, 10, 8, 6, 8, 6],
  [4, 4, 4, 4, 4, 4],
  [4, 6, 4, 4, 6, 4],
  [4, 4, 10, 4, 4, 4],
  [10, 10, 6, 10, 10, 8],
  [10, 3, 10, 10, 8, 10],
  [14],
  [2, 6, 10, 4, 11, 6], // Overgrown Temple
  [7, 5, 7, 11, 7, 10], // Bioluminescent Grotto
  [6, 4, 10, 2, 4, 6], // Leviathan Graveyard
  [6, 7, 2, 10, 6, 7], // Glacier Cave
  [7, 3, 11, 7, 10, 8], // Airship Dock
  [0, 1, 5, 4, 1, 6], // Bamboo Forest
  [4, 11, 6, 4, 10, 3], // Cliffside Monastery
  [10, 6, 10, 3, 10, 8], // Clockwork Tower
];

export const merchant = 205,
  elder = 375;
// [species, ledge index] for the branch-specific patrols.
// prettier-ignore
const roosts:Record<number,[number,number][]>={
  6:[[10,4]],7:[[1,7]],8:[[3,7]],
  24:[[0,7],[0,8],[0,9],[0,10]],25:[[0,2],[1,7],[0,9]],
  26:[[7,4],[7,6]],27:[[3,4],[7,7]],28:[[6,2],[6,5]],
  29:[[8,3]],30:[[8,7],[6,9]],31:[[4,4]],32:[[4,6]],
  33:[[4,7]],34:[[10,3],[10,5]],35:[[10,7]],
  37:[[11,4],[6,5]],38:[[7,3],[11,5]],39:[[4,2],[6,5]],40:[[6,3],[7,5]],
  41:[[7,2],[11,4]],42:[[1,3],[6,5]],43:[[11,4],[4,6]],44:[[10,3],[6,5]]
}
const coyoteTicks = 6; // 100 ms after stepping off a ledge at 60 Hz.
function airJumps(p: Profile) {
  if (p.level >= 20) return 2;
  return p.level >= 5 || (p.level >= 3 && perk(p, 0)) ? 1 : 0;
}
export function create(p = profile()) {
  const stage = p.stage,
    level = levels[stage];
  const { ledges, climbs, clouds, canopy } = layout(stage);
  const bells = (stage === tower ? ledges.slice(1) : []).map(
    ([a, b, y], i) => ({
      x: (a + b) / 2,
      y: y + 19,
      taken: !!(p.chimes & (1 << i)),
    }),
  );
  // Optional hunts on upper decks leave the ground route intact.
  const population = (packs[stage] ?? []).map((kind) => ({
    kind,
    platform: 0,
  }));
  for (const [kind, platform] of roosts[stage] ?? [])
    population.push({ kind, platform });
  const mobs = population.map(({ kind, platform }, i) => {
    const boss = kind >= 12,
      elite = !boss && level >= 4 && (stage * 5 + i * 7 + p.kills) % 13 === 2,
      life =
        kind === 14 ? 24000 : (19 + level * 8) * (boss ? 9 : elite ? 2 : 1);
    const perch = platform ? ledges[platform] : undefined;
    const x =
      kind === 14
        ? 530
        : perch
          ? (perch[0] + perch[1]) / 2
          : [262, 455, 650, 833, 1040, 1280][i];
    const floor = perch?.[2] ?? 0;
    return {
      kind,
      home: x,
      patrol: perch ? (perch[1] - perch[0]) / 2 - 13 : 0,
      floor,
      x,
      y: kind === 5 ? 100 : floor,
      vy: 0,
      phase: 0,
      origin: x,
      target: x,
      facing: -1,
      push: 0,
      hp: life,
      life,
      boss,
      elite,
      storm: 0,
      aim: null as { x: number; y: number } | null,
      flash: 0,
      stun: 0,
      respawn: 0,
      t: 0,
    };
  });
  // Place optional treasure on an existing high shelf. No main route
  // requires a class, and the Belltower has its own reward system.
  const shelf = ledges
    .slice(1)
    .filter(([l, r, y]) => l > 140 && r < end - 25 && y !== summitDeck)
    .sort((a, b) => b[2] - a[2])[0];
  const cache =
    level > 0 && shelf
      ? { x: shelf[0] + 24, y: shelf[2], open: marked(p.crates, stage) }
      : null;
  const shortcut =
    cache && cache.y >= 190
      ? {
          x: Math.round((shelf[0] + shelf[1]) / 2),
          y: cache.y,
          tick: 0,
          active: false,
        }
      : null;
  return {
    p,
    stage,
    cache,
    shortcut,
    day: 0,
    stride: 0,
    landing: 0,
    chain: 0,
    chainTime: 0,
    finisher: false,
    trauma: 0,
    canopy,
    inside: false,
    level,
    ledges,
    climbs,
    clouds,
    bells,
    mobs,
    x: stage === 0 ? 110 : 80,
    y: 0,
    vx: 0,
    vy: 0,
    dir: 1,
    hp: p.health < 0 ? maxHP(p) : Math.max(1, Math.min(p.health, maxHP(p))),
    push: 0,
    combo: 0,
    energy: p.mana,
    ground: true,
    jumps: airJumps(p),
    lastKill: -Infinity,
    unlocked: [] as number[],
    healingDelay: 0,
    coyote: coyoteTicks,
    buffer: 0,
    immune: 0,
    drop: 0,
    t: 0,
    slash: 0,
    rain: null as null | { x: number; y: number; dmg: number; ticks: number },
    dash: 0,
    warnAmmo: 0,
    cool: [0, 0, 0, 0],
    drops: [] as Drop[],
    shots: [] as Shot[],
    shotPool: [] as Shot[],
    freeze: 0,
    rope: false,
  };
}
export type World = ReturnType<typeof create>;
type Mob = World["mobs"][number];
export type Input = {
  move: number;
  jump: boolean;
  attack: boolean;
  up?: boolean;
  down?: boolean;
  skill?: number;
  release?: boolean;
};
export type FX = (
  kind: string,
  x: number,
  y: number,
  text?: string,
  direction?: number,
  force?: number,
) => void;
function clearShots(w: World) {
  for (const b of w.shots) retireShot(w, b);
  w.shots.length = 0;
}
function nextShot(w: World): Shot {
  const b = w.shotPool.pop();
  if (!b)
    return {
      x: 0,
      y: 0,
      v: 0,
      vy: 0,
      dmg: 0,
      hostile: false,
      pierce: false,
      ttl: 0,
      hit: [],
    };
  if (b.hit) b.hit.length = 0;
  else b.hit = [];
  b.style = undefined;
  b.force = undefined;
  b.finisher = undefined;
  b.mastery = undefined;
  return b;
}
function retireShot(w: World, b: Shot) {
  if (b.hit) b.hit.length = 0;
  b.style = undefined;
  b.force = undefined;
  b.finisher = undefined;
  b.mastery = undefined;
  w.shotPool.push(b);
}
// Test whether a point moving from (px, py) to (nx, ny) crosses an
// axis-aligned box centred at (cx, cy) with half-extents (hw, hh).
function sweptHit(
  px: number,
  py: number,
  nx: number,
  ny: number,
  cx: number,
  cy: number,
  hw: number,
  hh: number,
) {
  let near = 0,
    far = 1;
  for (const [origin, delta, min, max] of [
    [px - cx, nx - px, -hw, hw],
    [py - cy, ny - py, -hh, hh],
  ] as const) {
    if (!delta) {
      if (origin < min || origin > max) return false;
    } else {
      const a = (min - origin) / delta,
        b = (max - origin) / delta;
      near = Math.max(near, Math.min(a, b));
      far = Math.min(far, Math.max(a, b));
      if (near > far) return false;
    }
  }
  return true;
}
export function atGate(w: World) {
  if (w.inside) return;
  return openGates(w.stage, w.p.towerFrom).find(
    (g) => Math.abs(g.x - w.x) <= 45 && Math.abs(w.y - (g.y ?? 0)) <= 38,
  );
}
export function atCart(w: World) {
  return (
    !w.inside &&
    isTownStage(w.stage) &&
    w.y < 32 &&
    Math.abs(w.x - cartX(w.stage)) < 45
  );
}
function arrive(w: World, n: number, x: number) {
  const { p, hp, drops, day, energy } = w;
  p.stage = n;
  p.visited = mark(p.visited, n);
  Object.assign(w, create(p), { x, drops, day, energy, immune: 90 });
  w.hp = hp || Math.ceil(maxHP(p) * 0.35);
  w.dir = x > 850 ? -1 : 1;
}
export function basementLock(p: Profile) {
  if (p.level < 20) return "Reach level 20 to descend";
  if (armor(p) < 20) return "Equip 20 armor to descend · " + armor(p) + "/20";
  return "";
}
export function travel(w: World, n: number) {
  if ((n === basement && basementLock(w.p)) || !w.hp || atGate(w)?.to !== n)
    return false;
  const back = gates[n].find((g) => g.to === w.stage)!;
  if (n === tower && w.stage !== basement) w.p.towerFrom = w.stage;
  arrive(w, n, back.x);
  w.y = back.y ?? 0;
  return true;
}
export function ride(w: World, n: number) {
  if (
    !w.hp ||
    !atCart(w) ||
    n === w.stage ||
    !isTownStage(n) ||
    !marked(w.p.visited, n) ||
    w.p.coins < fare
  )
    return false;
  w.p.coins -= fare;
  arrive(w, n, cartX(n));
  return true;
}
export function rescue(w: World) {
  if (!w.hp) arrive(w, 0, 110);
}
function drop(w: World, x: number, y: number, reward: Reward) {
  let floor = 0;
  for (const [l, r, h] of [...w.ledges, ...w.clouds])
    if (x >= l && x <= r && h <= y) floor = Math.max(h, floor);
  w.drops.push({
    ...reward,
    stage: w.stage,
    x,
    y: y + 9,
    vy: 2.1,
    floor,
    landed: false,
  });
}
function reachable(w: World, d: Drop) {
  return (
    d.stage === w.stage &&
    d.landed &&
    Math.abs(w.x - d.x) <= 42 &&
    Math.abs(w.y - d.floor) < 26
  );
}
export function nearby(w: World) {
  return w.drops.filter((d) => reachable(w, d));
}
export function pickup(w: World, fx: FX = () => {}) {
  let coins = 0,
    items = 0,
    last = "",
    full = false;
  w.drops = w.drops.filter((d) => {
    if (!reachable(w, d) || !w.hp) return true;
    if (d.kind === "coins") coins += d.amount;
    else if (d.kind === "material") {
      w.p.materials[d.id]++;
      items++;
      last = materials[d.id];
    } else if (w.p.bag.length < 40) {
      w.p.bag.push(d.item);
      items++;
      last = itemName(d.item);
    } else {
      full = true;
      return true;
    }
    return false;
  });
  w.p.coins += coins;
  const msg = [
    coins ? "+" + coins + " GP" : "",
    last + (items > 1 ? " + " + (items - 1) + " more" : ""),
    full ? "Bag full" : "",
  ]
    .filter(Boolean)
    .join(" · ");
  if (msg) fx("bell", w.x, w.y + 40, msg);
  return coins + items;
}
export const trainerX = 232;
export function school(w: World) {
  return schools[w.stage - schoolStart];
}
export function interaction(w: World) {
  const s = school(w);
  if (!s || w.y > 32) return "";
  if (!w.inside) return Math.abs(w.x - s.door) <= 54 ? "Enter" : "";
  if (w.x < 98) return "Exit";
  return Math.abs(w.x - trainerX) <= 66 ? "Train" : "";
}
export function door(w: World) {
  const action = interaction(w);
  if (action !== "Enter" && action !== "Exit") return;
  w.inside = action === "Enter";
  Object.assign(w, layout(w.stage, w.inside));
  w.x = w.inside ? 60 : school(w).door;
  w.vx = w.vy = w.y = w.dash = w.slash = 0;
  w.ground = true;
  w.dir = 1;
  clearShots(w);
  w.rain = null;
}
export function specialize(w: World, choice: number) {
  if (
    w.p.level < 12 ||
    w.p.job !== w.stage - schoolStart ||
    interaction(w) !== "Train" ||
    (choice !== 0 && choice !== 1)
  )
    return false;
  w.p.masteries[w.p.job] = choice;
  return true;
}
export function train(w: World) {
  if (
    w.p.level < trainingLevel ||
    interaction(w) !== "Train" ||
    w.p.job === w.stage - schoolStart
  )
    return false;
  deliver(w);
  w.p.job = w.stage - schoolStart;
  const p = w.p;
  // A trainer lends a basic class weapon when the hand is empty.
  const old = p.bag[p.gear[0]];
  if (!old || old.weapon !== p.job) {
    const match = p.bag.findIndex(
      (it) => it.slot === 0 && it.weapon === p.job && usable(p, it),
    );
    p.gear[0] = match;
  }
  if (
    p.gear[4] >= 0 &&
    (!usable(p, p.bag[p.gear[4]]) || arms[heldArm(p)][2] === 2)
  )
    p.gear[4] = -1;
  p.gear = p.gear.map((index) =>
    index >= 0 && !usable(p, p.bag[index]) ? -1 : index,
  );
  w.p.skills.fill(0);
  w.cool.fill(0);
  w.hp = Math.min(w.hp, maxHP(w.p));
  w.energy = 100;
  clearShots(w);
  w.rain = null;
  w.dash = w.vx = 0;
  return true;
}
export function gain(w: World, n: number, fx: FX) {
  if (xp(w.p, n)) {
    w.hp = maxHP(w.p);
    fx(
      "portal",
      w.x,
      w.y + 44,
      "Level " + w.p.level + "! Spend points in Build",
    );
  }
}
export function secret(w: World) {
  return (
    w.clouds.length > 0 &&
    w.y >= 298 &&
    w.y < 338 &&
    Math.abs(w.x - 1050) < 26 &&
    !marked(w.p.secrets, w.stage)
  );
}
export const towns = [
  {
    stage: 0,
    kind: 0,
    giver: "Pipkin",
    seller: "Fern",
    banker: "Dew",
    trail: 1,
    targets: [0, 2],
    count: 8,
    name: "Clear the herb path",
  },
  {
    stage: 9,
    kind: 3,
    giver: "Bram",
    seller: "Anvil",
    banker: "Penny",
    trail: 3,
    targets: [4],
    count: 6,
    name: "Boars at the mill",
  },
  {
    stage: 10,
    kind: 1,
    giver: "Sorrel",
    seller: "Ash",
    banker: "Burr",
    trail: 2,
    targets: [0, 1],
    count: 10,
    name: "Blight in the roots",
  },
  {
    stage: 11,
    kind: 5,
    giver: "Ripple",
    seller: "Mist",
    banker: "Finn",
    trail: 5,
    targets: [7, 11],
    count: 8,
    name: "Lights in the reeds",
  },
  {
    stage: 12,
    kind: 2,
    giver: "Suri",
    seller: "Gilt",
    banker: "Pip",
    trail: 4,
    targets: [6, 8],
    count: 8,
    name: "Caravan raiders",
  },
];
// Weapons, local hunt, bank, mayor, apothecary, kitchen, armorer.
const districts = [
  [merchant, elder, 818, 660, 1000, 1150, 1300],
  [312, 805, 600, 1130, 1280, 960, 695],
  [990, 805, 430, 1300, 300, 1150, 692],
  [1160, 805, 655, 310, 990, 1300, 405],
  [1300, 805, 475, 990, 1150, 305, 580],
];
export function residents(stage: number) {
  const i = towns.findIndex((t) => t.stage === stage);
  if (i < 0) return [];
  const t = towns[i],
    v = customs[i];
  const names = [
    t.seller,
    t.giver,
    t.banker,
    v.mayor,
    v.potions,
    v.food,
    v.armor,
  ];
  return (
    ["Weapons", "Keeper", "Bank", "Mayor", "Potions", "Food", "Armor"] as const
  ).map((role, index) => ({
    x: districts[i][index],
    name: names[index],
    title:
      role === "Keeper"
        ? ["Gardener", "Miller", "Climber", "Boatman", "Caravanner"][i]
        : role,
    role,
    kind: [2, 4, 5].includes(index) ? (t.kind + index) % 6 : t.kind,
  }));
}
export function contact(w: World) {
  if (!w.inside && w.y < 32)
    return residents(w.stage).find((r) => Math.abs(w.x - r.x) < 46);
}
export function advanceRelay(w: World, fx: FX = () => {}) {
  const p = w.p,
    stop = relay[p.relay];
  if (
    !stop ||
    contact(w)?.role !== stop.role ||
    w.stage !== towns[stop.town].stage ||
    p.materials[stop.id] < stop.count
  )
    return false;
  p.materials[stop.id] -= stop.count;
  p.relay++;
  if (stop.count) {
    const final = p.relay === relay.length;
    p.coins += final ? 150 : 30;
    gain(w, final ? 600 : 160, fx);
  }
  return true;
}
export function refer(w: World, j: number) {
  if (
    contact(w)?.role !== "Mayor" ||
    w.p.level < trainingLevel ||
    !schools[j] ||
    w.p.letters & (1 << j)
  )
    return false;
  w.p.referral = j;
  return true;
}
export function deliver(w: World) {
  const p = w.p,
    j = p.referral;
  if (
    j < 0 ||
    interaction(w) !== "Train" ||
    w.stage !== schoolStart + j ||
    p.level < trainingLevel ||
    p.letters & (1 << j)
  )
    return false;
  p.letters |= 1 << j;
  p.referral = -1;
  p.coins += 25;
  if (j === 1) p.arrows += 60;
  return true;
}
export function eatSpecial(w: World, i: number) {
  const p = w.p;
  if (!w.hp || !p.specials[i] || w.healingDelay) return false;
  p.specials[i]--;
  p.dish = i;
  p.dishTicks = 5 * 60 * 60;
  w.hp = Math.min(w.hp, maxHP(p));
  if (w.stage === basement) w.healingDelay = 300;
  return true;
}
export function eat(w: World, i: number) {
  if (w.healingDelay || !w.p.meals[i] || !w.hp || w.hp >= maxHP(w.p))
    return false;
  w.p.meals[i]--;
  if (w.stage === basement) w.healingDelay = 300;
  w.hp = Math.min(maxHP(w.p), w.hp + Math.ceil(maxHP(w.p) * 0.25));
  return true;
}
export function contract(w: World, i: number, fx: FX = () => {}) {
  const t = towns[i],
    p = w.p;
  if (!t || t.stage !== w.stage || contact(w)?.role !== "Keeper") return false;
  if (p.contracts[i] === -1) {
    p.contracts[i] = 0;
    return true;
  }
  if (p.contracts[i] !== t.count || p.bag.length >= 40) return false;
  p.contracts[i]++;
  add(p, {
    slot: [2, 1, 2, 3, 3][i],
    design: rewards[i],
    tier: 2,
    power: i ? 6 : 4,
    perk: [0, 1, 2, 3, 1][i],
    minLevel: i ? 3 : 1,
  });
  gain(w, i ? 350 : 120, fx);
  return true;
}
export function claim(w: World, i: number, fx: FX) {
  const p = w.p;
  if (i !== 2 || p.bosses !== 3 || p.quests & 4 || p.bag.length >= 40) return;
  p.quests |= 4;
  add(p, {
    slot: 0,
    form: "shortsword",
    tier: 3,
    power: 18,
    perk: 1,
    minLevel: 12,
  });
  gain(w, 500, fx);
}
export function summit(w: World) {
  return (
    w.stage === tower && w.y >= 680 && Math.abs(w.x - 370) < 43 && !w.p.rang
  );
}
export function ring(w: World, fx: FX = () => {}) {
  if (!summit(w) || w.bells.filter((b) => b.taken).length < 6) return false;
  w.p.rang = true;
  drop(w, 355, 720, { kind: "gear", item: loot(w.p, 14, true) });
  fx("nova", w.x, w.y + 42, "Dawn chorus! Permanent +20% XP");
  return true;
}
export function drink(w: World, fx: FX = () => {}) {
  if (w.healingDelay || !w.hp || w.hp >= maxHP(w.p) || !w.p.potions)
    return false;
  w.p.potions--;
  if (w.stage === basement) w.healingDelay = 300;
  if (w.p.level < 20) w.p.boostedKills = 50;
  const n = Math.min(Math.ceil(maxHP(w.p) * 0.4), maxHP(w.p) - w.hp);
  w.hp += n;
  fx("bell", w.x, w.y + 38, "+" + n + " HP");
  return true;
}
export function drinkMana(w: World, fx: FX = () => {}) {
  if (w.healingDelay || !w.hp || w.energy >= 100 || !w.p.manaPotions)
    return false;
  w.p.manaPotions--;
  if (w.stage === basement) w.healingDelay = 300;
  const amount = Math.min(50, 100 - w.energy);
  w.energy += amount;
  fx("bell", w.x, w.y + 46, "+" + Math.ceil(amount) + " MP");
  return true;
}
// Slimes slide, boars charge, and bosses barely budge.
const recoil = [
  1.4, 0.8, 0.35, 1.2, 0.48, 0, 0.65, 1, 0.55, 0, 0.15, 0.8, 0.06, 0.06, 0,
];
const impact = [2, 2, 2, 2.2, 5.8, 3.8, 3, 2, 4, 3, 5, 2.6, 6, 5, 6];
export function sheltered(w: World) {
  return edges.has(w.stage) && (w.x <= 135 || w.x >= end - 95);
}
function hurt(w: World, dmg: number, x: number, fx: FX, force = 3) {
  if (w.immune || !w.hp || sheltered(w)) return;
  w.p.rest = 300;
  const block = w.p.bag[w.p.gear[4]]?.form === "shield";
  dmg = Math.max(
    1,
    Math.round((dmg * (block ? 0.8 : 1) * 100) / (100 + armor(w.p))),
  );
  w.hp = Math.max(0, w.hp - dmg);
  w.immune = 65;
  w.rope = false;
  w.push = (Math.sign(w.x - x) || -w.dir) * force * (block ? 0.55 : 1);
  w.vy = 3;
  w.chain = w.chainTime = 0;
  impactPause(w, 3);
  fx("hurt", w.x, w.y + 36, "−" + dmg, Math.sign(w.x - x) || -w.dir, 3);
}
function impactPause(w: World, weight: number) {
  w.freeze = Math.max(w.freeze, weight);
  // Trauma builds on each hit and decays by one per second. Light hits add
  // little; finishers and damage taken reach about half a unit.
  w.trauma = Math.min(1, w.trauma + 0.12 + weight * 0.12);
}
function hit(
  w: World,
  m: Mob,
  d: number,
  fx: FX,
  dir = Math.sign(m.x - w.x) || w.dir,
  finisher = false,
  projectile = false,
  stagger = false,
) {
  if (!m.hp || !w.hp) return;
  const p = w.p,
    crit =
      random(p) <
      0.06 +
        0.006 * stat(p, 4) +
        (p.bag[p.gear[3]]?.design ? 0 : 0.01 * power(p, 3));
  const amount = Math.ceil(
    d *
      (finisher ? 1.4 : 1) *
      (crit ? 1.65 + 0.015 * stat(p, 3) : 1) *
      (m.kind === 2 && w.x < m.x ? 0.55 : 1),
  );
  m.hp = Math.max(0, m.hp - amount);
  m.flash = 6;
  p.rest = 300;
  const arm = heldArm(p);
  m.push =
    dir *
    recoil[m.kind] *
    (finisher ? 1.6 : 1) *
    (arm === "club" ? 4 : arm === "axe" || arm === "crossbow" ? 3 : 2);

  if (perk(p, 1))
    w.hp = Math.min(
      maxHP(p),
      w.hp + Math.ceil(Math.min(amount, maxHP(p) / 2) * 0.06),
    );
  const weight = finisher
    ? 4
    : crit
      ? 3
      : projectile
        ? 1
        : ["axe", "club", "spear"].includes(arm)
          ? 3
          : 2;
  if ((finisher || stagger) && !m.boss && m.kind !== 5 && m.kind !== 9)
    m.stun = Math.max(m.stun, finisher ? 18 : 12);
  impactPause(w, weight);
  fx(
    "hit",
    m.x,
    m.y + 25,
    String(amount) + (crit ? "!" : "") + (finisher ? " ★" : ""),
    dir,
    weight,
  );
  if (m.hp) return;
  m.respawn = m.boss ? 1800 : 390;
  p.kills++;
  if (++p.guideKills[m.kind] === guideGoal(m.kind)) w.unlocked.push(m.kind);
  if (
    w.level >= 11 &&
    p.level >= 11 &&
    p.kits[p.job] >= kitSize &&
    p.kits[p.job] < trialGoal &&
    fullKit(p)
  ) {
    if (++p.kits[p.job] === trialGoal)
      fx("bell", w.x, w.y + 35, "Return to " + schools[p.job].teacher);
  }
  towns.forEach((t, i) => {
    if (
      t.trail === w.stage &&
      t.targets.includes(m.kind) &&
      p.contracts[i] >= 0 &&
      p.contracts[i] < t.count
    ) {
      if (++p.contracts[i] === t.count)
        fx(
          "bell",
          w.x,
          w.y + 45,
          "Return to " + t.giver + " in " + areas[t.stage],
        );
    }
  });
  if (m.kind === 14) {
    drop(w, m.x, m.y, {
      kind: "gear",
      item: {
        design: "toll",
        slot: 3,
        power: 24,
        tier: 3,
        minLevel: 20,
        perk: 1,
      },
    });
    drop(w, m.x - 23, m.y, {
      kind: "coins",
      amount: 500 * (perk(p, 3) ? 2 : 1),
    });
    fx("poof", m.x, m.y + 47, "The crossing is paid.");
    return;
  }
  if (m.boss) p.bosses |= 1 << (m.kind - 12);
  const coins =
    (w.level + 3) * (m.boss ? 10 : m.elite ? 3 : 1) * (perk(p, 3) ? 2 : 1);
  const guaranteed = m.boss || m.elite;
  if (guaranteed || random(p) < 0.4)
    drop(w, m.x, m.y, { kind: "material", id: harvest(m.kind, w.stage) });
  if (guaranteed || random(p) < 0.32)
    drop(w, m.x - 23, m.y, { kind: "coins", amount: coins });
  const streak = w.t - w.lastKill <= 300 && w.hp * 4 >= maxHP(p) * 3;
  w.lastKill = w.t;
  const chainBonus = streak
    ? Math.min(0.25, bonusAttack(p) / (12 * p.level))
    : 0;
  const potionBonus = p.boostedKills ? 0.3 : 0;
  if (p.boostedKills) p.boostedKills--;
  const reward = Math.round(
    (12 + w.level * 5) *
      (m.boss ? 6 : m.elite ? 2 : 1) *
      (p.rang ? 1.2 : 1) *
      (1 + chainBonus + potionBonus),
  );
  fx("poof", m.x, m.y + 49, "+" + reward + (chainBonus ? " XP ★" : " XP"));
  if (guaranteed || random(p) < 0.12)
    drop(w, m.x + 23, m.y, {
      kind: "gear",
      item: loot(p, w.level, guaranteed, m.kind, w.stage),
    });
  gain(w, reward, fx);
}
export function arrowCost(p: Profile, s: number) {
  if (p.job !== 1) return 0;
  if (s === 3) return 5;
  if (s === 2) return 3;
  return s === 0 && ["bow", "crossbow"].includes(heldArm(p)) ? 1 : 0;
}
export function fletch(p: Profile, id: number) {
  if (!p.materials[id] || p.arrows > 1e12 - 30) return false;
  p.materials[id]--;
  p.arrows += 30;
  return true;
}
function cast(w: World, s: number, fx: FX) {
  const p = w.p,
    j = p.job,
    rank = p.skills[s - 1] ?? 0;
  const key = heldArm(p);
  const ranged =
    s === 2
      ? j === 1 || j === 2
      : s === 0 && ["bow", "crossbow", "staff", "wand", "kunai"].includes(key);
  const mastery = specialty(p) === key ? key : undefined;
  const heavy =
    key === "crossbow" || key === "axe" || key === "staff" || key === "spear";
  const tempo = heavy
    ? 1.2
    : key === "wand" || key === "dagger" || key === "stick"
      ? 0.88
      : 1;
  const cost = [0, 12, 20, 35][s];
  if (j === traveler && s !== 0) return;
  if (w.cool[s] || w.energy < cost) return;
  const ammo = arrowCost(p, s);
  if (ammo > p.arrows) {
    if (w.t >= w.warnAmmo) {
      fx(
        "empty",
        w.x,
        w.y + 35,
        "Need " + ammo + " arrows · Fletch in Bag or visit Weapons",
      );
      w.warnAmmo = w.t + 120;
    }
    return;
  }
  p.arrows -= ammo;
  w.cool[s] = [
    Math.round(([24, 21, 28, 14, 24][j] * tempo) / (1 + 0.012 * stat(p, 2))),
    85 - rank * 4,
    80,
    150,
  ][s];
  w.energy -= cost;
  const targets = w.mobs
    .filter((m) => m.hp && Math.abs(m.y - w.y) < 60)
    .sort((a, b) => Math.abs(w.x - a.x) - Math.abs(w.x - b.x));
  const foe = targets[0];
  if (s === 1) {
    if (j === 2) w.x += w.dir * 90;
    else {
      w.dash = j === 0 ? 12 : 9;
      w.vx = (j === 1 ? -1 : 1) * w.dir * 8;
      w.vy = j === 1 ? 5 : 1;
    }
    w.immune = Math.max(w.immune, 18);
    w.rope = false;
    fx("jump", w.x, w.y);
    if (j !== 0) return;
  }
  if (
    foe &&
    Math.abs(w.x - foe.x) < (ranged ? 235 : key === "spear" ? 100 : 70)
  )
    w.dir = Math.sign(foe.x - w.x) || w.dir;
  let d =
    attack(p) *
    (mastery === "spear" && s === 0
      ? 1.25
      : mastery === "staff" && s === 2
        ? 1.5
        : 1) *
    (s === 0 && heavy ? 1.3 : 1) *
    [1.15, 0.95, 1.25, 0.78, 1][j] *
    [1, 1.6, 2.2, 3][s] *
    (1 + rank * 0.12);
  w.slash = 12;
  // A rhythm of three basic attacks, interrupted by damage or a long pause.
  w.finisher = false;
  if (s === 0) {
    w.combo = w.chain;
    w.chain = (w.chain + 1) % 3;
    w.chainTime = 65;
    w.finisher = w.combo === 2;
  } else w.combo = 0;
  if (w.finisher && mastery === "dagger") d *= 2 / 1.4;
  fx(s === 3 ? "nova" : "slash", w.x, w.y + 16);
  if (s === 3 && j === 1) {
    w.rain = { x: w.x, y: w.y, dmg: d, ticks: 17 };
    return;
  }
  if (ranged) {
    const aim = foe
      ? Math.max(
          -1.8,
          Math.min(
            1.8,
            ((foe.y - w.y) * 6) / Math.max(20, Math.abs(w.x - foe.x)),
          ),
        )
      : 0;
    for (const a of j === 1 && s === 2 ? [-0.65, 0, 0.65] : [0]) {
      const b = nextShot(w);
      b.x = w.x;
      b.y = w.y + 17;
      b.style =
        j === 2
          ? s === 2
            ? "fire"
            : "magic"
          : j === 3
            ? "kunai"
            : key === "crossbow"
              ? "bolt"
              : "arrow";
      b.v = w.dir * (key === "crossbow" ? 8 : 6);
      b.vy = aim + a;
      b.dmg = d * (j === 1 && s === 2 ? 0.6 : 1);
      b.hostile = false;
      b.finisher = w.finisher;
      b.mastery = s === 0 ? mastery : undefined;
      b.pierce =
        (j === 2 && s === 2) ||
        key === "crossbow" ||
        mastery === "kunai" ||
        (mastery === "bow" && w.finisher);
      b.ttl =
        key === "kunai"
          ? mastery === "kunai"
            ? 58
            : 29
          : key === "crossbow"
            ? 36
            : 44;
      w.shots.push(b);
    }
    return;
  }
  if (j === 3 && s === 2 && foe && Math.abs(w.x - foe.x) < 150) {
    w.x = foe.x + 12;
    w.dir = -1;
    w.immune = 20;
  }
  let healed = false;
  const box = w.cache;
  if (
    box &&
    Math.abs(box.y - w.y) < (s === 3 ? 115 : 46) &&
    (s === 3
      ? Math.abs(box.x - w.x) < 137
      : (box.x - w.x) * w.dir >= -16 &&
        (box.x - w.x) * w.dir < (s ? 98 : key === "spear" ? 100 : 52))
  )
    smash(w, fx);
  for (const m of w.mobs) {
    const dx = (m.x - w.x) * w.dir;
    if (!m.hp || m.y < 0 || Math.abs(w.y - m.y) > (s === 3 ? 120 : 55))
      continue;
    if (
      s === 3
        ? Math.abs(dx) < (j === 1 ? 200 : 137)
        : dx >= -15 &&
          dx <
            (s
              ? 98
              : key === "spear"
                ? mastery === "spear"
                  ? 135
                  : 100
                : j === 0
                  ? 62
                  : 48)
    ) {
      if (m.kind !== 14 && ((j === 0 && s === 2) || (j === 2 && s === 3)))
        m.stun = m.boss ? 20 : 75;
      hit(w, m, d, fx, undefined, w.finisher);
      if (!healed && w.finisher && mastery === "sword") {
        w.hp = Math.min(maxHP(p), w.hp + Math.ceil(maxHP(p) * 0.06));
        healed = true;
      }
    }
  }
}
// The impact point is locked for the whole warning, even when the player leaves range.
export const warningTicks = 60,
  strikeEnd = 90;
function ambush(m: Mob, w: World) {
  const spider = m.kind === 5;
  if (!m.phase) {
    if (Math.abs(w.x - m.x) > 175 || w.y > 122) return false;
    m.phase = 1;
    m.origin = m.x;
    m.target = spider ? m.x : Math.max(150, Math.min(end - 45, w.x));
  } else m.phase++;
  const f = m.phase;
  if (spider) {
    if (f <= 60) m.y = 100 + Math.sin(f * 0.55) * 4;
    else if (f <= 78) m.y = 100 * (1 - ((f - 60) / 18) ** 2);
    else if (f <= 115) m.y = 0;
    else m.y = (100 * (1 - Math.cos((Math.PI * (f - 115)) / 45))) / 2;
  } else {
    if (f <= 20) m.y = -f * 1.2;
    else if (f <= 60) {
      m.y = -24;
      m.x = m.origin + ((m.target - m.origin) * (f - 20)) / 40;
    } else if (f <= 72) m.y = -24 + 2 * (f - 60);
    else m.y = 0;
  }
  if (f >= 160) m.phase = 0;
  return f > warningTicks && f <= strikeEnd;
}
export const wispPeriod = 105,
  wispWindup = 30,
  wispSpeed = 1.75;
// Launch from the muzzle toward the target centre at a fixed total speed.
// Scaling only the vertical component made steep shots arbitrarily fast.
function aimedShot(
  dx: number,
  dy: number,
  speed: number,
  fire: (v: number, vy: number) => void,
) {
  const distance = Math.hypot(dx, dy);
  if (distance > 0) fire((speed * dx) / distance, (speed * dy) / distance);
}
// Lock both the lanes and the timing when the oar rises, even if the
// Ferryman crosses half health during a windup. Art reads this same attack.
export function undertow(m: Mob) {
  const wave = m.phase % 2 === 1;
  const fierce = m.phase > 2;
  return {
    wave,
    windup: fierce ? 36 : 52,
    lanes: wave ? [] : fierce ? [-132, 0, 132] : [0],
    radius: fierce ? 42 : 52,
  };
}
// Snapshot for the HUD boss bar. The warning uses the same locked timers as
// the canvas telegraph so the bar never promises a dodge that has already hit.
export function bossStatus(w: World) {
  const m = w.mobs.find((m) => m.boss && m.hp > 0);
  if (!m) return null;
  let warning = "";
  if (m.storm) {
    if (m.kind === 14) {
      const u = undertow(m);
      if (m.storm < u.windup)
        warning = u.wave ? "Jump the flood" : "Move clear of the lanes";
    } else if (m.storm < 62)
      warning =
        m.kind === 12
          ? "Jump the marked spores"
          : "Step between the lightning lanes";
  }
  return {
    kind: m.kind,
    name: beasts[m.kind],
    hp: m.hp,
    max: m.life,
    phase: m.hp <= m.life / 2 ? 2 : 1,
    warning,
  };
}
function ferryman(w: World, m: Mob, fx: FX) {
  const d = w.x - m.x;
  if (m.hp === m.life && !m.t && Math.abs(d) > 340 && !m.phase) return;
  m.t++;
  m.facing = Math.sign(d) || m.facing;
  const fierce = m.hp <= m.life / 2;
  if (!m.storm) {
    if (Math.abs(d) > 35) m.x += m.facing * (fierce ? 3 : 2);
    if (m.t < (fierce ? 30 : 54)) return;
    m.target = w.x;
    m.phase = (m.phase % 2 ? 2 : 1) + (fierce ? 2 : 0);
    m.storm = 1;
    return;
  }
  const { wave, windup, lanes, radius } = undertow(m);
  m.storm++;
  if (m.storm === windup) {
    if (
      wave
        ? w.y < 55
        : lanes.some((offset) => Math.abs(w.x - m.target - offset) < radius)
    )
      hurt(w, m.phase > 2 ? 195 : 155, m.x, fx, 6);
    fx("bell", m.x, m.y + 30);
  }
  if (m.storm >= windup + 18) {
    m.t = 0;
    m.storm = 0;
  }
}
function enemy(w: World, m: Mob, fx: FX) {
  if (!m.hp) {
    if (m.kind === 14) return;
    if (!--m.respawn)
      Object.assign(m, {
        x: m.home,
        facing: -1,
        hp: m.life,
        y: m.kind === 5 ? 100 : m.floor,
        vy: 0,
        phase: 0,
        storm: 0,
        aim: null,
        push: 0,
        t: 0,
        stun: 0,
        flash: 0,
      });
    return;
  }
  if (m.flash) m.flash--;
  if (Math.abs(m.push) > 0.05) {
    m.x = Math.max(150, Math.min(end - 10, m.x + m.push));
    m.push *= 0.82;
  } else m.push = 0;

  if (m.patrol)
    m.x = Math.max(m.home - m.patrol, Math.min(m.home + m.patrol, m.x));
  if (m.kind === 14) return ferryman(w, m, fx);
  if (m.stun) {
    m.aim = null;
    m.stun--;
    return;
  }
  const d = w.x - m.x,
    k = m.kind,
    dir = Math.sign(d) || m.facing,
    t = ++m.t,
    cycle = t % 120;
  const dmg = 5 + Math.round(w.level * 1.7) + (m.boss ? 8 : m.elite ? 3 : 0);
  const fire = (v: number, vy: number) => {
    const b = nextShot(w);
    b.x = m.x;
    b.y = m.y + 16;
    b.v = v;
    b.vy = vy;
    b.hostile = true;
    b.force = impact[k];
    b.dmg = dmg;
    b.pierce = false;
    b.ttl = 105;
    w.shots.push(b);
  };
  // Keep a committed attack facing its target. A small dead zone prevents
  // oscillation when a pursuing creature overlaps the player.
  const charging = k === 4 && cycle >= 70 && cycle < 99;
  if (!charging && (Math.abs(d) > 2 || (k === 4 && cycle === 69)))
    m.facing = dir;
  const before = m.x;
  // Phase two selects a fixed lane. The warning remains visible through
  // stun, and the attack has a single damage frame before recovery.
  if (m.boss && m.hp <= m.life / 2) {
    if (!m.storm && Math.abs(d) < 245) {
      m.storm = 1;
      m.target = w.x;
    } else if (m.storm) {
      m.storm++;
      if (m.storm === 62) {
        const dist = Math.abs(m.target - w.x);
        if (
          k === 12
            ? dist < 88 && w.y < 40
            : dist < 24 || Math.abs(dist - 78) < 24
        )
          hurt(w, dmg, m.target, fx, impact[k]);
      }
      if (m.storm >= 185) m.storm = 0;
    }
  }
  let dangerous = true;
  if (k === 7) {
    const beat = t % wispPeriod;
    if (!m.aim && Math.abs(d) < 220)
      m.y = m.floor + 40 + Math.sin(t * 0.06) * 23;
    const dy = w.y + 18 - (m.y + 16);
    if (Math.abs(dy) > 110 || Math.hypot(d, dy) > 180) m.aim = null;
    else if (beat === wispPeriod - wispWindup) m.aim = { x: w.x, y: w.y + 18 };
    if (m.aim) {
      const dx = m.aim.x - m.x;
      m.facing = Math.sign(dx) || m.facing;
      if (beat === 0) {
        aimedShot(dx, m.aim.y - m.y - 16, wispSpeed, fire);
        m.aim = null;
      }
    }
  } else if (k === 5 || k === 9) dangerous = ambush(m, w);
  else if (Math.abs(d) < 220) {
    switch (k) {
      case 0:
      case 12:
        if (m.y === m.floor && t % 60 === 0) m.vy = m.boss ? 4.8 : 2.9;
        if (m.y > m.floor) m.x += dir * 1.3;
        if (m.boss && cycle === 0) {
          fire(-2, 0);
          fire(2, 0);
        }
        break;
      case 1:
        if (!cycle) for (const v of [-1, 0, 1]) fire(v, 1);
        break;
      case 2:
        m.x += dir * 0.36;
        break;
      case 3:
        m.y = m.floor + 38 + 30 * Math.sin(t * 0.065);
        m.x += dir * 1.25;
        break;
      case 4:
        if (charging) m.x += m.facing * 4;
        break;
      case 6:
        m.x += (m.home + Math.sin(t * 0.04) * 82 - m.x) * 0.12;
        break;
      case 13:
        m.y = m.floor + 40 + Math.sin(t * 0.06) * 23;
        if (t % 52 === 0) {
          aimedShot(d, w.y + 2 - m.y, 2, fire);
          fire(dir * 2, 1);
          fire(dir * 2, -1);
        }
        break;
      case 8:
        if (Math.abs(d) < 73) {
          if (m.y === m.floor && t % 42 === 0) m.vy = 3;
          m.x += dir * 1.7;
        }
        break;
      case 10:
        m.x += dir * 0.52;
        if (cycle === 80) {
          fire(3, 0);
          fire(-3, 0);
        }
        break;
      case 11:
        if (!cycle)
          for (const a of w.mobs)
            if (a.hp && Math.abs(a.x - m.x) < 155)
              a.hp = Math.min(a.life, a.hp + 14);
        break;
    }
  }

  if (k === 0 || k === 8 || k === 12) {
    m.y = Math.max(m.floor, m.y + m.vy);

    m.vy = Math.max(-6, m.vy - 0.21);
  }
  if (m.patrol)
    m.x = Math.max(m.home - m.patrol, Math.min(m.home + m.patrol, m.x));
  m.x = Math.min(
    edges.has(w.stage) ? end - 123 : end - 10,
    Math.max(edges.has(w.stage) ? 165 : 150, m.x),
  );
  // Patrols and tunnelling can take a creature away from the player.
  // Measure after clamping and exclude external knockback.
  if ((k === 6 || k === 9) && Math.abs(m.x - before) > 0.01)
    m.facing = Math.sign(m.x - before);
  if (
    dangerous &&
    m.y >= 0 &&
    !m.flash &&
    Math.abs(m.x - w.x) < (m.boss ? 31 : 18) &&
    Math.abs(w.y - m.y) < (m.boss ? 37 : 24)
  )
    hurt(w, dmg, m.x, fx, impact[k]);
}
function smash(w: World, fx: FX) {
  const box = w.cache;
  if (!box || box.open) return;
  box.open = true;
  w.p.crates = mark(w.p.crates, w.stage);
  if (random(w.p) >= 0.7) {
    fx("poof", box.x, box.y + 14, "Empty");
    return;
  }
  if (random(w.p) < 0.5)
    drop(w, box.x, box.y, { kind: "coins", amount: 12 + w.level * 3 });
  else
    drop(w, box.x + 23, box.y, {
      kind: "gear",
      item: loot(w.p, w.level, true, -1, w.stage),
    });
  fx("poof", box.x, box.y + 14, "Cache!");
}
export const technique = [
  "Break seal",
  "Shoot latch",
  "Rune lift",
  "Wall kick",
];
export function atShortcut(w: World) {
  const a = w.shortcut;
  return (
    !!a &&
    !a.tick &&
    !a.active &&
    w.p.job !== traveler &&
    w.ground &&
    w.y === 0 &&
    Math.abs(w.x - a.x) < 40
  );
}
export function takeShortcut(w: World, fx: FX = () => {}) {
  const a = w.shortcut;
  if (!a || !atShortcut(w) || !w.hp) return false;
  const job = w.p.job;
  if (job === 1 && !w.p.arrows) {
    fx("empty", w.x, w.y, "Need an arrow · Fletch in Bag");
    return false;
  }
  if (job === 1) {
    w.p.arrows--;
    w.slash = 12;
    w.finisher = false;
  }
  a.active = true;
  w.push = w.vx = w.vy = w.dash = 0;
  if (job !== 1) w.slash = 0;
  w.rope = false;
  fx(job === 0 ? "hit" : job === 1 ? "slash" : "portal", a.x, 25);
  if (job === 1) {
    w.climbs.push({ x: a.x, base: 0, top: a.y, rope: true });
    w.x = a.x;
    fx("empty", w.x, 40, "Rope lowered · Hold up to climb");
  } else {
    a.tick = 1;
    w.immune = Math.max(w.immune, 60);
    w.ground = false;
  }
  return true;
}
function rideShortcut(w: World, fx: FX) {
  const a = w.shortcut!;
  const u = a.tick / 45;
  const job = w.p.job;
  const t = job === 0 ? 1 - (1 - u) ** 2 : job === 2 ? u * u * (3 - 2 * u) : u;
  w.x = a.x + (job === 3 ? Math.sin(u * 4 * Math.PI) * 28 : 0);
  w.y =
    a.y * t +
    (job === 0
      ? Math.sin(u * Math.PI) * 34
      : job === 3
        ? Math.abs(Math.sin(u * 4 * Math.PI)) * 10
        : 0);
  if (job === 3 && a.tick % 11 === 1) {
    w.dir = Math.cos(u * 4 * Math.PI) > 0 ? 1 : -1;
    fx("jump", w.x, w.y);
  }
  if (++a.tick > 45) {
    w.y = a.y;
    w.x = a.x;
    w.landing = 9;
    w.ground = true;
    w.coyote = coyoteTicks;
    w.jumps = airJumps(w.p);
    a.tick = 0;
    a.active = false;
    fx("land", w.x, w.y + 2);
  }
}
export function step(w: World, i: Input, fx: FX = () => {}) {
  w.unlocked.length = 0;
  if (!w.hp) return;
  const p = w.p;
  w.t++;
  w.day++;
  if (w.trauma) w.trauma = Math.max(0, w.trauma - 1 / 60);
  if (w.healingDelay) w.healingDelay--;
  if (p.dishTicks && !--p.dishTicks) {
    p.dish = -1;
    w.hp = Math.min(w.hp, maxHP(p));
  }
  if (w.landing) w.landing--;
  if (w.chainTime && !--w.chainTime) w.chain = 0;
  if (p.rest > 0) p.rest--;
  else if (w.t % 30 === 0 && w.hp < maxHP(p))
    w.hp = Math.min(maxHP(p), w.hp + Math.ceil(maxHP(p) * 0.025));

  for (const d of w.drops)
    if (!d.landed && d.stage === w.stage) {
      d.y += d.vy;
      d.vy -= 0.19;
      if (d.y <= d.floor + 6) {
        d.y = d.floor + 6;
        d.landed = true;
      }
    }
  if (w.energy < 100)
    w.energy = Math.min(100, w.energy + manaPerSecond(p) / 60);
  if (w.immune) w.immune--;
  if (w.slash) w.slash--;
  if (w.drop) w.drop--;
  w.cool.forEach((n, k) => {
    if (n) w.cool[k]--;
  });
  const riding = !!w.shortcut?.tick;
  if (riding) rideShortcut(w, fx);
  if (!riding) {
    // Only widen the grip where the player is standing on an endpoint.
    let ladder: World["climbs"][number] | undefined;
    if (w.rope || i.up || i.down) {
      let distance = Infinity;
      for (const a of w.climbs) {
        if (
          w.y < a.base ||
          w.y > a.top ||
          !(w.rope || (i.up && w.y < a.top) || (i.down && w.y > a.base))
        )
          continue;
        const dx = Math.abs(w.x - a.x);
        const end = w.ground && (w.y === a.top || w.y === a.base);
        if (dx < distance && dx < (end ? 32 : 13)) {
          distance = dx;
          ladder = a;
        }
      }
    }
    if (ladder && (i.up || i.down)) w.rope = true;
    if (!ladder || i.move || i.jump) w.rope = false;
    if (i.move && !w.dash) w.dir = i.move;
    if (i.jump && i.down && w.ground && w.y) {
      w.drop = 10;
      w.coyote = w.buffer = 0;
    } else if (i.jump) w.buffer = 7;
    if (w.buffer && (w.coyote || w.jumps)) {
      if (!w.coyote) w.jumps--;
      w.vy = 6.15;
      w.buffer = w.coyote = 0;
      fx("jump", w.x, w.y);
    }
    if (i.release && w.vy > 4.25) w.vy = 4.25;
    if (w.buffer) w.buffer--;
    if (w.coyote) w.coyote--;
    const speed =
      2.4 +
      Math.min(1.3, stat(p, 2) * 0.025 + power(p, 2) * 0.04) +
      (perk(p, 2) ? 0.4 : 0);
    if (w.dash) w.dash--;
    else w.vx += (i.move * speed - w.vx) * (w.ground ? 0.46 : 0.26);
    if (w.ground) w.stride += Math.abs(w.vx) * 0.14;
    w.x += w.vx + w.push;
    w.push = Math.abs(w.push) > 0.05 ? w.push * 0.82 : 0;
    w.ground = false;
    if (w.rope && ladder) {
      w.vx = w.vy = 0;
      w.x = ladder.x;
      w.y = Math.min(
        ladder.top,
        Math.max(ladder.base, w.y + (i.up ? 2 : i.down ? -2 : 0)),
      );
      if (w.y === ladder.base || w.y === ladder.top) w.rope = false;
    }
    if (!w.rope) {
      // Keep the original ascent and jump height. Ease into the descent.
      const gravity =
        w.vy <= 0 && w.vy > -0.82 ? 0.135 : w.vy < 0 ? 0.248 : 0.21;
      w.vy = Math.max(-8.5, w.vy - gravity);
      for (const [l, r, y] of [...w.ledges, ...w.clouds]) {
        if (
          w.x >= l - 4 &&
          w.x <= r + 4 &&
          (!y || !w.drop) &&
          w.vy <= 0 &&
          w.y >= y &&
          w.y + w.vy <= y
        ) {
          if (w.vy < -3) {
            w.landing = 9;
            fx("land", w.x, y + 2, undefined, 0, Math.abs(w.vy));
          }
          w.vy = 0;
          w.y = y;
          w.ground = true;
          w.coyote = coyoteTicks;
          w.jumps = airJumps(p);
        }
      }
      w.y += w.vy;
    }
    if (i.skill) cast(w, i.skill, fx);
    else if (i.attack) cast(w, 0, fx);
  }
  w.x = Math.max(
    20,
    Math.min(w.inside ? 340 : w.stage === tower ? 455 : end + 32, w.x),
  );
  w.bells.forEach((b, k) => {
    if (!b.taken && Math.abs(b.x - w.x) < 20 && Math.abs(b.y - w.y - 15) < 24) {
      b.taken = true;
      p.chimes |= 1 << k;
      w.hp = Math.min(maxHP(p), w.hp + 22);
      fx("bell", b.x, b.y, "Bell!");
      gain(w, 12 + w.level * 2, fx);
    }
  });
  if (secret(w)) {
    p.secrets = mark(p.secrets, w.stage);
    drop(w, 1040, 298, { kind: "coins", amount: 75 });
    drop(w, 1060, 298, {
      kind: "gear",
      item: loot(p, w.level + 5, true, -1, w.stage),
    });
    fx("portal", w.x, w.y + 32, "Cache opened");
    gain(w, 100, fx);
  }
  const rain = w.rain;
  if (rain && !--rain.ticks) {
    for (const m of w.mobs)
      if (
        m.hp &&
        m.y >= 0 &&
        Math.abs(rain.x - m.x) < 200 &&
        Math.abs(rain.y - m.y) < 120
      )
        hit(w, m, rain.dmg, fx, Math.sign(m.x - rain.x));
    if (
      w.cache &&
      Math.abs(rain.x - w.cache.x) < 200 &&
      Math.abs(rain.y - w.cache.y) < 120
    )
      smash(w, fx);
    w.rain = null;
  }
  for (const m of w.mobs) enemy(w, m, fx);
  const shots = w.shots;
  let kept = 0;
  for (let i = 0; i < shots.length; i++) {
    const b = shots[i];
    const px = b.x,
      py = b.y;
    b.x += b.v;
    b.y += b.vy;
    let alive = true;
    if (b.hostile) {
      if (sweptHit(px, py, b.x, b.y, w.x, w.y + 18, 14, 21)) {
        hurt(w, b.dmg, w.x - Math.sign(b.v), fx, b.force);
        alive = false;
      }
    } else {
      if (
        w.cache &&
        !w.cache.open &&
        sweptHit(px, py, b.x, b.y, w.cache.x, w.cache.y + 12, 16, 16)
      ) {
        smash(w, fx);
        if (!b.pierce) alive = false;
      }
      if (alive)
        for (const m of w.mobs) {
          if (
            m.hp &&
            m.y >= 0 &&
            !b.hit.includes(m.home) &&
            sweptHit(px, py, b.x, b.y, m.x, m.y + 14, 18, m.boss ? 32 : 19)
          ) {
            hit(
              w,
              m,
              b.dmg,
              fx,
              Math.sign(b.v),
              b.finisher,
              true,
              b.mastery === "crossbow",
            );
            if (b.mastery === "wand") w.energy = Math.min(100, w.energy + 6);
            if (!b.hit.length && b.mastery === "bow" && b.finisher)
              w.p.arrows = Math.min(1e12, w.p.arrows + 1);
            b.hit.push(m.home);
            if (!b.pierce) {
              alive = false;
              break;
            }
          }
        }
    }
    if (alive && --b.ttl > 0) shots[kept++] = b;
    else retireShot(w, b);
  }
  shots.length = kept;
  // Resolve damage and spending first. Health takes priority during the
  // shared basement cooldown. Never spend supplies while resting in town.
  if (w.hp && w.level > 0 && !w.healingDelay) {
    if (p.autoHealth && w.hp * 100 <= p.autoHealth * maxHP(p)) drink(w, fx);
    if (p.autoMana && w.energy <= p.autoMana) drinkMana(w, fx);
  }
}

export const postX = 570;
export function inspectPost(w: World) {
  if (w.ground && w.y === 0 && Math.abs(w.x - postX) < 44)
    return landings[w.stage];
}

export function parcel(w: World, i: number, fx: FX = () => {}) {
  const job = errands[i],
    state = w.p.parcels[i];
  if (!job || state >= 2 || contact(w)?.name !== (state ? job.to : job.from))
    return false;
  w.p.parcels[i]++;
  if (state === 1) {
    w.p.coins += 35;
    gain(w, 120, fx);
  }
  return true;
}
