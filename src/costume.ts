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
    path(
      "M-3 -19Q-8 -27 -26 -21Q-19 -30 -8 -29L-12 -32Q4 -32 5 -19Z",
      shade(-32, 14, "#ff9a68", "#bf2356"),
      1.9,
    );
    path("M-5 -20Q-3 -23 5 -20L7 1H-8Z", shade(-22, 25, white, "#5973ae"), 1.7);
    line("M-25 -4Q-24 -12 -12 -16", white, 2.6);
    path("M-7 -7L0 -14L7 -7L0 1Z", gold, 1.6);
    dot(0, -7, 2.6, 3.2, mint, 1);
  } else if (key === "hood") {
    path(
      "M-29 18Q-41 5 -24 -23L-10 -15Q0 -20 11 -15L26 -23Q38 8 29 18L21 7Q0 -7 -21 7Z",
      cloth,
      3,
    );
    line("M-23 7Q0 -8 23 7", gold, 2);
    path("M-32 3L-25 -17L-15 -11Q-25 -9 -32 3", "#ffffff52", 0);
    path("M-6 -6L0 -14L6 -6L0 2Z", gold, 1.7);
    dot(0, -6, 2.5, 3, "#f44c81", 1);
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
      path(
        "M-16 1Q-28 -2 -32 -9L-28 -9Q-36 -14 -34 -25Q-20 -21 -19 -14L-23 -14Q-14 -9 -16 1",
        cream,
      );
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
  if (key !== "santa") line(wide ? "M-34 2H29" : "M-24 2H21", "#ffffff6e", 1.4);
  if (key === "point") {
    line("M-21 -4Q0 0 20 -3", gold, 2);
    star(-15, -7, 2.5, white);
  }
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

function head(b: Brush, p: Profile, role: number, m: Motion) {
  const { path, shade, line, pair, dot, at, bell } = b;
  const k = p.kind,
    fur = colors[p.fur],
    coat = shade(
      -29,
      56,
      white,
      ["#f1b076", "#ce5845", "#835099", "#5699ae", "#85424b", "#685681"][p.fur],
      fur,
    );
  const hood = p.bag[p.gear[5]];
  const worn =
    hood?.design ?? (["helm", "feather", "point", "hood"] as Design[])[p.job];
  const capColor = dye(
    hood,
    ["#899ec9", "#417d46", "#773db5", "#593469"][p.job],
  );
  const turn = m.profile ? 1 : 0;
  pair((d) => {
    const near = d < 0;
    const angle = (near ? 0.08 : -0.09) * turn + m.wind * 0.05 * d;
    at(21, -14, near ? 1 : 1 - turn * 0.13, angle, () => {
      if (k === 1) {
        path("M-9 4C-13 -8 -8 -36 3 -31C15 -26 7 -8 4 4", coat, 2.6);
        dot(0, -13, 4.8, 13, shade(-26, 23, "#e66170", "#ffd6ac"), 0, 0.13);
        line("M-5 -21Q-3 -28 1 -28", white, 2);
      } else if (k >= 3) {
        const r = k === 4 ? 15 : 11;
        dot(2, -2, r, r, coat, 2.6);
        dot(
          2,
          -2,
          r * 0.68,
          r * 0.68,
          shade(
            -12,
            17,
            k === 5 ? "#42203c" : "#c4576b",
            k === 5 ? "#936581" : "#ffb797",
          ),
        );
        line("M-3 -9Q0 -13 6 -11", "#ffffff96", 2);
      } else {
        path("M-14 2Q-7 -15 8 -20Q15 -6 9 14Z", coat, 2.7);
        path(
          "M-8 1Q-4 -7 6 -14L7 10Z",
          shade(-14, 21, "#dc5b6c", "#ffcfaf"),
          0,
        );
        if (k === 2) path("M-2 -15L8 -20L11 -6Z", ink, 0);
        path("M-7 4L-6 -4L-2 -1L1 -5L5 7", cream, 0);
      }
    });
  });
  path(
    "M-31 2C-30 -29 27 -33 31 1L35 8L31 9L34 13Q25 26 1 25Q-24 26 -35 13L-30 10L-36 8Z",
    coat,
    2.8,
  );
  pair(() => {
    line("M15 21Q24 19 28 15", "#fff2bf96", 2);
    if (k === 0 || k === 2)
      path("M21 -6L30 -4L23 -2L30 0L20 2", "#632a452e", 0);
    if (p.gear[8] >= 0) {
      dot(29, 15, 3.7, 5, gold, 1.4);
      dot(29, 16, 2.4, 3.3, dye(p.bag[p.gear[8]], mint));
      dot(28, 14, 1, 1, white);
    }
  });
  // Shift the muzzle and compress the far cheek in three-quarter view.
  at(6 * turn, 0, 1, 0, () => {
    pair((d) => {
      const far = d === 1 && turn;
      if (k === 2)
        path(
          far
            ? "M0 14Q10 16 23 5L23 12Q18 20 0 23"
            : "M0 14Q13 17 30 4L29 13Q20 22 0 23",
          cream,
          0,
        );
      if (k === 5)
        path(
          far
            ? "M1 4Q14 -10 23 0Q21 17 7 14Z"
            : "M2 4Q16 -11 29 -1Q25 18 7 14Z",
          "#503651",
          0,
        );
      at(far ? 11 : 13, 5, far ? 0.86 : 1, 0, () => {
        dot(7, 7, 5, 2.9, "#ff7569a8");
        line("M6 6L5 8M9 6L8 8", "#ffe0cd", 0.85);
        if (m.blink) line("M-5 1Q0 5 5 0", ink, 2.8);
        else {
          dot(0, 0, 5.8, 8, ink, 1);
          dot(
            0.7 * d,
            2,
            4.6,
            5.5,
            shade(
              -1,
              8,
              "#612842",
              ["#ffb545", "#5df8b4", "#b19cff", "#72cdff", "#ffaa46"][p.job],
            ),
          );
          dot(d, 0, 3.6, 5, ink);
          dot(-1.7 * d, -3.3, 2.5, 2.5, white);
          dot(2 * d, 3, 1.2, 1.2, cream);
          line("M-4 -5Q0 -10 7 -6", ink, 1.8);
        }
        if (role === 2) {
          dot(0, 1, 9, 9, "#86e6ff32", 2);
          line("M-5 -3L-2 -6", white, 1.4);
        }
      });
    });
    if (role === 2) line("M-4 6Q0 4 4 6", ink, 1.8);
    at(turn * 1.6, 0, 1, 0, () => {
      if (k !== 2) dot(0, 13, k === 3 ? 11 : 8, k === 3 ? 8 : 6, "#fff5deda");
      path("M-3 9Q0 7 3 9Q0 14 -3 9", k === 4 ? "#fc7e7e" : ink, 1.3);
      if (role === 1 || m.slash) {
        path("M-4 13Q0 14 4 13Q0 23 -4 13", "#aa3853", 1.4);
        dot(0, 16, 1.6, 1, "#ff9186");
      } else line("M-5 13Q-3 16 0 12Q3 16 5 13", ink, 1.7);
    });
  });
  if (k === 0 || k === 4)
    pair(() => line("M23 9L36 6M24 12L35 15", "#74354b", 1.4));
  if (!worn && role !== 0 && role !== 1) {
    path("M-17 -15Q-11 -24 -2 -21L-6 -26Q6 -26 13 -17L18 -13", coat, 2);
    line("M-12 -17L-5 -20", white, 2);
  }
  path(
    "M-16 -13Q-11 -6 -14 -3Q-5 -3 -2 -10Q2 -5 9 -6L6 -14",
    fur,
    1.5,
    "#73324385",
  );
  if (worn) at(0, -16, 0.94, -0.05, () => hat(b, worn, capColor));
  else if (role === 0) at(0, -15, 0.86, -0.14, () => hat(b, "band", "#df5352"));
  else if (role === 1) at(0, -16, 0.85, 0, () => hat(b, "straw", "#e3a848"));
  if (role === 3) {
    path("M-16 -17L-19 -30L-8 -25L0 -34L9 -25L19 -30L16 -17Z", gold);
    dot(0, -23, 3, 4, "#e84e57", 1);
  }
  if (role === 2) bell(-17, 22, 0.56);
}

type Motion = {
  profile: boolean;
  blink: boolean;
  walk: number;
  wind: number;
  climb: boolean;
  slash: number;
  combo: number;
};
const resting = {
  profile: false,
  blink: false,
  walk: 0,
  wind: 0,
  climb: false,
  slash: 0,
  combo: 0,
};
function doll(c: CanvasRenderingContext2D, p: Profile, m: Motion, role = -1) {
  const b = brush(c),
    { path, dot, line, pair, at, rect, shade, bell } = b;
  const gear = (n: number) => p.bag[p.gear[n]];
  const scarf = scarves[p.scarf];
  const cloth =
    role >= 0
      ? [
          "#ae4059",
          "#347964",
          "#493273",
          "#974631",
          "#8042ae",
          "#cc5536",
          "#375899",
        ][role]
      : dye(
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
  if (p.job === 1)
    at(-22, 64, 0.9, -0.47, () => {
      for (const x of [-6, 1, 8]) {
        line(`M${x} 0V-21`, ink, 3);
        at(x, -22, 1, 0, () => path("M0 4L-3 0V-8L0 -5L3 -8V0Z", cream, 1.4));
      }
      rect(-11, -13, 22, 31, 5, leather, 2);
      rect(-12, -12, 24, 5, 2, gold, 2);
    });
  if (gear(10) || p.job === 0 || p.job === 3) {
    at(-8, 58, 1, m.wind * 0.14, () => {
      path(
        "M1 0Q-16 4 -42 13L-34 15Q-38 23 -46 24Q-23 34 2 26Z",
        shade(
          1,
          29,
          "#acafff",
          "#452141",
          dye(gear(10), p.job === 0 ? "#345aa7" : "#893668"),
        ),
      );
      line("M-36 24Q-22 28 -13 24", gold);
      line("M-27 18L-8 8", "#ffffff52", 2);
    });
  } else if (p.job === 4 && !npc) {
    rect(-27, 50, 26, 29, 6, leather, 2.5);
    rect(-29, 49, 26, 10, 5, "#ffd284");
    bell(-24, 67, 0.52);
  }
  pair((d) => {
    const y = 86 - Math.max(0, d * m.walk) * 6;
    at(10 + m.walk * 7, y, 0.94, d * m.walk * 0.45, () => {
      rect(-7, -9, 13, 14, 4, dye(gear(6), "#604260"));
      path(
        "M-8 -2L5 -2Q14 1 11 8Q5 12 -8 9Z",
        shade(-3, 13, "#ffd794", "#59283b", dye(gear(2), leather)),
        2.5,
      );
      line("M-7 7Q1 9 10 6", ink, 1.8);
      line("M-5 2H3", gold, 1.7);
    });
  });
  const bob = Math.abs(m.walk) * 3.4 + 1.8 * m.wind;
  at(0, 73 - bob, 1, 0, () => coat(b, p.job, cloth));
  at(-10, 57 - bob, 1, 0.15 * m.wind, () => {
    path("M1 0Q-17 16 -36 3L-28 2L-34 -5Q-17 2 0 -5Z", scarf);
    line("M-27 -1Q-18 5 -9 1", "#fff5ca80");
  });
  at(0, 56 - bob, 1, 0, () => {
    path(
      "M-21 -6Q0 2 19 -6Q25 4 15 7Q-1 12 -20 6Q-25 2 -21 -6",
      shade(-6, 16, white, "#802449", scarf),
      2.3,
    );
    line("M-17 2Q-9 5 -4 4", "#ffffff94", 1.7);
  });
  at(0, 31 - bob, 1, 0.025 * m.wind, () => head(b, p, role, m));
  bell(0, 61 - bob, 0.78);
  if (gear(3)) dot(1, 66 - bob, 4, 4, dye(gear(3), mint), 1.8);
  const key = heldArm(p),
    ranged = key === "bow" || key === "crossbow";
  pair((d) => {
    const main = d === 1;
    const x = main ? 23 : 19;
    const progress = 1 - m.slash / 12;
    const f = m.slash ? 1 - (1 - progress) ** 3 : 0;
    const lunge =
      main && m.slash && m.combo === 2 && !ranged
        ? 14 * Math.sin(f * Math.PI)
        : 0;
    const y = m.climb ? 55 - d * m.walk * 14 : 71 - bob + d * m.walk * 4;
    at(
      x + lunge - (main && ranged && m.slash ? 6 * (1 - f) : 0),
      y,
      1,
      0,
      () => {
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
            at(1, ranged ? -3 : 0, ranged ? 0.81 : 1, angle, () =>
              weapon(b, key, gear(0)?.power ?? 1),
            );
          } else if (gear(4))
            at(0, -2, 0.79, 0.16, () =>
              weapon(b, form(gear(4)), gear(4).power),
            );
        }
        if (main && npc) {
          if (role === 5) {
            line("M-5 1Q6 -24 15 0", ink, 3);
            path("M-6 -4H17L14 9H-3Z", shade(-4, 12, "#ffd782", leather), 2);
            line("M1 -2L2 6M8 -2L7 6", cream, 1.3);
            dot(9, -7, 6, 6, "#ff6252", 1.6);
            dot(12, -13, 5, 2, "#9bda48", 1, -0.5);
          } else if (role === 1)
            at(6, -3, 1, 0.24, () => {
              rect(-7, -13, 14, 25, 3, cream, 2);
              for (const y of [-13, 10]) rect(-10, y, 20, 5, 2, "#f3af54");
              dot(1, 3, 4, 4, "#ea424a", 1.3);
              line("M-4 -5H4M-4 -2H1", leather, 1.4);
            });
          else if (role === 0 || role === 6)
            at(3, 0, 0.65, 0.33, () =>
              weapon(b, role === 0 ? "sword" : "shield", 3),
            );
          else if (role === 3) bell(7, -3, 1.1);
          else if (role === 4) {
            rect(3, -15, 7, 12, 2, gold);
            dot(6, -2, 9, 9, "#ea4073", 2);
            dot(4, -5, 3, 3, white);
          } else {
            rect(-3, -14, 17, 24, 3, "#336190", 2);
            rect(0, -12, 14, 3, 1, cream, 1);
            bell(6, 0, 0.6);
          }
        }
        if (main || !gear(4) || m.climb || npc) {
          dot(
            0,
            0,
            6.5,
            7,
            shade(-7, 15, white, "#984947", dye(gear(7), colors[p.fur])),
            2.3,
          );
          dot(-2, -3, 2, 1.3, "#ffffffbf");
        }
        if (main && gear(9)) dot(-5, 3, 3, 4, dye(gear(9), gold), 1.5);
      },
    );
  });
}
export function portrait(
  p: Profile,
  role = -1,
  blink = false,
  profile = false,
) {
  const canvas = document.createElement("canvas");
  canvas.width = 288;
  canvas.height = 288;
  const c = canvas.getContext("2d")!;
  c.translate(144, 44);
  c.scale(2.37, 2.37);
  doll(c, p, { ...resting, blink, profile }, role);
  return canvas;
}

