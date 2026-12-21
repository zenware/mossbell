export const jobs = ["Knight", "Ranger", "Mage", "Rogue", "Traveler"];
export const traveler = 4;
export const species = ["Cat", "Rabbit", "Fox", "Bear", "Mouse", "Raccoon"];
export const colors = [
  "#fff6db",
  "#ffab56",
  "#bd92ea",
  "#a5e3e5",
  "#bb8063",
  "#919bc0",
];
export const scarves = ["#f15247", "#24828c", "#9356db", "#ffb929", "#5072dc"];
export const skills = [
  [
    "Charge",
    "Bash",
    "Quake",
    "Heavy cleave · Bash stuns foes. Quake hits all nearby enemies.",
  ],
  [
    "Backflip",
    "Volley",
    "Arrow rain",
    "Longbow · Volley fires three arrows. Rain strikes a wide area.",
  ],
  [
    "Blink",
    "Fireball",
    "Frost nova",
    "Arcane bolts · Fireball pierces enemies. Nova freezes a crowd.",
  ],
  [
    "Air dash",
    "Ambush",
    "Blade dance",
    "Fast daggers · Ambush warps to a foe. Dance strikes all around you.",
  ],
  [
    "",
    "",
    "",
    "Visit a training hall to learn a class. Until then, use your wooden blade.",
  ],
];
export const slots = ["Weapon", "Coat", "Boots", "Charm"];
export const stats = [
  "Strength",
  "Vitality",
  "Agility",
  "Luck",
  "Dexterity",
  "Intelligence",
];
export const perks = ["Extra jump", "Life steal", "Swift", "Double gold"];
export const rarities = ["Plain", "Fine", "Rare", "Mythic"];
export const hues = ["#d6e2ee", "#6aeab1", "#7accff", "#f1acff"];
export type Item = {
  slot: number;
  tier: number;
  power: number;
  perk: number;
  weapon?: number;
  minLevel?: number;
};
export const trainingLevel = 3;
export function requirement(it: Item) {
  return (
    (it.weapon === undefined ? "All classes" : jobs[it.weapon]) +
    " · Lv " +
    (it.minLevel ?? 1)
  );
}
export function usable(p: Profile, it: Item) {
  return (
    p.level >= (it.minLevel ?? 1) &&
    (it.weapon === undefined || it.weapon === p.job)
  );
}
export function equip(p: Profile, i: number) {
  const it = p.bag[i];
  if (!it || !usable(p, it)) return false;
  p.gear[it.slot] = i;
  return true;
}
export function stock(p: Profile, specialty?: number): Item[] {
  const level = Math.min(15, Math.floor(p.level / 3) * 3);
  return [0, 1, 2, 3].map((slot) => ({
    slot,
    tier: 0,
    power: 1 + level / 3,
    perk: -1,
    minLevel: Math.max(1, level),
    ...(slot === 0 && specialty !== undefined
      ? { weapon: specialty, minLevel: Math.max(trainingLevel, level) }
      : {}),
  }));
}
export function transfer(
  p: Profile,
  bank: Item[],
  i: number,
  deposit: boolean,
) {
  if (deposit) {
    if (!p.bag[i] || p.gear.includes(i) || bank.length >= 60) return false;
    bank.push(remove(p, i));
  } else {
    if (!bank[i] || p.bag.length >= 40) return false;
    p.bag.push(bank.splice(i, 1)[0]);
  }
  return true;
}

