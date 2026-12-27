// Stage → render theme indirection. Theme arrays are indexed by stage ID and
// stay aligned with `areas`. New stages may reuse an existing vista or
// platform theme, or append a new entry to the painter registry first.
// IDs 0–36 are fixed so existing saves and stage geometry stay stable.
// prettier-ignore
export const vistas = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21,
  22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40,
  41, 42, 43, 44,
] as const;
// prettier-ignore
export const platforms = [
  "garden", "garden", "garden", "pier", "sand", "pier-peach", "gem", "coral",
  "gem", "stone", "garden-deep", "pier", "sand", "plain", "garden", "garden",
  "pier", "pier", "sand-glass", "sand", "garden-ember", "plain", "pier-stone",
  "garden", "garden", "garden-lime", "pier-wisp", "gem", "sand", "pier-gem",
  "sand", "garden-ember", "garden", "stone", "gem", "gem-quartz", "stone",
  "stone", "pier-gem", "sand-glass", "gem", "pier", "garden-lime", "stone",
  "pier-stone",
] as const;
export type PlatformTheme = (typeof platforms)[number];
export function vistaFor(stage: number): number {
  return vistas[stage] ?? 0;
}
export function platformFor(stage: number): PlatformTheme {
  return platforms[stage] ?? "plain";
}
