import { beasts, errands, materials, relay, customs } from "./lore.ts";
import {
  slots,
  wearSlots,
  party,
  designs,
  pattern,
  choose,
  jewelry,
  type Design,
} from "./wardrobe.ts";
export { slots } from "./wardrobe.ts";
import {
  areas,
  neighbors,
  edges,
  marked,
  summits,
  basement,
  schoolStart,
} from "./regions.ts";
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
    "Visit a training hall to learn a class. Until then, use your wooden stick.",
  ],
];

export const stats = [
  "Strength",
  "Vitality",
  "Agility",
  "Luck",
  "Dexterity",
  "Intelligence",
];
export const perks = [
  "Double jump at Lv 3",
  "Life steal",
  "Swift",
  "Double gold",
];

export const hues = ["#d6e2ee", "#6aeab1", "#7accff", "#f1acff"];
// Hand gear is identified independently of the character carrying it.
// Columns are class, bonus stat, grip and handling.
export const arms = {
  stick: [traveler, 5, 1, "Light swing"],
  shortsword: [traveler, 4, 1, "Balanced"],
  axe: [traveler, 0, 1, "Heavy swing"],
  club: [traveler, 1, 1, "Extra knockback"],
  sword: [0, 0, 1, "Cleave"],
  spear: [0, 4, 2, "Long reach"],
  bow: [1, 4, 2, "Quick shots"],
  crossbow: [1, 0, 2, "Heavy piercing bolts"],
  staff: [2, 5, 2, "Heavy spells"],
  wand: [2, 2, 1, "Quick spells"],
  dagger: [3, 2, 1, "Quick strikes"],
  kunai: [3, 4, 1, "Thrown blades"],
  shield: [0, 1, 0, "20% damage reduction"],
  tome: [2, 5, 0, "+3 mana/s"],
} as const;
export type Arm = keyof typeof arms;
const defaults: Arm[] = ["sword", "bow", "staff", "dagger", "stick"];
const paths: Arm[][] = [
  ["sword", "spear", "shield"],
  ["bow", "crossbow"],
  ["staff", "wand", "tome"],
  ["dagger", "kunai"],
  ["stick", "shortsword", "axe", "club"],
];
export function form(it: Item): Arm {
  return it.form ?? defaults[it.weapon ?? traveler];
}
export function heldArm(p: Profile): Arm {
  const it = p.bag[p.gear[0]];
  return it ? form(it) : defaults[p.job];
}
export const specializations = [
  [
    ["Vanguard", "Sword finishers restore 6% HP."],
    ["Lancer", "Spear basics reach 135 and deal 25% more damage."],
  ],
  [
    ["Windshot", "Bow finishers pierce and refund an arrow on the first hit."],
    ["Siegebreaker", "Crossbow bolts stun ordinary foes for 12 ticks."],
  ],
  [
    ["Sunweaver", "Staff fireballs deal 50% more damage."],
    ["Runesmith", "Wand basics restore 6 mana on hit."],
  ],
  [
    ["Nightblade", "Dagger finishers deal double damage."],
    ["Gale", "Kunai pierce and fly twice as far."],
  ],
] as const;
export function specialty(p: Profile) {
  const choice = p.masteries[p.job];
  return p.level >= 12 && choice >= 0 ? paths[p.job][choice] : undefined;
}
export function twoHands(it: Item) {
  return it.slot === 0 && arms[form(it)][2] === 2;
}
export function bonus(it: Item) {
  return 1 + it.tier + Math.floor(it.power / 4);
}
export function wearer(it: Item) {
  return it.issue ?? (it.design ? pattern(it.design)[4] : it.weapon);
}
export function wearableBonus(it: Item) {
  if (!it.design) return 0;
  if (jewelry.includes(it.slot)) {
    if (["spore", "comet", "crown"].includes(it.design))
      return it.tier === 3 ? 6 : 5;
    return Math.min(
      6,
      1 + Math.floor(((it.minLevel ?? 1) - 1) / 4) + Number(it.tier >= 2),
    );
  }
  return 1 + Math.floor(it.power / 6);
}
export function defense(it: Item) {
  if (
    !it.design ||
    jewelry.includes(it.slot) ||
    pattern(it.design)[3] === undefined
  )
    return 0;
  return it.slot === 1 ? it.power + 3 : 1 + Math.floor(it.power / 3);
}
export function armor(p: Profile) {
  let total = 0;
  for (const k of wearSlots) {
    const it = p.bag[p.gear[k]];
    if (it) total += defense(it);
  }
  return total;
}
export type Recipe = readonly [
  design: Design | Arm,
  first: number,
  count: number,
  second: number,
  quantity: number,
];
export type Collection = {
  name: string;
  stage: number;
  stat: number;
  pieces: readonly Recipe[];
};
export const collections: Collection[] = [
  {
    name: "Orchard Keeper",
    stage: 0,
    stat: 1,
    pieces: [
      ["straw", 0, 2, 1, 2],
      ["clogs", 9, 2, 2, 2],
      ["shawl", 1, 3, 9, 3],
    ],
  },
  {
    name: "Lionguard",
    stage: 9,
    stat: 0,
    pieces: [
      ["sword", 4, 2, 6, 1],
      ["helm", 4, 1, 8, 1],
      ["brigandine", 6, 2, 4, 1],
      ["fists", 6, 1, 4, 1],
      ["garnet", 8, 1, 6, 1],
    ],
  },
  {
    name: "Windrunner",
    stage: 10,
    stat: 4,
    pieces: [
      ["bow", 1, 2, 5, 1],
      ["feather", 1, 1, 0, 1],
      ["greencoat", 14, 2, 5, 1],
      ["fingers", 5, 1, 1, 1],
      ["chain", 14, 1, 1, 1],
    ],
  },
  {
    name: "Moonthread",
    stage: 11,
    stat: 5,
    pieces: [
      ["staff", 7, 2, 11, 1],
      ["point", 11, 1, 7, 1],
      ["moonthread", 5, 2, 7, 1],
      ["cuffs", 11, 1, 5, 1],
      ["amethyst", 7, 1, 5, 1],
    ],
  },
  {
    name: "Veiled Lantern",
    stage: 12,
    stat: 4,
    pieces: [
      ["dagger", 6, 2, 8, 1],
      ["hood", 6, 1, 7, 1],
      ["twilight", 8, 2, 6, 1],
      ["wraps", 8, 1, 7, 1],
      ["drops", 7, 1, 6, 1],
    ],
  },
];
// Each class advances independently. After five crafts, earn twenty
// victories in the complete outfit and return to the trainer for its upgrade.
export const kitSize = 5,
  trialGoal = kitSize + 20,
  veteran = trialGoal + 1;