// Material follows weapon strength, independently of the rolled rarity.
export const metals = ["Copper", "Iron", "Steel", "Moonsteel", "Sunforged"];
export const metalColors = [
  "#ed9454",
  "#a8afbb",
  "#ddf5ff",
  "#ac91ff",
  "#ffcc4a",
];
export function material(power: number) {
  return power < 3 ? 0 : power < 5 ? 1 : power < 8 ? 2 : power < 12 ? 3 : 4;
}
export function itemName(it: Item) {
  const type = material(it.power);
  const weapon = [
    metals[type] + " sword",
    ["Ash", "Yew", "Ironwood", "Moonwood", "Sunwood"][type] + " bow",
    ["Amber", "Jade", "Crystal", "Moonstone", "Sunstone"][type] + " staff",
    metals[type] + " daggers",
    metals[type] + " weapon core",
  ][it.weapon ?? traveler];
  return (
    rarities[it.tier] +
    " " +
    [weapon, "Mantle", "Boots", "Pendant"][it.slot] +
    " +" +
    it.power
  );
}
export function effect(it: Item) {
  return (
    ["attack", "max HP", "speed", "crit %"][it.slot] +
    (it.perk >= 0 ? " · " + perks[it.perk] : "")
  );
}
export function profile(name = "Pip", job = traveler) {
  return {
    version: 2,
    name,
    job,
    fur: 0,
    kind: 0,
    scarf: 0,
    stage: 0,
    level: 1,
    xp: 0,
    coins: 15,
    stats: [0, 0, 0, 0, 0, 0],
    skills: [0, 0, 0],
    kills: 0,
    visited: 1,
    bosses: 0,
    quests: 0,
    secrets: 0,
    chimes: 0,
    rang: false,
    contracts: [-1, -1, -1, -1, -1],
    bag: [{ slot: 0, power: 1, tier: 0, perk: -1 }] as Item[],
    gear: [0, -1, -1, -1],
    seed: 47 + job,
  };
}
export type Profile = ReturnType<typeof profile>;
export function random(p: Profile) {
  p.seed = (p.seed * 16807) % 2147483647;
  return p.seed / 2147483647;
}
export function loot(p: Profile, level: number, rare = false): Item {
  const r = random(p) + p.stats[3] * 0.002;
  const tier = r > 0.97 ? 3 : rare || r > 0.8 ? 2 : r > 0.45 ? 1 : 0;
  const slot = Math.floor(random(p) * 4);
  const weapon = slot === 0 ? Math.floor(random(p) * 5) : traveler;
  return {
    slot,
    ...(weapon < traveler ? { weapon } : {}),
    minLevel: Math.min(
      20,
      Math.max(weapon < traveler ? trainingLevel : 1, level - 2 + tier),
    ),
    tier,
    power: 1 + Math.floor(level / 3) + tier * 2,
    perk: tier >= 2 ? Math.floor(random(p) * 4) : -1,
  };
}
export function add(p: Profile, it: Item) {
  if (p.bag.length >= 40) {
    p.coins += value(it);
    return false;
  }
  p.bag.push(it);
  return true;
}
export function value(it: Item) {
  return 3 + it.power * 2 + it.tier * 5;
}
export function sell(p: Profile, n: number) {
  if (!p.bag[n] || p.gear.includes(n)) return;
  p.coins += value(p.bag[n]);
  remove(p, n);
}
function remove(p: Profile, n: number) {
  const [item] = p.bag.splice(n, 1);
  p.gear = p.gear.map((i) => (i > n ? i - 1 : i));
  return item;
}
export function perk(p: Profile, id: number) {
  return p.gear.some((i) => p.bag[i]?.perk === id);
}
export function power(p: Profile, slot: number) {
  return p.bag[p.gear[slot]]?.power ?? 0;
}
export function maxHP(p: Profile) {
  return (
    (p.job === 0 ? 74 : 56) +
    p.level * 6 +
    p.stats[0] +
    p.stats[1] * 4 +
    power(p, 1) * 5
  );
}
// STR, DEX, INT per class. Only one rounding step after adding secondary stats.
const weights = [
  [1, 0.45, 0],
  [0.25, 1, 0],
  [0, 0, 1.15],
  [0.4, 0.9, 0],
  [0.65, 0.65, 0],
];
export function statHints(p: Profile) {
  const [str, dex, int] = weights[p.job];
  const bonus = (a: number) => (a ? "+" + a + " attack · " : "");
  return [
    bonus(str) + "+1 HP",
    "+4 HP",
    "Run speed · faster basics",
    "+1.5% crit damage · loot",
    bonus(dex) + "+0.6% crit chance",
    bonus(int) + "+0.48 energy/s",
  ];
}
export function attack(p: Profile) {
  const [str, dex, int] = weights[p.job];
  return (
    7 +
    p.level * 2 +
    Math.floor(str * p.stats[0] + dex * p.stats[4] + int * p.stats[5]) +
    power(p, 0) * 2
  );
}
export function need(p: Profile) {
  return 80 + 85 * p.level + 27 * p.level * p.level;
}
export function xp(p: Profile, n: number) {
  const old = p.level;
  p.xp += n;
  while (p.level < 20 && p.xp >= need(p)) {
    p.xp -= need(p);
    p.level++;
  }
  if (p.level === 20) p.xp = 0;
  return p.level > old;
}
export function points(p: Profile, skill: boolean) {
  return (
    (p.level - 1) * (skill ? 1 : 3) -
    (skill ? p.skills : p.stats).reduce((a, b) => a + b, 0)
  );
}
export function validateItem(it: Item): Item {
  const { slot, tier, power, perk, weapon, minLevel } = it;
  function range(n: number, low: number, high: number) {
    if (!Number.isInteger(n) || n < low || n > high)
      throw Error("Invalid item");
  }
  range(slot, 0, 3);
  range(tier, 0, 3);
  range(power, 1, 30);
  range(perk, -1, 3);
  if (weapon !== undefined) {
    range(slot, 0, 0);
    range(weapon, 0, 3);
  }
  if (minLevel !== undefined) range(minLevel, 1, 20);
  return {
    slot,
    tier,
    power,
    perk,
    ...(weapon !== undefined ? { weapon } : {}),
    ...(minLevel !== undefined ? { minLevel } : {}),
  };
}
export function parse(raw: string): Profile {
  const a = JSON.parse(raw);
  function check(ok: unknown) {
    if (!ok) throw Error("Invalid Mossbell v0.2 save");
  }
  function int(n: number, max: number, min = 0) {
    check(Number.isSafeInteger(n) && n >= min && n <= max);
  }
  check(
    a &&
      a.version === 2 &&
      typeof a.name === "string" &&
      /^[\p{L}\p{N} _-]{1,16}$/u.test(a.name) &&
      a.name.trim(),
  );
  const p = profile(a.name);
  const limits = {
    job: traveler,
    fur: 5,
    kind: 5,
    scarf: 4,
    stage: 13,
    level: 20,
    xp: 1000000,
    coins: 1e12,
    kills: 1e12,
    visited: 16383,
    bosses: 3,
    quests: 255,
    secrets: 511,
    seed: 2147483646,
  };
  for (const k of Object.keys(limits) as (keyof typeof limits)[]) {
    int(a[k], limits[k]);
    p[k] = a[k];
  }
  check(
    p.seed &&
      p.level &&
      p.xp < need(p) &&
      p.visited & 1 &&
      p.visited & (1 << p.stage),
  );
  check(Array.isArray(a.bag) && a.bag.length <= 40);
  p.bag = a.bag.map(validateItem);
  if (a.stats?.length === 4) {
    int(a.stats[0], 57);
    check(
      a.stats.reduce((n: number, v: number) => n + v, 0) <= 3 * (p.level - 1),
    );
    a.stats = [0, ...a.stats.slice(1), 0, 0];
  } else {
    int(a.chimes, 255);
    p.chimes = a.chimes;
    check(typeof a.rang === "boolean");
    p.rang = a.rang;
    check(Array.isArray(a.contracts) && a.contracts.length === 5);
    p.contracts = a.contracts.map((n: number) => {
      int(n, 100, -1);
      return n;
    });
  }
  for (const k of ["stats", "skills", "gear"] as const) {
    check(Array.isArray(a[k]) && a[k].length === p[k].length);
    p[k] = a[k].map((v: number, i: number) => {
      int(
        v,
        k === "gear" ? p.bag.length - 1 : k === "skills" ? 10 : 63,
        k === "gear" ? -1 : 0,
      );
      if (k === "gear" && v !== -1)
        check(p.bag[v].slot === i && usable(p, p.bag[v]));
      return v;
    });
  }
  check(points(p, true) >= 0 && points(p, false) >= 0);
  return p;
}
