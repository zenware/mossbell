import { hasRequest } from "./workshop.ts";
import { landings, harvest, relay, materials } from "./lore.ts";
import { brush } from "./brush.ts";
import { platform, climbs, house, gate, wagon } from "./landscape.ts";
import { hero, portrait, emblem } from "./costume.ts";
export { portrait } from "./costume.ts";
import { creature, clearPoses } from "./creatures.ts";
import { vista } from "./scenery.ts";
import { platformFor, vistaFor } from "./themes.ts";

import {
  basement,
  summitDeck,
  openGates,
  edges,
  marked,
  isTownStage,
} from "./regions.ts";
import {
  type World,
  school,
  schoolStart,
  trainerX,
  end,
  areas,
  cartX,
  warningTicks,
  wispPeriod,
  wispWindup,
  strikeEnd,
  beasts,
  towns,
  residents,
  postX,
  undertow,
  tower,
} from "./world.ts";
import { profile, jobs, traveler, colors, scarves, hues } from "./profile.ts";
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
  c.fillRect(x, y, w, h);
}
function oval(x: number, y: number, w: number, h: number, col: string) {
  c.fillStyle = col;
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  c.fill();
}
function star(x: number, y: number, k: number, col = cream) {
  brush(c).star(x, y, k * 1.3, col);
}
function pine(x: number, y: number, h: number, col: string) {
  brush(c).path(
    `M${x} ${y - h}l-11 ${h * 0.42}h6l-12 ${h * 0.27}h8l-12 ${h * 0.31}h42l-12 -${h * 0.31}h8l-12 -${h * 0.27}h6Z`,
    col,
    0,
  );
}
let resolution = 1;
function drawLayer(layer: HTMLCanvasElement, x: number, y: number) {
  c.drawImage(layer, x, y, layer.width / resolution, layer.height / resolution);
}
function layer(width: number, paint: () => void, extra = 0) {
  const target = document.createElement("canvas");
  target.width = Math.ceil(width * resolution);
  target.height = Math.ceil((H + extra) * resolution);
  const old = c;
  c = target.getContext("2d")!;
  c.scale(resolution, resolution);
  c.translate(0, extra);
  paint();
  c = old;
  return target;
}
let far: HTMLCanvasElement, near: HTMLCanvasElement, ground: HTMLCanvasElement;
// Baked landmarks keep the cost of drawing distant scenery independent of density.
let elevation = 0;
function background(w: World, width: number, town = false) {
  elevation =
    Math.max(0, ...w.ledges.map((p) => p[2]), ...w.clouds.map((p) => p[2])) +
    135;
  const size = town ? width : W + 400;
  const view = vistaFor(stage);
  far = layer(size, () => vista(c, view, size, G, 0, false));
  const span = town ? width : W + 920;
  near = layer(span, () => vista(c, view, span, G, elevation, true), elevation);
}
function highlands() {
  if (stage === tower) {
    box(0, G - 815, end + 90, 815, "#282644");
    for (let y = G - 16; y > G - 816; y -= 16)
      for (let x = 0; x < 1100; x += 37)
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
    for (let y = G - 32; y > G - 805; y -= 168)
      for (const d of [-1, 1]) {
        const { at, rect } = brush(c);
        at(d === 1 ? 10 : 465, y, 1, (-d * Math.PI) / 4, () => {
          c.scale(d, 1);
          rect(0, -6, 223, 12, 2, "#834648");
          rect(0, -5, 222, 2, 1, "#e39551", 0);
        });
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
  background(w, end + 90);
  ground = layer(
    end + 90,
    () => {
      highlands();
      const { at, path, shade, line, star } = brush(c);
      for (const [left, right, h] of w.clouds) {
        at(left, G - h, 1, 0, () => {
          c.scale((right - left) / 120, 1);
          path(
            "M0 3Q0 0 7 0H113Q126 1 119 11Q115 17 102 15Q89 27 73 17Q58 25 46 17Q31 26 19 15Q-1 18 0 3",
            shade(0, 21, "#fffbea", "#9687d1", "#d5f1ff"),
            1.5,
            "#695195",
          );
          line("M5 5H115", cream, 3);
          star(27, 14, 4);
          star(90, 10, 3);
        });
      }
      for (const [a, b, y] of w.ledges)
        platform(
          c,
          platformFor(stage),
          a,
          G - y,
          stage === tower && !y ? end + 80 : b - a,
          y ? 19 : H - G + 5,
          rnd,
        );
      if ([0, 2, 14, 15].includes(stage))
        for (let i = 0; i < 18; i++) {
          const x = rnd(end);
          box(x, G - 7, 4, 5, cream);
          oval(x + 2, G - 8, 5, 3, "#b33253");
          oval(x + 2, G - 10, 4, 2, "#ff6951");
          box(x, G - 11, 2, 2, cream);
        }
      if (!stage) district(w);
      climbs(c, w, G);
    },
    elevation,
  );
}
export function resize() {
  const scale = Math.max(1, Math.min(innerWidth / 238, innerHeight / 278));
  // Retain logical physics units. Bound fill cost on high-DPI displays.
  W = Math.round(innerWidth / scale);
  H = Math.round(innerHeight / scale);
  const density = Math.min(
    3,
    scale * (window.devicePixelRatio || 1),
    Math.sqrt(2300000 / (W * H)),
  );
  resolution = Math.min(1.75, density, 3500 / (W + 920), 3500 / (H + 960));
  canvas.width = Math.round(W * density);
  canvas.height = Math.round(H * density);
  c.setTransform(canvas.width / W, 0, 0, canvas.height / H, 0, 0);
  c.imageSmoothingEnabled = true;
  G = Math.floor(H * 0.68);
  stage = -1;
}
let camera = 0,
  cameraTarget = 0;
// Smooth value noise in [-1, 1], deterministic for a given tick and seed.
function shakeNoise(t: number, seed: number) {
  const i = Math.floor(t),
    f = t - i,
    u = f * f * (3 - 2 * f);
  const hash = (n: number) => {
    const v = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
  };
  return hash(i) * (1 - u) + hash(i + 1) * u;
}
export const particles: {
  x: number;
  y: number;
  vx: number;
  vy: number;
  n: number;
  color: string;
}[] = [];
export const presentation = {
  reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
};

// A twelve-minute cycle follows active play across portals. Only the
// landscape receives the tint so enemies and attack tells stay readable.
function daylight(w: World, cam: number, dy: number) {
  // Indoor vista themes skip the overworld daylight tint.
  if (
    w.inside ||
    [6, 13, 29, 34, 36, 38, 39, 40, 44].includes(vistaFor(w.stage))
  )
    return;
  const sun = Math.cos((w.day * Math.PI) / 21600);
  const night = Math.max(0, -sun);
  const dusk = Math.max(0, 1 - Math.abs(sun) * 2);
  c.save();
  c.globalAlpha = dusk * 0.21;
  box(cam - 5, -dy - 5, W + 10, H + 10, "#ea6940");
  c.globalAlpha = night * 0.59;
  box(cam - 5, -dy - 5, W + 10, H + 10, "#232360");
  if (night > 0) {
    for (const n of residents(stage)) {
      c.globalAlpha = night * 0.42;
      const glow = c.createRadialGradient(n.x, G - 45, 4, n.x, G - 45, 62);
      glow.addColorStop(0, "#ffda75");
      glow.addColorStop(1, "#ffac4700");
      c.fillStyle = glow;
      c.fillRect(n.x - 62, G - 107, 124, 124);
    }
    for (let i = 0; i < 21; i++) {
      const x = cam + ((i * 103 + w.t * 0.11) % W),
        y = G - dy - 24 - ((i * 71) % G) + Math.sin(w.t * 0.04 + i) * 7;
      c.globalAlpha = night * (0.61 + 0.35 * Math.sin(i + w.t * 0.05));
      oval(x, y, 4, 4, "#fff69455");
      oval(x, y, 1.4, 1.4, "#fff69a");
    }
  } else if (!presentation.reduced) {
    c.globalAlpha = 0.55 * sun;
    const x = cam - 55 + ((w.day * 0.4) % (W + 360));
    for (let i = 0; i < 3; i++) {
      const y = 32 - dy + Math.sin(w.t * 0.016 + i) * 9 + i * 6;
      brush(c).at(x + i * 19, y, 0.72, 0, () =>
        brush(c).line(
          `M-8 ${-3 + Math.sin(w.t * 0.16 + i) * 4}Q-1 -2 0 2Q1 -2 8 ${-3 + Math.sin(w.t * 0.16 + i) * 4}`,
          ink,
          1.6,
        ),
      );
    }
  }
  c.restore();
}
function trailProps(w: World) {
  const box = w.cache,
    a = w.shortcut,
    job = w.p.job;
  const b = brush(c);
  if (box && !box.open)
    b.at(box.x, G - box.y - 12, 1, 0, () => {
      b.rect(-13, -12, 26, 24, 3, b.shade(-12, 24, "#eeaa5b", "#9f4930"), 2);
      for (const x of [-8, 0, 8]) b.rect(x - 1, -10, 2, 20, 1, "#743835", 0);
      b.line("M-10 -9L10 9M-10 9L10 -9", ink, 5);
      b.line("M-10 -9L10 9M-10 9L10 -9", "#ffca6f", 2.8);
      b.bell(0, 0, 0.7);
      b.star(10, -14, 4 + 2 * Math.sin(w.t * 0.1));
    });
  if (!a || job === traveler) return;
  const color = ["#ff9c49", "#a7fc5b", "#6be9ff", "#ff86d5"][job];
  b.at(a.x, G, 1, 0, () => {
    if (job === 1 && a.active) {
      b.rect(-2, -a.y, 4, a.y, 2, "#ffc345");
      for (let y = 10; y < a.y; y += 12) b.line(`M-2 ${-y}l4 3`, cream, 2);
      return;
    }
    if (job === 3) {
      for (let i = 0; i < 4; i++)
        b.at(i % 2 ? 34 : -34, (-(i + 0.5) * a.y) / 4, 1, 0, () => {
          b.rect(-4, -23, 8, 46, 4, "#63385e");
          b.line("M-3 5L0 0L3 5M-3 12L0 7L3 12", color);
        });
    }
    b.dot(0, -3, 22, 5, color, 1.7);
    if (a.tick) {
      if (job === 2) {
        b.dot(0, -w.y, 22, 5, color, 2);
        b.dot(0, -w.y - 3, 16, 3, cream);
      }
      if (job === 0)
        for (let j = 0; j < 7; j++)
          b.star(15 * Math.sin(j * 19), -w.y + j * 8, 5, color);
      return;
    }
    b.at(0, -28 + Math.sin(w.t * 0.07) * 2, 1, 0, () => {
      if (job === 0) {
        b.path("M-16 19L-13 -9L-5 -16H10L17 17Z", "#847288");
        b.line("M2 -15L-4 -5L4 0L-4 12", color, 3);
      } else if (job === 1) {
        b.dot(0, 0, 13, 13, cream, 2);
        b.dot(0, 0, 9, 9, "#bf474d");
        b.dot(0, 0, 5, 5, cream);
        b.dot(0, 0, 3, 3, ink);
      } else {
        b.path("M0 -15L12 0L0 15L-12 0Z", ink, 2, color);
        b.line("M-5 4L0 -4L5 4", color, 3);
      }
    });
  });
}
// Keep attacks legible even when the Ferryman is outside the camera.
// The boss name, health bar and dodge warning live in the HUD boss bar.
function floodWarning(w: World, cam: number) {
  const m = w.mobs[0];
  const { wave, windup, lanes, radius } = undertow(m);
  const t = m.storm / windup;
  if (m.storm) {
    const glow = t >= 1 ? "#afffffc9" : "#ff515146";
    if (wave) {
      box(cam - 5, G - 55, W + 10, 55, glow);
      for (let x = cam - 10; x < cam + W + 12; x += 12)
        oval(x, G - 55 * Math.min(1, t), 7, 3, "#7efff3");
    } else
      for (const offset of lanes) {
        const x = m.target + offset;
        box(x - radius, G - 500, 2 * radius, 500, glow);
        for (const d of [-1, 1])
          box(x + d * radius - 1, G - 500, 2, 500, "#ffab68");
        box(x - radius, G - 5, 2 * radius * Math.min(1, t), 5, cream);
      }
  }
}

export function draw(w: World) {
  if (stage !== w.stage) {
    clearPoses();
    faces.clear();
  }
  if (school(w)) {
    drawTown(w);
    return;
  }
  const changed = stage !== w.stage;
  if (changed) scenery(w);
  const maxCam = Math.max(0, end + 70 - W);
  if (changed) {
    cameraTarget = Math.max(0, Math.min(maxCam, w.x - W * 0.5));
    camera = cameraTarget;
  } else {
    // Hold the view still inside a centred box a quarter of the screen wide;
    // once the player crosses an edge, move the camera by the overshoot.
    const center = cameraTarget + W * 0.5,
      half = W * 0.125;
    if (w.x > center + half) cameraTarget += w.x - center - half;
    else if (w.x < center - half) cameraTarget += w.x - center + half;
    cameraTarget = Math.max(0, Math.min(maxCam, cameraTarget));
    camera += (cameraTarget - camera) * 0.13;
  }
  const cam = Math.round(camera);
  const dy = Math.round(
    Math.max(0, w.y - G + (stage === tower || w.canopy ? 148 : 92)),
  );
  drawLayer(far, -Math.round(cam * 0.22), 0);
  drawLayer(near, -Math.round(cam * 0.56), Math.round(dy * 0.55) - elevation);
  c.save();
  const trauma = presentation.reduced ? 0 : w.trauma * w.trauma;
  const noiseT = w.t * 0.45;
  c.translate(
    -cam + trauma * 8 * shakeNoise(noiseT, 1),
    dy + trauma * 5 * shakeNoise(noiseT, 2),
  );
  drawLayer(ground, 0, -elevation);
  daylight(w, cam, dy);
  if (landings[w.stage]) {
    const b = brush(c);
    b.at(postX, G, 1, 0, () => {
      b.rect(-4, -49, 8, 49, 2, "#855344");
      b.rect(-15, -38, 30, 17, 3, "#b87a4e");
      b.line("M-7 -34L7 -25M7 -34L-7 -25", cream, 2);
      if (w.stage === 1) b.bell(9, -16, 0.9);
      if (w.stage === 2) {
        b.line("M-19 0L-10 -44M-5 0L4 -44", "#97603e", 3);
        for (let i = 0; i < 4; i++)
          b.rect(-19 + i * 2, -6 - i * 10, 15, 3, 1, "#b5f19a");
      }
      if (w.stage === 3) b.rect(-8, -19, 16, 7, 2, "#9197ab");
      if (w.stage === 4) b.path("M0 -48L24 -41L0 -37Z", "#f57554");
      if (w.stage === 5) b.dot(0, -47, 5, 7, "#afffff", 1);
      b.star(0, -61, presentation.reduced ? 4 : 4 + Math.sin(w.t * 0.05), gold);
    });
  }

  if (!stage) {
    villagers(w);
  } else if (stage === tower) {
    const y = G - 680;
    c.save();
    c.translate(370, y - 78);
    c.rotate(Math.sin(w.t * 0.07) * (w.p.rang ? 0.35 : 0.05));
    const b = brush(c);
    b.rect(-2, -32, 4, 38, 2, gold);
    b.pair(() =>
      b.path(
        "M0 -3 Q1 -20 21 -20 Q19 -4 0 -3",
        b.shade(-20, 17, "#d5f863", "#299865"),
      ),
    );
    b.bell(0, 18, 2.65);
    b.star(2, 16, 7, w.p.rang ? "white" : cream);
    c.restore();
    label(w.p.rang ? "Dawn chorus" : "Six chimes", 370, y - 91);
  } else if (w.clouds.length) {
    const brushwork = brush(c);
    if (!marked(w.p.secrets, stage)) {
      star(700, G - 124, 4, gold);
      for (let j = 1; j < 7; j++)
        star(700 + Math.sin(w.t * 0.04 + j) * 4, G - 124 - 22 * j, 2, gold);
      brushwork.at(1050, G - 298, 1, 0, () => {
        const { rect, shade, bell, star } = brushwork;
        rect(-13, -19, 26, 19, 5, shade(-19, 19, "#ffc24c", "#b83b27"), 2);
        rect(-14, -12, 28, 4, 2, gold);
        bell(0, -9, 0.55);
        star(12, -19, 4 + Math.sin(w.t * 0.09), cream);
      });
    }
    if (w.y >= 280) label("Cloud path", 695, G - 300);
  }
  roads(w);

  const view = vistaFor(stage);
  for (let j = 0; j < 34; j++) {
    const wind = view === 27 || view === 18 || view === 4 || view === 41;
    const drift = view === 26 ? 0.35 : view === 38 ? 0.22 : 0;
    const x = cam + ((j * 147.37 + w.t * (wind ? 0.85 : 0.18)) % W);
    const y =
      G - dy - ((j * 53.81 + w.t * drift) % G) + Math.sin(j + w.t * 0.05) * 5;
    if (view === 27) box(x, y, 1, 7, "#bce8ff99");
    else if ([6, 8, 18, 26, 29, 35, 38, 40, 42].includes(view))
      star(
        x,
        y,
        1 + Math.round(Math.sin(w.t * 0.05 + j)),
        view === 26 || view === 38
          ? "#85faff"
          : view === 42
            ? "#d6ff86"
            : cream,
      );
    else
      box(
        x,
        y,
        wind ? 5 : 2,
        2,
        [3, 9, 20, 21, 33, 44].includes(view) ? gold : cream,
      );
  }
  trailProps(w);
  if (stage === basement && w.mobs[0]?.hp) floodWarning(w, cam);
  for (const b of w.bells)
    if (!b.taken) {
      const x = b.x,
        y = G - b.y + Math.sin(w.t * 0.08 + b.x) * 3;
      oval(x, y, 14, 14, "#fff39655");
      brush(c).bell(x, y, 0.94);
      star(x + 9, y - 8, 2);
    }
  for (const m of w.mobs)
    if (m.hp > 0 && m.x > cam - 72 && m.x < cam + W + 72) {
      if (m.kind !== 14 && m.storm && m.storm < 76) {
        const b = brush(c),
          king = m.kind === 12,
          strike = m.storm >= 62;
        for (const d of king ? [0] : [-78, 0, 78]) {
          const width = king ? 88 : 24;
          b.at(m.target + d, G, 1, 0, () => {
            b.rect(
              -width,
              -6,
              width * 2,
              6,
              3,
              strike ? "#fff6ab" : "#ff443b",
              1,
            );
            b.rect(
              -width,
              -(king ? 40 : 700),
              width * 2,
              king ? 40 : 700,
              3,
              strike ? "#fff4a899" : "#ff634532",
              0,
            );
            if (!strike) {
              b.line(`M${-width} -4h${(width * 2 * m.storm) / 62}`, cream, 3);
              label(king ? "Jump!" : "!", 0, -18, gold);
            } else if (king) {
              for (let j = -72; j <= 72; j += 24)
                b.dot(j, -18, 9, 17, "#ffae40", 1.6);
            } else
              for (let y = 0; y < 700; y += 60)
                b.at(0, -y, 1, 0, () =>
                  b.path(
                    "M0 0L-13 -34L3 -30L0 -60L13 -22L-3 -25Z",
                    cream,
                    2,
                    "#71bdff",
                  ),
                );
          });
        }
      }
      if (m.kind === 5 || m.kind === 9) telegraph(m);
      if (G - m.y + dy < -40 || G - m.y + dy > H + 108) continue;
      c.save();
      c.translate(m.x, G - m.y);
      if (m.y < 0) {
        // Clip the radish as it burrows, leaving leaves and moving soil visible.
        c.beginPath();
        c.rect(-32, -60, 64, 60 + m.y);
        c.clip();
      } else if (m.y === m.floor) {
        c.fillStyle = "#2d152b55";
        c.beginPath();
        c.ellipse(0, -1, m.boss ? 26 : 13, 3, 0, 0, Math.PI * 2);
        c.fill();
      }
      if (m.kind === 7 || m.kind === 13) {
        const glow = c.createRadialGradient(
          0,
          -18,
          1,
          0,
          -18,
          m.boss ? 47 : 25,
        );
        glow.addColorStop(0, "#b7ffffcc");
        glow.addColorStop(1, "#76eaff00");
        c.fillStyle = glow;
        c.fillRect(-48, -68, 96, 96);
      }
      if (m.elite) {
        c.scale(1.15, 1.15);
        brush(c).dot(0, -2, 18, 4, "#ffb92766", 1, 0, gold);
      }
      if (m.flash && !presentation.reduced) {
        const hit = m.flash / 6;
        c.transform(
          1 + 0.14 * hit,
          0,
          -Math.sign(m.push) * 0.14 * hit,
          1 - 0.15 * hit,
          0,
          0,
        );
      }
      const height = creature(c, m, w.stage) * (m.elite ? 1.15 : 1);
      c.restore();
      if (m.y < 0) {
        for (let j = -2; j <= 2; j++)
          oval(
            m.x + j * 5,
            G - 2 - Math.abs(Math.sin(m.t * 0.25 + j)) * 3,
            4,
            3,
            "#905438",
          );
        continue;
      }
      const top = G - m.y - height;
      if (m.elite)
        brush(c).at(m.x, top - 23 + Math.sin(w.t * 0.1) * 1.6, 0.76, 0, () => {
          const b = brush(c);
          b.path("M-12 -6L-5 -1L0 -10L6 -1L12 -6L9 5H-9Z", gold, 2);
          b.dot(0, 0, 2, 2, "#e6335b");
        });
      if (m.aim) {
        const b = brush(c),
          charge = 1 - (wispPeriod - (m.t % wispPeriod)) / wispWindup;
        const x = m.aim.x,
          y = G - m.aim.y;
        c.save();
        c.setLineDash([4, 5]);
        b.line(`M${m.x} ${G - m.y - 16}L${x} ${y}`, "#ffefb0cc", 1.6);
        c.restore();
        b.dot(x, y, 11, 11, "transparent", 2, 0, ink);
        b.dot(x, y, 11, 11, "transparent", 1.2, 0, "#ffba51");
        b.star(m.x, G - m.y - 16, 5 + charge * 8, cream, 1);
      }
      if (
        (m.kind === 13 && m.t % 52 >= 37) ||
        (m.kind === 1 && m.t % 120 >= 105)
      )
        star(
          m.x + m.facing * 11,
          top + 17,
          5 + Math.sin(w.t * 0.6) * 2,
          "#ff9341",
        );
      if (m.stun) star(m.x, top - 4, 4, gold);
      if ((m.kind === 4 || m.kind === 10) && m.t % 120 > 45 && m.t % 120 < 80)
        label("!", m.x + 16, top + 4, gold);
      if (m.kind === 14) continue;
      if (m.hp < m.life || m.boss) {
        const width = m.boss ? 50 : 26;
        box(m.x - width / 2, top - 6, width, 4, ink);
        box(
          m.x - width / 2 + 1,
          top - 5,
          ((width - 2) * m.hp) / m.life,
          2,
          "#ff685c",
        );
      }
      if (m.elite || m.boss || Math.abs(m.x - w.x) < 110)
        label(
          (m.elite ? "Elite " : m.boss && m.hp <= m.life / 2 ? "II · " : "") +
            (m.kind === 0
              ? materials[harvest(0, w.stage)].replace(" Drop", "")
              : beasts[m.kind]),
          m.x,
          top - 9,
        );
    }
  drops(w);
  effects(w);
  if (presentation.reduced || w.shortcut?.tick || w.immune % 6 < 4)
    hero(c, w, G);
  for (const p of particles) star(p.x, G - p.y, p.n > 10 ? 2 : 1, p.color);
  c.restore();
}

export const floats: {
  x: number;
  y: number;
  text: string;
  dir: number;
  force: number;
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
      brush(c).path("M-7 0L-3 -5L9 0L-3 5Z", cream, 1.4);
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
  for (const f of floats) {
    const age = 48 - f.n;
    const b = brush(c);
    if (!presentation.reduced && f.dir && age < 9)
      b.at(f.x, G - f.y + age * 1.55, 1, 0, () => {
        c.globalAlpha = 1 - age / 9;
        c.scale(f.dir, 1);
        for (let j = -2; j <= 2; j++)
          b.at(0, 0, 1, j * 0.66, () => {
            b.at(age * 2, 0, 0.54 + f.force * 0.25, 0, () =>
              b.path("M0 0L7 -2L22 0L7 2Z", cream, 0.9, "#ff8b23"),
            );
          });
        b.star(0, 0, 14, cream);
      });
    const bounce = presentation.reduced
      ? 1
      : 1 + Math.sin(Math.min(1, age / 13) * Math.PI) * 0.38;
    b.at(
      f.x,
      G - f.y - (f.dir ? 12 : 0),
      bounce * (f.force >= 3 ? 1.23 : 1),
      0,
      () => {
        c.globalAlpha = Math.min(1, f.n / 10);
        label(f.text, 0, 0, f.color);
      },
    );
  }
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
        const a =
            (i * Math.PI) / 9 + (presentation.reduced ? 0 : 1.6 * t * (2 - t)),
          d = Math.min(1, t * 2) * 128;
        c.save();
        c.translate(x + Math.cos(a) * d, floor - 19 + Math.sin(a) * d * 0.72);
        c.rotate(a);
        brush(c).path("M-13 0L0 -6L13 0L0 6Z", "#70dfff", 1.2);
        brush(c).path("M-13 0L0 5L13 0Z", cream, 0);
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
function district(w: World) {
  const b = brush(c);
  residents(w.stage).forEach(({ x, role }, i) => {
    const roof = [
      "#b23b45",
      "#198e83",
      "#574ca5",
      "#b06827",
      "#7f50ad",
      "#d9503b",
      "#30699e",
    ][i];
    if (role === "Food" || role === "Potions") {
      b.at(x, G, 1, 0, () => {
        for (const d of [-40, 36]) b.rect(d, -83, 5, 83, 2, "#a46140");
        b.rect(-42, -23, 84, 23, 3, "#a86438");
        for (let k = 0; k < 9; k++)
          b.rect(-45 + k * 10, -84, 10, 16, 4, k % 2 ? cream : roof);
        b.path("M-46 -82L-28 -99H28L46 -82Z", b.shade(-99, 17, cream, roof));
        for (const d of [-33, 32]) {
          if (role === "Food")
            b.dot(d, -28, 8, 6, b.shade(-34, 12, cream, "#ea8334"), 1.5);
          else {
            b.rect(d - 3, -39, 6, 11, 2, gold);
            b.dot(d, -29, 7, 7, "#e63a82", 1.5);
            b.dot(d - 2, -32, 2, 2, cream);
          }
        }
      });
    } else {
      const civic = role === "Mayor";
      house(c, stage, x, G, civic ? 50 : 39, civic ? 96 : 74, roof);
      if (civic) b.bell(x, G - 92, 1.26);
    }
  });
}
function paintTown(w: World) {
  const t = school(w),
    j = stage - schoolStart,
    accent = t.color;
  const width = Math.max(W, w.inside ? 410 : end + 70);
  const stone = ["#615f83", "#60413e", "#36476a", "#b96245"][j];
  const light = ["#bbc2d7", "#b8804e", "#7199b0", "#ffc378"][j];
  const roof = ["#ac394a", "#29705f", "#284489", "#a43e5c"][j];
  function lantern(x: number, y: number) {
    box(x, y - 14, 2, 15, ink);
    oval(x, y, 11, 13, "#ffca4938");
    box(x - 5, y - 7, 11, 16, ink);
    box(x - 3, y - 5, 7, 12, gold);
    box(x - 1, y - 4, 3, 9, cream);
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
  background(w, width, true);
  ground = layer(
    width,
    () => {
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
              oval(
                x + 45,
                G - 65,
                r,
                r,
                r === 17 || r === 5 ? "#d24e38" : cream,
              );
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
        if (j === 3) for (let x = 50; x < width; x += 315) palms(x, G);
        district(w);
        house(c, stage, t.door, G, 60, 93, roof, true);
        for (let x = 131; x < width; x += 214)
          if (Math.abs(x - t.door) > 76) {
            box(x, G - 57, 4, 57, ink);
            box(x, G - 57, 21, 3, ink);
            lantern(x + 17, G - 42);
          }
      }
      platform(c, platformFor(stage), 0, G, width, H - G + 5, rnd);
      if (interior) box(125, G, 212, 4, accent);
      else {
        for (const [a, b, y] of w.ledges.slice(1))
          platform(c, platformFor(stage), a, G - y, b - a, 16, rnd);
        climbs(c, w, G);
      }
    },
    elevation,
  );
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
  const blink = (w.t + x) % 213 < 7;
  const cacheKey = stage + ":" + name + ":" + blink;
  let face = faces.get(cacheKey);
  if (!face) {
    const p = profile(name, master ? w.stage - schoolStart : traveler);
    p.kind = kind;
    p.fur = (role + stage * 3) % colors.length;
    p.scarf = (stage + role) % scarves.length;
    face = portrait(p, master ? -1 : role, blink, true);
    faces.set(cacheKey, face);
  }
  c.save();
  c.translate(x, G);
  c.scale(w.x < x ? -1 : 1, 1);
  if (master) c.scale(1.4, 1.4);
  const bob = Math.sin(w.t * 0.065 + x);
  oval(0, -1, 17, 3, "#32153849");
  c.drawImage(face, -32, -60 + bob, 64, 64);
  if (master)
    for (const d of [-1, 1])
      star(d * 23, -34 + 4 * Math.sin(w.t * 0.07 + d), 3, school(w).color);
  c.restore();
}
function villagers(w: World) {
  if (!w.stage && w.p.relay === relay.length) {
    const b = brush(c);
    b.at(573, G - 113, 1, 0.13 * Math.sin(w.t * 0.055), () => {
      b.line("M0 0V25", ink, 3);
      b.bell(0, 36, 1.8);
      b.star(13, 24, 4 + 2 * Math.sin(w.t * 0.07));
    });
  }
  residents(w.stage).forEach((npc, i) => {
    const { x, name, kind } = npc;
    const request = hasRequest(w, npc);
    actor(w, name, x, kind, i);
    label(
      (request ? "! " : "") + name + " · " + npc.title,
      x,
      G - 62,
      request ? gold : cream,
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
    camera = Math.min(camera, ground.width / resolution - W);
  }
  const s = school(w),
    job = w.stage - schoolStart;
  const goal = Math.max(
    0,
    Math.min(ground.width / resolution - W, w.x - W * 0.46),
  );
  camera += (goal - camera) * 0.18;
  const cam = Math.round(camera);
  const dy = Math.max(0, Math.floor(w.y - G + 88));
  c.fillStyle = interior
    ? ink
    : ["#606dae", "#12394a", "#161b4b", "#b34b62"][job];
  c.fillRect(0, 0, W, H);
  c.save();
  c.translate(-cam, dy);
  if (!interior) {
    drawLayer(far, 0, -dy);
    drawLayer(near, 0, -elevation - Math.round(dy * 0.32));
  }
  drawLayer(ground, 0, -elevation);
  daylight(w, cam, dy);
  if (interior) {
    const x = trainerX;
    actor(w, s.teacher, x, towns[job + 1].kind, job + 1, true);
    label(s.teacher, x, G - 87);
    label(jobs[job], x, G - 101, s.color);
  } else {
    for (let i = 0; i < 64; i++) {
      const a = cam + ((i * 113.13 + w.t * 0.18) % W);
      if (job === 2) box(a, (i * 71 + w.t * 0.25) % H, 2, 2, "#ffffff99");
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
  hero(c, w, G);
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
    gate(c, x, G, color, w.t);
    label(
      to === basement
        ? "↓ Lv 20 · 20 armor"
        : seen || y === summitDeck
          ? areas[to]
          : "?",
      x,
      G - 71,
      color,
    );
    if (to === tower && y === 460) label("↑ Summit gates", x, G - 88, gold);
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
  if (!isTownStage(w.stage)) return;
  const x = cartX(w.stage);
  wagon(c, x, G);
  label("Cart", x, G - 65);
}
export function materialIcon(b: ReturnType<typeof brush>, id: number) {
  const { dot, path, line, star, shade, rect } = b;
  const gem = shade(-10, 20, cream, "#e27b26", gold);
  if (id === 0 || id >= 14) {
    path(
      "M0 -13C-2 -6 -11 -3 -9 4C-6 14 8 12 9 4Q10 -2 0 -13Z",
      shade(
        -12,
        22,
        cream,
        id === 0 ? "#71ba2e" : id === 14 ? "#268aff" : "#f4529f",
      ),
    );
    dot(-4, 0, 2, 3, "white");
  } else if (id === 1 || id === 12) {
    dot(0, 5, 11, 4, cream, 2);
    path("M-12 4Q-10 -10 0 -10Q10 -10 12 4Z", id === 1 ? "#fa5645" : gold);
    dot(-3, -5, 3, 2, cream);
    dot(6, 0, 2, 2, cream);
    if (id === 12) star(6, -8, 5);
  } else if (id === 2 || id === 5 || id === 6) {
    dot(
      0,
      0,
      11,
      10,
      shade(-10, 19, cream, ["#b275cc", "", "", "#e2deff", "#19beac"][id - 2]),
      2,
    );
    if (id === 6) line("M0 -9V9M-9 -4H9", ink);
    else if (id === 5) line("M-7 -6L7 6M-9 1L6 -6M-5 8L8 -2", "white");
    else line("M-9 4Q-6 -10 3 -5C13 0 3 8 -1 3Q-4 -1 2 -1", ink, 1.5);
  } else if (id === 3) path("M-11 8Q-9 -12 12 -9L7 -4L9 2L3 1L0 7Z", "#8865bf");
  else if (id === 4) path("M-8 -8Q-7 4 11 5Q-4 15 -12 -2Z", cream);
  else if (id === 7)
    path("M-3 -12Q-3 -4 5 -4L8 -8C15 15 -18 14 -7 -2Z", "#56f9ee");
  else if (id === 8) {
    rect(-1, -3, 4, 14, 1, gold);
    rect(1, 6, 6, 4, 1, gold);
    dot(0, -5, 6, 6, gem, 2);
    dot(0, -5, 2, 2, ink);
  } else if (id === 9) {
    path("M-7 -4Q-3 4 0 12Q11 0 6 -4Z", "#ff786a");
    dot(-3, -7, 6, 3, "#93db55", 1.6, 0.4);
  } else if (id === 10) path("M-9 -1L0 -12L9 -3L4 9L-5 7Z", "#8edbf6");
  else {
    path(
      "M-9 8Q-9 -8 10 -11L8 0L4 0L5 4Q-2 10 -9 8Z",
      id === 11 ? "#96df46" : "#9dc9ff",
    );
    line("M-11 11L5 -5", ink, 1.5);
  }
}
function drops(w: World) {
  for (const d of w.drops) {
    if (d.stage !== w.stage) continue;
    const x = d.x,
      y = G - d.y - (d.landed ? Math.sin(w.t * 0.08 + x) * 1.4 : 0);
    oval(x, G - d.floor - 1, 7, 1, "#1f193cb0");
    const b = brush(c);
    b.at(x, y - 2, 1, 0, () => {
      if (d.kind === "coins") {
        const t = w.t * 0.075 + x,
          face = Math.abs(Math.cos(t)),
          edge = 4.8 * Math.sin(t);
        const rim = b.shade(-12, 21, "#ffea68", "#aa4120", "#ee8221");
        b.at(0, -3, 1, -0.14, () => {
          for (let j = 0; j <= 5; j++)
            b.dot(
              edge * (0.5 - j / 5),
              0,
              Math.max(0.6, face * 10),
              10,
              rim,
              j === 0 ? 1.6 : 0.5,
              0,
              j ? "#af6221" : ink,
            );
          if (face > 0.09)
            b.at(-edge / 2, 0, 1, 0, () => {
              c.scale(face, 1);
              b.dot(
                0,
                0,
                10,
                10,
                b.shade(-10, 20, "#fffeb0", "#f1881f", gold),
                1.4,
              );
              b.dot(0, 0, 7.4, 7.4, rim, 1, 0, cream);
              b.star(0, 0, 6.5, cream);
              b.line("M-7 -4Q-5 -8 -1 -8", "white", 1.6);
            });
        });
      } else if (d.kind === "material") {
        b.at(0, -2, 0.85, 0, () => materialIcon(b, d.id));
      } else {
        const tier = d.item.tier;
        if (tier) {
          const hue = hues[tier];
          const pulse = presentation.reduced
            ? 0.82
            : 0.72 + 0.28 * Math.sin(w.t * 0.11 + x);
          const halo = c.createRadialGradient(0, -5, 1, 0, -5, 15 + tier * 4);
          halo.addColorStop(0, hue + "cc");
          halo.addColorStop(1, hue + "00");
          c.save();
          c.globalAlpha = pulse * (0.34 + tier * 0.15);
          c.fillStyle = halo;
          c.fillRect(-34, -42, 68, 72);
          c.restore();
        }
        b.at(0, -5, 0.37, 0, () => emblem(c, d.item));
        if (w.t % 42 < 18) b.star(9, -11, 4);
      }
    });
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
  const b = brush(c);
  b.line("M-19 0H2", ink, 4);
  b.line("M-19 0H2", "#ffc55a", 1.8);
  b.path("M-2 -5L8 0 -2 5 0 0Z", cream, 1.5);
  b.path("M-15 0L-21 -5H-15L-9 0L-15 5H-21Z", "#ff694e", 1.2);
  c.restore();
}
