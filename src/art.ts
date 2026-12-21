import { type World, end, beasts, merchant, elder } from "./world.ts";
import { type Profile, colors, scarves, hues } from "./profile.ts";
export const canvas = document.querySelector("canvas")!;
let c = canvas.getContext("2d")!;
let W = 0,
  H = 0,
  G = 0,
  seed = 1,
  stage = -1;
const ink = "#292441",
  cream = "#fff3c9",
  gold = "#ffbc40";
function rnd(n: number) {
  seed = (seed * 16807) % 2147483647;
  return Math.floor((seed / 2147483647) * n);
}
function box(x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.ceil(w), Math.ceil(h));
}
function oval(x: number, y: number, w: number, h: number, col: string) {
  for (let j = -h; j <= h; j++) {
    const r = Math.round(w * Math.sqrt(1 - (j * j) / (h * h)));
    box(x - r, y + j, r * 2 + 1, 1, col);
  }
}
function star(x: number, y: number, k: number, col = cream) {
  box(x - k, y, 2 * k + 1, 1, col);
  box(x, y - k, 1, 2 * k + 1, col);
  box(x - 1, y - 1, 3, 3, col);
}
function pine(x: number, y: number, h: number, col: string) {
  box(x - 2, y - h, 5, h, col);
  for (let j = 0; j < 4; j++)
    for (let k = 0; k < h * 0.36; k += 2) {
      const w = Math.floor(k * (0.35 + 0.06 * j));
      box(x - w, y - h + j * h * 0.16 + k, 2 * w + 1, 2, col);
    }
}
function tower(x: number, y: number, h: number, r: number) {
  box(x - r, y, 2 * r, h, "#9e94b2");
  box(x - r, y, r + 3, h, "#fff2cc");
  box(x - r, y, 2 * r, 4, "#ce8692");
  for (let j = 0; j < r * 2; j++) {
    const w = Math.round(j * 0.68);
    box(x - w, y - r * 2 + j, w * 2 + 1, 1, "#9f495f");
    box(x - w, y - r * 2 + j, w + 1, 1, "#ef665d");
  }
  box(x, y - r * 2 - 13, 1, 14, "#784462");
  box(x + 1, y - r * 2 - 12, 10, 5, "#eb554c");
  box(x + 7, y - r * 2 - 8, 7, 3, "#fa7664");
  for (let j = 9; j < h; j += 15) box(x - 3, y + j, 3, 7, "#66567d");
}
function tree(x: number, y: number) {
  box(x - 7, y - 109, 15, 110, "#573659");
  box(x - 4, y - 92, 6, 92, "#94515a");
  for (let j = 0; j < 34; j++) box(x - 3 + j, y - 47 - j, 11, 5, "#573659");
  for (let i = 0; i < 32; i++) {
    let a = x + rnd(99) - 50,
      b = y - 102 + rnd(58) - 40,
      r = 12 + rnd(19);
    oval(a, b, r, r - 4, "#205258");
    oval(a, b - 6, r, r - 6, "#237465");
    oval(a, b - 12, r - 2, r - 9, "#52a55c");
    for (let j = 0; j < 9; j++)
      box(a + rnd(25) - 14, b - r - 3 + rnd(10), 5, 3, "#9bd65b");
  }
}
function terrain(x: number, y: number, w: number, h: number) {
  box(x, y, w, h, ink);
  box(x + 2, y + 4, w - 4, h - 6, "#65405a");
  for (let j = 10; j < h - 6; j += 8)
    for (let k = 4 + rnd(7); k < w - 10; k += 13) {
      box(x + k, y + j, 10, 6, ["#533452", "#794855", "#8d5157"][rnd(3)]);
      box(x + k + 2, y + j, 5, 1, "#b06a59");
    }
  if (h > 30) {
    const shade = c.createLinearGradient(0, y, 0, H);
    shade.addColorStop(0, "#37184200");
    shade.addColorStop(1, "#211934ee");
    c.fillStyle = shade;
    c.fillRect(x, y, w, h);
  }
  for (let j = 0; j < w; j += 5) {
    const a = x + j,
      b = 4 + rnd(7);
    box(a, y, 5, b + 4, "#2c3946");
    box(a, y - 2, 5, b + 2, "#287051");
    box(a, y - 2, 5, b - 2, "#6eb545");
    box(a, y - 2, 5, 3, "#c4ef65");
    box(a, y - rnd(5) - 1, 2, 4, "#b1e85b");
    if (rnd(6) === 0) {
      box(a, y - 9, 1, 7, "#38854a");
      star(a, y - 9, 2, [cream, "#ff8181", gold][rnd(3)]);
      box(a, y - 9, 1, 1, "#f18a34");
    }
    if (rnd(11) === 0) {
      const n = rnd(18) + 9;
      box(a, y + 5, 1, n, "#285449");
      for (let i = 7; i < n + 6; i += 4)
        box(a + (i % 8 < 4 ? -2 : 0), y + i, 3, 2, "#5a9948");
    }
  }
}
function layer(width: number, paint: () => void) {
  const target = document.createElement("canvas");
  target.width = width;
  target.height = H;
  const old = c;
  c = target.getContext("2d")!;
  paint();
  c = old;
  return target;
}
let sky: HTMLCanvasElement,
  far: HTMLCanvasElement,
  near: HTMLCanvasElement,
  ground: HTMLCanvasElement;
