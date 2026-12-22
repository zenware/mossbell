import { harvest } from "./lore.ts";
// Original field-guide designs. Local coordinates: centre x=0, feet y=96.
// Curves are rasterized on demand, never fetched as sprite sheets.
import type { World } from "./world.ts";
const ink = "#442039",
  white = "#fffafa",
  ivory = "#fff1cc",
  blush = "#ff897c",
  mint = "#7bffdc",
  gold = "#ffbe32",
  navy = "#344085";
type Paint = string | CanvasGradient;
const tau = Math.PI * 2;
const sides = [-1, 1];
export function illustrate(
  c: CanvasRenderingContext2D,
  k: number,
  phase: number,
  stage = 0,
) {
  const wave = Math.sin(phase),
    lift = Math.cos(phase),
    blink = phase === 0;
  c.save();
  c.lineJoin = c.lineCap = "round";
  function shade(a: string, b: string, y = 18, end = 90, middle?: string) {
    const g = c.createLinearGradient(-9, y, 7, end);
    g.addColorStop(0, a);
    if (middle) g.addColorStop(0.54, middle);
    g.addColorStop(1, b);
    return g;
  }
  const brass = shade("#ffef73", "#e2721c", 16, 85, "#ffbe31"),
    cream = shade("#fffdf0", "#f8ac74", 40, 100, ivory),
    leaf = shade("#e7fa50", "#4a9124", 4, 43, "#9cc628"),
    ruby = shade("#ff9358", "#af1640", 12, 66, "#ff4742"),
    plum = shade("#be76cb", "#442157"),
    aqua = shade("#96fff3", "#126584", 15, 80, "#25d4bd"),
    fur = shade("#ffbd5a", "#833334", 19, 89, "#c66432"),
    blue = shade("#70eaff", "#3b348c", 18, 95, "#338ccc");
  function paint(p: Path2D, color: Paint, b = 2.7, outline = ink) {
    c.fillStyle = color;
    c.fill(p);
    if (b) {
      c.strokeStyle = outline;
      c.lineWidth = b;
      c.stroke(p);
    }
  }
  function shape(s: string, color: Paint, b = 2.7, outline = ink) {
    paint(new Path2D(s), color, b, outline);
  }
  function line(s: string, color: Paint, b = 2) {
    c.lineWidth = b;
    c.strokeStyle = color;
    c.stroke(new Path2D(s));
  }
  function oval(
    x: number,
    y: number,
    w: number,
    h: number,
    color: Paint,
    b = 0,
    angle = 0,
  ) {
    const p = new Path2D();
    p.ellipse(x, y, w, h, angle, 0, tau);
    paint(p, color, b);
  }
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    col: Paint,
    b = 2.5,
  ) {
    const p = new Path2D();
    p.roundRect(x, y, w, h, r);
    paint(p, col, b);
  }
  function at(
    x: number,
    y: number,
    angle: number,
    scale: number,
    draw: () => void,
  ) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    c.scale(scale, scale);
    draw();
    c.restore();
  }
  function pair(draw: (side: number) => void) {
    for (const d of sides) {
      c.save();
      c.scale(d, 1);
      draw(d);
      c.restore();
    }
  }
  function gem(x: number, y: number, size: number, col: Paint) {
    at(x, y, 0, size, () => {
      shape("M0 -11L7 0 0 11 -7 0Z", col, 1.7);
      shape("M0 -10L0 1 -6 0Z", white, 0);
    });
  }
  function bell(x: number, y: number, s = 1) {
    at(x, y, wave * 0.13, s, () => {
      oval(0, -7, 3, 4, gold, 1.8);
      oval(0, 0, 9, 9, shade("#fff97e", "#ec8121", -6, 7), 2);
      oval(-3, -4, 3, 2, white, 0, -0.6);
      oval(0, 3, 2.5, 2.5, ink);
      line("M0 4V8", ink);
    });
  }
  function eyes(x: number, y: number, mad = false, col = "#f69d39", scale = 1) {
    pair(() => {
      at(x, y, 0, scale, () => {
        if (blink) {
          line("M-5 0Q0 4 5 0", ink, 3);
          return;
        }
        oval(0, 0, 6, 8, ink, 1.5);
        oval(0, 3.7, 4.6, 3.7, col);
        oval(-1.5, -3, 2.6, 2.6, white);
        if (mad) line("M-6 -4L6 -11", ink, 3.8);
      });
      oval(x + 7 * scale, y + 6.8 * scale, 3.9 * scale, 2.2 * scale, blush);
    });
  }
  function smile(y: number) {
    at(0, y, 0, 1, () => {
      shape("M-5 0Q0 3 5 0C5 15 -5 15 -5 0Z", "#952a48", 1.8);
      oval(0, 6.6, 3, 2.7, blush);
    });
  }
  function leaves(x: number, y: number, s = 1) {
    at(x, y, wave * 0.11, s, () =>
      pair(() => {
        shape("M0 0Q3 -18 23 -14Q18 2 0 0Z", leaf, 2);
        line("M1 0Q9 -9 17 -11", "#5a7b24", 1.5);
      }),
    );
  }
  function cap() {
    shape(
      "M-45 50C-50 34 -27 11 0 11S50 34 45 50Q40 61 0 60Q-40 61 -45 50Z",
      ruby,
    );
    shape(
      "M-43 51Q-36 39 0 38Q36 39 43 51C35 65 -35 65 -43 51",
      shade("#d36a29", "#ffdf64", 39, 58),
      2,
    );
    pair(() => {
      for (let j = 1; j <= 4; j++)
        at(j * 7, 43 + j, 0, 1, () => line("M0 0Q1 7 8 9", "#b14b27", 1.5));
    });
    line("M-39 39Q-25 11 -3 13", "#ffdf81", 2);
    oval(-24, 26, 9, 5, ivory, 0, -0.57);
    oval(3, 18, 7, 4, ivory);
    oval(26, 28, 6, 10, ivory, 0, -0.8);
    oval(-8, 31, 3, 2, ivory);
    oval(-37, 36, 4, 2, white, 0, -0.7);
  }
  function foot(x: number, y: number, col: Paint) {
    oval(x, y, 8, 6, col, 2.5, x * 0.027);
  }
  switch (k) {
    case 0: {
      const id = harvest(0, stage);
      const [light, mid, dark] =
        id === 14
          ? ["#bdffff", "#65cfff", "#277bdd"]
          : id === 15
            ? ["#ffdee9", "#ff85b3", "#d54184"]
            : ["#e9ff68", "#ceef4b", "#82b72b"];
      c.translate(0, 96);
      c.scale(1 + 0.055 * wave, 1 - 0.07 * wave);
      c.translate(0, -96);
      shape(
        "M-1 95C-51 96 -59 35 -10 28C24 24 19 7 11 16C1 27 -6 11 9 6C32 -2 34 25 39 43C54 79 28 96 -1 95Z",
        shade(light, dark, 5, 93, mid),
      );
      line("M-38 46C-28 28 0 32 12 21M15 8Q27 8 29 24", "#ffffbe", 2.7);
      line("M-31 75Q-3 103 27 80", "#f6ff8f", 4);
      oval(-19, 38, 12, 4, white, 0, -0.45);
      oval(-3, 32, 3, 2, white);
      oval(25, 19, 2.4, 6, white, 0, -0.35);
      pair((d) => {
        oval(36, 66 + d * wave * 4, 9, 11, shade(light, dark, 54, 74), 2, 0.5);
        oval(36, 61 + d * wave * 4, 4, 2, white, 0, 0.5);
      });
      c.save();
      c.translate(-11, 0);
      c.scale(0.89, 1);
      eyes(15, 50, false, "#94c22e");
      smile(56);
      leaves(0, 76, 0.48);
      bell(0, 82, 0.84);
      c.restore();
      break;
    }
    case 1:
      pair((d) => foot(13, 89 + 4 * d * wave, cream));
      at(0, -2 + 2 * lift, wave * 0.04, 1, () => {
        cap();
        leaves(0, 13, 0.83);
        shape("M-22 67Q-26 44 0 44T22 67L26 82Q0 97 -26 82Z", cream);
        pair((d) => oval(23, 75 - d * wave * 5, 6, 8, cream, 2, 0.6));
        c.save();
        c.translate(-5, 0);
        c.scale(0.89, 1);
        eyes(10, 59, true, "#d87028", 0.76);
        oval(0, 66, 3, 4, "#b54146", 1.6);
        c.restore();
        leaves(0, 77, 0.8);
        bell(0, 79, 0.75);
      });
      break;
    case 2:
      at(11, 53 + wave * 2, wave * 0.09, 1, () => {
        oval(0, 0, 36, 35, shade("#f8b7ed", "#914483", -30, 32), 3);
        line(
          "M-26 19C-43 -23 23 -41 28 -1S-19 32 -10 3C-4 -11 18 -4 8 8",
          "#d4ffbc",
          7,
        );
        oval(-10, -25, 10, 4, white, 0, -0.45);
        bell(28, 9, 0.8);
      });
      shape(
        "M-43 89Q-49 53 -28 52C-7 51 -16 85 31 83Q58 88 35 93Q-19 99 -43 89",
        cream,
      );
      for (const d of sides)
        at(-28 + d * 7, 56, d * 0.18 + wave * 0.09, 1, () => {
          line("M0 2V-21", ink, 7);
          line("M0 2V-21", gold, 3);
          oval(0, -20, 9, 9, "#ffdb6c", 2);
          oval(0, -18, 5, 4, ink);
          line("M-6 -20H6", ink, 2);
          oval(-2, -26, 3, 1.5, white);
        });
      oval(-33, 67, 3, 4, ink);
      oval(-22, 67, 4, 2, blush);
      break;
    case 3:
      pair(() => {
        at(15, 57, wave * 0.55, 0.95, () => {
          shape("M0 3Q16 -39 43 -14Q32 -12 36 9Q22 3 16 21Q11 10 0 13Z", plum);
          line("M1 4Q18 -30 40 -15M16 17Q18 -8 23 -13", "#f69dc5", 2.2);
        });
        shape("M9 38Q10 15 24 6Q40 23 28 43L17 51Z", plum);
        shape("M13 35Q13 22 24 12Q34 31 24 39Z", "#ff92a9", 0);
      });
      oval(0, 71, 14, 18, plum, 3);
      pair(() => oval(8, 72, 6, 8, "#ffb6d5"));
      oval(0, 50, 28, 23, plum, 3);
      shape("M-9 31L-3 24L1 28L10 23L8 32", "#c381be", 0);
      c.save();
      c.translate(-7, 0);
      c.scale(0.89, 1);
      eyes(12, 47);
      smile(53);
      pair(() => shape("M2 54L6 52 4 58Z", white, 1));
      c.restore();
      bell(0, 74, 0.8);
      break;
    case 4:
      pair((d) => {
        foot(23, 87 + d * 4 * wave, fur);
        foot(10, 88 - d * 3 * wave, ink);
      });
      line("M37 52Q55 41 49 26", ink, 3);
      oval(49, 28, 4, 7, gold, 1.5, -0.65);
      oval(10, 56, 36, 30, fur, 3);
      for (let i = 0; i < 3; i++)
        at(11 + i * 10, 27 + i * 4, 0.15, 1, () =>
          shape("M0 0Q11 4 13 18L6 11Z", "#ffcf69", 0),
        );
      at(-10, 3 + wave * 2, 0.04 * lift, 1, () => {
        pair(() => {
          shape("M12 40Q21 16 33 20L29 54Z", fur);
          oval(25, 35, 4, 10, blush, 0, 0.5);
        });
        shape(
          "M-31 58Q-31 26 0 27T31 58L36 67L30 66Q26 86 0 84T-30 66L-36 67Z",
          fur,
        );
        shape("M-9 42Q-21 26 -4 16L-4 25Q4 9 21 15L9 22L20 21Z", "#ffdd79", 2);
        eyes(14, 54, true);
        pair(() => shape("M10 71Q27 76 25 57Q39 81 15 80Z", ivory, 2));
        oval(0, 69, 14, 10, "#ff907f", 2.5);
        for (const d of sides) oval(d * 5, 68, 2, 4, "#912f43");
      });
      break;
    case 5:
      pair((d) => {
        for (let i = 0; i < 4; i++) {
          at(
            8 + i * 6,
            68 - i * 8,
            -0.19 * i + 0.2 * Math.sin(phase + d + i),
            1,
            () => {
              shape("M0 -4Q15 -23 20 8L13 13Q12 1 0 4Z", "#514578", 2.5);
              oval(16, 12, 5.6, 10, "#ebace5", 2.2, -0.23);
              oval(15, 9, 3, 4, "#fff3fa");
            },
          );
        }
      });
      oval(0, 46, 31, 29, shade("#85658d", "#343057"), 3);
      shape("M4 23A8 8 0 1 0 10 33Q-3 34 4 23", gold, 0);
      c.save();
      c.translate(-6, 0);
      c.scale(0.84, 1);
      eyes(10, 48, false, mint, 1.05);
      pair(() => {
        oval(24, 48, 4, 5, ink);
        oval(23, 50, 2.7, 2, mint);
        oval(23, 46, 1.5, 1.5, white);
      });
      smile(55);
      c.restore();
      bell(0, 73, 0.78);
      break;
    case 6:
      pair((d) => {
        for (let i = 0; i < 3; i++)
          at(9 + i * 11, 67, Math.sin(phase + i + d) * 0.18, 1, () => {
            oval(3, 10, 5, 12, aqua, 2, -0.35);
            gem(7, 20, 0.48, gold);
          });
      });
      oval(6, 53, 37, 29, aqua, 3);
      oval(19, 35, 11, 4, white, 0, 0.5);
      line("M15 45Q30 49 42 65M24 49L24 41M30 54L38 51", gold, 2);
      bell(39, 65, 0.66);
      at(-11, 5 + wave * 2, 0, 1, () => {
        oval(0, 56, 24, 19, "#713950", 2.5);
        shape("M-26 54Q-27 24 0 24T26 54Q0 34 -26 54", aqua);
        pair(() =>
          shape("M0 42Q23 27 12 1Q33 15 21 29L15 27L17 34L2 49Z", brass, 2),
        );
        eyes(11, 55, false, gold, 0.79);
        smile(59);
      });
      break;
    case 7:
      at(0, 2 * wave, 0.08 * lift, 1, () => {
        shape(
          "M-3 94C16 82 -40 85 -32 48Q-29 26 -8 24C15 24 23 10 12 4C37 6 37 27 15 32Q37 38 31 61Q30 80 -3 94Z",
          shade("#42eafa", "#51ddd9", 4, 89, "#a2ffca"),
          2.7,
          "#146080",
        );
        pair(() => {
          shape("M25 59Q46 38 46 45Q47 63 25 68", mint, 2, "#146080");
          oval(38, 29 + wave * 5, 3, 5, mint, 1);
        });
        c.save();
        c.translate(-8, 0);
        c.scale(0.89, 1);
        eyes(12, 50);
        smile(54);
        shape("M0 79C-23 66 -5 61 0 68C5 61 23 66 0 79", white, 0);
        c.restore();
        oval(-17, 35, 8, 3, white, 0, -0.65);
      });
      break;
    case 8:
      box(-38, 34, 76, 58, 6, ink);
      box(-39, 63, 78, 31, 4, fur);
      line("M-35 72L32 75M-35 81L34 79", "#873841", 2);
      for (const y of [63, 86]) box(-40, y, 80, 7, 2, brass, 2);
      for (const d of sides) box(28 * d - 4, 62, 9, 32, 2, gold, 2);
      for (const d of [-28, -20, 19, 29])
        at(d, 63, 0, 1, () => shape("M-4 1L0 -9L4 1Z", ivory, 1.7));
      c.save();
      c.translate(-9, 0);
      c.scale(0.89, 1);
      pair(() => {
        oval(15, 48, 7, 7, "#d8ff44");
        oval(15, 47, 3, 4, ink);
      });
      c.restore();
      at(0, -3 + wave * 4, 0.04 * lift, 1, () => {
        shape("M-40 41Q-40 11 -25 11H25Q40 11 40 41Z", fur);
        for (const d of sides) {
          box(27 * d - 4, 12, 8, 26, 3, brass, 2);
          at(27 * d, 40, 0, 1, () => shape("M-4 0L-1 10L5 0Z", ivory, 1.9));
        }
        box(-42, 34, 84, 8, 3, brass);
        box(-8, 30, 16, 17, 3, gold);
        oval(0, 37, 3, 4, ink);
      });
      at(-14, 58, 0.13 * wave, 1, () => {
        shape("M12 4Q-1 -10 -15 11T-8 32Q5 30 4 17Q5 7 12 4", ruby);
        line("M-3 8L-9 17", blush, 2.3);
      });
      bell(40, 62, 0.75);
      break;
    case 9:
      for (const d of sides) oval(26 * d, 88, 16, 7, "#93573e", 2);
      oval(0, 66, 30, 25, shade("#fa5759", "#ffe7ae", 42, 86, "#ff9973"), 3);
      pair((d) => {
        at(0, 43, d * wave * 0.12, 1, () => {
          shape(
            "M0 0C4 -48 54 -49 53 -5Q34 -17 26 -10Q17 -15 0 0",
            shade("#ddf54f", "#528324", -36, 0),
          );
          line("M0 -1Q20 -45 47 -12", "#e7ef62", 2);
          oval(24, -27, 4, 2, ivory, 0, -0.26);
        });
        shape("M12 83Q11 91 23 96Q16 90 19 80", cream, 1.8);
      });
      bell(3, 42, 0.71);
      c.save();
      c.translate(-6, 0);
      c.scale(0.89, 1);
      eyes(12, 66, true, "#ae4726", 0.82);
      line("M-4 75Q0 70 4 75", ink, 2.3);
      c.restore();
      oval(-18, 52, 6, 2, white, 0, -0.55);
      break;
    case 10: {
      const stone = shade("#ffda99", "#94554a");
      pair((d) => {
        box(4, 75, 21, 18, 6, stone);
        at(39, 57 + d * wave * 9, 0.45, 1, () => {
          box(-12, -15, 24, 29, 7, stone);
          line("M-10 1L12 -3", "#b27356", 2);
          oval(0, -11, 9, 5, leaf);
        });
      });
      at(0, wave * 2, 0, 1, () => {
        box(-25, 19, 50, 55, 9, ink);
        box(-29, 10, 58, 21, 6, stone);
        line("M5 12L10 17L5 22L7 30M14 49L21 57L27 55", "#925645", 1.8);
        shape("M-31 48L26 46Q38 73 14 80L-18 77Q-30 74 -31 48Z", stone);
        c.save();
        c.translate(-7, 0);
        c.scale(0.89, 1);
        pair(() => oval(12, 39, 4, 7, mint));
        gem(0, 62, 1.17, mint);
        c.restore();
        for (let i = 0; i < 4; i++)
          oval(-25 + i * 8, 14 - (i % 2) * 4, 9, 7, leaf);
        for (let i = 0; i < 5; i++)
          oval(
            -11 + 6 * Math.sin(i * 1.26),
            12 + 6 * Math.cos(i * 1.26),
            4,
            4,
            white,
          );
        oval(-11, 12, 4, 4, gold);
      });
      break;
    }
    case 11:
      at(-6, wave * 2, 0, 1, () => {
        shape(
          "M-13 47Q-19 66 -40 76L-28 77L-34 88Q-9 77 -4 94L6 83L28 89L16 51Z",
          plum,
        );
        shape("M-35 49Q-14 -2 8 10Q32 21 35 50Q0 79 -35 49", plum);
        c.save();
        c.translate(-7, 0);
        c.scale(0.89, 1);
        shape("M0 64C-17 50 -29 53 -22 34L0 19L22 34Q28 47 0 64Z", cream, 2.6);
        pair(() => {
          shape("M5 50Q4 37 18 35Q18 47 5 50", ink, 0);
          oval(11, 42, 2.5, 3, mint);
        });
        gem(0, 31, 0.73, gold);
        c.restore();
        bell(0, 66, 0.87);
        shape("M-19 22Q-43 15 -44 2Q-25 -2 -19 22Z", aqua, 2);
        line("M-22 18Q-31 15 -38 6", mint, 2);
        line("M-24 82L-7 68M21 83L9 67", gold);
        line("M-32 44Q-14 16 2 16Q21 20 33 47", gold, 1.6);
      });
      line("M28 94L34 32C15 11 53 2 46 25L41 29", ink, 7);
      line("M28 94L34 32C15 11 53 2 46 25L41 29", "#ac6842", 3);
      oval(41, 37, 8, 9, shade("#edffab", "#65d828", 30, 45), 2);
      oval(39, 34, 3, 3, white);
      break;
    case 12:
      pair((d) => foot(14, 88 + wave * d * 2, cream));
      at(0, 1 + 2 * wave, 0, 1, () => {
        shape(
          "M-27 56L-49 84Q-32 97 0 80Q36 98 49 84L27 56Z",
          shade("#e94546", "#891348"),
          2,
        );
        line("M-46 82Q-35 91 0 77Q35 91 46 82", gold, 2.6);
        oval(0, 73, 22, 18, cream, 2);
        pair(() => {
          for (let i = 0; i < 5; i++)
            oval(6 + i * 7, 70 - i * 2, 7, 7, ivory, 1.5);
        });
        at(0, 6, 0, 0.87, cap);
        oval(0, 53, 26, 17, cream, 2.3);
        c.save();
        c.translate(-6, 0);
        c.scale(0.89, 1);
        eyes(10, 50, true, "#e37536", 0.83);
        smile(57);
        pair(() => {
          shape(
            "M0 55C6 50 21 65 28 53Q27 49 24 52C23 45 34 45 32 54Q27 74 0 55",
            ivory,
            1.8,
          );
          line("M5 46L18 40", ivory, 3.4);
          oval(34, 66, 7, 8, cream, 2);
        });
        c.restore();
        shape(
          "M-21 21L-25 5L-10 12L0 0L10 12L25 5L21 21Q0 15 -21 21",
          brass,
          2,
        );
        for (const d of [-16, 0, 16]) gem(d, 12, d ? 0.44 : 0.74, "#66cd44");
        bell(0, 72, 0.86);
      });
      at(-38, 65, -0.32 + 0.1 * wave, 1, () => {
        line("M0 13V-31", ink, 6);
        line("M0 13V-31", gold, 3);
        at(0, -40, 0, 0.26, cap);
        oval(0, 0, 6, 6, cream, 2);
      });
      break;
    case 14: {
      // The flood took the boatman. The oar still keeps time.
      const cloak = shade("#418d9b", "#17132f", 14, 94, "#243656");
      for (const d of sides) {
        at(d * 24, 52, d * wave * 0.14, 1, () => {
          shape("M-8 0 Q-23 24 -12 44 L-3 32 L4 46 Q18 24 9 0Z", cloak);
          line("M-6 5Q-12 25 -10 31", mint, 2);
        });
      }
      at(0, 3 * lift, 0, 1, () => {
        shape(
          "M-40 80 Q-24 60 -25 34 Q-22 8 2 5 Q29 9 28 35 Q27 57 42 83 L19 73 0 89 -20 73Z",
          cloak,
          3,
        );
        shape(
          "M-25 36Q-9 2 19 32Q13 52 -3 53Q-22 50 -25 36Z",
          "#100f29",
          2,
          gold,
        );
        for (const x of [-14, 4]) oval(x, 35, 3, 5, mint);
        line("M-25 42 Q-2 77 26 39", gold, 3);
        bell(0, 58, 0.8);
        at(-30, 49, -0.25 + wave * 0.18, 1, () => {
          box(-3, -43, 6, 76, 3, brass);
          shape("M-3 14L-11 29L-8 48H8L11 29L3 14Z", aqua, 2, gold);
          gem(0, 33, 0.55, white);
        });
        oval(-28, 49, 8, 7, brass, 2);
        oval(25, 49 + wave * 4, 8, 7, brass, 2);
      });
      break;
    }
    case 13:
      pair((d) => {
        at(14, 56, wave * 0.49, 1, () => {
          shape(
            "M0 0C29 -18 30 -29 35 -39Q48 -23 42 -11L51 -15Q55 14 34 16Q39 20 43 21Q22 36 4 20Z",
            blue,
            2,
          );
          for (let i = 0; i < 4; i++)
            at(0, 3, 0.32 * i, 1, () =>
              shape(
                "M0 0Q21 -7 28 -31C38 -16 23 6 0 7Z",
                ivory,
                1.3,
                "#705084",
              ),
            );
        });
        at(10, 71, d * wave * 0.11, 1, () =>
          shape("M0 0Q19 17 39 9Q39 27 18 19L25 27Q6 25 0 0", blue, 1.8),
        );
      });
      shape("M-15 65L-12 92L-6 87L0 97L8 86L14 89L16 65", ivory);
      oval(0, 65, 21, 19, blue, 2);
      pair(() =>
        shape("M12 71Q32 90 47 77Q48 96 26 91L30 98Q9 92 12 71", blue, 2),
      );
      for (let i = -2; i <= 2; i++)
        gem(i * 7, 74 - Math.abs(i) * 3, 0.69, i % 2 ? navy : mint);
      oval(0, 45, 27, 23, cream, 2);
      c.save();
      c.translate(-6, 0);
      c.scale(0.84, 1);
      pair(() => {
        shape("M1 40Q17 33 30 20Q30 40 15 42Z", white, 1.8);
        oval(11, 46, 6, 7, blue, 1.7);
        oval(10, 45, 3, 4, navy);
        oval(9, 43, 2, 2, white);
        line("M4 43L18 37", ink, 2.6);
      });
      gem(0, 53, 0.62, gold);
      gem(0, 33, 1.14, gold);
      c.restore();
      bell(0, 64, 0.83);
      at(0, 11 + lift * 2, 0, 1, () => {
        oval(0, 0, 24, 6, "transparent", 5);
        c.strokeStyle = gold;
        c.lineWidth = 3;
        c.beginPath();
        c.ellipse(0, 0, 24, 6, 0, 0, tau);
        c.stroke();
        for (const d of [-22, 0, 22]) gem(d, d ? 0 : 5, d ? 0.44 : 0.68, mint);
      });
      break;
  }
  c.restore();
}

