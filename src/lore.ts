// Creature order is part of the save format. Append new species.
export const beasts = [
  "Slime",
  "Puffcap",
  "Snail",
  "Bat",
  "Boar",
  "Spider",
  "Beetle",
  "Wisp",
  "Mimic",
  "Sprout",
  "Golem",
  "Shaman",
  "Cap King",
  "Sky Warden",
  "The Drowned Ferryman",
];
export function guideGoal(kind: number) {
  return kind >= 12 ? 1 : 5;
}

// Material IDs 0–13 follow the bestiary. New varieties append to preserve saves.
export const materials = [
  "Lime Slime Drop",
  "Mushroom Cap",
  "Spiral Shell",
  "Bat Wing",
  "Boar Tusk",
  "Spider Silk",
  "Beetle Shell",
  "Wisp Ember",
  "Mimic Key",
  "Sprout Root",
  "Golem Shard",
  "Shaman Leaf",
  "Royal Spores",
  "Sky Plume",
  "Azure Slime Drop",
  "Rose Slime Drop",
];
export function harvest(kind: number, stage: number) {
  if (kind === 14) return -1; // The Ferryman drops only his obol and gold.
  if (kind !== 0) return kind;
  if ([15, 16, 17, 24].includes(stage)) return 14;
  return [7, 25].includes(stage) ? 15 : 0;
}
export const customs = [
  {
    meal: "Honey bun",
    special: "Five-leaf tart",
    foodStat: 3,
    boost: 2,
    effect: "+2 Luck",
    mayor: "Alder",
    food: "Crumb",
    armor: "Flax",
    potions: "Basil",
    greeting:
      "One bun for you. I leave the little ones in the fork of the willow. They’re always gone by morning.",
    hunt: "The nursery keeps its bell ropes soft with slime oil and shell lime. The gatherers can’t get through.",
  },
  {
    meal: "Forge pie",
    special: "Bellows stew",
    foodStat: 0,
    boost: 4,
    effect: "+4 Strength",
    mayor: "Hilda",
    food: "Rye",
    armor: "Rivet",
    potions: "Rue",
    greeting:
      "Pinch the crust in a loop, like this. Granddad called it an oarlock. I’ve only ever seen one on a gate.",
    hunt: "The mill wheel drives our bellows. Boars have been rooting under its axle.",
  },
  {
    meal: "Acorn cake",
    special: "Canopy skewers",
    foodStat: 4,
    boost: 4,
    effect: "+4 Dexterity",
    mayor: "Hazel",
    food: "Nutmeg",
    armor: "Thorn",
    potions: "Dill",
    greeting:
      "If you’re taking cake up the ladders, save the heel. The little lights on the bottom rung need feeding too.",
    hunt: "Slimes and puffcaps are crowding the ladder gardens. Clear a path for the ink makers.",
  },
  {
    meal: "Reed dumpling",
    special: "Lantern broth",
    foodStat: -1,
    boost: 2,
    effect: "+2 mana/s",
    mayor: "Delta",
    food: "Nori",
    armor: "Keel",
    potions: "Pearl",
    greeting:
      "We wrap a dumpling in the reed that held your naming lamp. Mine took three nights to come back.",
    hunt: "The marsh lights are drawing naming boats off course. Break the shamans’ hold on the wisps.",
  },
  {
    meal: "Date flatbread",
    special: "Saltwind dates",
    foodStat: 2,
    boost: 4,
    effect: "+4 Agility",
    mayor: "Zahra",
    food: "Fig",
    armor: "Ochre",
    potions: "Anise",
    greeting:
      "Take the seat under the striped sail. My father swore he could still steer by those stripes.",
    hunt: "Mimics have taken the shape of our water chests. Beetles have chewed through the sailcloth.",
  },
];
// Each stop supplies a component for the next town to work on.
export const relay = [
  {
    role: "Mayor",
    town: 0,
    id: 0,
    count: 0,
    trail: 0,
    title: "The silent crossing",
    line: "The first ferry bell has split. Will you carry its halves around the old shore? Start in Briarholt. Dill can trace the crack with spore ink.",
  },
  {
    role: "Potions",
    town: 2,
    id: 1,
    count: 2,
    trail: 2,
    title: "A map in ink",
    line: "Two caps will give me enough ink. See that second line? The break runs right through the clapper. Take my tracing to Pearl in Tideglass.",
  },
  {
    role: "Potions",
    town: 3,
    id: 7,
    count: 2,
    trail: 5,
    title: "Under the lamp",
    line: "By wisp light I can read the founder’s mark. This bell was cast in a mold of lake sand. Ochre in Saffron Reach remembers the recipe.",
  },
  {
    role: "Armor",
    town: 4,
    id: 6,
    count: 2,
    trail: 4,
    title: "Sand remembers",
    line: "Crushed beetle shell binds the sand. Here, press the halves into it. Carry the mold to Anvil in Ironward before it dries.",
  },
  {
    role: "Weapons",
    town: 1,
    id: 4,
    count: 2,
    trail: 3,
    title: "A second casting",
    line: "Tusk handles keep the heat off my hands. Listen to that clear note! Bring the bell to Flax in Willowbell. It still needs a waterproof seal.",
  },
  {
    role: "Armor",
    town: 0,
    id: 0,
    count: 2,
    trail: 1,
    title: "First ferry home",
    line: "Lime jelly seals the seam. Help me lift it onto the branch. Can you hear the smaller bells answering from all along the shore?",
  },
];

