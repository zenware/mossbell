import { brush, cream, white, ink, gold, type Brush } from "./brush.ts";
import {
  colors,
  scarves,
  heldArm,
  form,
  hues,
  metalColors,
  material,
  type Profile,
  type Item,
  type Arm,
} from "./profile.ts";
import { pattern, type Design } from "./wardrobe.ts";
import type { World } from "./world.ts";

const leather = "#a65a36",
  mint = "#58e6cf";
function dye(it: Item | undefined, fallback: string) {
  return it?.design ? pattern(it.design)[2] : it ? hues[it.tier] : fallback;
}

// Weapon pivot is the grip. The same silhouettes appear on the ground and in menus.
function weapon(b: Brush, key: Arm, power: number) {
  const { dot, shade, path, line, star, rect } = b;
  const metal = metalColors[material(power)],
    blade = shade(-49, 41, white, metal, "#fff6d1"),
    wood = shade(-38, 47, "#ffc670", "#7d372b", leather);
  if (key === "bow" || key === "crossbow") {
    const cross = key === "crossbow";
    if (cross) {
      rect(-8, -4, 43, 9, 4, wood, 2);
      rect(-4, 2, 8, 12, 2, leather);
    }
    const arc = cross ? "M28 -19Q-2 0 28 19" : "M-4 -31Q23 0 -4 31";
    line(cross ? "M28 -19L-1 0L28 19" : "M-4 -31L-9 0L-4 31", cream, 1.7);
    line(arc, ink, 8);
    line(arc, wood, 5);
    line(arc, gold, 1.6);
    for (const d of [-1, 1])
      dot(cross ? 28 : -4, (cross ? 19 : 31) * d, 3, 3, metal, 1.4);
    line("M-14 0H28", ink, 3);
    line("M-14 0H28", gold, 1.6);
    path("M24 -5L36 0L24 5L26 0Z", white, 1.6);
    return;
  }
  if (key === "shield") {
    path(
      "M-20 -14Q-4 -16 0 -22Q6 -16 20 -14Q22 14 0 25Q-22 14 -20 -14",
      metal,
      3,
    );
    path(
      "M-15 -10L0 -16L15 -10Q14 10 0 19Q-14 10 -15 -10",
      shade(-16, 35, "#579cf1", "#36318b"),
    );
    b.bell(0, 1, 1.05);
    return;
  }
  if (key === "tome") {
    path(
      "M0 -10Q-8 -17 -22 -15V13Q-10 10 0 16Q10 10 22 13V-15Q8 -17 0 -10",
      cream,
    );
    path("M0 -6L21 -12V15L0 20L-21 15V-12Z", "#583b97");
    line("M0 -5V19", gold);
    star(-10, 2, 8, gold);
    star(11, 3, 7, gold);
    return;
  }
  const long = key === "spear" || key === "staff";
  rect(-3, long ? -48 : -32, 6, long ? 65 : 41, 3, wood, 2.6);
  if (key === "stick") {
    line("M0 -21L-9 -30", ink, 6);
    line("M0 -21L-9 -30", leather, 3);
    path("M0 -31Q0 -45 16 -42Q12 -31 0 -31", "#8dd33b", 2);
    line("M-1 -24L-1 -12", gold, 1.6);
    return;
  }
  if (key === "club") {
    path("M-4 -6Q-18 -46 -1 -46Q16 -46 4 -6Z", wood);
    line("M-6 -36L-3 -17", gold, 2);
    return;
  }
  if (key === "axe") {
    path("M-6 -40Q8 -31 16 -41Q28 -25 16 -14Q14 -22 -6 -20Z", blade, 2.6);
    line("M16 -36Q23 -26 16 -19", white, 3);
    return;
  }
  if (key === "staff" || key === "wand") {
    const h = long ? -46 : -32;
    dot(0, h, 12, 12, gold, 2);
    dot(0, h, 9, 9, shade(h - 8, 16, "#fff38b", "#ee255e"), 1.6);
    star(-1, h - 2, 7, white);
    dot(4, h + 2, 2, 2, white);
    if (long) path("M-1 -27Q-28 -32 -13 -59Q-15 -36 6 -36Z", gold);
    return;
  }
  const h =
    key === "spear"
      ? -67
      : key === "sword"
        ? -55
        : key === "shortsword"
          ? -41
          : -35;
  const guard = long ? -41 : -9;
  rect(-10, guard - 2, 20, 5, 2, gold, 2);
  path(
    `M-5 ${guard - 2}L-7 ${h + 14}L0 ${h}L7 ${h + 14}L5 ${guard - 2}Z`,
    key === "shortsword" && power < 3 ? wood : blade,
    2.5,
  );
  path(`M0 ${h + 2}L6 ${h + 14}L4 ${guard - 3}H0Z`, metal, 0);
  dot(0, guard, 3, 3, mint, 1.5);
  if (key === "kunai") dot(0, 10, 4, 4, ink, 2);
}