// Baked landmarks keep the cost of drawing distant scenery independent of density.
function landmarks() {
  for (let x = 98; x < W + 980; x += 235) {
    if (stage === 3) {
      box(x - 18, G - 94, 36, 94, "#cb956e");
      box(x - 14, G - 94, 21, 94, "#ffe0af");
      for (let i = 0; i < 24; i++)
        box(x - i, G - 115 + i, i * 2 + 1, 2, "#bf474e");
      c.save();
      c.translate(x, G - 79);
      c.rotate(0.46);
      for (let i = 0; i < 4; i++) {
        box(-2, -61, 4, 61, "#774454");
        box(2, -60, 12, 42, cream);
        box(4, -57, 8, 3, "#d2ae81");
        c.rotate(Math.PI / 2);
      }
      c.restore();
      oval(x, G - 79, 7, 7, "#673752");
    }
    if (stage === 5) {
      const h = 70 + rnd(74);
      box(x - 12, G - h, 24, h, "#eed5bd");
      box(x, G - h, 13, h, "#b78291");
      oval(x, G - h, 51, 26, "#733867");
      oval(x, G - h - 9, 50, 25, "#eb636b");
      for (let i = 0; i < 7; i++)
        oval(x + rnd(60) - 30, G - h - 12 - rnd(13), 5, 4, cream);
    }
    if (stage === 6) {
      for (let i = 0; i < 7; i++) {
        const a = x + rnd(125),
          h = 35 + rnd(103);
        for (let j = 0; j < h; j++) {
          const r = Math.min(12, Math.floor(j * 0.48));
          box(a - r, G - h + j, 2 * r + 1, 1, "#459ec4");
          box(a - r, G - h + j, r, 1, "#87ecf4");
        }
        star(a, G - h + 4, 3);
      }
    }
    if (stage === 8 || stage === 7) {
      const y = G - (stage === 8 ? 86 + rnd(54) : 0);
      if (stage === 8)
        for (let i = 0; i < 28; i++)
          box(
            x - 60 + i * 2,
            y + i,
            120 - i * 4,
            2,
            i < 6 ? "#ffc788" : "#7778ad",
          );
      for (const dx of [-38, 0, 38]) {
        const a = x + dx,
          h = stage === 7 ? 125 : 45 + rnd(50);
        box(a - 12, y - h, 24, h, "#978aa7");
        box(a - 10, y - h, 9, h, "#e5ccba");
        box(a - 15, y - h, 30, 7, "#ffdc9b");
        box(a - 15, y - 6, 30, 6, "#dac0b2");
        if (stage === 7) {
          box(a - 5, y - h + 17, 10, 23, "#663b76");
          box(a - 3, y - h + 19, 5, 17, gold);
        }
      }
    }
    if (stage === 4 || stage === 1)
      for (let i = 0; i < 30; i++) {
        const a = x + rnd(95) - 45,
          b = G - 63 - rnd(75);
        oval(a, b, 18, 13, stage === 4 ? "#c45178" : "#d9783c");
        oval(a, b - 7, 16, 9, stage === 4 ? "#ff97ad" : "#ffbe49");
      }
  }
}

