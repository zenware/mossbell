import { themes } from "./regions.ts";
let ctx: AudioContext | undefined,
  beat = 0,
  next = 0;
export function enable(on: boolean) {
  try {
    if (!on) {
      ctx?.suspend();
      return false;
    }
    ctx ??= new AudioContext();
    void ctx.resume();
    next = ctx.currentTime;
    return true;
  } catch {
    return false;
  }
}
function tone(
  note: number,
  at: number,
  length: number,
  volume: number,
  type: OscillatorType = "sine",
) {
  if (!ctx) return;
  const s = ctx.createOscillator(),
    g = ctx.createGain();
  s.type = type;
  s.frequency.value = 440 * 2 ** ((note - 69) / 12);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(volume, at + 0.009);
  g.gain.exponentialRampToValueAtTime(0.0001, at + length);
  s.connect(g).connect(ctx.destination);
  s.start(at);
  s.stop(at + length);
}
// All pitches, including the passing notes, are scale degrees from the tonic.
export const modes = {
  Ionian: [0, 2, 4, 5, 7, 9, 11],
  Dorian: [0, 2, 3, 5, 7, 9, 10],
  Phrygian: [0, 1, 3, 5, 7, 8, 10],
  Lydian: [0, 2, 4, 6, 7, 9, 11],
  Mixolydian: [0, 2, 4, 5, 7, 9, 10],
  Aeolian: [0, 2, 3, 5, 7, 8, 10],
};
type Style = {
  mode: keyof typeof modes;
  chords: number[];
  accents: number[];
  figure: number[];
  voice: OscillatorType;
  color: number;
};
const folk: Style = {
  mode: "Ionian",
  chords: [0, 3, 5, 4],
  accents: [0, 3],
  figure: [0, 2, 4, 7, 4, 2],
  voice: "sine",
  color: 2,
};
const jig: Style = {
  mode: "Dorian",
  chords: [0, 6, 0, 3],
  accents: [0, 3],
  figure: [0, 4, 7, 2, 4, 7],
  voice: "triangle",
  color: 5,
};
const march: Style = {
  mode: "Mixolydian",
  chords: [0, 6, 3, 0],
  accents: [0, 2, 4, 6],
  figure: [0, 4, 2, 4, 7, 4, 2, 4],
  voice: "square",
  color: 6,
};
const dunes: Style = {
  mode: "Phrygian",
  chords: [0, 1, 0, 1],
  accents: [0, 3, 6],
  figure: [0, 4, 2, 7, 4, 2, 0, 4],
  voice: "triangle",
  color: 1,
};
const boat: Style = {
  mode: "Lydian",
  chords: [0, 1, 4, 0],
  accents: [0, 3],
  figure: [0, 4, 7, 9, 7, 4],
  voice: "sine",
  color: 3,
};
const mine: Style = {
  mode: "Aeolian",
  chords: [0, 5, 2, 6],
  accents: [0, 4],
  figure: [0, 4, 7, 4, 0, 2, 7, 4],
  voice: "triangle",
  color: 5,
};
const settings: [Style, number, number][] = [
  [folk, 48, 0.205],
  [folk, 50, 0.165],
  [jig, 45, 0.157],
  [march, 43, 0.184],
  [dunes, 46, 0.166],
  [boat, 47, 0.245],
  [mine, 42, 0.23],
  [{ ...mine, accents: [0, 3, 5] }, 41, 0.15],
  [{ ...boat, chords: [0, 4, 1, 0] }, 51, 0.18],
  [march, 45, 0.155],
  [jig, 50, 0.179],
  [boat, 49, 0.261],
  [dunes, 45, 0.148],
  [{ ...folk, figure: [0, 4, 7, 9, 7, 4] }, 48, 0.32],
  [{ ...boat, mode: "Aeolian", chords: [0, 5, 3, 0] }, 45, 0.29],
  [
    { ...march, chords: [0, 5, 3, 0], figure: [0, 4, 7, 4, 0, 2, 7, 4] },
    43,
    0.172,
  ],
];
export function compose(stage: number) {
  const theme = themes[stage];
  const [style, base, speed] = settings[theme];
  const { mode, figure, accents, chords, color } = style;
  const scale = modes[mode];
  function pitch(n: number) {
    return 12 * Math.floor(n / 7) + scale[((n % 7) + 7) % 7];
  }
  let seed = stage + 129;
  function draw() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const meter = figure.length,
    pulse = speed * (0.95 + 0.1 * draw());
  // Repeat a two-bar question, varying the answer and resolving the final bar.
  const motif = Array.from({ length: meter * 2 }, (_, i) =>
    accents.includes(i % meter)
      ? Math.floor(draw() * 3) * 2
      : draw() < 0.32
        ? null
        : Math.floor(draw() * 7),
  );
  const melody: (number | null)[] = [],
    bass: number[] = [],
    arp: number[] = [],
    grace: (number | null)[] = [];
  for (let bar = 0; bar < 8; bar++) {
    const chord = bar === 7 ? 0 : chords[bar % 4];
    const root = chord > 4 ? chord - 7 : chord;
    bass.push(pitch(style === mine ? 0 : root));
    for (let j = 0; j < meter; j++) {
      const interval = motif[(bar % 2) * meter + j];
      let n = interval === null ? null : root + interval;
      if (j === 0 && bar % 2 === 0) n = 0;
      if (j === 1 && bar % 2 === 0) n = color;
      if (bar % 4 === 2 && j > 1 && n !== null) n += 2;
      if (bar % 4 === 3 && j >= meter - 3)
        n = bar === 7 ? (j === meter - 3 ? 0 : null) : meter - j;
      if (theme === 13 && j % 3) n = null;
      melody.push(n === null ? null : pitch(n));
      arp.push(pitch(root + figure[j]));
      grace.push(
        n !== null &&
          j > 0 &&
          (style === jig || style === dunes) &&
          draw() < 0.28
          ? pitch(n + 1)
          : null,
      );
    }
  }
  return { style, base, pulse, meter, melody, bass, arp, grace, theme };
}
export const scores = themes.map((_, stage) => compose(stage));
let region = -1;
export function music(stage: number) {
  if (!ctx || ctx.state !== "running") return;
  if (region !== stage) {
    region = stage;
    beat = 0;
    next = ctx.currentTime + 0.04;
  }
  const { style, base, pulse, meter, melody, bass, arp, grace, theme } =
    scores[stage];
  next = Math.max(next, ctx.currentTime);
  while (next < ctx.currentTime + 0.14) {
    const i = beat % melody.length,
      j = i % meter;
    const accent = style.accents.includes(j);
    if (!j)
      tone(base + bass[i / meter] - 12, next, pulse * meter, 0.068, "triangle");
    if (accent && (style === march || style === dunes)) {
      tone(j === 0 ? 39 : 52, next, 0.11, 0.057, "triangle");
      tone(78, next, 0.032, 0.012, "square");
    }
    if ((style === boat || j % 2) && theme !== 13)
      tone(base + arp[i], next, pulse * 2, 0.025, "triangle");
    const n = melody[i],
      g = grace[i];
    if (n !== null) {
      const at = next + (g === null ? 0 : 0.048);
      if (g !== null) tone(base + 12 + g, next, 0.063, 0.028, style.voice);
      const vol = style.voice === "square" ? 0.012 : 0.05;
      tone(
        base + 12 + n,
        at,
        pulse * (accent ? 2.7 : 1.6),
        accent ? vol : vol * 0.72,
        style.voice,
      );
      if (theme === 13 || style === boat)
        tone(base + 24 + n, at + 0.023, pulse * 3, 0.014);
    }
    beat++;
    next += pulse;
  }
}
export function chime(name: string, arm = "", force = 1) {
  if (!ctx || ctx.state !== "running") return;
  if (name === "land") {
    tone(41, ctx.currentTime, 0.08, 0.044, "triangle");
    return;
  }
  if (name === "slash" || name === "hit") {
    const at = ctx.currentTime;
    const arrow = arm === "bow" || arm === "crossbow";
    const magic = arm === "staff" || arm === "wand";
    const blunt = arm === "club" || arm === "stick" || arm === "axe";
    if (name === "hit") {
      tone(
        40 - force * 2,
        at,
        0.065 + force * 0.016,
        0.04 + force * 0.01,
        "sine",
      );
      if (force >= 3) tone(76, at + 0.022, 0.1, 0.03, "triangle");
    } else if (arrow || magic) {
      tone(arrow ? 78 : 83, at, 0.12, 0.04, "triangle");
      tone(arrow ? 65 : 90, at + 0.03, 0.16, 0.025, "sine");
    } else if (!blunt)
      tone(83 + Math.random() * 5, at, 0.105, 0.026, "triangle");
    // Only the audio clock uses entropy. No draws from the simulation seed.
    const start = ctx.currentTime,
      pitch =
        (name === "slash" ? 57 : 46) +
        (blunt ? -7 : magic ? 10 : arrow ? 5 : 0) +
        Math.random() * 8;
    const spacing = 0.008 + Math.random() * 0.014;
    for (let i = 0; i < 5; i++)
      tone(
        pitch - i * (3 + Math.random()),
        start + i * spacing,
        0.05 + Math.random() * 0.06,
        0.044 - i * 0.005,
        "triangle",
      );
    return;
  }
  const notes: Record<string, number[]> = {
    jump: [64, 71],
    bell: [84, 91, 96],

    hurt: [44, 39],

    poof: [63, 70, 75],
    portal: [72, 76, 79, 84, 88],
  };
  notes[name].forEach((n, i) =>
    tone(n, ctx!.currentTime + i * 0.06, 0.26, 0.08, "triangle"),
  );
}
// Touch browsers can defer audio until the finger lifts.
export function unlock() {
  if (ctx && ctx.state !== "running") void ctx.resume().catch(() => {});
}