// Material IDs double as keys for the observations in Supplies.
export const observations = [
  "A fleck of brass turns slowly in the jelly. Lime slimes spend the night licking the willow’s lowest bells.",
  "The gills give off a weak green light. A thumb drawn across them leaves a line that shines until dawn.",
  "A chalky ring marks each spring. The innermost rings enclose a grain of red sand.",
  "The thin skin is stippled with ore dust. Fold it against a lamp and the veins look like the channels below Tideglass.",
  "A polished groove runs around the base. Millers slip a cord through it to lift a hot mold.",
  "Marsh spiders set a second web below the first. Its threads tighten when wet, keeping the egg cradle above the water.",
  "Crush it between two stones and even dry sand will hold an impression.",
  "It burns cold. Hold it behind a worn coin and the face on the other side shows through.",
  "Still warm at the teeth. A mimic grows its key first and builds a chest around whatever it fits.",
  "Coiled tight around a rusted nail. Even the smallest sprouts have a taste for old timber.",
  "A row of square peg holes interrupts the stone. Each hole contains a curl of tarred rope.",
  "The veins run in pairs. Cover one with a finger and the other trembles like a plucked string.",
  "Ordinary caps turn toward the sun. These turn toward the nearest patch of sleeping roots.",
  "Salt crystals cling to the quill, high above the last clouds.",
  "A cool blue bead. The slimes at the crossing gather under the lamps and turn the same shade by morning.",
  "A puffcap spore floats at its heart. The pink deepens whenever the cap beds stir.",
];

export const errands = [
  {
    from: "Crumb",
    to: "Rye",
    title: "The small loaf",
    offer:
      "My brother Rye left his bread stamp here. Take him this bun. He’ll know which end to cut.",
    reply:
      "There it is, baked right into the heel. See the two little oars? We used to stamp every loaf that went aboard.",
  },
  {
    from: "Penny",
    to: "Finn",
    title: "A wet ledger",
    offer:
      "Finn keeps the other half of this torn deposit slip. Ask him which of us owes the fare.",
    reply:
      "Our halves fit. The boatman paid for five crossings on the same morning. Nobody ever collected the change.",
  },
  {
    from: "Ash",
    to: "Gilt",
    title: "A measure of ash",
    offer:
      "Would you carry this bow stave to Gilt? I cut it to the length he asked for. Twice as long as any bow I’ve sold.",
    reply:
      "Fits the rowlock perfectly. Tell Ash the grain runs straight all the way to the blade.",
  },
  {
    from: "Nori",
    to: "Basil",
    title: "An unlit wick",
    offer:
      "Basil asked for a wick from the first naming lamp to drift upstream. Wrap this one tight.",
    reply:
      "Still damp. And there’s willow pollen inside the fold. I’ll keep it with the others.",
  },
  {
    from: "Fig",
    to: "Nutmeg",
    title: "A pinch of salt",
    offer:
      "Take my sister this twist of salt. She says the stuff from the high branches tastes just the same.",
    reply:
      "Same little red shells, too. We find them in the forks of the oldest trees.",
  },
];

// Old landing posts along the roads. Each inscription is read in place.
export const landings: Record<number, [string, string]> = {
  1: [
    "Willow landing",
    "Five cuts in the post. A child’s brass bell hangs from the lowest. The wood is worn smooth a whole arm’s length above it.",
  ],
  2: [
    "A ladder foot",
    "Green fingerprints lead up the rungs. Behind the ladder, a mooring ring has grown halfway into the trunk.",
  ],
  3: [
    "The mill hinge",
    "Under the grease, two crossed oars and a number. The hinge turns in a socket lined with blue shell.",
  ],
  5: [
    "Lamp steps",
    "Names scratched into the steps disappear below the water. The same name appears on every fifth step, in a different hand each time.",
  ],
  4: [
    "Striped mast",
    "At the foot of the mast, just above the sand, a brass plate reads ‘Passengers for Willowbell, form a line here.’",
  ],
};