function scenery(w: World) {
  stage = w.stage;
  camera = 0;
  seed = 39 + stage * 11;
  sky = layer(W, () => {
    const g = c.createLinearGradient(0, 0, 0, G);
    g.addColorStop(0, ["#3785de", "#9057ac", "#17184a"][stage % 3]);
    g.addColorStop(0.65, ["#80e0f6", "#ff9a88", "#564eac"][stage % 3]);
    g.addColorStop(1, cream);
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    const x = W * 0.72,
      y = G * 0.29;
    for (let j = 46; j >= 23; j -= 6) oval(x, y, j, j, "#fff5bb24");
    oval(x, y, 21, 21, "#fff9d4");
    if (stage % 3 === 2)
      for (let j = 0; j < 90; j++) box(rnd(W), rnd(G), 1, 1, cream);
  });
  far = layer(W + 400, () => {
    for (let j = 0; j < W + 400; j += 97) {
      const y = G * (0.18 + rnd(46) / 100);
      for (let k = 0; k < 10; k++) {
        const r = rnd(23) + 6,
          a = j + rnd(88),
          b = y - rnd(16);
        oval(a, b, r + 6, r, "#ffe7ce");
        oval(a, b - 4, r + 3, r, stage % 3 === 2 ? "#adb3e4" : "#fff9e7");
      }
      box(j, y + 16, 108, 3, "#fff6e2");
    }
    for (let i = 0; i < W + 440; i += 42) {
      const h = rnd(67) + 42;
      for (let j = 0; j < h; j += 2) {
        const r = Math.round(4 + j * 0.65);
        box(i - r, G - h + j, 2 * r, 3, "#75b6d6");
        box(i - r, G - h + j, r, 3, "#94d0e1");
      }
    }
    for (let i = 140; i < W + 400; i += 287) {
      tower(i, G - 119, 116, 12);
      tower(i - 22, G - 92, 88, 8);
      tower(i + 18, G - 78, 75, 10);
    }
    for (let i = 0; i < W + 400; i += 5)
      pine(i, G, 39 + rnd(26) + Math.round(15 * Math.sin(i / 46)), "#5095a7");
  });
  near = layer(W + 900, () => {
    for (let i = 0; i < W + 930; i += 9)
      pine(i, G + 6, 23 + rnd(28), "#317e7f");
    for (let i = 0; i < W + 950; i += 23)
      oval(i, G, 18, 12 + rnd(14), "#245b62");
    if (stage < 6) for (let i = 8; i < W + 1050; i += 330) tree(i, G);
    landmarks();
  });
  ground = layer(end + 90, () => {
    for (const [a, b, y] of w.ledges)
      terrain(a, G - y, b - a, y ? 19 : H - G + 5);
    for (let i = 0; i < 45; i++) {
      const x = rnd(end);
      box(x, G - 7, 4, 5, cream);
      oval(x + 2, G - 8, 5, 3, "#b33253");
      oval(x + 2, G - 10, 4, 2, "#ff6951");
      box(x, G - 11, 2, 2, cream);
    }
    box(122, G - 30, 4, 29, "#644052");
    box(110, G - 29, 28, 15, ink);
    box(111, G - 28, 26, 12, "#bb7045");
    box(112, G - 28, 24, 2, "#ffc477");
    box(116, G - 23, 13, 3, cream);
    for (let k = 0; k < 5; k++) box(126 + k, G - 26 + k, 1, 9 - 2 * k, cream);
    for (let i = 0; i < 2; i++) {
      let x = end + (i ? 21 : -21);
      box(x - 5, G - 58, 11, 56, ink);
      box(x - 3, G - 56, 7, 52, "#9386a0");
      box(x - 6, G - 56, 13, 6, "#ffcf72");
      star(x, G - 63, 4, gold);
    }
  });
}
export function resize() {
  const scale = Math.max(1, Math.min(innerWidth / 238, innerHeight / 278));
  W = canvas.width = Math.round(innerWidth / scale);
  H = canvas.height = Math.round(innerHeight / scale);
  G = Math.floor(H * 0.68);
  stage = -1;
}
const rows = [
  "..##...........##..",
  "..#w##.......##w#..",
  "..#wpw#######wpw#..",
  "..#wwwwwwwwwwwww#..",
  ".#wwwwwwwwwwwwwww#.",
  ".#wwwwwwwwwwwwwww#.",
  "#wwwww##wwwww##www#",
  "#wwwww##wwwww##www#",
  "#wwpww##wwwww##wpw#",
  ".#wwwwwwwrwwwwwww#.",
  "..#sssssssssssss#..",
  "...#rrrrrrrrrrr#...",
  "...#ddrrrrrrrdd#...",
  "....#bbbg gbbb#....",
  "...#wbbggggbbbw#...",
  "...#ssbbbbbbbss#...",
  "....##ddddddd##....",
  ".....#########.....",
];
const pal: Record<string, string> = {
  "#": ink,
  w: "#fff9e6",
  s: "#efc6a6",
  p: "#ff9a95",
  r: "#ff503c",
  d: "#922d47",
  b: "#26748a",
  g: gold,
};
let camera = 0;
export function portrait(p: Profile) {
  pal.w = colors[p.fur];
  pal.r = scarves[p.scarf];
  pal.b =
    p.gear[1] >= 0
      ? hues[p.bag[p.gear[1]].tier]
      : ["#4785a5", "#48a56c", "#9659cb", "#6a598a"][p.job];
  const t = layerCat(),
    ctx = t.getContext("2d")!;
  const out = document.createElement("canvas");
  out.width = 52;
  out.height = 56;
  const g = out.getContext("2d")!;
  function rect(x: number, y: number, a: number, b: number, color: string) {
    g.fillStyle = color;
    g.fillRect(x, y, a, b);
  }
  if ([1, 3, 4].includes(p.kind)) {
    ctx.clearRect(0, 0, 38, 6);
    for (const x of [10, 32]) {
      let h = p.kind === 1 ? 22 : p.kind === 4 ? 15 : 11;
      rect(x - 2, 25 - h, 12, h, ink);
      rect(x, 27 - h, 8, h - 3, pal.w);
      rect(x + 2, 29 - h, 4, h - 5, pal.p);
    }
  }
  g.drawImage(t, 7, 16);
  if (p.kind === 5) {
    for (const x of [14, 29]) {
      rect(x, 27, 11, 8, "#574360");
      rect(x + 4, 28, 3, 6, cream);
    }
  }
  if (p.kind === 2) {
    rect(12, 32, 8, 4, cream);
    rect(34, 32, 9, 4, cream);
    rect(24, 33, 5, 3, ink);
  }
  if (p.gear[3] >= 0) rect(24, 41, 5, 5, hues[p.bag[p.gear[3]].tier]);
  return out;
}
let cat: HTMLCanvasElement,
  key = "";

