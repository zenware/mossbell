// Shared, resolution-independent drawing primitives in local design units.
export type Paint = string | CanvasGradient;
export const ink = "#432038",
  cream = "#fff2ce",
  gold = "#ffbc3e",
  white = "#fffdf4";
export function brush(c: CanvasRenderingContext2D) {
  c.lineCap = c.lineJoin = "round";
  function shade(y: number, h: number, a: string, b: string, mid?: string) {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, a);
    if (mid) g.addColorStop(0.54, mid);
    g.addColorStop(1, b);
    return g;
  }
  function fill(p: Path2D, color: Paint, b: number, edge: string) {
    c.fillStyle = color;
    c.fill(p);
    if (b) {
      c.strokeStyle = edge;
      c.lineWidth = b;
      c.stroke(p);
    }
  }
  function path(s: string, col: Paint, b = 2, edge = ink) {
    fill(new Path2D(s), col, b, edge);
  }
  function line(s: string, col: Paint, b = 2) {
    c.strokeStyle = col;
    c.lineWidth = b;
    c.stroke(new Path2D(s));
  }
  function dot(
    x: number,
    y: number,
    w: number,
    h: number,
    col: Paint,
    b = 0,
    angle = 0,
    edge = ink,
  ) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    fill(p, col, b, edge);
  }
  function rect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    col: Paint,
    b = 1.5,
    edge = ink,
  ) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    fill(p, col, b, edge);
  }
  function at(
    x: number,
    y: number,
    scale: number,
    angle: number,
    paint: () => void,
  ) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    paint();
    c.restore();
  }
  function pair(paint: (side: number) => void) {
    for (const d of [-1, 1]) {
      c.save();
      c.scale(d, 1);
      paint(d);
      c.restore();
    }
  }
  function star(x: number, y: number, r: number, col: Paint = cream, b = 0) {
    at(x, y, r / 10, 0, () =>
      path("M0 -10Q2 -1 8 0Q2 1 0 10Q-2 1 -8 0Q-2 -1 0 -10", col, b),
    );
  }
  function bell(x: number, y: number, s: number) {
    at(x, y, s, 0, () => {
      dot(0, -7, 3, 3, gold, 1.6);
      dot(0, 6, 3, 3, gold, 1.6);
      path(
        "M-10 5C-6 3 -10 -7 0 -7S6 3 10 5Q0 3 -10 5Z",
        shade(-7, 12, "#fff181", "#e77118", gold),
      );
      dot(-3, -3, 2, 1.5, white);
      line("M-8 3Q0 2 8 3", cream, 1.3);
    });
  }
  return { shade, path, line, dot, rect, at, pair, star, bell };
}
export type Brush = ReturnType<typeof brush>;
