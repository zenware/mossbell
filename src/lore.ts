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
  if (kind !== 0) return kind;
  if ([15, 16, 17, 24].includes(stage)) return 14;
  return [7, 25].includes(stage) ? 15 : 0;
}
export const origin =
  "Before the roads, five villages clung to the rim of a lake. One spring the lake rose so fast that the ferrymen tied a bell to the tallest willow. Its last note woke the roots under the water. They lifted the lake bed in great folds, leaving a wall of ore, a forest in the air, a maze of canals and a dry sea of red sand. The old shoreline is the road you walk today.";
export const customs = [
  {
    meal: "Honey bun",
    mayor: "Alder",
    food: "Crumb",
    armor: "Flax",
    potions: "Basil",
    story:
      "Willowbell grew around the ferrymen’s tree. When a child takes their first steps, a neighbor ties a little brass bell to a branch. The oldest bells hang lowest. Leave a honey bun there for the boatmen.",
    hunt: "The nursery keeps its bell ropes soft with slime oil and shell lime. The gatherers can’t get through.",
  },
  {
    meal: "Forge pie",
    mayor: "Hilda",
    food: "Rye",
    armor: "Rivet",
    potions: "Rue",
    story:
      "Ironward’s first smiths found oarlocks buried in the ore. They beat them into hinges for the city gates. Even now every apprentice makes a hinge before a blade, so strangers can always come home.",
    hunt: "The mill wheel drives our bellows. Boars have been rooting under its axle.",
  },
  {
    meal: "Acorn cake",
    mayor: "Hazel",
    food: "Nutmeg",
    armor: "Thorn",
    potions: "Dill",
    story:
      "In Briarholt the willow roots grew into a second forest above the first. Families share a ladder and take turns tending it. At dusk they paint the bottom rung with glowing spore ink for late climbers.",
    hunt: "Slimes and puffcaps are crowding the ladder gardens. Clear a path for the ink makers.",
  },
  {
    meal: "Reed dumpling",
    mayor: "Delta",
    food: "Nori",
    armor: "Keel",
    potions: "Pearl",
    story:
      "Tideglass kept the last deep water. The observatory charts stars in its reflection. On a child’s naming night the family floats a lamp down the canal and calls the name when it passes under the first bridge.",
    hunt: "The marsh lights are drawing naming boats off course. Break the shamans’ hold on the wisps.",
  },
  {
    meal: "Date flatbread",
    mayor: "Zahra",
    food: "Fig",
    armor: "Ochre",
    potions: "Anise",
    story:
      "Saffron Reach stands on the old salt flats. Caravans still navigate by the striped sails of ships stranded on the dunes. A folded sail at a stall means there is a place in the shade for a traveler.",
    hunt: "Mimics have taken the shape of our water chests. Beetles have chewed through the sailcloth.",
  },
];
// Each stop supplies a component for the next town to work on.
export const relay = [
  {
    town: 0,
    id: 0,
    count: 0,
    trail: 0,
    title: "The silent crossing",
    line: "The first ferry bell has split. Will you carry its halves around the old shore? Start in Briarholt. Hazel can trace the crack with spore ink.",
  },
  {
    town: 2,
    id: 1,
    count: 2,
    trail: 2,
    title: "A map in ink",
    line: "Two caps will give me enough ink. See that second line? The break runs right through the clapper. Take my tracing to Delta in Tideglass.",
  },
  {
    town: 3,
    id: 7,
    count: 2,
    trail: 5,
    title: "Under the lamp",
    line: "By wisp light I can read the founder’s mark. This bell was cast in a mold of lake sand. Zahra in Saffron Reach remembers the recipe.",
  },
  {
    town: 4,
    id: 6,
    count: 2,
    trail: 4,
    title: "Sand remembers",
    line: "Crushed beetle shell binds the sand. Here, press the halves into it. Carry the mold to Hilda in Ironward before it dries.",
  },
  {
    town: 1,
    id: 4,
    count: 2,
    trail: 3,
    title: "A second casting",
    line: "Tusk handles keep the heat off my hands. Listen to that clear note! Bring the bell back to Alder in Willowbell. It still needs a waterproof seal.",
  },
  {
    town: 0,
    id: 0,
    count: 2,
    trail: 1,
    title: "First ferry home",
    line: "Lime jelly seals the seam. Help me lift it onto the branch. Can you hear the smaller bells answering from all along the shore?",
  },
];