function hat(b: Brush, key: Design, color: string) {
  const { shade, path, dot, rect, line, star, bell } = b;
  const cloth = shade(-22, 27, "#fff3b6", color, color);
  if (key === "point" || key === "santa" || key === "birthday") {
    const party = key === "birthday",
      santa = key === "santa";
    path(
      party
        ? "M-19 4L0 -28L19 4Z"
        : santa
          ? "M-28 3Q-21 -31 10 -20L32 -6Q8 -11 26 4Z"
          : "M-28 5Q-20 -14 -10 -23Q-2 -29 29 -15L13 -11L25 6Z",
      cloth,
      2.7,
    );
    if (santa) dot(30, -5, 7, 7, white, 2);
    else {
      star(-5, -9, 6, gold);
      star(5, -3, 3, cream);
      if (party) dot(0, -26, 5, 5, gold, 2);
      else bell(29, -9, 0.67);
    }
  } else if (key === "helm") {
    path("M-30 11Q-36 -22 0 -21Q36 -20 30 11L23 8L0 -1L-23 8Z", cloth);
    path("M-3 -21Q-4 -32 -22 -25Q-6 -36 4 -22Z", "#cc394b");
  } else if (key === "hood") {
    path(
      "M-29 18Q-41 5 -24 -23L-10 -15Q0 -20 11 -15L26 -23Q38 8 29 18L21 7Q0 -7 -21 7Z",
      cloth,
      3,
    );
    line("M-23 7Q0 -8 23 7", gold, 2);
    star(0, -5, 5, gold);
    return;
  } else {
    if (key === "bunny")
      b.pair(() => {
        dot(10, -15, 6, 15, cream, 2, 0.31);
        dot(10, -15, 3, 11, "#ff9686", 0, 0.31);
      });
    dot(0, -3, 26, 12, cloth, 2.6);
    if (key === "propeller") {
      line("M0 -14V-22", ink, 3);
      dot(0, -22, 17, 3, gold, 2, -0.1);
      dot(0, -22, 4, 4, "#ff5152", 1);
    }
    if (key === "feather") {
      path("M-16 1Q-40 -5 -33 -24Q-14 -18 -16 1", cream);
      line("M-16 1L-29 -17", leather);
    }
    if (key === "band") dot(-4, -16, 4, 3, color, 2);
  }
  const wide = key === "straw" || key === "point";
  rect(
    wide ? -38 : -28,
    0,
    wide ? 76 : 56,
    wide ? 8 : 6,
    4,
    key === "santa" ? white : color,
    2.5,
  );
  if (key === "helm" || key === "point" || key === "feather") bell(-17, 3, 0.6);
  if (key === "birthday") line("M-11 -7H11", mint, 4);
}

function coat(b: Brush, job: number, color: string) {
  const { path, line, dot, shade, pair, star } = b;
  const robe = job === 2 || job === 1;
  path(
    robe
      ? "M-14 -18Q-14 -1 -25 12Q0 22 25 12Q14 -1 14 -18Z"
      : "M-15 -16L-20 11Q0 17 20 11L15 -16Z",
    shade(-16, 31, color, "#462544", color),
    2.4,
  );
  pair(() => {
    path("M12 -14Q30 -11 23 1L13 -2Z", color, 2);
    line("M14 0L17 9L6 11", gold, 1.4);
  });
  if (job === 0) {
    path(
      "M-15 -9L0 -5L15 -9L12 3L0 9L-12 3Z",
      shade(-9, 19, cream, color, color),
    );
    star(0, 0, 5, cream);
  } else {
    line("M-16 1Q0 6 16 0", ink, 5);
    line("M-16 1Q0 6 16 0", leather, 3);
    dot(-4, 3, 3, 3, gold, 1);
    if (robe) pair(() => star(11, 9, 3, cream));
  }
}

