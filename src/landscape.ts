import { brush, cream, ink, white, gold, type Brush } from "./brush.ts";
import type { World } from "./world.ts";
import type { PlatformTheme } from "./themes.ts";
const bark = "#743946",
  vine = "#227153";
function flower(b: Brush, x: number, y: number, r: number, color: string) {
  for (let j = 0; j < 5; j++)
    b.dot(
      x + r * Math.cos(j * 1.257),
      y + r * Math.sin(j * 1.257),
      r * 0.84,
      r * 0.84,
      color,
      0.36,
    );
  b.dot(x, y, r * 0.7, r * 0.7, gold, 0.42);
}
function leaves(b: Brush, x: number, y: number, s: number) {
  b.at(x, y, s, 0, () =>
    b.pair(() => {
      b.path("M0 0Q-2 -8 11 -10Q10 -1 0 0", vine, 1);
      b.line("M0 0L7 -7", "#a6d950", 1.5);
    }),
  );
}
type PlatformLook = {
  garden?: { light: string; grass: string };
  pier?: string;
  sand?: boolean;
  gem?: boolean;
  stone?: boolean;
  trim?: string;
  body?: string;
};
// Platform looks are keyed by render theme, not stage ID. New maps can reuse
// a theme; adding a new string to `platforms` in themes.ts requires a matching
// entry here before TypeScript accepts the build.
const platformThemes: Record<PlatformTheme, PlatformLook> = {
  plain: {},
  coral: { trim: "#ff9483" },
  garden: { garden: { light: "#aee453", grass: "#459246" } },
  "garden-deep": { garden: { light: "#aee453", grass: "#31835c" } },
  "garden-ember": { garden: { light: "#ffc448", grass: "#bf5326" } },
  "garden-lime": { garden: { light: "#dafe85", grass: "#459246" } },
  pier: { pier: "#37bccb" },
  "pier-peach": { pier: "#fe9b86" },
  "pier-wisp": { pier: "#6942ad" },
  "pier-gem": { pier: "#6942ad", gem: true, trim: "#dda5ff" },
  "pier-stone": { pier: "#37bccb", stone: true },
  sand: { sand: true },
  "sand-glass": { sand: true, trim: "#fff3ff", body: "#9867aa" },
  gem: { gem: true },
  "gem-quartz": { gem: true, trim: "#ffb3ee" },
  stone: { stone: true },
};
export function platform(
  c: CanvasRenderingContext2D,
  theme: PlatformTheme,
  x: number,
  y: number,
  width: number,
  height: number,
  rnd: (n: number) => number,
) {
  const b = brush(c),
    { at, shade, rect, line, dot, path, star } = b;
  const look = platformThemes[theme];
  const garden = look.garden;
  const pier = look.pier;
  const sand = !!look.sand;
  const gem = !!look.gem;
  const stone = !!look.stone;
  const tall = height > 26;
  const trim =
    look.trim ??
    (gem ? "#9becff" : stone ? "#dbd7d4" : sand ? "#ffd578" : "#f7b865");
  const body =
    look.body ??
    (sand ? "#b35036" : gem ? "#434281" : stone ? "#645678" : "#763a45");
  at(x, y, 1, 0, () => {
    if (tall && pier) {
      rect(0, 8, width, height, 0, shade(12, height, pier, "#192247"), 0);
      for (let u = 0; u < width; u += 67) {
        rect(u, 7, 12, height, 4, shade(7, height, "#bc7054", "#392138"), 2);
        line(`M${u + 3} 15v28`, "#f7a861", 1.4);
        for (let j = 0; j < 15; j++)
          dot(
            u + rnd(65),
            16 + rnd(height - 16),
            2 + rnd(10),
            0.8,
            "#fff2db69",
          );
      }
    } else {
      rect(0, 2, width, height - 2, 8, shade(0, height, body, "#241c38"), 2);
      if (tall && sand) {
        for (let v = 16; v < height; v += 11) {
          let s = "M0 " + v;
          for (let u = 0; u < width; u += 88) s += "q22 -6 44 0t44 0";
          line(s, "#ffc6824a", 4);
        }
      } else if (tall && garden) {
        for (let u = 0; u < width; u += 20) {
          const h = 25 + rnd(37);
          path(`M${u} 5q-10 18 5 ${h}q-6 -26 12 -${h}Z`, "#492339", 0);
          dot(u, height, 27, 10 + rnd(25), "#251831");
        }
      } else if (tall) {
        for (let j = 0; j < height; j += 15)
          for (let u = -24 + rnd(29); u < width; u += 34) {
            rect(u, j, 33, 14, 4, "#ffffff12", 0.75, "#150c2544");
            line(`M${u + 5} ${j + 2}h14`, "#fff8bd24", 1);
          }
      }
    }
    if (garden) {
      const { light, grass } = garden;
      rect(0, 0, width, 14, 7, vine, 2);
      for (let u = 8; u < width - 6; u += 13) {
        const h = tall ? 12 + rnd(17) : 8 + rnd(6);
        dot(u, 8, 10, h, "#214842", 1);
        if (!rnd(5)) {
          line(`M${u} 9q-6 10 0 ${h + 10}`, vine, 2.6);
          leaves(b, u, 20 + h, 0.57);
        }
        dot(u, 7, 10, h * 0.69, shade(2, h, grass, vine));
      }
      rect(0, -1, width, 8, 4, shade(-1, 9, light, grass), 1, ink);
      for (let u = 6; u < width - 5; u += 7 + rnd(7)) {
        dot(u, 2, 5, 1.6, light);
        if (!rnd(4)) {
          leaves(b, u, 0, 0.72);
          flower(b, u, -6, 2 + rnd(2), rnd(2) ? white : "#ff919b");
        } else line(`M${u} 2l-2 -4m2 4l3 -5`, light, 1.7);
      }
    } else {
      rect(0, 0, width, 14, 5, shade(0, 14, trim, body), 1.8);
      for (let u = 3; u < width - 12; u += 25) {
        rect(
          u,
          1,
          Math.min(width - u - 2, 24),
          10,
          3,
          shade(1, 10, trim, body),
          0.85,
        );
        line(`M${u + 3} 3h${Math.min(14, width - u - 6)}`, "#fff7d9aa", 1.4);
        dot(u + 4, 8, 1.2, 1.2, ink);
        if (gem && !rnd(2)) {
          const l = 7 + rnd(14);
          path(`M${u} 12h12l-7 ${l}Z`, trim, 1);
          line(`M${u + 5} 13v${l - 3}`, white, 1);
        }
      }
      if (sand || gem)
        for (let u = 12; u < width; u += 36 + rnd(40)) star(u, 2, 3, cream);
    }
  });
}

