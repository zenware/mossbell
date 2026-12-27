// IDs 0–13 are already in saved characters. Keep geography separate from IDs.
export const tower = 13,
  basement = 36;
export const summitDeck = 600;
export const schoolStart = 9;
export const end = 1440;
export const circuit = [
  0, 1, 14, 2, 10, 15, 16, 5, 11, 17, 18, 4, 12, 19, 20, 3, 9, 21, 22, 23,
];
export const branches = [
  [14, 24, 25, 7],
  [16, 26, 27, 8],
  [18, 28, 29, 30],
  [20, 31, 32, 33],
  [22, 6, 34, 35],
];
export const summits = branches.map((b) => b[3]);
// Optional off-atlas spur maps: [area ID, parent area, gate x, level].
export const spurs: [number, number, number, number][] = [
  [37, 24, 1000, 9], // Overgrown Temple
  [38, 26, 960, 10], // Bioluminescent Grotto
  [39, 28, 960, 10], // Leviathan Graveyard
  [40, 29, 1040, 13], // Glacier Cave
  [41, 8, 860, 17], // Airship Dock
  [42, 31, 1040, 9], // Bamboo Forest
  [43, 32, 900, 13], // Cliffside Monastery
  [44, 34, 920, 14], // Clockwork Tower
];
export const areas = [
  "Willowbell",
  "Honeyleaf Hill",
  "Whisper Woods",
  "Old Mill Road",
  "Saffron Dunes",
  "Reedwater Marsh",
  "Crystal Mine",
  "Mooncap Keep",
  "Sky Ruins",
  "Ironward",
  "Briarholt",
  "Tideglass",
  "Saffron Reach",
  "Hidden Belltower",
  "Mossy Fork",
  "Fernbank",
  "Mist Crossing",
  "Glass Pools",
  "Salt Flats",
  "Red Mesa",
  "Boar Pass",
  "Forge Road",
  "Stonebridge",
  "Orchard Lane",
  "Slime Tree",
  "Jelly Crown",
  "Wisp Fen",
  "Storm Spires",
  "Scarab Run",
  "Mirror Cavern",
  "Amber Vault",
  "Bristle Den",
  "Tusk Ridge",
  "Iron Tusk Peak",
  "Golem Works",
  "Quartz Summit",
  "Belltower Basement",
  "Overgrown Temple",
  "Bioluminescent Grotto",
  "Leviathan Graveyard",
  "Glacier Cave",
  "Airship Dock",
  "Bamboo Forest",
  "Cliffside Monastery",
  "Clockwork Tower",
];
export const themes = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 2, 2, 5, 5, 4, 4, 3, 3, 6, 1, 2,
  2, 5, 8, 4, 6, 4, 3, 3, 3, 6, 6, 6, 2, 14, 13, 6, 8, 10, 9, 15,
];
export type Gate = { x: number; to: number; y?: number };
export const townStages = [
  0,
  schoolStart,
  schoolStart + 1,
  schoolStart + 2,
  schoolStart + 3,
];
export function isTownStage(stage: number) {
  return townStages.includes(stage);
}
export const gates: Gate[][] = areas.map(() => []);
export const levels = areas.map(() => 0);
levels[tower] = -1;
export const neighbors: number[][] = areas.map(() => []);
export const edges = new Set<number>();
function road(a: number, b: number, x: number, y = 0) {
  gates[a].push({ x, to: b, y });
  gates[b].push({ x: 48, to: a });
}
for (const [i, id] of circuit.entries()) {
  const town = i % 4 === 0;
  const next = circuit[(i + 1) % circuit.length];
  road(id, next, end);
  if (town) continue;
  const adjacent = i % 2 === 1;
  levels[id] = adjacent ? (i === 1 || i === 19 ? 1 : 2) : 4;
  if (adjacent) edges.add(id);
  for (const d of adjacent ? [i % 4 === 1 ? -1 : 1] : [-2, 2]) {
    const t = circuit[(i + d) % circuit.length];
    if (t) neighbors[id].push(t - schoolStart);
  }
}
for (const branch of branches) {
  const [middle, a, b, c] = branch;
  road(middle, a, 750);
  road(a, b, end);
  road(b, c, end);
  road(c, tower, 1240, 460);
  for (const [i, id] of [a, b, c].entries()) {
    levels[id] = [7, 11, 16][i];
    neighbors[id] = neighbors[middle];
  }
}
// Off-atlas spurs hang from branch trails and reuse a branch's material bias.
for (const [id, parent, x, level] of spurs) {
  road(parent, id, x);
  levels[id] = level;
  neighbors[id] = neighbors[parent];
}
// On the upper walk only. The original ground-level routes stay intact.
for (const from of summits) {
  const others = summits.filter((to) => to !== from);
  others.forEach((to, i) =>
    gates[from].push({ to, x: 635 + i * 170, y: summitDeck }),
  );
}
road(tower, basement, 405);
levels[basement] = 20;
export const routes = gates.map((gs) => gs.map((g) => g.to));
export function openGates(stage: number, origin: number) {
  return stage === tower
    ? gates[tower].filter((g) => g.to === origin || g.to === basement)
    : gates[stage];
}
// Number bitsets remain JSON compatible beyond the 32-bit bitwise limit.
export function marked(mask: number, id: number) {
  return Math.floor(mask / 2 ** id) % 2 === 1;
}
export function mark(mask: number, id: number) {
  return marked(mask, id) ? mask : mask + 2 ** id;
}