function head(b: Brush, p: Profile, role: number) {
  const { path, shade, line, pair, dot, at, bell } = b;
  const k = p.kind,
    fur = colors[p.fur],
    coat = shade(-31, 58, white, fur, fur);
  const hood = p.bag[p.gear[5]];
  const worn =
    hood?.design ?? (["helm", "feather", "point", "hood"] as Design[])[p.job];
  const capColor = dye(
    hood,
    ["#899ec9", "#417d46", "#773db5", "#593469"][p.job],
  );
  pair(() => {
    if (k === 1) {
      dot(16, -23, 8, 21, coat, 2.5, 0.28);
      dot(16, -23, 4, 16, "#ffb3af", 0, 0.28);
    } else if (k === 3 || k === 4 || k === 5) {
      const r = k === 4 ? 14 : 10;
      dot(22, -15, r, r, fur, 2.5);
      dot(22, -15, r * 0.61, r * 0.61, k === 5 ? "#5a3d58" : "#ec9589");
    } else {
      path("M8 -12Q14 -25 27 -31Q33 -16 28 1Z", coat, 2.7);
      path("M14 -15L25 -25L25 -6Z", "#ff9d95", 0);
      if (k === 2) path("M19 -24L27 -31L29 -18Z", ink, 0);
    }
  });
  path(
    "M-30 3C-31 -29 28 -32 30 2L34 9L30 10L32 14C17 29 -18 29 -33 14L-29 10L-34 9Z",
    coat,
    2.8,
  );
  pair(() => {
    if (k === 2) path("M0 15Q13 15 28 5L30 12Q23 22 0 23", cream, 0);
    if (k === 5) path("M2 5Q16 -10 29 0Q24 17 8 14Z", "#574054", 0);
    dot(13, 5, 5.2, 7.5, ink, 0.8);
    dot(13, 8.6, 3.7, 2.8, "#ab5738");
    dot(11.7, 1.6, 2.35, 2.35, white);
    dot(15, 6, 1, 1, cream);
    dot(21, 12, 5, 2.5, "#ff887fac");
    if (p.gear[8] >= 0) {
      dot(28, 16, 3.6, 4.6, gold, 1.2);
      dot(28, 16, 2.3, 3.2, dye(p.bag[p.gear[8]], mint));
    }
  });
  if (k === 3) dot(0, 12, 10, 8, cream);
  dot(0, 9, 2.7, 1.9, k === 4 ? "#eb806c" : ink);
  line("M-5 13Q-3 16 0 12Q3 16 5 13", ink, 1.6);
  if (k === 0) pair(() => line("M23 8L35 6M24 12L34 14", "#874f50", 1.4));
  if (worn) at(0, -16, 0.94, -0.05, () => hat(b, worn, capColor));
  else if (role === 0) at(0, -15, 0.86, -0.14, () => hat(b, "band", "#df5352"));
  else if (role === 1) at(0, -16, 0.85, 0, () => hat(b, "straw", "#e3a848"));
  else if (role === 2)
    pair(() => {
      dot(12, 6, 8.6, 8.2, "#ffc14922", 1.7);
      line("M0 6H3", ink);
    });
  else path("M-10 -18L-5 -24L0 -20L7 -24L6 -17", fur, 1.7);
  if (role === 2) bell(-17, 22, 0.56);
}

