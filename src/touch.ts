export type StickDirection = "" | "left" | "right" | "up" | "down";
// Acquire outside 22% of the stick radius, release below 14% to avoid chatter.
export const STICK_DEADZONE = 0.22;
export const STICK_RELEASE = 0.14;
export const STICK_HORIZONTAL_BIAS = 1.15;
export function clampStick(dx: number, dy: number, radius: number) {
  const distance = Math.hypot(dx, dy);
  if (!radius || distance <= radius || !distance)
    return { x: dx, y: dy, distance };
  return {
    x: (dx / distance) * radius,
    y: (dy / distance) * radius,
    distance: radius,
  };
}
// Digital four-way output for a side-scroller. Dominant axis wins; horizontal
// gets a small bias so left/right stays easy during slightly diagonal drags.
export function stickDirection(
  dx: number,
  dy: number,
  previous: StickDirection = "",
  radius = 1,
): StickDirection {
  if (!(radius > 0)) return "";
  const x = dx / radius,
    y = dy / radius,
    distance = Math.hypot(x, y);
  if (distance < (previous ? STICK_RELEASE : STICK_DEADZONE)) return "";
  if (Math.abs(x) * STICK_HORIZONTAL_BIAS >= Math.abs(y))
    return x > 0 ? "right" : x < 0 ? "left" : "";
  return y > 0 ? "down" : "up";
}
