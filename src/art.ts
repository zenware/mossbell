import { pattern } from "./wardrobe.ts";
import { openGates, edges, marked, themes, summits } from "./regions.ts";
import {
  type World,
  school,
  schoolStart,
  trainerX,
  end,
  areas,
  cartX,
  warningTicks,
  strikeEnd,
  beasts,
  towns,
  residents,
  tower,
} from "./world.ts";
import {
  type Profile,
  profile,
  jobs,
  traveler,
  colors,
  scarves,
  hues,
  material,
  metalColors,
  heldArm,
  form,
} from "./profile.ts";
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
function turret(x: number, y: number, h: number, r: number) {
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
  const trim = (
    {
      3: ["#815748", "#edb577"],
      4: ["#b0633e", "#ffdf83"],
      5: ["#207080", "#75efe0"],
      6: ["#405782", "#83deff"],
      7: ["#71556e", "#e3adae"],
      8: ["#ac86a7", "#fff5cf"],
      13: ["#674063", "#ffaa5a"],
    } as Record<number, string[]>
  )[themes[stage]];
  if (trim) {
    box(x, y, w, 9, trim[0]);
    box(x, y - 2, w, 4, trim[1]);
    for (let dx = 2; dx < w - 11; dx += 17)
      box(x + dx, y + 4, 12, 2, "#ffffff55");
    return;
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
function layer(width: number, paint: () => void, extra = 0) {
  const target = document.createElement("canvas");
  target.width = width;
  target.height = H + extra;
  const old = c;
  c = target.getContext("2d")!;
  c.translate(0, extra);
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
    if (themes[stage] === 3) {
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
    if (themes[stage] === 5) {
      const h = 70 + rnd(74);
      box(x - 12, G - h, 24, h, "#eed5bd");
      box(x, G - h, 13, h, "#b78291");
      oval(x, G - h, 51, 26, "#733867");
      oval(x, G - h - 9, 50, 25, "#eb636b");
      for (let i = 0; i < 7; i++)
        oval(x + rnd(60) - 30, G - h - 12 - rnd(13), 5, 4, cream);
    }
    if (themes[stage] === 6) {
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
    if (themes[stage] === 8 || themes[stage] === 7) {
      const y = G - (themes[stage] === 8 ? 86 + rnd(54) : 0);
      if (themes[stage] === 8)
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
          h = themes[stage] === 7 ? 125 : 45 + rnd(50);
        box(a - 12, y - h, 24, h, "#978aa7");
        box(a - 10, y - h, 9, h, "#e5ccba");
        box(a - 15, y - h, 30, 7, "#ffdc9b");
        box(a - 15, y - 6, 30, 6, "#dac0b2");
        if (themes[stage] === 7) {
          box(a - 5, y - h + 17, 10, 23, "#663b76");
          box(a - 3, y - h + 19, 5, 17, gold);
        }
      }
    }
    if (themes[stage] === 4) {
      oval(x, G, 195, 90 + rnd(42), "#c06a58");
      oval(x + 90, G, 190, 77, "#ef9a4a");
      for (let i = 0; i < 3; i++) {
        const a = x + rnd(145);
        box(a, G - 61, 11, 61, "#368277");
        box(a - 13, G - 34, 29, 7, "#368277");
        box(a - 13, G - 48, 7, 17, "#368277");
        box(a + 12, G - 43, 7, 16, "#368277");
        oval(a + 5, G - 62, 7, 5, "#ff7670");
      }
    }
    if (themes[stage] === 5) {
      box(x - 120, G - 46, 240, 46, "#287d93");
      for (let j = 0; j < 40; j++) {
        const a = x - 117 + rnd(235);
        box(a, G - rnd(45), 12, 1, "#84e6db");
        if (j % 4 === 0) {
          box(a, G - 56, 2, 56, "#325c64");
          oval(a, G - 56, 3, 9, "#ebad69");
        }
      }
    }
    if (themes[stage] === 1)
      for (let i = 0; i < 30; i++) {
        const a = x + rnd(95) - 45,
          b = G - 63 - rnd(75);
        oval(a, b, 18, 13, "#d9783c");
        oval(a, b - 7, 16, 9, "#ffbe49");
      }
  }
}

function altitude() {
  return themes[stage] === tower
    ? 818
    : themes[stage] === 2 || summits.includes(stage)
      ? 540
      : 0;
}
function highlands() {
  if (themes[stage] === 2) {
    for (let x = 65; x < 1550; x += 158) {
      box(x - 29, G - 550, 58, 550, "#392d49");
      box(x - 20, G - 550, 17, 550, "#654158");
      for (let h = 92; h < 565; h += 92) {
        const y = G - h;
        for (let i = 0; i < 9; i++) {
          const a = x + rnd(160) - 80,
            b = y + rnd(34);
          oval(a, b, 46, 23, "#164852");
          oval(a, b - 11, 38, 19, "#23735c");
          oval(a, b - 18, 30, 13, "#398c5a");
        }
        for (let i = 0; i < 5; i++)
          box(x + rnd(140) - 70, y + 15, 2, 22 + rnd(47), "#529f68");
      }
    }
  }
  if (summits.includes(stage) && themes[stage] !== 2) {
    for (let h = 115; h <= 520; h += 85) {
      const color =
        stage === 30 ? "#d08742" : stage === 33 ? "#815341" : "#635594";
      box(1100, G - h, 320, 12, color);
      for (const x of [1110, 1328, 1410]) {
        box(x, G - h, 12, 85, color);
        box(x + 2, G - h, 3, 85, "#ffeec755");
        star(x + 6, G - h + 8, 4, gold);
      }
    }
  }
  if (stage === 24) {
    box(1180, G - 560, 130, 560, "#58394a");
    for (let i = 0; i < 24; i++)
      box(1182 + rnd(118), G - 550, 3 + rnd(4), 520, "#955444");
    for (let i = 0; i < 5; i++) {
      const x = 1245 + (i % 2 ? 80 : -80),
        y = G - 120 - 85 * i;
      oval(x, y + 9, 78, 16, "#87464a");
      for (let n = 0; n < 12; n++)
        oval(x - 76 + rnd(150), y + 12 + rnd(10), 21, 9, "#79bb49");
    }
  }
  if (themes[stage] === tower) {
    box(0, G - 815, 500, 815, "#282644");
    for (let y = G - 16; y > G - 816; y -= 16)
      for (let x = 0; x < 500; x += 37)
        box(x + (y % 32 ? 0 : 18), y, 35, 14, "#423559");
    for (let y = G - 132; y > G - 830; y -= 170)
      for (const x of [92, 260, 428]) {
        oval(x, y, 36, 38, ink);
        box(x - 36, y, 73, 102, ink);
        oval(x, y, 29, 30, "#836fbe");
        box(x - 29, y, 59, 96, "#836fbe");
        for (let i = 0; i < 15; i++) star(x + rnd(50) - 25, y + rnd(88), 1);
        box(x - 29, y + 38, 59, 50, "#da90a2");
        box(x - 2, y - 30, 5, 126, ink);
        box(x - 29, y + 22, 59, 5, ink);
      }
    for (const x of [14, 470]) {
      box(x, G - 805, 15, 805, ink);
      box(x + 4, G - 805, 4, 805, gold);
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
      turret(i, G - 119, 116, 12);
      turret(i - 22, G - 92, 88, 8);
      turret(i + 18, G - 78, 75, 10);
    }
    for (let i = 0; i < W + 400; i += 5)
      pine(i, G, 39 + rnd(26) + Math.round(15 * Math.sin(i / 46)), "#5095a7");
  });
  near = layer(W + 900, () => {
    for (let i = 0; i < W + 930; i += 9)
      pine(i, G + 6, 23 + rnd(28), "#317e7f");
    for (let i = 0; i < W + 950; i += 23)
      oval(i, G, 18, 12 + rnd(14), "#245b62");
    if (themes[stage] < 4) for (let i = 8; i < W + 1050; i += 330) tree(i, G);
    landmarks();
  });
  ground = layer(
    end + 90,
    () => {
      highlands();
      for (const [a, b, y] of w.ledges)
        terrain(a, G - y, b - a, y ? 19 : H - G + 5);
      if (themes[stage] < 3)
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
    },
    altitude(),
  );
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
function dye(p: Profile, k: number, fallback = cream) {
  const it = p.bag[p.gear[k]];
  return it?.design ? pattern(it.design)[2] : it ? hues[it.tier] : fallback;
}
export function portrait(p: Profile) {
  pal.w = colors[p.fur];
  pal.r = scarves[p.scarf];
  pal.b = dye(
    p,
    1,
    ["#4785a5", "#48a56c", "#9659cb", "#6a598a", "#ae7845"][p.job],
  );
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
  if (p.gear[6] >= 0) rect(17, 47, 18, 3, dye(p, 6));
  for (const x of [10, 38]) {
    if (p.gear[8] >= 0) {
      rect(x - 1, 32, 6, 7, ink);
      rect(x, 33, 4, 4, dye(p, 8));
    }
    if (p.gear[7] >= 0) rect(x + 1, 43, 4, 4, dye(p, 7));
  }
  if (p.gear[9] >= 0) rect(38, 41, 6, 2, dye(p, 9));
  if (p.gear[3] >= 0) rect(24, 41, 5, 5, dye(p, 3));
  const hat = p.bag[p.gear[5]]?.design;
  if (hat) {
    const color = dye(p, 5);
    function patch(x: number, y: number, w: number, h: number, c: string) {
      rect(x - 2, y - 2, w + 4, h + 4, ink);
      rect(x, y, w, h, c);
    }
    if (hat === "bunny")
      for (const x of [17, 29]) {
        patch(x, 3, 6, 16, color);
        rect(x + 2, 5, 2, 9, pal.p);
      }
    if (hat === "birthday" || hat === "point" || hat === "santa") {
      for (let j = 0; j < 9; j++) {
        const x = 26 + (hat === "santa" ? 9 - j : hat === "point" ? j - 9 : 0);
        rect(x - j - 4, 2 + j * 2, 8 + j * 2, 4, ink);
        rect(
          x - j - 2,
          4 + j * 2,
          4 + j * 2,
          2,
          hat === "birthday" && j % 3 === 1 ? gold : color,
        );
      }
      if (hat !== "point")
        patch(
          hat === "santa" ? 34 : 24,
          2,
          5,
          5,
          hat === "santa" ? cream : gold,
        );
    } else {
      patch(16, 11, 20, 9, color);
      patch(12, 15, 28, 7, color);
      if (hat === "propeller") {
        rect(25, 5, 3, 10, ink);
        patch(15, 4, 23, 2, gold);
        rect(24, 3, 5, 5, pal.r);
        rect(23, 15, 6, 7, pal.r);
      }
      if (hat === "feather" || hat === "helm")
        for (let j = 0; j < 6; j++)
          rect(12 + j * 2, 4 + j * 2, 5, 4, hat === "helm" ? pal.r : cream);
      if (hat === "hood" || hat === "helm")
        for (const x of [7, 39]) patch(x, 20, 6, 11, color);
      if (hat === "band") rect(20, 8, 5, 4, color);
    }
    const wide = hat === "point" || hat === "straw";
    patch(
      wide ? 5 : 11,
      20,
      wide ? 42 : 30,
      4,
      hat === "santa" ? cream : color,
    );
    if (hat === "helm" || hat === "point") rect(24, 19, 5, 6, gold);
    if (hat === "straw") rect(13, 16, 26, 4, pal.r);
  }
  return out;
}
let cat: HTMLCanvasElement,
  portraitKey = "";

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
    ...p.gear.map((i) => p.bag[i]?.design ?? p.bag[i]?.tier),
  ].join();
  if (portraitKey !== id) {
    portraitKey = id;
    cat = portrait(p);
  }
  const grade = material(p.bag[p.gear[0]]?.power ?? 1),
    metal = metalColors[grade];
  c.save();
  c.translate(Math.round(w.x), G - Math.round(w.y));
  c.scale(w.dir, 1);
  const run = Math.abs(w.vx) > 0.35,
    hop = w.ground ? (run ? Math.sin(w.t * 0.35) * 3 : 0) : 4;
  if (p.gear[10] >= 0) {
    const cloth = dye(p, 10);
    for (let j = 0; j < 16; j++) {
      const x = -11 - j + (run ? -j * 0.5 : 0);
      const y = -20 + j + Math.sin(w.t * 0.14 + j * 0.25) * 2;
      box(x - 2, y - 2, 18, 5, ink);
      box(x, y, 14, 2, j === 14 ? gold : cloth);
    }
  }
  for (const d of [-1, 1]) {
    box(d * 6 - 4, -8 - Math.max(0, d * hop), 9, 8, ink);
    box(d * 6 - 3, -6 - Math.max(0, d * hop), 6, 4, dye(p, 2, "#ad5d48"));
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
    oval(-17, -5, 9, 4, colors[p.fur]);
    box(-24, -8, 4, 7, p.kind === 2 ? cream : ink);
  }
  c.drawImage(cat, -26, -52);
  const key = heldArm(p),
    off = p.bag[p.gear[4]]?.form;
  if (off === "shield") {
    oval(-12, -9, 11, 14, ink);
    oval(-12, -10, 9, 12, metal);
    oval(-12, -10, 6, 9, "#963a49");
    star(-12, -10, 5, gold);
  } else if (off === "tome") {
    box(-23, -15, 18, 15, ink);
    box(-21, -13, 14, 11, "#7e42ab");
    box(-21, -6, 14, 2, cream);
    star(-14, -11, 4, gold);
  }
  const f = 1 - w.slash / 12;
  const melee = !["bow", "crossbow", "staff", "wand", "kunai"].includes(key);
  c.translate(14, -7);
  c.scale(1 + grade * 0.06, 1 + grade * 0.06);
  if (grade >= 2) star(1, -19, grade, metal);
  if (key === "bow" || key === "crossbow") {
    const bow = key === "bow";
    c.translate(w.slash ? -4 * (1 - f) : 0, 0);
    if (!bow) {
      box(-8, -11, 28, 8, ink);
      box(-6, -9, 25, 4, "#dc8247");
      box(-4, -6, 5, 9, "#864844");
    }
    const r = bow ? 16 : 10;
    for (let i = -r; i <= r; i++) {
      box(
        (bow ? 2 : 18) - Math.sqrt(r * r - i * i) * (bow ? -0.65 : 0.65),
        i - 7,
        3,
        2,
        metal,
      );
      box(
        (bow ? 2 : 18) - (1 - Math.abs(i) / r) * (bow ? 4 : 13),
        i - 7,
        1,
        1,
        cream,
      );
    }
    box(0, -8, 22, 2, gold);
  } else if (key === "staff" || key === "wand") {
    const h = key === "wand" ? 17 : 31;
    c.rotate(w.slash ? Math.sin(f * Math.PI) * 1.35 : 0.28);
    box(-2, -h, 6, h + 7, ink);
    box(-1, -h, 3, h + 6, "#b26c43");
    if (key === "staff") {
      oval(1, -h, 7, 7, ink);
      oval(1, -h, 6, 6, metal);
    }
    star(1, -h, 5, "#db82ff");
    star(1, -h, 3, cream);
  } else {
    const thrust = key === "spear" || w.combo === 2;
    if (w.slash && thrust) c.translate(14 * Math.sin(f * Math.PI), -3);
    c.rotate(
      !w.slash
        ? 0.72
        : thrust
          ? 1.52
          : w.combo === 0
            ? -0.62 + f * 3.5
            : 2.66 - f * 3.18,
    );
    const wood = grade ? metal : "#bf7944";
    if (["stick", "club", "axe", "spear"].includes(key)) {
      const h = key === "spear" ? 48 : 24;
      box(-3, -h, 6, h + 6, ink);
      box(-2, -h + 1, 4, h + 4, wood);
      box(-1, -h + 2, 1, h, cream);
      if (key === "stick") {
        for (let j = 0; j < 8; j++) box(j, -15 - j, 3, 3, wood);
      }
      if (key === "club") {
        oval(0, -18, 6, 11, ink);
        oval(0, -18, 5, 10, wood);
        box(-4, -16, 9, 3, gold);
      }
      if (key === "axe") {
        box(-5, -25, 15, 11, ink);
        box(-4, -24, 14, 9, wood);
        box(8, -26, 4, 13, cream);
      }
      if (key === "spear")
        for (let i = 0; i < 13; i++) {
          const r = Math.min(5, i / 2);
          box(-r, -57 + i, 1 + r * 2, 1, metal);
          box(0, -57 + i, 1, 1, cream);
        }
    } else {
      if (key === "dagger" || key === "kunai") c.scale(0.82, 0.64);
      box(-3, -24, 7, 24, ink);
      box(-2, -23, 5, 18, key === "shortsword" ? wood : metal);
      box(-2, -22, 2, 17, cream);
      box(-6, -6, 13, 4, ink);
      box(-5, -5, 11, 2, gold);
      if (key === "kunai") oval(0, 1, 4, 4, ink);
    }
  }
  c.restore();
  if (melee && w.slash > 2) {
    const x = w.x,
      y = G - w.y - 16;
    for (let j = 0; j < 18; j++) {
      const t = Math.max(0, f - j * 0.017),
        size = 4 - j * 0.18;
      if (w.combo === 2 || key === "spear")
        box(
          x + w.dir * (18 + t * (key === "spear" ? 86 : 46)),
          y - 2,
          size + 3,
          size,
          cream,
        );
      else {
        const a = (w.combo === 0 ? 1 : -1) * (t * 3.3 - 1.52);
        box(
          x + w.dir * (13 + 34 * Math.cos(a)),
          y + 32 * Math.sin(a),
          size,
          size,
          j < 7 ? cream : "#fff6bb99",
        );
      }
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
  if (school(w)) {
    drawTown(w);
    return;
  }
  const changed = stage !== w.stage;
  if (changed) scenery(w);
  const dest = Math.max(
    0,
    Math.min(end + 70 - W, w.x - W * 0.5 + w.dir * W * 0.09),
  );
  camera = changed ? dest : camera + (dest - camera) * 0.13;
  const cam = Math.round(camera);
  const dy = Math.round(
    Math.max(0, w.y - G + (stage === tower || w.canopy ? 148 : 92)),
  );
  c.drawImage(sky, 0, 0);
  c.drawImage(far, -Math.round(cam * 0.22), (dy * 0.15) | 0);
  c.drawImage(near, -Math.round(cam * 0.56), (dy * 0.55) | 0);
  if (themes[stage] === 6) {
    box(0, 0, W, H, "#13205099");
  } else if (stage % 3) {
    box(0, 0, W, H, stage % 3 === 1 ? "#f05c6a3a" : "#2b146c88");
  }
  c.save();
  c.translate(-cam, dy);
  c.drawImage(ground, 0, -altitude());
  for (const { x, top, base, rope } of w.climbs) {
    if (rope) {
      box(x - 2, G - top - 5, 5, top - base + 5, ink);
      box(x - 1, G - top - 5, 3, top - base + 5, "#fabc67");
      for (let i = 0; i < top - base; i += 10)
        box(x - 3, G - top + i, 7, 3, cream);
    } else {
      for (const a of [x - 6, x + 5])
        box(a, G - top - 5, 3, top - base + 5, "#784341");
      for (let n = 0; n < top - base; n += 7)
        box(x - 6, G - top + n, 14, 2, "#ffcf89");
    }
  }
  if (!stage) {
    for (const { x, role } of residents(0)) {
      const col =
        role === "Shop" ? "#b54551" : role === "Bank" ? "#505199" : "#206873";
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
    }
    villagers(w);
  } else if (stage === tower) {
    const y = G - 680;
    c.save();
    c.translate(370, y - 78);
    c.rotate(Math.sin(w.t * 0.07) * (w.p.rang ? 0.35 : 0.05));
    box(-2, -32, 4, 35, gold);
    oval(0, 39, 7, 7, gold);
    for (let i = 0; i < 36; i++) {
      const r = 12 + Math.floor((i * i) / 115);
      box(-r, i, r * 2, 2, ink);
      box(-r + 2, i, r * 2 - 4, 2, w.p.rang ? cream : "#ffac38");
      box(-r + 5, i, 4, 2, cream);
    }
    box(-26, 32, 52, 5, gold);
    star(0, 16, 7, cream);
    c.restore();
    label(w.p.rang ? "Dawn chorus" : "Six chimes", 370, y - 91);
  } else {
    for (const [a, b, h] of w.clouds) {
      if (G - h + dy < -35) continue;
      for (let x = a + 9; x < b; x += 16) oval(x, G - h + 9, 12, 9, "#aba9d9");
      box(a, G - h, b - a, 8, cream);
      for (let x = a + 6; x < b; x += 15) oval(x, G - h + 5, 7, 5, cream);
    }
    if (!marked(w.p.secrets, stage)) {
      star(700, G - 124, 4, gold);
      for (let j = 1; j < 7; j++)
        star(700 + Math.sin(w.t * 0.04 + j) * 4, G - 124 - 22 * j, 2, gold);
      box(1037, G - 315, 26, 17, ink);
      box(1039, G - 313, 22, 13, gold);
      box(1047, G - 309, 5, 6, ink);
    }
    if (w.y >= 280) label("Cloud path", 695, G - 300);
  }
  roads(w);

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
      if (m.kind === 5 || m.kind === 9) telegraph(m);
      c.save();
      c.translate(Math.round(m.x), G - Math.round(m.y));
      if (m.y < 0) {
        c.translate(0, m.y);
        const shake = Math.sin(m.t * 0.5) * 2;
        oval(0, -3, 10, 4, "#804235");
        oval(shake, -6, 6, 3, "#79bf40");
        if (m.phase < 20 || m.phase > 60) {
          oval(
            0,
            -2 - Math.max(0, 17 + m.y) / 2,
            11,
            Math.max(1, Math.round((20 + m.y) / 2)),
            "#4b9a48",
          );
        }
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
        for (const d of [-1, 1])
          for (let i = 0; i < 4; i++) {
            const bend = Math.sin(m.t * 0.21 + i * 1.8) * (m.phase > 0 ? 5 : 2);
            for (let n = 0; n < 10; n++) {
              box(d * (10 + n), -10 + ((bend - 8 + i * 3) * n) / 10, 2, 2, ink);
              box(d * (20 + n * 0.35), bend - 18 + i * 3 + n, 2, 2, ink);
            }
          }
      if (m.kind === 8) {
        box(-13, -18, 27, 6, gold);
        box(-2, -15, 5, 6, cream);
      }
      if (m.kind === 9)
        for (const d of [-1, 1])
          oval(d * 6, -23 + Math.sin(m.t * 0.15 + d) * 2, 7, 3, "#87cf39");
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
  drops(w);
  effects(w);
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
export const rings: { x: number; y: number; r: number; job: number }[] = [];
function effects(w: World) {
  for (const b of w.shots) {
    const x = b.x,
      y = G - b.y;
    if (b.style === "fire") {
      for (let i = 9; i >= 0; i--) {
        const r = 11 - i;
        oval(
          x - b.v * i * 0.69,
          y + b.vy * i * 0.69 + Math.sin(w.t * 0.72 + i) * i * 0.55,
          r + 3,
          r,
          "#ff4824",
        );
        oval(x - b.v * i * 0.6, y + b.vy * i * 0.6, r, r * 0.72, "#ffad26");
      }
      oval(x, y, 8, 7, "#fff89a");
      star(x + 2, y, 5, "#fff");
    } else if (b.style === "kunai") {
      c.save();
      c.translate(x, y);
      c.rotate(w.t * 0.43);
      for (let i = 0; i < 13; i++)
        box(
          i - 6,
          -Math.min(i, 12 - i) * 0.65,
          1,
          1 + Math.min(i, 12 - i) * 1.3,
          cream,
        );
      box(-12, -1, 6, 3, gold);
      c.restore();
    } else if (b.style === "arrow" || b.style === "bolt") {
      arrow(x, y, b.v, -b.vy);
      if (b.style === "bolt") box(x - 3, y - 2, 7, 4, gold);
    } else {
      oval(x, y, 5, 5, b.hostile ? "#e53848" : "#5bcbea");
      star(x, y, 3, cream);
    }
  }
  for (const f of floats) label(f.text, f.x, G - f.y, f.color);
  for (const { x, y, r, job } of rings) {
    const floor = G - y + 16,
      t = r / 138;
    c.save();
    c.globalAlpha = Math.min(1, (1 - t) * 5);
    if (job === 1) {
      for (let i = 0; i < 28; i++) {
        const a = x - 193 + ((i * 113) % 390),
          u = Math.min(1, t * 1.9 - (i % 6) * 0.11);
        if (u < 0) continue;
        const h = (1 - u * u) * 196;
        if (h > 0) {
          box(a + 5, floor - h - 38, 2, 28, "#fff1bf88");
          arrow(a + h * 0.15, floor - h - 4, -1, 8);
        } else star(a, floor - 3, 3 + (i % 5), gold);
      }
    } else if (job === 0) {
      for (let i = -8; i <= 8; i++) {
        const a = x + i * 16,
          k = Math.max(0, t - Math.abs(i) * 0.06),
          h = Math.sin(Math.min(1, k * 2) * Math.PI) * (36 + ((i * i) % 19));
        if (!h) continue;
        box(a - 7, floor - h, 15, h, ink);
        box(a - 5, floor - h, 11, h, "#a65a40");
        box(a - 7, floor - h, 15, 5, gold);
        star(a, floor - h - 5, 4, cream);
      }
    } else if (job === 2) {
      for (let i = 0; i < 18; i++) {
        const a = (i * Math.PI) / 9,
          d = Math.min(1, t * 2) * 128;
        c.save();
        c.translate(x + Math.cos(a) * d, floor - 19 + Math.sin(a) * d * 0.72);
        c.rotate(a);
        for (let j = -12; j < 13; j++) {
          const z = (13 - Math.abs(j)) * 0.4;
          box(j, -z, 1, 2 * z, "#5cceff");
          box(j, 0, 1, z, cream);
        }
        c.restore();
        star(
          x + Math.cos(a) * d * 0.55,
          floor - 18 + Math.sin(a) * d * 0.52,
          4,
          "#a0faff",
        );
      }
    } else if (job === 3) {
      for (let i = 0; i < 5; i++)
        for (let j = 0; j < 38; j++) {
          const a = i * 1.257 + t * 9 - j * 0.024,
            d = 50 + Math.sin(t * Math.PI) * 82;
          box(
            x + Math.cos(a) * d,
            floor - 20 + Math.sin(a) * d * 0.5,
            5 - j * 0.1,
            6 - j * 0.12,
            j < 8 ? cream : "#eb77ff",
          );
        }
    } else {
      c.strokeStyle = gold;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(x, floor - 16, r, 0, Math.PI * 2);
      c.stroke();
    }
    c.restore();
  }
}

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
// One cached streetscape per visit. Moving effects and the actors are drawn on top.
let interior = false;
function paintTown(w: World) {
  const t = school(w),
    j = stage - schoolStart,
    accent = t.color;
  const width = Math.max(W, w.inside ? 410 : 1010);
  const stone = ["#615f83", "#60413e", "#36476a", "#b96245"][j];
  const light = ["#bbc2d7", "#b8804e", "#7199b0", "#ffc378"][j];
  const roof = ["#ac394a", "#29705f", "#284489", "#a43e5c"][j];
  function stripe(x: number, y: number, a: number, h: number, col: string) {
    box(x, y, a, h, col);
    box(x, y, a, 3, light);
  }
  function flag(x: number, y: number) {
    box(x - 2, y, 4, 45, ink);
    box(x, y, 1, 43, gold);
    star(x, y, 3);
    for (let i = 0; i < 22; i++)
      box(x + 2, y + 4 + i, 27 - Math.min(i, 21 - i), 1, roof);
    star(x + 9, y + 14, 3, gold);
  }
  function lantern(x: number, y: number) {
    box(x, y - 14, 2, 15, ink);
    oval(x, y, 11, 13, "#ffca4938");
    box(x - 5, y - 7, 11, 16, ink);
    box(x - 3, y - 5, 7, 12, gold);
    box(x - 1, y - 4, 3, 9, cream);
  }
  function spire(x: number, y: number, r: number, col: string) {
    for (let i = 0; i < r * 1.44; i++) {
      const a = Math.floor(i * 0.73);
      box(x - a, y - r * 1.44 + i, 2 * a + 1, 2, col);
      box(x - a, y - r * 1.44 + i, a, 1, "#ffffff30");
    }
  }
  function palms(x: number, y: number) {
    for (let i = 0; i < 18; i++)
      box(
        x + Math.sin(i / 6) * 9,
        y - i * 5,
        8,
        6,
        i % 2 ? "#713d46" : "#995042",
      );
    for (const d of [-1, 1])
      for (let a = 0; a < 3; a++)
        for (let i = 0; i < 35; i++) {
          box(
            x + 6 + d * i,
            y - 89 + a * 5 - i * (1.7 - 0.52 * a) + i * i * 0.043,
            4,
            6 + a,
            ["#309277", "#176064", "#194f52"][a],
          );
        }
  }
  function house(x: number, base: number, h: number, r: number, main = false) {
    const y = base - h;
    box(x - r - 2, y - 2, 2 * r + 4, h + 2, ink);
    box(x - r, y, 2 * r, h, stone);
    for (let i = 0; i < 2 * r; i += 9) box(x - r + i, y, 4, h, "#ffffff10");
    if (j === 0) {
      for (let i = 0; i < h - 6; i += 9)
        box(x - r, y + i, 2 * r, 1, "#23243e66");
      for (let i = -r; i < r; i += 14) stripe(x + i, y - 10, 9, 12, stone);
      stripe(x - r - 4, y, 2 * r + 8, 9, ink);
      for (const a of [-r, r]) {
        stripe(x + a - 10, y - 21, 20, h + 21, stone);
        spire(x + a, y - 21, 17, roof);
      }
      flag(x, y - 40);
    } else if (j === 1) {
      for (let i = 0; i < 3; i++) {
        oval(x, y + 8 - i * 12, r + 10 - i * 10, 16, ink);
        oval(
          x,
          y + 4 - i * 12,
          r + 10 - i * 10,
          14,
          i === 2 ? "#98c957" : roof,
        );
      }
      for (let i = -r; i < r; i += 6) box(x + i, y + 10, 3, rnd(20), "#4ba562");
    } else if (j === 2) {
      oval(x, y, r, main ? 48 : 29, ink);
      oval(x, y, r - 3, main ? 45 : 26, roof);
      for (let a = 1; a <= 12; a++)
        star(x + rnd(r) - r / 2, y - rnd(20), 1, "#90ebff");
      for (let i = -r; i < r; i += 12) box(x + i, y, 2, h, "#283351");
      stripe(x - r - 7, y, 2 * r + 14, 9, ink);
      star(x, y - (main ? 52 : 34), 6, accent);
    } else {
      oval(x, y, r - 5, 32, "#b84152");
      oval(x, y - 3, r - 9, 28, "#ffd169");
      box(x - r, y, 2 * r, h, light);
      for (let a = -r; a < r; a += 12) {
        box(x + a, y - 3, 12, 16, (a + r) % 24 ? cream : roof);
        oval(x + a + 5, y + 14, 6, 4, (a + r) % 24 ? cream : roof);
      }
      for (const a of [-r, r]) box(x + a, y, 5, h, stone);
    }
    for (const d of [-1, 1]) {
      const wx = x + d * r * 0.65;
      box(wx - 8, base - 44, 16, 26, ink);
      box(wx - 6, base - 42, 12, 22, j === 2 ? accent : gold);
      box(wx - 1, base - 43, 2, 24, stone);
      box(wx - 7, base - 32, 14, 2, stone);
    }
    oval(x, base - 33, 17, 17, ink);
    box(x - 17, base - 33, 35, 33, ink);
    if (main) {
      for (const a of [-25, 25]) lantern(x + a, base - 34);
      box(x - 12, base - 38, 25, 38, "#563844");
      box(x + 6, base - 20, 3, 3, gold);
    } else {
      box(x - 12, base - 36, 24, 36, "#563844");
      box(x + 5, base - 18, 3, 3, gold);
    }
  }
  ground = layer(width, () => {
    const g = c.createLinearGradient(0, 0, 0, G);
    g.addColorStop(0, ["#606dae", "#12394a", "#161b4b", "#b34b62"][j]);
    g.addColorStop(1, ["#ffd3b0", "#99e9a3", "#7dcad9", "#ffdc79"][j]);
    c.fillStyle = g;
    c.fillRect(0, 0, width, H);
    if (interior) {
      box(0, 0, width, H, "#211d34");
      for (let x = 0; x < width; x += 90) {
        box(x + 7, 0, 76, G, stone);
        box(x + 11, G - 149, 68, 146, "#15173188");
        if (j === 0) {
          for (let a = 0; a < 9; a++)
            box(x + 11, G - 145 + a * 16, 68, 2, stone);
          for (const dx of [25, 45, 65]) {
            box(x + dx - 2, G - 103, 5, 65, light);
            box(x + dx - 8, G - 43, 17, 4, gold);
            box(x + dx - 1, G - 39, 3, 13, roof);
          }
          oval(x + 45, G - 82, 18, 20, ink);
          oval(x + 45, G - 82, 15, 17, roof);
          star(x + 45, G - 82, 9, gold);
        } else if (j === 1) {
          box(x + 12, G - 142, 66, 136, "#367558");
          for (let a = 0; a < 8; a++)
            pine(x + 16 + 8 * a, G, 75 + rnd(65), "#16413c");
          for (let a = 0; a < 4; a++)
            oval(x + 14 + 17 * a, G - 137, 13, 9, "#7fa73c");
          box(x + 42, G - 55, 6, 55, light);
          for (const r of [22, 17, 11, 5])
            oval(x + 45, G - 65, r, r, r === 17 || r === 5 ? "#d24e38" : cream);
        } else if (j === 3) {
          for (let a = 0; a < 6; a++)
            box(x + 12 + a * 11, G - 148, 11, 148, a % 2 ? roof : "#67293c");
          for (let a = 0; a < 4; a++) {
            const y = G - 88 - rnd(31);
            box(x + 16 + a * 19, G - 149, 2, y - G + 149, gold);
            lantern(x + 16 + a * 19, y);
          }
          for (let a = 0; a < 3; a++) {
            box(x + 20 + a * 20, G - 24, 17, 24, stone);
            box(x + 21 + a * 20, G - 24, 15, 5, light);
          }
        } else
          for (let a = 0; a < 6; a++) {
            box(x + 13, G - 132 + a * 21, 64, 3, light);
            for (let b = 0; b < 8; b++)
              box(
                x + 14 + b * 8,
                G - 148 + a * 21,
                5,
                15,
                [ink, roof, stone, accent][rnd(4)],
              );
          }
        box(x, 0, 7, G, light);
        lantern(x + 4, G - 80);
      }
      for (const a of [60, trainerX]) {
        oval(a, G - 94, 45, 47, ink);
        box(a - 45, G - 94, 91, 94, ink);
        box(a - 39, G - 94, 79, 94, "#312845");
      }
      box(43, G - 69, 35, 69, stone);
      box(46, G - 65, 28, 65, ink);
      label("Exit", 60, G - 78);
      box(trainerX - 29, G - 135, 59, 94, roof);
      box(trainerX - 26, G - 130, 53, 85, "#17162e70");
      star(trainerX, G - 111, 10, accent);
    } else {
      const y = G * 0.33;
      oval(175, y, 34, 34, "#ffe69f33");
      oval(175, y, 21, 21, j === 2 ? "#d3fdff" : "#ffe396");
      if (j === 0) {
        for (let x = 0; x < width; x += 34) {
          let a = G - 75 - rnd(72);
          box(x, a, 32, 190, "#71678e");
          spire(x + 16, a, 17, "#655581");
          for (let b = 0; b < 4; b++)
            box(x + 8, a + 6 + b * 18, 4, 9, "#ffd694");
        }
        for (let x = 0; x < width; x += 100) {
          stripe(x, G - 88, 14, 88, stone);
          flag(x + 6, G - 130);
        }
      } else if (j === 1) {
        for (let x = 0; x < width; x += 16) pine(x, G, 90 + rnd(96), "#275c58");
        for (let x = 0; x < width + 130; x += 120) {
          box(x - 12, 0, 23, G, "#392d41");
          box(x - 4, 0, 4, G, "#875447");
          tree(x, G - 32);
          for (let i = 0; i < 12; i++)
            oval(x + rnd(100) - 50, rnd(55), 31, 18, "#1d5349");
        }
      } else if (j === 2) {
        for (let i = 0; i < 210; i++) box(rnd(width), rnd(G), 1, 1, cream);
        for (let x = 0; x < width; x += 48) {
          const a = G - 65 - rnd(78);
          box(x, a, 40, 140, "#34517c");
          oval(x + 20, a, 20, 16, "#374985");
          box(x + 19, a - 30, 2, 20, accent);
          for (let i = 0; i < 4; i++) box(x + 12 + i * 6, a + 8, 3, 6, accent);
        }
        box(0, G - 47, width, 49, "#277a9a");
        for (let i = 0; i < 165; i++)
          box(rnd(width), G - 45 + rnd(40), rnd(15) + 4, 1, "#70ebff");
      } else {
        for (let x = 0; x < width; x += 120)
          oval(x, G - 48, 105, 38 + rnd(45), "#d78151");
        for (let x = 70; x < width; x += 152)
          oval(x, G - 12, 114, 45 + rnd(31), "#ffb954");
        for (let x = 18; x < width; x += 173) palms(x, G);
      }
      for (const x of [20, 244, 407, 573, 752, 935])
        if (Math.abs(x - t.door) > 128) house(x, G, 62 + rnd(17), 36);
      house(t.door, G, 93, 60, true);
      for (let x = 131; x < width; x += 214)
        if (Math.abs(x - t.door) > 76) {
          box(x, G - 57, 4, 57, ink);
          box(x, G - 57, 21, 3, ink);
          lantern(x + 17, G - 42);
        }
    }
    box(0, G, width, H - G, ink);
    for (let x = 0; x < width; x += 24) {
      stripe(x, G, 23, 15, stone);
      box(x + 4, G + 7, 12, 2, "#ffffff25");
    }
    if (j === 2 && !interior) {
      box(0, G + 16, width, H, "#15375a");
      for (let i = 0; i < 430; i++)
        box(rnd(width), G + 17 + rnd(H - G), rnd(25), 2, "#4cb0c055");
    } else
      for (let y = G + 18; y < H; y += 14)
        for (let x = -16; x < width; x += 32)
          box(x + (y % 4 ? 16 : 0), y, 30, 12, stone + "66");
    if (interior) box(125, G, 212, 4, accent);
  });
}
const faces = new Map<string, HTMLCanvasElement>();
function actor(
  w: World,
  name: string,
  x: number,
  kind: number,
  role: number,
  master = false,
) {
  let face = faces.get(name);
  if (!face) {
    const p = profile(name, master ? w.stage - schoolStart : traveler);
    p.kind = kind;
    p.fur = (role + stage * 3) % colors.length;
    p.scarf = (stage + role) % scarves.length;
    face = portrait(p);
    faces.set(name, face);
  }
  c.save();
  c.translate(x, G);
  if (master) c.scale(1.4, 1.4);
  const bob = Math.round(Math.sin(w.t * 0.065 + x));
  oval(0, -1, 18, 3, "#25183066");
  for (const d of [-1, 1]) {
    box(d * 6 - 4, -8, 9, 8, ink);
    box(d * 6 - 3, -6, 7, 4, "#b76646");
  }
  c.drawImage(face, -26, -56 + bob);
  if (master) {
    const accent = school(w).color;
    for (const d of [-1, 1]) {
      star(d * 22, -36 + bob, 4, accent);
      box(d * 17 - 4, -15, 9, 4, gold);
    }
    box(-10, -42 + bob, 20, 3, gold);
    for (const a of [-9, 0, 8]) box(a, -46 + bob, 3, 6, gold);
    star(0, -44 + bob, 4, accent);
  }
  c.restore();
}
function villagers(w: World) {
  residents(w.stage).forEach(({ x, name, role, kind }, i) => {
    actor(w, name, x, kind, i);
    label(
      name + " · " + role,
      x,
      G - (stage ? 62 : 105),
      role === "Quests" ? gold : cream,
    );
  });
}
function drawTown(w: World) {
  if (interior !== w.inside || stage !== w.stage) {
    stage = w.stage;
    interior = w.inside;
    seed = stage * 71;
    camera = Math.max(0, w.x - W / 2);
    paintTown(w);
    camera = Math.min(camera, ground.width - W);
  }
  const s = school(w),
    job = w.stage - schoolStart;
  const goal = Math.max(0, Math.min(ground.width - W, w.x - W * 0.46));
  camera += (goal - camera) * 0.18;
  const cam = Math.round(camera);
  const dy = Math.max(0, Math.floor(w.y - G + 88));
  c.fillStyle = interior
    ? ink
    : ["#606dae", "#12394a", "#161b4b", "#b34b62"][job];
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(-cam, dy);
  c.drawImage(ground, 0, 0);
  if (interior) {
    const x = trainerX;
    actor(w, s.teacher, x, towns[job + 1].kind, job + 1, true);
    label(s.teacher, x, G - 87);
    label(jobs[job], x, G - 101, s.color);
  } else {
    for (let i = 0; i < 64; i++) {
      const a = cam + ((i * 113.13 + w.t * 0.18) % W);
      if (job === 2) box(a, (i * 71 + w.t * 3) % H, 1, 6, "#bcfaff88");
      else if (job === 1)
        box(
          a,
          G - ((i * 47) % G) + Math.sin(i + w.t * 0.04) * 6,
          2,
          2,
          "#ceff85",
        );
      else if (job === 3) box(a, G - 3 - ((i * 17) % 55), 4, 1, "#ffeca766");
    }
    roads(w);
    villagers(w);
  }
  effects(w);
  hero(w);
  for (const a of particles) star(a.x, G - a.y, 1, a.color);
  c.restore();
}
function roads(w: World) {
  if (w.inside) return;
  for (const { x, to, y = 0 } of openGates(w.stage, w.p.towerFrom)) {
    c.save();
    c.translate(0, -y);
    const seen = marked(w.p.visited, to);
    const color = seen ? "#7fffe9" : "#ffcd77";
    oval(x, G - 25, 20, 28, ink);
    oval(x, G - 25, 17, 25, color);
    oval(x, G - 25, 14, 23, "#35346a");
    for (let i = 0; i < 5; i++)
      star(
        x + Math.sin(w.t * 0.04 + i * 5) * 9,
        G - 7 - ((i * 9 + w.t * 0.24) % 37),
        1,
        color,
      );
    for (const a of [x - 21, x + 21]) {
      box(a - 4, G - 54, 9, 54, ink);
      box(a - 2, G - 53, 5, 50, "#9889ae");
      box(a - 5, G - 54, 11, 5, color);
      star(a, G - 60, 4, color);
    }
    label(seen ? areas[to] : "?", x, G - 71, color);
    c.restore();
  }
  if (edges.has(w.stage)) {
    for (const x of [122, end - 74]) {
      box(x - 37, G - 90, 78, 4, "#96ffe7");
      for (let i = 0; i < 6; i++)
        star(
          x - 33 + i * 13,
          G - 90 - ((w.t * 0.22 + i * 11) % 32),
          1,
          "#acffe7",
        );
      label("Rest", x, G - 99, "#a7ffe9");
    }
  }
  if (w.level) return;
  const x = cartX(w.stage);
  box(x - 32, G - 32, 65, 19, ink);
  box(x - 30, G - 30, 61, 14, "#bf7142");
  for (const d of [-22, 22]) {
    box(x + d, G - 57, 4, 28, "#563d44");
    oval(x + d, G - 10, 10, 10, ink);
    oval(x + d, G - 10, 7, 7, "#bf7142");
    star(x + d, G - 10, 4, gold);
  }
  for (let i = 0; i < 9; i++)
    box(x - 35 + i * 8, G - 59, 8, 14, i % 2 ? "#ae3445" : cream);
  label("Cart", x, G - 65);
}
function drops(w: World) {
  for (const d of w.drops) {
    if (d.stage !== w.stage) continue;
    const x = d.x,
      y = G - d.y - (d.landed ? Math.sin(w.t * 0.08 + x) * 1.4 : 0);
    oval(x, G - d.floor - 1, 7, 1, "#1f193cb0");
    if (d.kind === "coins") {
      const width = 3 + Math.round(2 * Math.cos(w.t * 0.08));
      oval(x, y, width + 1, 7, ink);
      oval(x, y, width, 6, gold);
      box(x - 1, y - 4, 2, 8, "#fff9b7");
    } else {
      const color = hues[d.item.tier];
      box(x - 8, y - 10, 17, 17, ink);
      box(x - 6, y - 8, 13, 13, color);
      box(x - 4, y - 6, 9, 9, "#4a2e53");
      if (d.item.slot === 4) {
        if (form(d.item) === "tome") {
          box(x - 5, y - 6, 11, 9, "#b181fe");
          box(x - 4, y, 8, 2, cream);
        } else {
          oval(x, y - 2, 5, 6, "#cb6666");
          star(x, y - 2, 4, gold);
        }
      } else if (d.item.slot === 0 && d.item.weapon === undefined) {
        const k = form(d.item);
        for (let i = 0; i < 10; i++) box(x - 5 + i, y + 2 - i, 2, 2, "#ffce85");
        if (k === "axe") box(x, y - 8, 7, 5, cream);
        if (k === "club") oval(x + 3, y - 5, 3, 4, "#ffa457");
        if (k === "shortsword")
          for (let i = 0; i < 6; i++) box(x - 5 + i, y - 3 + i, 2, 2, gold);
      } else if (d.item.weapon === 1) {
        for (let i = -5; i <= 5; i++)
          box(x + 2 - Math.floor((i * i) / 6), y - 2 + i, 2, 1, gold);
        box(x - 3, y - 7, 1, 11, cream);
        box(x - 5, y - 2, 11, 1, cream);
      } else if (d.item.weapon === 2) {
        box(x - 1, y - 6, 2, 10, gold);
        star(x, y - 6, 4, "#ebb2ff");
      } else if (d.item.weapon === 3) {
        for (let i = 0; i < 8; i++)
          for (const a of [-3, 2])
            box(x + a - 2 + i * 0.7, y + 2 - i, 2, 2, cream);
      } else if (d.item.slot === 0) {
        for (let i = 0; i < 10; i++)
          box(x - 5 + i, y + 2 - i, 2, 2, metalColors[material(d.item.power)]);
        for (let i = 0; i < 5; i++) box(x - 5 + i, y - 3 + i, 2, 2, gold);
      } else if (d.item.slot === 1) {
        box(x - 4, y - 5, 9, 4, color);
        box(x - 2, y - 4, 5, 7, color);
      } else if (d.item.slot === 2) {
        box(x - 3, y - 5, 4, 8, color);
        box(x - 2, y, 7, 3, color);
      } else if (d.item.slot === 5) {
        box(x - 5, y, 11, 2, color);
        box(x - 3, y - 5, 7, 5, color);
        box(x - 1, y - 7, 3, 2, gold);
      } else if (d.item.slot === 6) {
        box(x - 4, y - 6, 9, 4, color);
        for (const a of [-4, 2]) box(x + a, y - 2, 3, 5, color);
      } else if (d.item.slot === 7) {
        box(x - 3, y - 6, 6, 9, color);
        box(x + 3, y - 3, 2, 4, color);
        box(x - 3, y + 1, 6, 2, gold);
      } else if (d.item.slot === 8) {
        for (const a of [-3, 3]) {
          box(x + a - 1, y - 6, 2, 5, gold);
          star(x + a, y, 3, color);
        }
      } else if (d.item.slot === 10) {
        for (let j = 0; j < 5; j++)
          box(x - j, y - 6 + j * 2, 1 + j * 2, 2, color);
      } else {
        oval(x, y - 2, 5, 5, color);
        oval(x, y - 2, 3, 3, "#4a2e53");
        if (d.item.slot === 3) star(x, y + 1, 3, gold);
      }
      if (w.t % 42 < 19) star(x + 7, y - 10, 2);
    }
  }
}
function telegraph(m: World["mobs"][number]) {
  const f = m.phase;
  if (m.kind === 5) {
    box(m.x, 0, 1, G - m.y - 16, "#fff6d6c9");
    for (let i = 0; i < 5; i++)
      box(m.x - 1, G - m.y - 30 - i * 16, 3, 1, cream);
  }
  if (!f || f > strikeEnd) return;
  const x = m.target,
    p = Math.min(1, f / warningTicks);
  const color = f > warningTicks ? "#ff5244" : f > 38 ? "#ff9d37" : "#ffe066";
  oval(x, G - 2, 21, 4, ink);
  oval(x, G - 3, 18, 3, color);
  box(x - 18, G - 30, 37, 26, f > warningTicks ? "#ff332d55" : "#ffc62d38");
  for (const side of [-1, 1]) {
    const a = x + side * (19 + (1 - p) * 11);
    box(a, G - 29, 2, 29, color);
    box(a - 3, G - 29, 8, 2, color);
  }
  if (f <= warningTicks) {
    label("!", x, G - 55 - Math.abs(Math.sin(f * 0.22)) * 4, cream);
    box(x - 16, G - 35, 32, 5, ink);
    box(x - 15, G - 34, 30 * p, 3, color);
  }
  if (m.kind === 9) {
    for (let i = -3; i <= 3; i++)
      box(
        x + i * 4,
        G - 6 - Math.abs(Math.sin(f * 0.21 + i)) * p * 11,
        3,
        4,
        "#854539",
      );
    if (f > 60 && f < 83)
      for (let i = -2; i <= 2; i++)
        box(
          x + i * (f - 60),
          G - 6 - (f - 60) * (83 - f) * 0.26,
          4,
          4,
          "#e39c47",
        );
  }
}
function arrow(x: number, y: number, v: number, vy: number) {
  c.save();
  c.translate(Math.round(x), Math.round(y));
  c.rotate(Math.atan2(vy, v));
  box(-19, -2, 23, 5, ink);
  box(-18, -1, 21, 2, "#ffe099");
  for (let i = 0; i < 6; i++) {
    box(i, -6 + i, 2, 13 - 2 * i, ink);
    box(i + 1, -4 + i, 1, Math.max(1, 9 - 2 * i), cream);
    for (const side of [-1, 1])
      box(-20 + i, side * (5 - i) - 1, 3, 3, i < 2 ? cream : "#ff573d");
  }
  c.restore();
}