type Motion = {
  walk: number;
  wind: number;
  climb: boolean;
  slash: number;
  combo: number;
};
const resting = { walk: 0, wind: 0, climb: false, slash: 0, combo: 0 };
function doll(c: CanvasRenderingContext2D, p: Profile, m: Motion, role = -1) {
  const b = brush(c),
    { path, dot, line, pair, at, rect, shade, bell } = b;
  const gear = (n: number) => p.bag[p.gear[n]];
  const scarf = scarves[p.scarf];
  const cloth = dye(
    gear(1),
    ["#de793c", "#569343", "#814ab5", "#623e7e", "#377dc0"][p.job],
  );
  const npc = role >= 0;
  at(-13, 74, 0.9, 0.2 * m.wind, () => {
    if (p.kind === 2 || p.kind === 5) {
      path("M5 6Q-22 19 -33 -14Q-15 -14 1 -6Z", colors[p.fur], 2.6);
      if (p.kind === 5) line("M-21 -10L-24 -1M-12 -7L-13 5", "#634264", 5);
      else path("M-31 -13L-20 -11L-18 2Z", cream, 0);
    } else if (p.kind === 0 || p.kind === 4) {
      line("M0 6Q-24 9 -23 -6Q-22 -17 -30 -11", ink, 6);
      line("M0 6Q-24 9 -23 -6Q-22 -17 -30 -11", colors[p.fur], 3);
    }
  });
  if (gear(10) || p.job === 0 || p.job === 3) {
    at(-8, 58, 1, m.wind * 0.14, () => {
      path(
        "M1 0Q-19 3 -39 25Q-21 30 2 26Z",
        dye(gear(10), p.job === 0 ? "#345aa7" : "#672c5d"),
      );
      line("M-33 24L-13 24", gold);
    });
  } else if (p.job === 4 && !npc) {
    rect(-27, 50, 26, 29, 6, leather, 2.5);
    rect(-29, 49, 26, 10, 5, "#ffd284");
    bell(-24, 67, 0.52);
  }
  pair((d) => {
    const y = 86 - Math.max(0, d * m.walk) * 6;
    at(10 + m.walk * 4, y, 0.94, d * m.walk * 0.33, () => {
      rect(-7, -9, 13, 14, 4, dye(gear(6), "#604260"));
      rect(-8, 0, 18, 10, 4, dye(gear(2), leather), 2.6);
      line("M-5 2H3", gold, 1.7);
    });
  });
  const bob = Math.abs(m.walk) * 2 + 1.3 * m.wind;
  at(0, 73 - bob, 1, 0, () => coat(b, p.job, cloth));
  at(-10, 57 - bob, 1, 0.15 * m.wind, () => {
    path("M1 0Q-17 16 -36 3L-28 2L-34 -5Q-17 2 0 -5Z", scarf);
    line("M-27 -1Q-18 5 -9 1", "#fff5ca80");
  });
  rect(-19, 50 - bob, 38, 12, 6, scarf, 2.5);
  at(0, 31 - bob, 1, 0.025 * m.wind, () => head(b, p, role));
  bell(0, 61 - bob, 0.78);
  if (gear(3)) dot(1, 66 - bob, 4, 4, dye(gear(3), mint), 1.8);
  const key = heldArm(p),
    ranged = key === "bow" || key === "crossbow";
  pair((d) => {
    const main = d === 1;
    const x = main ? 23 : 19;
    const f = m.slash ? 1 - m.slash / 12 : 0;
    const lunge =
      main && m.slash && m.combo === 2 && !ranged
        ? 14 * Math.sin(f * Math.PI)
        : 0;
    const y = m.climb ? 55 - d * m.walk * 14 : 71 - bob + d * m.walk * 4;
    at(x + lunge, y, 1, 0, () => {
      if (!npc && !m.climb) {
        if (main) {
          const angle = ranged
            ? 0
            : m.slash
              ? m.combo === 2
                ? 1.48
                : m.combo === 0
                  ? -0.4 + f * 2.6
                  : 2.1 - f * 2.4
              : 0.54;
          at(1, 0, 1, angle, () => weapon(b, key, gear(0)?.power ?? 1));
        } else if (gear(4))
          at(0, -2, 0.79, 0.16, () => weapon(b, form(gear(4)), gear(4).power));
      }
      if (main || !gear(4) || m.climb || npc)
        dot(0, 0, 6, 7, dye(gear(7), colors[p.fur]), 2.3);
      if (main && gear(9)) dot(-5, 3, 3, 4, dye(gear(9), gold), 1.5);
    });
  });
}
export function portrait(p: Profile, role = -1) {
  const canvas = document.createElement("canvas");
  canvas.width = 288;
  canvas.height = 288;
  const c = canvas.getContext("2d")!;
  c.translate(139, 42);
  c.scale(2.45, 2.45);
  doll(c, p, resting, role);
  return canvas;
}

