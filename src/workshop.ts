import { pattern } from "./wardrobe.ts";
import {
  type Profile,
  type Item,
  stats,
  collections,
  equippedPieces,
  type Collection,
  type Recipe,
} from "./profile.ts";
import { errands, relay } from "./lore.ts";
import { contact, towns, type residents, type World } from "./world.ts";

// Each recipe consumes two distinct stacks. Set membership follows the
// design, so found, bought and banked pieces count just like crafted ones.

export function setText(p: Profile, set: Collection) {
  return (
    set.name +
    " · " +
    equippedPieces(p, set) +
    "/3 · 2 pieces +2 " +
    stats[set.stat] +
    " · 3 pieces +3 Luck"
  );
}
export function result(recipe: Recipe): Item {
  const design = recipe[0],
    spec = pattern(design),
    starter = spec[4] === undefined;
  return {
    design,
    slot: spec[0],
    tier: 1,
    power: starter ? 3 : 6,
    minLevel: starter ? 1 : 4,
    perk: -1,
  };
}
export function craftBlock(w: World, set: Collection, recipe: Recipe) {
  const p = w.p;
  if (
    !collections.includes(set) ||
    !set.pieces.includes(recipe) ||
    w.stage !== set.stage ||
    contact(w)?.role !== "Armor"
  )
    return "Visit armorer";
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
  if (w.p.weaving === 3 && recipe[0] === "cuffs") w.p.weaving++;
  return true;
}

// Stage 3 advances only inside craft(), after both stacks have been debited.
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
    line: "Make a pair of cuffs at my bench. Keep them. I’ll take an impression of the seam for Thorn.",
    action: "Open workshop",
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
  if (!step || contact(w)?.name !== step.name || p.weaving === 3) return false;
  if (p.weaving === 1) {
    if (p.materials[5] < 2) return false;
    p.materials[5] -= 2;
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
