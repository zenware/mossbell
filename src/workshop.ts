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
import { contact, type World } from "./world.ts";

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
  return true;
}
