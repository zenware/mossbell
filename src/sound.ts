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
// Each map has a tonic, pulse (seconds), bass line, melody, voice and meter.
// Notes are semitone offsets, null leaves space for the accompaniment.
type Score = [
  number,
  number,
  number[],
  (number | null)[],
  OscillatorType,
  number,
];
export const scores: Score[] = [
  [
    48,
    0.18,
    [0, 5, 7, 0],
    [4, 7, 12, null, 11, 7, 4, 2, 0, null, 4, 7, 9, 7, 4, null],
    "sine",
    4,
  ],
  [
    50,
    0.145,
    [0, 7, 9, 5],
    [7, 9, 12, 9, 7, null, 4, 7, 2, 4, 7, null],
    "triangle",
    3,
  ],
  [
    45,
    0.218,
    [0, 3, 5, -2],
    [12, null, 7, 10, 5, null, 3, 7, 2, null, 0, null],
    "sine",
    6,
  ],
  [
    43,
    0.16,
    [0, 0, 5, 7],
    [0, 7, 4, 7, 12, null, 11, 9, 7, 4, 2, null, 7, 2, 4, null],
    "triangle",
    4,
  ],
  [
    46,
    0.158,
    [0, 1, 5, 0],
    [0, 1, 4, 5, 7, 8, 7, null, 5, 4, 1, 0, 7, 4, 1, null],
    "triangle",
    4,
  ],
  [
    47,
    0.242,
    [0, 5, 3, 10],
    [7, null, 10, 14, null, 12, 10, null, 7, 5, 3, null],
    "sine",
    3,
  ],
  [
    42,
    0.2,
    [0, -2, 3, -5],
    [0, null, 12, 7, null, 3, 10, null, 7, 2, null, 14],
    "triangle",
    6,
  ],
  [
    41,
    0.139,
    [0, 3, 7, 8],
    [0, 3, 7, 12, 10, 7, 3, 7, 8, null, 7, 5, 3, 2, 0, null],
    "triangle",
    4,
  ],
  [
    51,
    0.174,
    [0, 7, 5, 9],
    [7, 12, 16, null, 14, 12, 19, null, 16, 14, 9, null],
    "sine",
    3,
  ],
  [
    43,
    0.142,
    [0, 5, 0, 7],
    [0, 0, 7, null, 12, 7, 4, null, 5, 5, 9, 7, 12, 11, 7, null],
    "square",
    4,
  ],
  [
    50,
    0.206,
    [0, -3, 5, 7],
    [4, 7, null, 9, 12, 14, 16, null, 12, 9, 7, null],
    "triangle",
    6,
  ],
  [
    49,
    0.255,
    [0, 5, -2, 3],
    [12, 14, 15, null, 10, 7, 5, null, 3, 7, 10, null, 14, 10, 7, null],
    "sine",
    4,
  ],
  [
    45,
    0.15,
    [0, 1, 7, 5],
    [7, 8, 7, 4, 1, null, 0, 4, 5, 8, 7, null],
    "triangle",
    3,
  ],
  [
    48,
    0.32,
    [0, 7, 5, 0],
    [12, null, null, 19, null, 16, 14, null, 7, null, 12, null],
    "sine",
    3,
  ],
];
// Related landscapes share a key and instrumentation, with local variations.
for (let i = scores.length; i < themes.length; i++) {
  const [root, pulse, bass, tune, voice, meter] = scores[themes[i]];
  const rotate = (i * 5) % tune.length;
  const melody = tune
    .slice(rotate)
    .concat(tune.slice(0, rotate))
    .map((n, j) =>
      n === null ? null : n + (j % 4 === 0 ? 7 : j % 5 === 0 ? -5 : 0),
    );
  melody.push(0, i % 2 ? 7 : 12, null, [0, 2, 3, 5, 7, 9, 10, 12][i % 8]);
  scores.push([
    root + (i % 5) - 2,
    pulse * (0.89 + 0.035 * (i % 7)),
    [...bass].reverse(),
    melody,
    voice,
    meter,
  ]);
}
let region = -1;
export function music(stage: number) {
  if (!ctx || ctx.state !== "running") return;
  if (region !== stage) {
    region = stage;
    beat = 0;
    next = ctx.currentTime + 0.04;
  }
  const [base, pulse, bass, tune, voice, meter] = scores[stage];
  if (next < ctx.currentTime) next = ctx.currentTime;
  while (next < ctx.currentTime + 0.14) {
    const bar = Math.floor(beat / meter),
      root = base + bass[bar % bass.length];
    if (beat % meter === 0)
      tone(root - 12, next, pulse * meter, 0.072, "triangle");
    const offset = tune[beat % tune.length];
    if (offset !== null) {
      const note = base + 12 + offset;
      tone(note, next, pulse * 2.3, voice === "square" ? 0.013 : 0.046, voice);
      if (stage === 13 || stage === 11)
        tone(note + 12, next + 0.026, pulse * 3, 0.014);
    }
    if (beat % 2 === 1)
      tone(
        root +
          [
            7,
            12,
            7,
            stage === 0 || stage === 1 || stage === 9 || stage === 10 ? 4 : 3,
          ][(beat >> 1) % 4],
        next,
        pulse * 1.6,
        0.023,
        "triangle",
      );
    beat++;
    next += pulse;
  }
}
export function chime(name: string) {
  if (!ctx || ctx.state !== "running") return;
  if (name === "slash" || name === "hit") {
    // Only the audio clock uses entropy. No draws from the simulation seed.
    const start = ctx.currentTime,
      pitch = (name === "slash" ? 57 : 46) + Math.random() * 8;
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