export function hero(c: CanvasRenderingContext2D, w: World, ground: number) {
  const key = heldArm(w.p);
  const swing =
    w.slash > 2 && !["bow", "crossbow", "staff", "wand", "kunai"].includes(key);
  const walk = w.rope
    ? Math.sin(w.y * 0.15)
    : !w.ground
      ? Math.min(1, Math.max(-0.72, w.vy * 0.17 + 0.36))
      : Math.abs(w.vx) > 0.35
        ? Math.sin(w.stride)
        : 0;
  c.save();
  c.translate(w.x, ground - w.y);
  if (w.ground) brush(c).dot(0, -1, 16, 3, "#35193644");
  const squash = w.ground
    ? Math.sin((w.landing * Math.PI) / 11) * 0.14
    : w.rope
      ? 0
      : -Math.min(0.08, Math.abs(w.vy) * 0.013);
  const running = Math.min(1, Math.abs(w.vx) / 3);
  c.scale(w.dir * 0.52 * (1 + squash * 0.72), 0.52 * (1 - squash));
  c.rotate(
    (w.rope ? 0 : running * 0.085) +
      (w.slash ? Math.sin(w.slash * 0.27) * (w.finisher ? 0.16 : 0.074) : 0),
  );

  c.translate(0, -96);
  doll(c, w.p, {
    walk,
    profile: !w.rope,
    blink: !w.slash && w.t % 187 >= 180,
    wind: Math.sin(w.t * 0.066) + running * 0.65 * Math.sin(w.stride - 0.5),
    climb: w.rope,
    slash: w.slash,
    combo: w.combo,
  });
  if (swing) {
    const { path, at } = brush(c);
    const t = 1 - w.slash / 12;
    c.globalAlpha = Math.sin(Math.PI * (t * 0.85 + 0.15));
    if (w.finisher)
      at(12, 66, 1, t * 0.45, () => {
        path(
          "M0 -49Q109 -78 139 2Q96 -34 29 -15Q74 -39 0 -49",
          "#ffbc3977",
          2,
          cream,
        );
      });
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
