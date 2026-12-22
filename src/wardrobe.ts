// Keys are stable save IDs. The first five slots keep their pre-0.8 indices.
export const slots = [
  "Main hand",
  "Chest",
  "Shoes",
  "Necklace",
  "Off hand",
  "Hat",
  "Legs",
  "Gloves",
  "Earrings",
  "Bracelet",
  "Cape",
];
export const wearSlots = [1, 2, 3, 5, 6, 7, 8, 9, 10];
export const jewelry = [3, 8, 9];
export const party = ["santa", "bunny", "birthday", "propeller"] as const;
// Slot, name, dye, primary stat, optional class, optional secondary stat.
type Pattern = readonly [number, string, string, number?, number?, number?];
export const designs = {
  shirt: [1, "Homespun Shirt", "#c98959", 1],
  jerkin: [1, "Waxed Leather Jerkin", "#b6633b", 2],
  mail: [1, "Riverstone Mail", "#7297ac", 1],
  plate: [1, "Copper Breastplate", "#df773a", 0, 0, 1],
  brigandine: [1, "Lionguard Brigandine", "#d69c52", 1, 0, 0],
  vest: [1, "Briarhide Vest", "#54894a", 4, 1, 2],
  greencoat: [1, "Windrunner Jacket", "#1d9381", 2, 1, 4],
  robe: [1, "Spider Silk Robe", "#9466d1", 5, 2, 3],
  stars: [1, "Starweaver Robe", "#555ccc", 5, 2, 4],
  doublet: [1, "Cutpurse Doublet", "#664465", 2, 3, 4],
  twilight: [1, "Night Market Leathers", "#90396b", 4, 3, 3],
  clogs: [2, "Wooden Clogs", "#db874c", 0],
  rubber: [2, "Rubber Galoshes", "#fcd441", 1],
  snow: [2, "Snowshoes", "#97dce9", 4],
  shoes: [2, "Dancing Slippers", "#ea658a", 2],
  boots: [2, "Seven League Boots", "#d27d51", 2],
  jade: [3, "Jade Necklace", "#4ad5aa", 4],
  amber: [3, "Amber Torc", "#ffc163", 0],
  moon: [3, "Moonstone Pendant", "#89caff", 5],
  pearl: [3, "River Pearl Choker", "#fff6dd", 1],
  coin: [3, "Lucky Penny Locket", "#ffbe41", 3],
  band: [5, "Blueberry Beret", "#705aba", 3],
  straw: [5, "Orchard Straw Hat", "#f8be4d", 1],
  helm: [5, "Lionguard Helm", "#a4bbd3", 1, 0, 0],
  feather: [5, "Archer’s Cap", "#418c54", 4, 1, 2],
  point: [5, "Wizard’s Hat", "#975be1", 5, 2, 3],
  hood: [5, "Thief’s Hood", "#653759", 2, 3, 4],
  santa: [5, "Santa Hat", "#ec3444"],
  bunny: [5, "Bunny Bonnet", "#fff3da"],
  birthday: [5, "Birthday Hat", "#fa72aa"],
  propeller: [5, "Propeller Beanie", "#42bcde"],
  linen: [6, "Linen Breeches", "#ba895d", 2],
  waders: [6, "Fisher’s Waders", "#457783", 1],
  greaves: [6, "Iron Greaves", "#979dba", 0, 0],
  leggings: [6, "Thornproof Leggings", "#619850", 4, 1],
  silk: [6, "Silk Pantaloons", "#8255bc", 5, 2],
  sash: [6, "Smuggler’s Trousers", "#744866", 2, 3],
  hide: [7, "Leather Vambraces", "#bd774d", 4],
  mitts: [7, "Hearth Mittens", "#d34f43", 1],
  fists: [7, "Forge Gauntlets", "#cf8247", 0, 0],
  fingers: [7, "Fletcher’s Gloves", "#7ca958", 4, 1],
  cuffs: [7, "Spellbinder Cuffs", "#ae76eb", 5, 2],
  wraps: [7, "Lockpick Wraps", "#775a83", 2, 3],
  amethyst: [8, "Amethyst Earrings", "#da87ff", 5],
  hoops: [8, "Gold Hoops", "#ffd958", 3],
  drops: [8, "Sea Glass Drops", "#69edc1", 2],
  coral: [8, "Coral Studs", "#ff8266", 1],
  garnet: [9, "Garnet Bracelet", "#ff5570", 0],
  chain: [9, "Silver Chain Bracelet", "#b4e7ff", 4],
  beads: [9, "Prayer Beads", "#db98fe", 5],
  knot: [9, "Sailor’s Knot", "#edac5a", 1],
  cord: [9, "Braided Wish Cord", "#7bf7ae", 3],
  shawl: [10, "Traveling Shawl", "#b67554", 1],
  poncho: [10, "Raincatcher Poncho", "#e7b44c", 3],
  justice: [10, "Cape of Justice", "#c33542", 0, 0],
  mantle: [10, "Leafshadow Mantle", "#44995e", 4, 1],
  aurora: [10, "Aurora Veil", "#7588ed", 5, 2],
  cloak: [10, "Thief’s Cloak", "#583c73", 2, 3],
  // Quest and boss rewards are outside the normal roll pool.
  moonthread: [1, "Moonthread Robe", "#3776bb", 5, 2, 3],
  cloud: [2, "Cloud Boots", "#c1eeff", 2],
  guard: [1, "Guard Mantle", "#e17650", 1],
  trail: [2, "Trail Boots", "#7bcc67", 4],
  tide: [3, "Tideglass Necklace", "#63e4f3", 5],
  sun: [3, "Sun Charm", "#ffd961", 3],
  toll: [3, "Ferryman’s Obol", "#59ffdf", 1, undefined, 3],
  spore: [3, "King’s Sporeheart", "#fc756e", 1],
  comet: [8, "Cometfall Earrings", "#94eaff", 5],
  crown: [9, "Crown of Thorns Bangle", "#ffcf67", 4],
} as const satisfies Record<string, Pattern>;
export type Design = keyof typeof designs;
export const rewards: Design[] = ["cloud", "guard", "trail", "tide", "sun"];
export function pattern(key: Design): Pattern {
  return designs[key];
}
const pools = wearSlots.map((slot) =>
  (Object.keys(designs) as Design[]).filter(
    (k) =>
      pattern(k)[0] === slot &&
      pattern(k)[3] !== undefined &&
      !rewards.includes(k) &&
      !["moonthread", "spore", "comet", "crown", "toll"].includes(k),
  ),
);
export function choose(slot: number, job: number | undefined, roll: number) {
  const options = pools[wearSlots.indexOf(slot)].filter(
    (k) => pattern(k)[4] === job,
  );
  return options[Math.floor(roll * options.length)];
}
