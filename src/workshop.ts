import { pattern, type Design, jewelry } from "./wardrobe.ts";
import {
  type Profile,
  arms,
  type Arm,
  trainingLevel,
  classSet,
  kitSize,
  trialGoal,
  veteran,
  fullKit,
  type Item,
  stats,
  collections,
  equippedPieces,
  type Collection,
  type Recipe,
} from "./profile.ts";
import { errands, relay } from "./lore.ts";
import {
  contact,
  towns,
  residents,
  schoolStart,
  interaction,
  type World,
} from "./world.ts";

export function setText(p: Profile, set: Collection) {
  const count = equippedPieces(p, set);
  const progress = set.name + " · " + count + "/" + set.pieces.length + " worn";
  if (!set.stage)
    return progress + " · 2 pieces +2 Vitality · 3 pieces +3 Luck";
  const advanced = p.kits[set.stage - schoolStart] === veteran;
  return (
    progress +
    (advanced ? " · Veteran" : "") +
    " · Full set +" +
    (advanced ? 9 : 4) +
    " " +
    stats[set.stat] +
    " and +" +
    (advanced ? 5 : 2) +
    " Vitality" +
    (p.job === set.stage - schoolStart && fullKit(p) ? " · Active" : "")
  );
}
export function result(recipe: Recipe): Item {
  const set = collections.find((s) => s.pieces.includes(recipe))!;
  const key = recipe[0],
    job = set.stage - schoolStart;
  const base =
    job < 0
      ? { power: 3, tier: 1, minLevel: 1, perk: -1 }
      : { issue: job, power: 9, tier: 2, minLevel: trainingLevel, perk: -1 };
  if (key in arms) return { ...base, slot: 0, form: key as Arm, weapon: job };
  const design = key as Design;
  return { ...base, design, slot: pattern(design)[0] };
}
export function artisan(set: Collection, recipe: Recipe) {
  const slot = result(recipe).slot;
  const role =
    slot === 0 ? "Weapons" : jewelry.includes(slot) ? "Bank" : "Armor";
  return residents(set.stage).find((n) => n.role === role)!;
}
export function kitVisit(w: World) {
  const p = w.p,
    j = p.job;
  if (
    p.level < trainingLevel ||
    w.stage !== schoolStart + j ||
    interaction(w) !== "Train"
  )
    return false;
  if (p.kits[j] === -1) p.kits[j] = 0;
  else if (p.kits[j] === trialGoal && fullKit(p)) p.kits[j] = veteran;
  else return false;
  return true;
}
// Return only the current commission or a replacement for a missing piece.
export function available(p: Profile, set: Collection, recipe: Recipe) {
  if (!set.stage) return true;
  const j = set.stage - schoolStart,
    index = set.pieces.indexOf(recipe);
  if (p.job !== j || p.level < trainingLevel || index < 0 || p.kits[j] < index)
    return false;
  return (
    index === p.kits[j] ||
    !p.bag.some((it) => it.issue === j && (it.design ?? it.form) === recipe[0])
  );
}
export function localRecipes(w: World) {
  const set = collections.find((s) => s.stage === w.stage),
    npc = contact(w);
  if (!set || !npc) return [];
  return set.pieces.filter(
    (r) => artisan(set, r).role === npc.role && available(w.p, set, r),
  );
}
export function craftBlock(w: World, set: Collection, recipe: Recipe) {
  const p = w.p;
  if (
    !collections.includes(set) ||
    !set.pieces.includes(recipe) ||
    w.stage !== set.stage ||
    !localRecipes(w).includes(recipe)
  )
    return "Unavailable";
  if (p.bag.length >= 40) return "Bag full";
  const [, a, n, b, m] = recipe;
  if (p.materials[a] < n || p.materials[b] < m) return "Gather";
  return "";
}
export function craft(w: World, set: Collection, recipe: Recipe) {
  if (craftBlock(w, set, recipe)) return false;
  const [, a, n, b, m] = recipe;
  w.p.materials[a] -= n;
  w.p.materials[b] -= m;
  w.p.bag.push(result(recipe));
  if (set.stage && w.p.kits[w.p.job] === set.pieces.indexOf(recipe))
    w.p.kits[w.p.job]++;
  if (w.p.weaving === 3 && recipe[0] === "cuffs") w.p.weaving++;
  return true;
}

export const weaving = [
  {
    name: "Thorn",
    line: "My brother Keel sent me half a pattern. The bottom edge is fraying. Bring me two lengths of Spider Silk from Whisper Woods and I’ll show you the stitch.",
    action: "Take the pattern",
  },
  {
    name: "Thorn",
    line: "Two lengths of Spider Silk. One for each side of the fold. Leave the tiny knots in.",
    action: "Give 2 Spider Silk",
  },
  {
    name: "Keel",
    line: "Thorn’s edging! Hold it up to my half. Those little gaps are the width of a child’s wrist.",
    action: "Join the halves",
  },
  {
    name: "Keel",
    line: "Weave a sample for Thorn with one Shaman Leaf and one Spider Silk. A pair of Spellbinder Cuffs from your class commission works too.",
    action: "Weave sample",
  },
  {
    name: "Thorn",
    line: "Look where the seams meet. Two oars, crossed. Mother wore these on the night she took us over the water.",
    action: "Hand over the impression",
  },
];
export function advanceWeaving(w: World) {
  const p = w.p,
    step = weaving[p.weaving];
  if (!step || contact(w)?.name !== step.name) return false;
  if (p.weaving === 1) {
    if (p.materials[5] < 2) return false;
    p.materials[5] -= 2;
  } else if (p.weaving === 3) {
    if (!p.materials[11] || !p.materials[5]) return false;
    p.materials[11]--;
    p.materials[5]--;
  } else if (p.weaving === 4) {
    p.coins += 90;
    p.materials[5] += 3;
  }
  p.weaving++;
  return true;
}

export function hasRequest(
  w: World,
  npc: ReturnType<typeof residents>[number],
) {
  const p = w.p;
  const set = classSet(p.job);
  if (
    set &&
    w.stage === set.stage &&
    set.pieces[p.kits[p.job]] &&
    artisan(set, set.pieces[p.kits[p.job]]).role === npc.role
  )
    return true;
  const stop = relay[p.relay];
  if (stop && towns[stop.town].stage === w.stage && npc.role === stop.role)
    return true;
  if (npc.role === "Keeper") {
    const i = towns.findIndex((t) => t.stage === w.stage);
    return p.contracts[i] === -1 || p.contracts[i] === towns[i].count;
  }
  return (
    weaving[p.weaving]?.name === npc.name ||
    errands.some((job, i) =>
      p.parcels[i] === 0
        ? job.from === npc.name
        : p.parcels[i] === 1 && job.to === npc.name,
    )
  );
}