// Bound the bitmap cache to the current location. The guide paints directly.
const cache = new Map<number, HTMLCanvasElement>();
export function clearPoses() {
  cache.clear();
}
export function creature(
  c: CanvasRenderingContext2D,
  m: World["mobs"][number],
  stage = 0,
) {
  const k = m.kind;
  const rate = k === 3 || k === 6 || (k === 5 && m.phase > 0) ? 0.43 : 0.24;
  const frame = Math.floor((m.t + m.home) * rate) % 16;
  const key = harvest(k, stage) * 16 + frame;
  let tile = cache.get(key);
  if (!tile) {
    tile = document.createElement("canvas");
    const scale = m.boss ? 2.25 : 1.25;
    tile.width = 144 * scale;
    tile.height = 120 * scale;
    const g = tile.getContext("2d")!;
    g.scale(scale, scale);
    g.translate(72, 12);
    illustrate(g, k, (frame * tau) / 16, stage);
    cache.set(key, tile);
  }
  const stride = k === 4 && m.t % 120 >= 70 && m.t % 120 < 99;

  const size =
    k === 14 ? 0.86 : k === 13 ? 0.6 : m.boss ? 0.66 : k === 5 ? 0.4 : 0.38;
  // Anticipation and recovery follow the same clock as contact damage.
  const windup = (k === 4 || k === 10) && m.t % 120 > 45 && m.t % 120 < 70;
  const plunge = (k === 5 || k === 9) && m.phase > 60 && m.phase < 79;
  const squash = plunge
    ? 0.13
    : windup
      ? -0.1
      : (k === 0 || k === 12) && m.vy > 0
        ? 0.1
        : stride
          ? -0.09
          : 0;
  // Every authored pose looks left. Mirror the entire pose at draw time
  // so both directions reuse the same cached frames.
  const turn = -m.facing;
  c.save();
  c.scale(turn * size * (1 - squash), size * (1 + squash));
  if (m.flash) c.globalAlpha = 0.55;
  c.drawImage(tile, -72, -108, 144, 120);
  c.restore();
  return k === 14 ? 89 : m.boss ? 67 : k === 5 ? 35 : 38;
}