export function climbs(c: CanvasRenderingContext2D, w: World, g: number) {
  const b = brush(c),
    { rect, line, dot } = b;
  for (const { x, top, base, rope } of w.climbs) {
    const y = g - top,
      h = top - base;
    if (rope) {
      rect(x - 2.4, y - 3, 4.8, h + 3, 2, "#eb953d", 1.4);
      for (let i = 0; i < h - 3; i += 6)
        line(`M${x - 1.7} ${y + i}l3.4 3`, cream, 1.8);
      for (const j of [y, y + h - 4]) rect(x - 4, j, 8, 4, 2, "#ffe397", 1);
    } else {
      for (const d of [-6, 6])
        rect(x + d - 1.8, y - 5, 3.6, h + 6, 1.8, "#bd7747", 1.4);
      for (let i = 0; i < h - 2; i += 8) {
        rect(x - 8, y + i, 16, 3.6, 1.7, "#ffda91", 1.1);
        for (const d of [-6, 6]) dot(x + d, y + i + 1.8, 0.8, 0.8, bark);
      }
    }
  }
}

// Town facades share lintels and windows, with a distinct roofline per trade.
export function house(
  c: CanvasRenderingContext2D,
  id: number,
  x: number,
  g: number,
  r: number,
  h: number,
  roof: string,
  hall = false,
) {
  const b = brush(c),
    { shade, rect, dot, line, at, pair, bell, path, star } = b;
  at(x, g, 1, 0, () => {
    const wall =
      id === 9
        ? "#85839c"
        : id === 10
          ? "#ae643d"
          : id === 11
            ? "#b8ddeb"
            : id === 12
              ? "#ff9e56"
              : "#f4ad63";
    rect(-r, -h, r * 2, h, 7, shade(-h, h, cream, wall), 2.4);
    pair(() => {
      rect(r - 7, -h, 6, h, 2, bark, 1.3);
      rect(r - 10, -7, 13, 7, 2, wall);
    });
    for (let n = 0; n < 9; n++)
      rect(
        -r + 5 + ((n * 43) % (2 * r - 19)),
        -9 - ((n * 29) % (h - 20)),
        9,
        4,
        1.8,
        "#84445236",
        0,
      );
    at(0, -h, 1, 0, () => {
      const ridge = shade(-40, 47, "#ffcc86", roof, roof);
      if (id === 9) {
        rect(-r - 5, -12, 2 * r + 10, 21, 5, wall);
        for (let u = -r; u < r; u += 16) rect(u, -24, 11, 16, 2, "#c8c3da");
        pair(() => {
          at(r, -7, 1, 0, () => {
            rect(-11, -13, 22, h, 6, shade(-15, h, cream, wall));
            path("M-16 -9Q-2 -23 0 -43Q3 -22 16 -9Z", ridge);
            dot(0, -42, 3, 3, gold, 1);
            rect(-3, 1, 6, 13, 3, ink, 0);
          });
        });
      } else if (id === 11 || id === 12) {
        dot(0, 0, r - 2, 39, ridge, 2.6);
        for (const d of [-0.72, -0.38, 0, 0.38, 0.72])
          line(`M0 -38Q${r * d} -30 ${r * d} 0`, cream, 1.6);
        rect(-r - 4, -7, r * 2 + 8, 13, 4, roof);
        star(0, -41, 10, gold, 1.6);
        if (id === 11) dot(-14, -26, 9, 3, "#ffffffaa", 0, -0.6);
      } else if (id === 10) {
        for (let t = 0; t < 3; t++) {
          const a = r + 7 - 9 * t,
            y = -t * 12;
          path(
            `M${-a} ${y}q${a} -60 ${2 * a} 0q-10 9 -22 1q${22 - a} 16 ${44 - 2 * a} 0q-10 10 -22 -1Z`,
            shade(y - 23, 30, t === 2 ? "#ccef73" : "#86d748", roof),
            1.6,
          );
        }
      } else {
        rect(-r * 0.65, -41, 12, 29, 3, "#ba5340");
        path(
          `M${-r - 8} 2Q${-r + 5} -10 ${-r + 12} -31Q0 -41 ${r - 12} -31Q${r - 5} -9 ${r + 8} 2Z`,
          ridge,
          2.4,
        );
        for (let j = -r + 8; j < r - 5; j += 12)
          line(`M${j} -19q6 5 12 -1`, "#ffde9777", 1.4);
        dot(0, -16, 11, 11, cream, 2);
        line("M0 -24V-8M-8 -16H8", roof, 2);
      }
      if (id === 0 || id === 12) {
        const a = (2 * r + 10) / 9;
        for (let j = 0; j < 9; j++)
          rect(-r - 5 + a * j, -3, a, 16, 5, j % 2 ? cream : roof, 1.2);
      } else rect(-r - 5, 0, 2 * r + 10, 7, 3, bark);
    });
    pair(() => {
      const u = r * 0.64,
        y = -Math.min(h - 25, 48);
      rect(u - 7, y, 15, 23, 6, shade(y, 20, "#fffcd9", "#ffb131"), 2);
      line(`M${u} ${y + 2}v21M${u - 6} ${y + 11}h13`, bark, 1.5);
      rect(u - 10, y + 21, 21, 6, 2, bark);
      for (let j = -1; j <= 1; j++)
        flower(b, u + 6 * j, y + 19, 2, j ? white : "#ff7065");
    });
    rect(-16, -47, 32, 48, 15, ink, 1);
    rect(-16, -24, 32, 24, 1, ink, 0);
    rect(-12, -43, 24, 44, 12, shade(-43, 44, "#ac6448", "#633145"), 0);
    rect(-12, -24, 24, 24, 1, "#743946", 0);
    dot(6, -16, 2, 2, gold, 1);
    if (hall) {
      leaves(b, 0, -59, 1.2);
      bell(0, -55, 1);
    }
  });
}
export function gate(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  time: number,
) {
  const { at, dot, path, shade, star, pair, rect } = brush(c);
  at(x, y, 1, 0, () => {
    dot(0, -25, 21, 28, shade(-54, 56, "#492365", color, "#342b74"), 3);
    dot(0, -25, 17, 25, "transparent", 2, 0, color);
    pair(() => {
      rect(16, -42, 7, 41, 3, "#a38bba", 1.6);
      rect(14, -7, 12, 7, 2, "#76628e");
      path(
        "M17 -36Q19 -51 0 -56L0 -64Q24 -57 24 -38Z",
        shade(-61, 25, "#ffe4ad", "#917292"),
      );
      dot(20, -42, 5, 5, color, 1.8);
    });
    star(0, -60, 9, color, 2);
    for (let i = 0; i < 5; i++)
      star(
        Math.sin(time * 0.04 + i * 5) * 10,
        -7 - ((i * 9 + time * 0.24) % 37),
        2.5,
        white,
      );
  });
}
export function wagon(c: CanvasRenderingContext2D, x: number, g: number) {
  const { at, rect, line, dot, pair, star, bell, shade } = brush(c);
  at(x, g, 1, 0, () => {
    pair(() => rect(20, -49, 4, 24, 2, bark));
    rect(-32, -31, 64, 17, 5, shade(-31, 16, "#ffbc5b", bark), 2);
    line("M-29 -26H29", cream);
    pair(() => {
      dot(21, -10, 10, 10, bark, 2);
      dot(21, -10, 7, 7, "#f29751", 1.3);
      star(21, -10, 6, cream);
    });
    for (let j = 0; j < 9; j++)
      rect(
        -34 + j * 7.5,
        -55 - Math.sin((j * Math.PI) / 8) * 5,
        8,
        16,
        4,
        j % 2 ? "#bf394d" : cream,
        1,
      );
    bell(0, -42, 0.75);
  });
}
