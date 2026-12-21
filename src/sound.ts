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
export function music(stage: number) {
  if (!ctx || ctx.state !== "running") return;
  if (next < ctx.currentTime) next = ctx.currentTime;
  while (next < ctx.currentTime + 0.14) {
    const root = [48, 43, 45, 41, 48, 45, 41, 43][(beat >> 3) % 8] + stage * 2;
    const third = [2, 5].includes((beat >> 3) % 8) ? 3 : 4;
    if (beat % 4 === 0) tone(root - 12, next, 1.1, 0.085, "triangle");
    tone(
      root + [0, 7, 12, 7, third, 7, 12, 7][beat % 8],
      next,
      0.55,
      0.045,
      "triangle",
    );
    if (beat % 2 === 0 || beat % 7 === 0)
      tone(
        root +
          12 +
          [0, third, 7, 12, 7, third, 14, 7][Math.floor((beat * 5) / 3) % 8],
        next,
        0.74,
        0.041,
      );
    next += 0.173 - stage * 0.012;
    beat++;
  }
}
export function chime(name: string) {
  if (!ctx || ctx.state !== "running") return;
  const notes: Record<string, number[]> = {
    jump: [64, 71],
    bell: [84, 91, 96],
    slash: [48, 42],
    hurt: [44, 39],
    hit: [56],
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