function layerCat() {
  const t = document.createElement("canvas");
  t.width = 38;
  t.height = 36;
  const ctx = t.getContext("2d")!;
  rows.forEach((row, y) =>
    [...row].forEach((key, x) => {
      if (pal[key]) {
        ctx.fillStyle = pal[key];
        ctx.fillRect(2 * x, y * 2, 2, 2);
      }
    }),
  );
  return t;
}
function hero(w: World) {
  const p = w.p;
  const id = [
    p.job,
    p.kind,
    p.scarf,
    p.fur,
    ...p.gear.map((i) => p.bag[i]?.tier),
  ].join();
  if (key !== id) {
    key = id;
    cat = portrait(p);
  }
  const metal = hues[p.bag[p.gear[0]]?.tier ?? 0];
  c.save();
  c.translate(Math.round(w.x), G - Math.round(w.y));
  c.scale(w.dir, 1);
  const run = Math.abs(w.vx) > 0.35,
    hop = w.ground ? (run ? Math.sin(w.t * 0.35) * 3 : 0) : 4;
  for (const d of [-1, 1]) {
    box(d * 6 - 4, -8 - Math.max(0, d * hop), 9, 8, ink);
    box(
      d * 6 - 3,
      -6 - Math.max(0, d * hop),
      6,
      4,
      p.gear[2] >= 0 ? hues[p.bag[p.gear[2]].tier] : "#ad5d48",
    );
  }
  c.translate(0, -4 - Math.round(Math.abs(hop) * 0.6 + Math.sin(w.t * 0.09)));
  for (let j = 0; j < 16; j++)
    box(
      -11 - j,
      -12 + Math.sin(w.t * 0.2 + j * 0.22) * 2 - j * 0.28,
      2,
      6,
      scarves[p.scarf],
    );
  if (p.kind === 2 || p.kind === 5) {
    oval(-17, -5, 10, 5, ink);
    oval(-17, -5, 9, 4, pal.w);
    box(-24, -8, 4, 7, p.kind === 2 ? cream : ink);
  }
  c.drawImage(cat, -26, -52);
  c.translate(14, -7);
  if (p.job === 1) {
    for (let i = -14; i <= 14; i++)
      box(2 + Math.sqrt(196 - i * i) * 0.65, i - 7, 3, 2, metal);
    box(2, -21, 1, 29, cream);
    box(0, -8, 17, 2, gold);
  } else if (p.job === 2) {
    box(1, -25, 4, 33, "#894d42");
    oval(3, -26, 6, 6, ink);
    oval(3, -26, 5, 5, metal);
    star(3, -27, 3, "#bd64ed");
  } else {
    c.rotate(w.slash ? (12 - w.slash) * 0.23 - 0.6 : 0.75);
    if (p.job === 3) {
      box(-19, 3, 14, 4, metal);
      c.scale(0.8, 0.72);
    }

    box(-3, -24, 7, 24, ink);
    box(-2, -23, 5, 18, metal);
    box(-2, -22, 2, 17, "#efffff");
    box(-6, -6, 13, 4, ink);
    box(-5, -5, 11, 2, gold);
  }
  c.restore();
  if (w.slash > 4 && (p.job === 0 || p.job === 3)) {
    for (let j = -28; j <= 28; j++) {
      const r = Math.sqrt(37 ** 2 - j * j);
      box(w.x + w.dir * r - 3, G - w.y - 17 + j, 6, 2, cream);
    }
  }
}
export const particles: {
  x: number;
  y: number;
  vx: number;
  vy: number;
  n: number;
  color: string;
}[] = [];
export function draw(w: World) {
  if (stage !== w.stage) scenery(w);
  const dest = Math.max(
    0,
    Math.min(end + 70 - W, w.x - W * 0.5 + w.dir * W * 0.09),
  );
  camera += (dest - camera) * 0.13;
  const cam = Math.round(camera);
  const dy = Math.round(Math.max(0, w.y - G + 92));
  c.drawImage(sky, 0, 0);
  c.drawImage(far, -Math.round(cam * 0.22), (dy * 0.15) | 0);
  c.drawImage(near, -Math.round(cam * 0.56), (dy * 0.55) | 0);
  if (stage === 6) {
    box(0, 0, W, H, "#13205099");
  } else if (stage % 3) {
    box(0, 0, W, H, stage % 3 === 1 ? "#f05c6a3a" : "#2b146c88");
  }
  c.save();
  c.translate(-cam, dy);
  const open = true;
  oval(end, G - 26, 19, 28, open ? "#4fffee" : "#453863");
  oval(end, G - 26, 15, 26, open ? "#faffc9" : "#31294e");
  c.drawImage(ground, 0, 0);
  for (const [l, , h] of w.ledges.slice(1)) {
    for (const a of [l + 8, l + 19]) box(a, G - h, 3, h, "#74404a");
    for (let n = 3; n < h; n += 7) box(l + 9, G - h + n, 12, 2, "#ecad67");
  }
  if (!stage) {
    for (const [x, col, name] of [
      [merchant, "#b54551", "Fern · Shop"],
      [elder, "#206873", "Pipkin · Quests"],
    ] as const) {
      box(x - 54, G - 75, 108, 73, ink);
      box(x - 51, G - 72, 102, 67, "#f6bc78");
      for (let i = 0; i < 22; i++)
        box(x - 61 + i, G - 75 - i, 122 - i * 2, 3, col);
      for (let i = 0; i < 10; i++)
        box(x - 60 + i * 12, G - 74, 12, 15, i % 2 ? col : cream);
      for (const q of [-40, 22]) {
        box(x + q, G - 46, 18, 23, ink);
        box(x + q + 2, G - 44, 14, 18, gold);
        box(x + q + 8, G - 44, 2, 18, ink);
      }
      box(x - 16, G - 49, 32, 47, ink);
      oval(x, G - 17, 13, 16, col);
      oval(x, G - 33, 14, 12, cream);
      for (const a of [-6, 5]) box(x + a, G - 36, 3, 5, ink);
      label(name, x, G - 104);
    }
  } else {
    for (const [a, b, h] of w.clouds) {
      if (G - h + dy < -35) continue;
      for (let x = a + 9; x < b; x += 16) oval(x, G - h + 9, 12, 9, "#aba9d9");
      box(a, G - h, b - a, 8, cream);
      for (let x = a + 6; x < b; x += 15) oval(x, G - h + 5, 7, 5, cream);
    }
    if (!(w.p.secrets & (1 << stage))) {
      star(700, G - 124, 4, gold);
      for (let j = 1; j < 7; j++)
        star(700 + Math.sin(w.t * 0.04 + j) * 4, G - 124 - 22 * j, 2, gold);
      box(1037, G - 315, 26, 17, ink);
      box(1039, G - 313, 22, 13, gold);
      box(1047, G - 309, 5, 6, ink);
    }
    if (w.y >= 280) label("Cloud path", 695, G - 300);
  }
  label("Trails", end, G - 80);

  for (let j = 0; j < 42; j++)
    box(
      cam + ((j * 147.37 + w.t * 0.18) % W),
      G - ((j * 53.81) % G) + Math.sin(j + w.t * 0.05) * 5,
      2,
      2,
      cream,
    );
  for (const b of w.bells)
    if (!b.taken) {
      const x = b.x,
        y = G - b.y + Math.sin(w.t * 0.08 + b.x) * 3;
      oval(x, y, 14, 14, "#fff39655");
      oval(x, y - 7, 3, 4, ink);
      oval(x, y - 7, 2, 3, gold);
      oval(x, y + 6, 3, 3, ink);
      oval(x, y, 7, 8, ink);
      oval(x, y, 6, 7, gold);
      box(x - 9, y + 3, 19, 5, ink);
      box(x - 8, y + 4, 17, 2, "#ffde55");
      box(x - 4, y - 4, 3, 6, cream);
      star(x + 9, y - 8, 2);
    }
  for (const m of w.mobs)
    if (m.hp > 0) {
      c.save();
      c.translate(Math.round(m.x), G - Math.round(m.y));
      if (m.y < 0) {
        box(-7, -3, 14, 4, "#884552");
        c.restore();
        continue;
      }
      if (m.boss) c.scale(2, 2);
      const tint = [
        "#278bce",
        "#ed4c38",
        "#af8546",
        "#895cc8",
        "#a35a51",
        "#38334c",
        "#388f6d",
        "#ab75ce",
        "#c2772b",
        "#4baf61",
        "#778099",
        "#c43d84",
        "#cf4f89",
        "#8259d4",
      ][m.kind];
      if ([3, 7, 13].includes(m.kind))
        for (const a of [-1, 1])
          oval(a * 15, -13 + Math.round(5 * Math.sin(w.t * 0.2)), 8, 4, tint);

      const h = 10 + Math.round(Math.sin(w.t / 10 + m.home));
      oval(0, -h, 14, h, ink);
      oval(0, -h, 12, h - 1, m.flash ? "white" : tint);
      oval(0, -h - 3, 11, h - 5, "#ffffff42");
      box(-9, -h - 5, 4, 2, cream);
      for (const j of [-6, 4]) box(j, -h, 2, 5, ink);
      box(-2, -h + 4, 3, 1, ink);
      if (m.kind === 1) {
        oval(0, -19, 16, 6, tint);
        box(2, -24, 4, 4, cream);
      }
      if (m.kind === 2) oval(8, -11, 9, 9, "#864657");
      if (m.kind === 4 || m.kind === 6)
        for (const a of [-11, 8]) box(a, -22, 4, 10, cream);
      if (m.kind === 5)
        for (const a of [-19, -16, 14, 17]) box(a, -9, 3, 9, ink);
      if (m.kind === 8) {
        box(-13, -18, 27, 6, gold);
        box(-2, -15, 5, 6, cream);
      }
      if (m.kind === 9) oval(4, -22, 7, 3, "#87cf39");
      if (m.kind === 10) box(-15, -22, 30, 10, "#5f566b");
      if (m.kind === 11) {
        box(13, -28, 3, 28, gold);
        star(14, -28, 4);
      }
      if (m.stun) star(0, -28, 4, gold);
      if ((m.kind === 4 || m.kind === 10) && m.t % 120 > 45 && m.t % 120 < 80)
        label("!", 0, -29, "#ffbc52");
      if (m.boss) {
        box(-7, -h * 2 - 5, 14, 6, gold);
        for (const j of [-7, -1, 5]) box(j, -h * 2 - 8, 3, 5, gold);
      }
      if (m.hp < m.life || m.boss) {
        box(-12, -2 * h - 13, 24, 3, ink);
        box(-11, -2 * h - 12, (22 * m.hp) / m.life, 1, "#ff685c");
      }
      c.restore();
      if (m.boss || Math.abs(m.x - w.x) < 110)
        label(beasts[m.kind], m.x, G - m.y - (m.boss ? 80 : 40));
    }
  for (const b of w.shots) {
    oval(b.x, G - b.y, 5, 5, b.hostile ? "#e53848" : "#5bcbea");
    star(b.x, G - b.y, 3, cream);
  }
  for (const f of floats) label(f.text, f.x, G - f.y, f.color);
  for (const ring of rings) {
    c.strokeStyle = "#fff2a8";
    c.lineWidth = 3;
    c.beginPath();
    c.arc(ring.x, G - ring.y, ring.r, 0, Math.PI * 2);
    c.stroke();
  }
  if (w.immune % 6 < 4) hero(w);
  for (const p of particles) star(p.x, G - p.y, p.n > 10 ? 2 : 1, p.color);
  c.restore();
}

export const floats: {
  x: number;
  y: number;
  text: string;
  color: string;
  n: number;
}[] = [];
export const rings: { x: number; y: number; r: number }[] = [];
function label(str: string, x: number, y: number, col = cream) {
  c.font = "bold 10px sans-serif";
  c.textAlign = "center";
  c.fillStyle = col;
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.lineJoin = "round";
  c.strokeText(str, x, y);
  c.fillText(str, x, y);
}