export function hero(c: CanvasRenderingContext2D, w: World, ground: number) {
  const key = heldArm(w.p);
  const swing =
    w.slash > 2 && !["bow", "crossbow", "staff", "wand", "kunai"].includes(key);
  const walk = w.rope
    ? Math.sin(w.y * 0.15)
    : !w.ground
      ? 0.94
      : Math.abs(w.vx) > 0.35
        ? Math.sin(w.t * 0.34)
        : 0;
  c.save();
  c.translate(w.x, ground - w.y);
  if (w.ground) brush(c).dot(0, -1, 16, 3, "#35193644");
  c.scale(w.dir * 0.52, 0.52);
  c.translate(0, -96);
  doll(c, w.p, {
    walk,
    wind: Math.sin(w.t * 0.1),
    climb: w.rope,
    slash: w.slash,
    combo: w.combo,
  });
  if (swing) {
    const { path, at } = brush(c);
    const t = 1 - w.slash / 12;
    c.globalAlpha = Math.sin(Math.PI * t);
    if (w.combo === 2 || key === "spear")
      path(
        `M18 62L${key === "spear" ? 194 : 135} 66L18 70Q54 65 18 62`,
        white,
        0,
      );
    else
      at(10, 65, 1, (w.combo === 0 ? 1 : -1) * (t - 0.45) * 2, () =>
        path(
          "M24 -66C111 -41 95 25 46 58Q114 -12 24 -66",
          "#fff7cae8",
          1.5,
          "#ffb45d",
        ),
      );
  }
  c.restore();
}

export function emblem(c: CanvasRenderingContext2D, it: Item) {
  const b = brush(c),
    { path, line, rect, dot, pair, at, shade, star } = b;
  const color = dye(it, hues[it.tier]),
    cloth = shade(-23, 46, white, color, color);
  if (it.slot === 0 || it.slot === 4) {
    const key = form(it);
    const upright = ["bow", "crossbow", "shield", "tome"].includes(key);
    at(
      upright ? 0 : -12,
      upright ? 0 : 14,
      key === "spear" ? 0.65 : upright ? 0.88 : 1,
      0.58,
      () => weapon(b, key, it.power),
    );
  } else
    switch (it.slot) {
      case 1:
        at(0, 2, 1.18, 0, () =>
          coat(b, it.design ? (pattern(it.design)[4] ?? 4) : 4, color),
        );
        break;
      case 2:
        path("M-18 -19H6L5 3Q26 4 22 18Q16 24 -18 19Z", cloth, 3);
        rect(-21, -22, 30, 10, 4, color, 2.6);
        line("M-17 16H21", ink, 4);
        star(-5, 0, 6);
        if (it.design === "cloud")
          for (let i = 0; i < 3; i++)
            dot(-16 - i * 4, -5 + i * 4, 6, 4, white, 1);
        break;
      case 3:
        line("M-22 -21Q-21 1 0 9Q22 1 22 -21", ink, 6);
        line("M-22 -21Q-21 1 0 9Q22 1 22 -21", gold, 3);
        break;
      case 5:
        at(0, 9, 0.74, 0, () => hat(b, it.design!, color));
        break;
      case 6:
        path("M-17 -22H17L22 19L4 21L0 -3L-5 21L-22 19Z", cloth, 3);
        rect(-17, -23, 34, 8, 2, leather);
        break;
      case 7:
        path(
          "M-15 20L-22 1Q-29 -14 -13 -5L-12 -20Q-8 -26 -4 -19Q1 -32 6 -20Q14 -23 16 -15Q27 -14 14 21Z",
          cloth,
          3,
        );
        rect(-17, 9, 34, 12, 3, color);
        break;
      case 8:
        pair(() => {
          dot(12, -13, 6, 6, gold, 2);
          line("M12 -9V4", ink, 3);
          dot(12, 9, 8, 12, cloth, 2.8);
          star(11, 6, 5);
        });
        break;
      case 9:
        dot(0, 0, 20, 15, "transparent", 8);
        dot(0, 0, 20, 15, "transparent", 4, 0, gold);
        break;
      case 10:
        path(
          "M-8 -19Q-11 -3 -27 16Q-14 24 1 20Q17 15 25 19Q11 -22 4 -19Z",
          cloth,
          3,
        );
        line("M-19 15Q-9 21 15 14", gold, 2);
        b.bell(-2, -15, 0.8);
    }
  if (it.slot === 3 || it.slot === 9) {
    path("M0 -2L13 8L0 25L-13 8Z", color, 3);
    path("M0 -1L0 13L-10 8Z", "#ffffff99", 0);
    star(-3, 6, 5);
  }
}