export function classSet(job: number) {
  return collections.find((set) => set.stage === schoolStart + job);
}
export function equippedPieces(p: Profile, set: Collection) {
  let count = 0;
  for (const [key] of set.pieces) {
    const it = p.bag[p.gear[key in arms ? 0 : pattern(key as Design)[0]]];
    if (
      it &&
      (it.form === key || it.design === key) &&
      (!set.stage || it.issue === set.stage - schoolStart)
    )
      count++;
  }
  return count;
}
export function fullKit(p: Profile) {
  const set = classSet(p.job);
  return (
    !!set && p.kits[p.job] >= kitSize && equippedPieces(p, set) === kitSize
  );
}
export function stat(p: Profile, i: number) {
  let n = p.stats[i];
  const dish = customs[p.dish];
  if (dish?.foodStat === i) n += dish.boost;
  const orchard = collections[0];
  if (i === orchard.stat && equippedPieces(p, orchard) >= 2) n += 2;
  if (i === 3 && equippedPieces(p, orchard) === 3) n += 3;
  const set = classSet(p.job);
  if (set && (i === set.stat || i === 1) && fullKit(p)) {
    const advanced = p.kits[p.job] === veteran;
    n += i === 1 ? (advanced ? 5 : 2) : advanced ? 9 : 4;
  }
  for (const index of p.gear) {
    if (index < 0) continue;
    const it = p.bag[index];
    if (it.slot === 0 || it.slot === 4) {
      if (arms[form(it)][1] === i) n += bonus(it);
    } else if (it.design) {
      const spec = pattern(it.design);
      if (spec[3] === i) n += wearableBonus(it);
      if (spec[5] === i) n++;
    }
  }
  return n;
}
function armItem(key: Arm) {
  const [job, , hands] = arms[key];
  return {
    slot: hands ? 0 : 4,
    form: key,
    ...(job === traveler ? {} : { weapon: job }),
  };
}
export type Item = {
  slot: number;
  tier: number;
  power: number;
  perk: number;
  weapon?: number;
  form?: Arm;
  design?: Design;
  minLevel?: number;
  issue?: number;
};
export const trainingLevel = 5;
export function requirement(it: Item) {
  return (
    (wearer(it) === undefined ? "All classes" : jobs[wearer(it)!]) +
    (it.slot === 0
      ? twoHands(it)
        ? " · 2H"
        : " · 1H"
      : it.slot === 4
        ? " · Off hand"
        : " · " + slots[it.slot]) +
    " · Lv " +
    (it.minLevel ?? 1)
  );
}
export function usable(p: Profile, it: Item) {
  return (
    p.level >= (it.minLevel ?? 1) &&
    (wearer(it) === undefined || wearer(it) === p.job)
  );
}
export function equip(p: Profile, i: number) {
  const it = p.bag[i];
  if (!it || !usable(p, it)) return false;
  if (it.slot === 4 && arms[heldArm(p)][2] === 2) return false;
  if (twoHands(it)) p.gear[4] = -1;
  p.gear[it.slot] = i;
  return true;
}
export function stock(p: Profile, specialty?: number): Item[] {
  const level = Math.min(15, Math.floor(p.level / 3) * 3);
  const plain = {
    tier: 0,
    power: 1 + level / 3,
    perk: -1,
    minLevel: Math.max(1, level),
  };
  return [
    ...paths[specialty ?? traveler].map((key) => ({
      ...plain,
      ...armItem(key),
      minLevel: Math.max(specialty === undefined ? 1 : trainingLevel, level),
    })),
    ...wearSlots.map((slot) => {
      const restricted =
        [1, 5, 6, 7, 10].includes(slot) && specialty !== undefined;
      const design = choose(
        slot,
        restricted ? specialty : undefined,
        ((specialty ?? 0) * 0.21 + slot * 0.08) % 1,
      );
      return {
        ...plain,
        slot,
        design,
        minLevel: restricted ? Math.max(trainingLevel, level) : plain.minLevel,
      };
    }),
    ...(specialty === undefined
      ? party.map((design) => ({
          slot: 5,
          design,
          power: 1,
          perk: -1,
          tier: 0,
          minLevel: 1,
        }))
      : []),
  ];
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
  const key = form(it);
  const wood = ["Wooden", "Ash", "Yew", "Ironwood", "Sunwood"][type];
  const name = key === "shortsword" && !type ? "sword" : key;
  const materialName =
    key === "tome"
      ? ["Linen", "Leather", "Silver", "Moonbound", "Sunbound"][type]
      : ["staff", "wand"].includes(key)
        ? ["Amber", "Jade", "Crystal", "Moonstone", "Sunstone"][type]
        : ["bow", "crossbow", "stick", "club"].includes(key) ||
            (it.weapon === undefined && !type)
          ? wood
          : metals[type];
  if (it.issue !== undefined) {
    const school = classSet(it.issue)!.name;
    const piece = it.design
      ? pattern(it.design)[1]
      : key[0].toUpperCase() + key.slice(1);
    return piece.startsWith(school)
      ? piece + " · Issued"
      : school + " · " + piece;
  }
  if (it.design) return pattern(it.design)[1];
  if (it.slot === 0 && it.power === 18 && key === "shortsword")
    return "Sword of Two Crowns";
  if (it.slot === 0 || it.slot === 4) {
    if (key === "stick")
      return [
        "Wooden stick",
        "Crooked Ash Switch",
        "Old Yew walking stick",
        "Ironwood walking stick",
        "Sunwood Scepter",
      ][type];
    return materialName + " " + name;
  }
  return ["", "Wayfarer’s Mantle", "Walking Boots", "Star Pendant"][it.slot];
}
export function effect(it: Item) {
  const parts: string[] = [];
  if (it.design) {
    const spec = pattern(it.design);
    if (spec[3] === undefined) return "Cosmetic · no combat bonus";
    if (defense(it)) parts.push(defense(it) + " armor");
    parts.push("+" + wearableBonus(it) + " " + stats[spec[3]]);
    if (spec[5] !== undefined) parts.push("+1 " + stats[spec[5]]);
  }
  if (it.slot === 0 || it.slot === 4) {
    if (!it.slot) parts.push("+" + it.power * 2 + " attack");
    parts.push(
      "+" + bonus(it) + " " + stats[arms[form(it)][1]],
      arms[form(it)][3],
    );
  }
  if (it.slot === 1 && !it.design) parts.push("+" + it.power * 5 + " HP");
  if (it.slot === 2) parts.push("+" + (it.power * 0.04).toFixed(2) + " speed");
  if (it.slot === 3 && !it.design) parts.push("+" + it.power + "% crit");
  if (it.perk >= 0) parts.push(perks[it.perk]);
  return parts.join(" · ");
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
    towerFrom: summits[0],
    level: 1,
    xp: 0,
    coins: 15,
    potions: 3,
    manaPotions: 0,
    mana: 100,
    autoHealth: 0,
    autoMana: 0,
    boostedKills: 0,
    arrows: 120,
    masteries: [-1, -1, -1, -1],
    materials: materials.map(() => 0),
    meals: customs.map(() => 0),
    specials: customs.map(() => 0),
    dish: -1,
    dishTicks: 0,
    kits: [-1, -1, -1, -1],
    relay: 0,
    weaving: 0,
    parcels: errands.map(() => 0),
    referral: -1,
    letters: 0,
    health: -1,
    rest: 0,
    stats: [0, 0, 0, 0, 0, 0],
    skills: [0, 0, 0],
    kills: 0,
    guideKills: beasts.map(() => 0),
    visited: 1,
    bosses: 0,
    quests: 0,
    secrets: 0,
    crates: 0,
    chimes: 0,
    rang: false,
    contracts: [-1, -1, -1, -1, -1],
    bag: [{ ...armItem(defaults[job]), power: 1, tier: 0, perk: -1 }] as Item[],
    gear: slots.map<number>((_, i) => (i === 0 ? 0 : -1)),
    seed: 47 + job,
  };
}
export type Profile = ReturnType<typeof profile>;
export function random(p: Profile) {
  p.seed = (p.seed * 16807) % 2147483647;
  return p.seed / 2147483647;
}
export function loot(
  p: Profile,
  level: number,
  rare = false,
  source = -1,
  stage = p.stage,
): Item {
  const r = random(p) + stat(p, 3) * 0.002;
  const tier = r > 0.97 ? 3 : rare || r > 0.8 ? 2 : r > 0.45 ? 1 : 0;
  const pick = random(p);
  const slot =
    pick < 0.25
      ? 0
      : wearSlots[Math.floor(((pick - 0.25) / 0.75) * wearSlots.length)];
  if (slot !== 0) {
    const local = neighbors[stage];
    const job =
      local.length && random(p) < 0.55
        ? local[Math.floor(random(p) * local.length)]
        : Math.floor(random(p) * 4);
    const tailored = [1, 5, 6, 7, 10].includes(slot) && random(p) < 0.62;
    let design = choose(slot, tailored ? job : undefined, random(p));
    if (source === 5 && slot === 1) design = "robe";
    if (source === 12 || source === 13) {
      if (jewelry.includes(slot))
        design = slot === 3 ? "spore" : slot === 8 ? "comet" : "crown";
    }
    const spec = pattern(design);
    return {
      slot: spec[0],
      design,
      tier,
      power: 1 + Math.floor(level / 3) + tier * 2,
      minLevel: Math.min(
        20,
        Math.max(spec[4] !== undefined ? trainingLevel : 1, level - 2 + tier),
      ),
      perk:
        tier >= 2 && !jewelry.includes(slot) ? Math.floor(random(p) * 4) : -1,
    };
  }
  // A common weapon roll reflects the creature, even for fully trained heroes.
  const roll = random(p);
  let weapon = roll < 0.64 ? Math.floor(roll / 0.16) : traveler;
  // Preserve the 36% ordinary share. Bias only the specialty portion.
  const local = neighbors[stage];
  if (weapon !== traveler && local.length) {
    const bias = edges.has(stage) ? 0.65 : 0.35;
    const u = roll / 0.64;
    weapon =
      u < bias
        ? local[Math.floor((u / bias) * local.length)]
        : Math.floor(((u - bias) / (1 - bias)) * 4);
  }
  const pool = paths[weapon];
  const ordinaryByCreature = [0, 3, 1, 0, 2, 1, 2, 0, 3, 0, 3, 1, 2, 1][source];
  const key =
    weapon === traveler && ordinaryByCreature !== undefined
      ? pool[ordinaryByCreature]
      : pool[Math.floor((roll * 1000) % pool.length)];

  return {
    ...armItem(key),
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
    stat(p, 0) +
    stat(p, 1) * 4 +
    (p.bag[p.gear[1]]?.design ? 0 : power(p, 1) * 5)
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
export function manaPerSecond(p: Profile) {
  const intelligence = stat(p, 5);
  const rate =
    p.job === 2
      ? Math.min(8, 4 + 0.1 * intelligence)
      : 19.2 + 0.48 * intelligence;
  return (
    rate +
    (customs[p.dish]?.foodStat === -1 ? customs[p.dish].boost : 0) +
    (p.bag[p.gear[4]]?.form === "tome" ? 3 : 0)
  );
}
export function statHints(p: Profile) {
  const [str, dex, int] = weights[p.job];
  const bonus = (a: number) => (a ? "+" + a + " attack · " : "");
  return [
    bonus(str) + "+1 HP",
    "+4 HP",
    "Run speed · faster basics",
    "+1.5% crit damage · loot",
    bonus(dex) + "+0.6% crit chance",
    bonus(int) + (p.job === 2 ? "+0.1 mana/s up to 8/s" : "+0.48 mana/s"),
  ];
}
export function attack(p: Profile) {
  return 7 + p.level * 2 + bonusAttack(p);
}
export function bonusAttack(p: Profile) {
  const [str, dex, int] = weights[p.job];
  return (
    Math.floor(str * stat(p, 0) + dex * stat(p, 4) + int * stat(p, 5)) +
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
  range(slot, 0, slots.length - 1);
  if (it.design !== undefined) {
    if (
      typeof it.design !== "string" ||
      !Object.prototype.hasOwnProperty.call(designs, it.design)
    )
      throw Error("Unknown equipment");
    const spec = pattern(it.design);
    if (
      spec[0] !== slot ||
      it.form !== undefined ||
      weapon !== undefined ||
      (spec[3] === undefined && perk !== -1)
    )
      throw Error("Invalid equipment");
  } else if (slot > 4) throw Error("Missing equipment design");
  if (it.form !== undefined) {
    if (
      typeof it.form !== "string" ||
      !Object.prototype.hasOwnProperty.call(arms, it.form)
    )
      throw Error("Unknown weapon");
    const spec = armItem(it.form);
    if (spec.slot !== slot || spec.weapon !== weapon)
      throw Error("Wrong hand or class");
  } else if (slot === 4) throw Error("Missing off hand");
  range(tier, 0, 3);
  range(power, 1, 30);
  range(perk, -1, 3);
  if (weapon !== undefined) {
    if (slot !== 0 && slot !== 4) throw Error("Invalid slot");
    range(weapon, 0, 3);
  }
  if (minLevel !== undefined) range(minLevel, 1, 20);
  if (it.issue !== undefined) {
    range(it.issue, 0, 3);
    if (
      !classSet(it.issue)!.pieces.some(([k]) => k === (it.design ?? it.form)) ||
      minLevel !== trainingLevel ||
      tier !== 2 ||
      power !== 9 ||
      perk !== -1
    )
      throw Error("Invalid class equipment");
  }
  return {
    slot,
    tier,
    power,
    perk,
    ...(it.issue === undefined ? {} : { issue: it.issue }),
    ...(weapon !== undefined ? { weapon } : {}),
    ...(it.form ? { form: it.form } : {}),
    ...(it.design ? { design: it.design } : {}),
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
    stage: areas.length - 1,
    level: 20,
    xp: 1000000,
    coins: 1e12,
    kills: 1e12,
    visited: 2 ** areas.length - 1,
    bosses: 3,
    quests: 255,
    secrets: 2 ** areas.length - 1,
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
      marked(p.visited, p.stage) &&
      (p.stage !== basement || p.level === 20),
  );
  check(Array.isArray(a.bag) && a.bag.length <= 40);
  if (a.guideKills !== undefined) {
    check(Array.isArray(a.guideKills) && a.guideKills.length <= beasts.length);
    a.guideKills.forEach((count: number, kind: number) => {
      int(count, 1e12);
      p.guideKills[kind] = count;
    });
  } else {
    // Older saves only recorded individual victories for the two crowns.
    if (p.bosses & 1) p.guideKills[12] = 1;
    if (p.bosses & 2) p.guideKills[13] = 1;
  }
  if (a.towerFrom !== undefined) {
    check(summits.includes(a.towerFrom));
    p.towerFrom = a.towerFrom;
  }
  p.bag = a.bag.map(validateItem);
  if (Array.isArray(a.gear) && (a.gear.length === 4 || a.gear.length === 5)) {
    while (a.gear.length < slots.length) a.gear.push(-1);
  }
  for (const key of ["potions", "health", "rest"] as const)
    if (a[key] !== undefined) {
      int(
        a[key],
        key === "potions" ? 999 : key === "rest" ? 300 : 10000,
        key === "health" ? -1 : 0,
      );
      p[key] = a[key];
    }

  for (const key of ["materials", "meals", "specials"] as const) {
    if (a[key] === undefined) continue;
    check(Array.isArray(a[key]) && a[key].length <= p[key].length);
    a[key].forEach((v: number, i: number) => {
      int(v, 1e12);
      p[key][i] = v;
    });
  }
  for (const [key, max] of [
    ["arrows", 1e12],
    ["boostedKills", 50],
    ["manaPotions", 999],
    ["mana", 100],
    ["autoHealth", 40],
    ["autoMana", 50],
    ["relay", relay.length],
    ["weaving", 5],
    ["referral", 3],
    ["letters", 15],
  ] as const) {
    if (a[key] === undefined) continue;
    int(a[key], max, key === "referral" ? -1 : 0);
    p[key] = a[key];
  }
  if (a.dish !== undefined || a.dishTicks !== undefined) {
    int(a.dish, customs.length - 1, -1);
    int(a.dishTicks, 18000);
    check((a.dish === -1) === (a.dishTicks === 0));
    p.dish = a.dish;
    p.dishTicks = a.dishTicks;
  }
  if (a.kits !== undefined) {
    check(Array.isArray(a.kits) && a.kits.length === 4);
    p.kits = a.kits.map((n: number) => {
      int(n, veteran, -1);
      check(n < 0 || p.level >= (n > kitSize ? 11 : trainingLevel));
      return n;
    });
  }
  if (a.parcels !== undefined) {
    check(Array.isArray(a.parcels) && a.parcels.length <= errands.length);
    a.parcels.forEach((state: number, i: number) => {
      int(state, 2);
      p.parcels[i] = state;
    });
  }
  if (a.masteries !== undefined) {
    check(Array.isArray(a.masteries) && a.masteries.length === 4);
    p.masteries = a.masteries.map((n: number) => {
      int(n, 1, -1);
      check(n === -1 || p.level >= 12);
      return n;
    });
  }
  if (a.crates !== undefined) {
    int(a.crates, 2 ** areas.length - 1);
    p.crates = a.crates;
  }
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
  check(p.gear[4] === -1 || arms[heldArm(p)][2] !== 2);
  check(points(p, true) >= 0 && points(p, false) >= 0);
  return p;
}

const inscriptions: Partial<Record<Design, string>> = {
  toll: "Five little dents scar the coin. On its edge, in a child’s hand, someone has scratched ‘Paid in full’.",
  straw:
    "A woven brim lined with puffcap gills. Pickers can see their hands beneath the leaves long after sunset.",
  clogs:
    "The soles are cut from a single oar. Set them side by side and the grain runs true.",
  shawl:
    "Tiny brass tongues are stitched into the hem. They chime when a child takes a step.",
  helm: "A smith’s first hinge holds the visor. This one bears a pair of crossed oars.",
  brigandine:
    "Hammered flat beneath each rivet is a coin good for one crossing.",
  fists:
    "The palms are pale with shell dust. Foundry hands test the sand by squeezing it in a closed fist.",
  feather:
    "A puffcap filament glows under the brim. Ladder tenders can spot a missing rung from below.",
  greencoat:
    "A loose blue stitch runs down the back. Pull it and the coat opens into a sling for carrying a climber home.",
  fingers:
    "Smooth along the palms, rough at the fingertips. Just right for climbing wet rope.",
  point:
    "The point sags toward the nearest wisp. Apprentices turn it backward to find their way home.",
  moonthread:
    "The lining holds a reflection of the night it was woven. There are two moons in the water.",
  cuffs:
    "The pattern stops at the inside of each wrist. Press them together to see two crossed oars.",
  hood: "Stiffened with beetle shell. Fine red sand still trickles out of the seams.",
  twilight:
    "The buckles have little teeth. Caravan guards store this suit well away from the water chests.",
  wraps:
    "Worn by the people who mend the striped sails. Each knot marks a well.",
  robe: "Woven from the lower web. In the rain the sleeves draw up, leaving both hands free.",
  cloud:
    "The soles are lined with air pockets from a slime’s skin. A few still hold the scent of willow blossom.",
  guard:
    "On the clasp, the mill wheel has eight spokes. The one on Old Mill Road has seven.",
  trail:
    "A different household’s mark on every patch. No family tends the ladders alone.",
  tide: "A hollow bead holds a wick short enough to have burned all the way under the bridge.",
  sun: "An old compass with its needle removed. A strip of sailcloth points the way instead.",
  spore:
    "Every gill pulses at once. Somewhere under the keep a thousand smaller caps answer.",
  comet:
    "Held to the ear, the stones carry the sound of waves breaking far overhead.",
  crown: "The thorns bend inward when a bell sounds.",
};
const traces = [
  "A pair of crossed oars sits beneath the grip. The stamp is almost worn away.",
  "A spare button bears the number of a landing.",
  "Red sand lies deep in the stitching, even after a good wash.",
  "An old ferry token serves as the clasp.",
  "In the corner, a maker’s mark of two crossed oars.",
  "A child’s name is sewn inside the brim in fading green thread.",
  "A dark band circles each knee. Salt has stiffened the cloth below it.",
  "The palms are worn in narrow stripes the width of a ladder rung.",
  "A tiny clapper hangs inside each drop.",
  "Five knots hold the fastening. One has been picked loose.",
  "The reverse bears the faded stripes of a caravan sail.",
];
export function itemStory(it: Item) {
  if (it.design && inscriptions[it.design]) return inscriptions[it.design];
  if (it.slot === 0 && it.power === 18 && form(it) === "shortsword")
    return "One half of the blade beads with dew. The other sheds a fine dust of spores.";
  if (it.form === "tome")
    return "The first pages are a list of passengers. The spells begin halfway down the last column.";
  return traces[it.slot];
}
