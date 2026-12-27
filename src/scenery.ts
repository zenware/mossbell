// Concept-sheet palettes: zenith, horizon, distant silhouettes, local accent.
// Vista themes are keyed by render theme id; stage → theme lives in themes.ts.
// Append a palette row and a matching switch case to add a new vista theme.
// prettier-ignore
const colors=[
 "58bdf4 fff3c8 67a6bf 84bd47","61c5fb ffe7a1 cfa052 f8c137","134865 8cf4bb 24686b 4a995b",
 "98cde5 ffe4b0 669081 b44c40","f1816a ffe5a1 de7753 ffba56","b24591 ffaf66 804664 f99b76",
 "151638 42618c 28244b 46e5fa","24256e d4a5fa 5d579d ff5672","4bbdeb fffed0 77bddb 99c752",
 "698eca ffd29c 786385 f0853d","317e92 fce484 27695c 87bb49","65befa fffedc 719dcc a487ed",
 "35b4ee ffe593 f09c62 e94165","182351 f5a370 48335c ffbb47","3b846b fff9a2 408064 97b638",
 "7ad8c2 fff2af 488773 9fd141","889bb6 ffe7cd 8393a1 ffd97e","75dce8 fff8d0 82b8ac 36c7cf",
 "136ce0 dfeeff ac88bf ffacbf","45adf1 ffd19d c55740 ed864a","ffae63 ffe8b8 b5724a e76421",
 "556690 ffba67 79516a ff782d","87b6ea ffe4c1 8277a3 b0a9a3","56bddf fff1b0 689851 f93e34",
 "43263b ec9a53 754038 a7df39","37b6ec fffbd2 7eb8c6 a5e859","10165e 8c80de 30407c 54fbff",
 "201952 8d93cd 444679 e7a6ff","f68f4d fff1b6 d98948 27b0a2","221d58 967bdd 443272 d45ced",
 "522039 ffba47 9f4529 ffb51c","4c2336 ffbd61 874938 ee9643","63a4d9 ffd397 946158 ffe6ba",
 "9e508d ffc187 69517c f87b40","406280 ffd99a 58577b 51ffe2","a880e4 ffcdb1 a575bd ff92b1",
 "090f26 225666 152139 77f6cb",
 "1d5b52 e5e9a5 315f55 e3d06a","141638 5b5fc7 25315f 67f8e6",
 "21244d f0b7a0 4a3f63 8fe6d4","173a66 cdeeff 3d6288 d8f6ff",
 "399fe6 ffe7b5 7b7fc4 ffc45c","2e8a72 f3f6bb 336c56 c9ec66",
 "f29b6b ffe6bd 8c678f f4cc67","182a33 e6b56a 3f3d5b ffc24d"
].map(row=>row.split(" ").map(s=>"#"+s))
export const vistaThemeCount = colors.length;

export function vista(
  c: CanvasRenderingContext2D,
  id: number,
  w: number,
  g: number,
  extra: number,
  mid: boolean,
) {
  const logicalHeight = c.canvas.height / c.getTransform().d;
  c.lineCap = "round";
  c.lineJoin = "round";
  const [sky, haze, rock, tint] = colors[id];
  let state = 111 + id * 789;
  function r(max: number) {
    state = (state * 16807) % 2147483647;
    return state % max;
  }
  const cream = "#fff4cf",
    dark = "#372745",
    wood = "#784043",
    leaf = "#267460",
    gold = "#ffbd43";
  function rect(x: number, y: number, a: number, b: number, col: string) {
    c.fillStyle = col;
    c.fillRect(x, y, a, b);
  }
  function dot(x: number, y: number, a: number, b: number, col: string) {
    if (a > 9 && b > 6 && col.length === 7) {
      const wash = c.createLinearGradient(x, y - b, x, y + b);
      wash.addColorStop(0, col);
      wash.addColorStop(0.65, col);
      wash.addColorStop(1, col + "c0");
      c.fillStyle = wash;
    } else c.fillStyle = col;
    c.beginPath();
    c.ellipse(x, y, a, b, 0, 0, Math.PI * 2);
    c.fill();
    if (mid && a > 6 && b > 4 && col.length === 7) {
      c.lineWidth = 1;
      c.strokeStyle = "#431b4340";
      c.stroke();
      c.beginPath();
      c.ellipse(x, y, a * 0.88, b * 0.87, 0, 3.65, 4.6);
      c.strokeStyle = "#ffefbc55";
      c.stroke();
    }
  }
  function poly(col: string, ...pts: number[]) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    c.fill();
    if (mid && col.length === 7) {
      c.lineWidth = 1.1;
      c.strokeStyle = "#37183574";
      c.stroke();
    }
  }
  function line(
    x: number,
    y: number,
    u: number,
    v: number,
    col: string,
    b = 2,
  ) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    c.strokeStyle = col;
    c.lineWidth = b;
    c.stroke();
  }
  function ring(x: number, y: number, a: number, col: string, b = 3) {
    c.beginPath();
    c.arc(x, y, a, 0, Math.PI * 2);
    c.lineWidth = b;
    c.strokeStyle = col;
    c.stroke();
  }
  function glow(x: number, y: number, a: number, col: string) {
    const f = c.createRadialGradient(x, y, 0, x, y, a);
    f.addColorStop(0, col + "ca");
    f.addColorStop(1, col + "00");
    c.fillStyle = f;
    c.fillRect(x - a, y - a, 2 * a, 2 * a);
  }
  function bloom(x: number, y: number, a: number, col: string) {
    for (let i = 0; i < 5; i++)
      dot(
        x + a * Math.sin(1.257 * i),
        y + a * Math.cos(1.257 * i),
        a * 0.74,
        a * 0.74,
        col,
      );
    dot(x, y, a * 0.55, a * 0.55, gold);
  }
  function bell(x: number, y: number) {
    dot(x, y + 9, 3, 3, wood);
    dot(x, y, 7, 9, gold);
    poly(gold, x - 6, y, x + 6, y, x + 11, y + 7, x - 11, y + 7);
    line(x - 9, y + 6, x + 9, y + 6, cream);
    dot(x - 3, y - 3, 2, 3, cream);
    for (const d of [-1, 1])
      poly(
        leaf,
        x,
        y - 8,
        x + 9 * d,
        y - 10,
        x + 12 * d,
        y - 17,
        x + 4 * d,
        y - 15,
      );
  }
  function crystal(x: number, y: number, h: number, a: number, col: string) {
    poly(
      col,
      x - a,
      y,
      x - a,
      y - h * 0.72,
      x,
      y - h,
      x + a,
      y - h * 0.82,
      x + a,
      y,
    );
    poly("#ffffff76", x - a, y, x - a, y - h * 0.72, x, y - h, x - 2, y);
    poly("#562b765d", x + a, y, x + a, y - h * 0.82, x - 2, y);
    poly("#fffddd90", x - a, y - h * 0.72, x, y - h, x + a, y - h * 0.82);
  }
  function wheel(x: number, y: number, a: number, col = wood) {
    for (let j = 0; j < 12; j++) {
      const u = Math.sin((j * Math.PI) / 6),
        v = Math.cos((j * Math.PI) / 6);
      line(x, y, x + u * a, y + v * a, col, 4);
      line(
        x + u * (a - 2),
        y + v * (a - 2),
        x + u * (a + 6),
        y + v * (a + 6),
        col,
        10,
      );
    }
    ring(x, y, a - 6, col, 7);
    ring(x, y, a - 9, gold, 1);
    dot(x, y, 10, 10, dark);
    dot(x, y, 6, 6, gold);
  }
  function water(y: number, col: string) {
    rect(0, y, w, g - y, col);
    for (let i = 0; i < w * 0.48; i++)
      rect(
        r(w),
        y + r(g - y),
        3 + r(30),
        1 + r(2),
        i % 4 ? "#fffbe568" : "#391e572d",
      );
  }
  function falls(x: number, y: number, a: number) {
    rect(x, y, a, g - y, "#74d6ea");
    for (let i = 0; i < a; i += 4) {
      rect(x + i, y, 1 + r(3), g - y - r(10), "#f4fff9a0");
      dot(x + i, g - 22 + r(10), 9, 5, cream);
    }
  }
  function bridge(x: number, y: number, a: number, paint: string) {
    for (let j = 0; j < 4; j++) {
      const u = x + a * j;
      rect(u - 7, y, 14, g - y, paint);
      if (j < 3) {
        c.beginPath();
        c.arc(u + a / 2, y + a / 2, a / 2, Math.PI, 2 * Math.PI);
        c.strokeStyle = paint;
        c.lineWidth = 11;
        c.stroke();
      }
    }
    rect(x - 9, y - 7, 3 * a + 18, 12, paint);
    rect(x - 9, y - 8, 3 * a + 18, 3, cream);
  }
  function cottage(x: number, y: number, a: number, col: string) {
    rect(x - a, y - 44, 2 * a, 44, "#ffda98");
    poly(
      col,
      x - a - 7,
      y - 43,
      x - a + 6,
      y - 72,
      x + a - 7,
      y - 72,
      x + a + 8,
      y - 43,
    );
    for (let j = -a; j < a; j += 9) dot(x + j, y - 43, 5, 4, col);
    for (let j = -a + 9; j < a; j += 18) {
      rect(x + j - 4, y - 31, 10, 17, wood);
      rect(x + j - 2, y - 29, 6, 12, gold);
    }
  }
  function tree(x: number, y: number, a: number, col: string) {
    const h = a * 1.7;
    line(x, y, x - 6, y - h, wood, a * 0.43);
    line(x - 5, y - h * 0.6, x + a * 0.57, y - h * 1.2, wood, a * 0.19);
    for (let i = 0; i < 28; i++) {
      const u = x + r(a * 2) - a,
        v = y - h - r((a * 0.51) | 0);
      dot(u, v, a * 0.42, a * 0.34, leaf);
      dot(u, v - 9, a * 0.42, a * 0.31, col);
      dot(u - 5, v - 18, a * 0.28, a * 0.14, "#fff46947");
    }
  }
  const night = [6, 7, 13, 24, 26, 27, 29, 30, 31, 36, 38, 39, 40, 44].includes(
    id,
  );
  if (!mid) {
    const gradient = c.createLinearGradient(0, 0, 0, g);
    gradient.addColorStop(0, sky);
    gradient.addColorStop(0.88, haze);
    gradient.addColorStop(1, rock);
    c.fillStyle = gradient;
    c.fillRect(0, 0, w, logicalHeight);
    glow(162, g * 0.31, 85, cream);
    dot(162, g * 0.31, 21, 21, cream);
    if (night) for (let i = 0; i < 145; i++) dot(r(w), r(g), 0.9, 0.9, cream);
    else
      for (let i = 0; i < w; i += 156) {
        const y = r(Math.floor(g * 0.33)) + 16;
        for (let k = 0; k < 12; k++)
          dot(i + r(90), y - r(15), 13 + r(23), 6 + r(11), "#fff9ed70");
      }
    for (let j = 0; j < 3; j++) {
      c.globalAlpha = 0.22 + j * 0.18;
      for (let x = -80; x < w + 100; x += 72) {
        const h = 40 + r(60) + 42 - j * 24;
        if ([1, 4, 5, 12, 14, 18, 23, 28].includes(id))
          dot(x, g + 25, 144, h, rock);
        else if ([2, 10, 15, 16, 24, 26, 31].includes(id)) {
          rect(x, 0, 13 + r(25), g, rock);
          dot(x, 28, 65, 30, rock);
        } else if ([9, 11, 19, 21, 30].includes(id))
          rect(x, g - h, 78, h, rock);
        else {
          poly(rock, x - 102, g, x, g - h, x + 102, g);
          poly("#fff2de65", x - 102, g, x, g - h, x - 17, g);
        }
      }
    }
    c.globalAlpha = 1;
    return;
  }
  // Ground-relative coordinates keep the skyline aligned across aspect ratios.
  c.translate(0, g);
  g = 0;
  const roof = -logicalHeight + Math.floor((logicalHeight - extra) * 0.32);
  function grove(x: number) {
    line(x, 0, x + 8, roof, wood, 55);
    for (let i = 0; i < 9; i++)
      line(x - 24 + r(47), 0, x + r(40) - 16, roof, "#3a274661", 3);
    for (let y = -112; y > roof - 90; y -= 185) {
      line(x, y + 50, x + 97, y - 24, wood, 15);
      for (let j = 0; j < 16; j++) {
        const u = x - 45 + r(178),
          v = y - r(26);
        dot(u, v, 36, 19, leaf);
        dot(u, v - 12, 31, 17, tint);
        rect(u, v + 6, 2, 14 + r(43), leaf);
      }
    }
  }
  function flame(x: number, y: number, col: string) {
    glow(x, y, 34, col);
    dot(x, y, 9, 11, col);
    poly(col, x - 8, y - 3, x + 4, y - 23, x + 8, y);
    for (const d of [-3, 3]) dot(x + d, y, 1.4, 2, dark);
  }
  function cap(x: number, y: number, a: number) {
    rect(x - a * 0.31, y, a * 0.62, a * 1.32, cream);
    dot(x, y, a, a * 0.51, "#ca4168");
    dot(x, y + 6, a, a * 0.22, "#ffb783");
    for (const d of [-0.6, -0.16, 0.38])
      dot(x + d * a, y - a * 0.24, a * 0.12, a * 0.09, cream);
  }
  function slime(x: number, y: number, a: number) {
    dot(x, y, a, a * 0.7, "#91cf43");
    dot(x - a * 0.1, y - a * 0.18, a * 0.78, a * 0.48, "#c4ef67");
    dot(x - a * 0.45, y - a * 0.39, a * 0.18, a * 0.08, cream);
    for (const d of [-1, 1]) {
      dot(x + d * a * 0.27, y, 2, 4, dark);
      dot(x + d * a * 0.46, y + 5, 5, 2, "#f97f72");
    }
  }
  function forge(x: number, y: number) {
    for (const k of [-26, 17]) {
      rect(x + k, y - 142, 18, 128, wood);
      for (let i = 0; i < 6; i++)
        dot(x + k + 7 + i * 6, y - 145 - 8 * i, 8 + i, 7 + i, "#ffe6cb88");
    }
    dot(x, y - 48, 63, 56, "#624859");
    rect(x - 63, y - 48, 126, 48, "#624859");
    for (let i = -48; i <= 48; i += 16) rect(x + i, y - 70, 6, 17, gold);
    dot(x, y - 18, 28, 28, dark);
    dot(x, y - 15, 23, 24, "#f54d27");
    glow(x, y - 17, 62, gold);
    for (let i = 0; i < 9; i++)
      poly(
        gold,
        x - 21 + i * 5,
        y,
        x - 19 + i * 5,
        y - 12 - r(21),
        x - 13 + i * 5,
        y,
      );
  }
  function tusks(x: number, y: number) {
    for (const d of [-1, 1]) {
      c.beginPath();
      c.moveTo(x + 68 * d, y);
      c.quadraticCurveTo(x + 77 * d, y - 99, x + 8 * d, y - 145);
      c.quadraticCurveTo(x + 46 * d, y - 89, x + 25 * d, y);
      c.fillStyle = "#ffe7b8";
      c.fill();
    }
  }
  // Secondary views along the road break up repeated main landmarks.
  for (let x = 128, section = 0; x < w + 150; x += 336 + r(95), section++) {
    c.save();
    if (section % 2) {
      c.translate(x, 0);
      const scale = 0.69 + r(17) / 100;
      c.scale(-scale, scale);
      c.translate(-x, 0);
      c.globalAlpha = 0.84;
    }

    const y = -87 - r(25);
    switch (id) {
      case 0:
        tree(x - 74, 0, 79, "#8abd38");
        for (let i = -143; i < 3; i += 5) {
          const h = 30 + r(76);
          line(x + i, -155, x + i - 6, -155 + h, "#5d993a");
          for (let j = 0; j < h; j += 6)
            dot(
              x + i - j * 0.06,
              -155 + j,
              2,
              4,
              i % 2 ? "#aacc4e" : "#87bb43",
            );
        }
        line(x, -150, x, -108, wood);
        bell(x, -102);
        break;
      case 1:
        tree(x - 108, 0, 65, "#caa537");
        for (let j = 0; j < 5; j++)
          for (let i = 0; i < 6 - j; i++) {
            const u = x - 72 + i * 14 + j * 7,
              v = -124 + j * 12;
            dot(u, v, 8, 8, "#ffdc56");
            dot(u, v, 6, 6, "#cb6b23");
            dot(u, v + 2, 4, 4, "#f6a41e");
            if (i === 0) rect(u - 3, v + 6, 4, r(22), gold);
          }
        for (let i = 0; i < 3; i++)
          line(x + 44 + i * 73, -40, x + 44 + i * 73, -84, cream, 5);
        for (let i = 0; i < 4; i++)
          line(
            x + 117,
            -84,
            x + 117 + Math.sin(i * 1.57 + 0.4) * 28,
            -84 + Math.cos(i * 1.57 + 0.4) * 28,
            cream,
            6,
          );
        break;
      case 2:
      case 10:
      case 14:
      case 15:
      case 24:
      case 25:
        grove(x - 99);
        if (id === 2) {
          for (let j = 0; j < 5; j++)
            cap(x + 27 + j * 21, -27 - r(17), 18 + r(16));
          for (let j = 0; j < 12; j++) {
            const a = x + r(180),
              b = -r(180);
            glow(a, b, 12, cream);
            dot(a, b, 2, 1, cream);
          }
        } else if (id === 10) {
          for (let h = 68; h < 470; h += 138) {
            cottage(x - 64, -h, 36, "#de5352");
            bell(x - 63, -h - 46);
          }
          for (let k = 0; k < 3; k++) {
            dot(x + 77, -50, 26 - k * 8, 26 - k * 8, k % 2 ? cream : "#ca3853");
          }
        } else if (id === 14) {
          rect(x - 61, -104, 122, 112, wood);
          dot(x, -102, 77, 17, tint);
          dot(x, -106, 58, 10, "#cd9362");
          for (const d of [-1, 1]) {
            const v = d * 15 - 79;
            line(x, -96, x, -164, wood, 7);
            poly(
              "#d4985b",
              x - d * 23,
              v - 56,
              x + d * 23,
              v - 56,
              x + d * 39,
              v - 45,
              x + d * 23,
              v - 35,
              x - d * 23,
              v - 35,
            );
          }
        } else if (id === 15) {
          for (let i = 0; i < 6; i++) {
            const u = x + i * 31,
              h = 48 + r(77);
            line(u, 0, u, -h, leaf, 5);
            ring(u + 12, -h, 12, "#9bd242", 5);
            for (let j = -h + 16; j < 0; j += 12)
              for (const d of [-1, 1])
                poly(
                  "#8fbc36",
                  u,
                  j,
                  u + d * 20,
                  j - 15,
                  u + d * 16,
                  j - 6,
                  u,
                  j + 3,
                );
          }
        } else if (id === 24) {
          rect(x - 49, roof, 176, -roof, "#5b3443");
          for (let h = 45; h < -roof; h += 108) {
            dot(x + 35, -h, 94, 18, "#b36346");
            for (let j = 0; j < 3; j++)
              slime(x - 16 + j * 52, -h - 20, 17 + r(13));
          }
        } else {
          for (let h = 54; h < -roof; h += 206) {
            slime(x + 43, -h, 77);
            for (let i = -4; i <= 4; i++)
              bloom(
                x + 43 + i * 12,
                -h - 50 + i * i,
                5,
                i % 2 ? cream : "#ff9ea2",
              );
          }
        }
        break;
      case 3:
        cottage(x - 28, -21, 71, "#bf4745");
        falls(x + 37, -92, 40);
        wheel(x + 40, -70, 54);
        break;
      case 4:
        for (let j = 0; j < 3; j++)
          dot(x + 60 * j, 10, 155, 34 + r(36), j % 2 ? "#ffac58" : "#ffc465");
        for (let j = 0; j < 7; j++)
          bloom(x + 115 + r(60), -9 - r(18), 6, "#b64eae");
        for (let j = 0; j < 4; j++)
          poly(
            j % 2 ? "#ff5272" : cream,
            x + 18 + j * 28,
            -119 - j * 9,
            x + 29 + j * 28,
            -136 - j * 9,
            x + 21 + j * 28,
            -132 - j * 9,
          );
        break;
      case 5:
      case 16:
      case 26:
        if (id === 5) {
          cottage(x + 38, -47, 41, "#814451");
          for (const d of [-30, 30]) rect(x + 38 + d, -47, 5, 50, wood);
        }
        if (id === 16) {
          rect(x + 38, -128, 7, 130, rock);
          cottage(x + 38, -79, 24, wood);
          rect(x - 92, -70, 252, 6, wood);
        }
        if (id === 26) {
          for (let j = 0; j < 4; j++)
            flame(x - 55 + j * 57, -50 - r(80), "#6bfdf4");
        }
        for (let i = 0; i < 19; i++) {
          const u = x - 105 + r(69),
            h = 26 + r(95);
          line(u, 0, u + 8, -h, leaf, 3);
          dot(u + 9, -h, 4, 12, id === 26 ? "#ae82fb" : wood);
        }
        break;
      case 6:
      case 29:
      case 35:
        for (let i = 0; i < 9; i++) {
          const u = x - 90 + r(170),
            h = 30 + r(122);
          crystal(u, -6, h, 9 + r(17), i % 2 ? tint : "#9896fe");
          if (id === 29) {
            c.save();
            c.translate(0, -220);
            c.scale(1, -1);
            crystal(u, 0, h * 0.55, 12, "#bd80ff");
            c.restore();
          }
        }
        if (id === 6) {
          line(x + 59, -140, x + 194, -115, wood, 5);
          line(x + 112, -130, x + 112, -90, dark);
          bell(x + 112, -84);
          poly(wood, x + 69, -49, x + 141, -49, x + 132, -20, x + 82, -20);
          for (const k of [86, 122]) dot(x + k, -16, 8, 8, dark);
        }
        if (id === 35) {
          cottage(x + 124, -52, 37, "#85385b");
          for (let i = 0; i < 8; i++) bloom(x + 93 + r(91), -r(44), 4, cream);
        }
        break;
      case 7:
        for (const j of [-1, 0, 1]) {
          const h = j ? 83 : 136;
          cap(x + j * 81, -h, j ? 50 : 75);
          for (let i = 0; i < 3; i++) {
            rect(x + j * 81 - 11, -h + 19 + i * 21, 8, 12, gold);
            glow(x + j * 81 - 8, -h + 25 + i * 21, 21, gold);
          }
        }
        break;
      case 8:
      case 27:
        if (id === 8) {
          poly(
            rock,
            x - 93,
            y,
            x + 84,
            y,
            x + 44,
            y + 36,
            x + 18,
            y + 60,
            x - 32,
            y + 29,
          );
          falls(x + 31, y, 18);
          dot(x, y, 94, 9, "#81ae36");
          for (const j of [-62, -15, 36]) {
            rect(x + j, y - 57, 16, 56, cream);
            rect(x + j - 4, y - 60, 24, 7, "#ffe5b1");
          }
          rect(x - 68, y - 69, 76, 10, cream);
        } else {
          poly(rock, x - 108, 0, x + 32, -135, x + 14, 0);
          poly("#635a94", x + 32, -135, x + 78, 0, x + 14, 0);
          line(x + 29, -117, x + 29, -169, gold, 3);
          line(x + 8, -157, x + 52, -157, gold, 3);
          poly(gold, x + 51, -162, x + 63, -157, x + 51, -152);
          poly(
            cream,
            x + 118,
            -226,
            x + 80,
            -144,
            x + 100,
            -149,
            x + 72,
            -80,
            x + 117,
            -161,
            x + 97,
            -151,
          );
        }
        break;
      case 9:
      case 21:
        forge(x + 15, 0);
        wheel(x + 120, -72, 37, dark);
        if (id === 21) {
          line(x - 110, -95, x + 230, -145, wood, 6);
          line(x + 176, -139, x + 176, -93, dark);
          rect(x + 157, -92, 39, 23, wood);
          rect(x + 158, -93, 37, 5, gold);
        }
        break;
      case 11:
        for (const j of [-54, 39, 124]) {
          const h = 80 + r(42);
          rect(x + j - 32, -h, 64, h, "#ffeace");
          dot(x + j, -h, 32, 30, tint);
          for (const d of [-14, 0, 14]) {
            line(x + j + d, -h, x + j + d * 0.36, -h - 27, cream);
            rect(x + j + d - 4, -h + 10, 9, 23, "#489aba");
          }
          rect(x + j - 2, -h - 42, 4, 14, gold);
        }
        bridge(x - 90, -49, 106, "#c18fb5");
        break;
      case 12:
        for (let i = 0; i < 4; i++) {
          const u = x - 87 + i * 79,
            h = 69 + r(61);
          rect(u, -h, 75, h, i % 2 ? "#f59f69" : "#ffce8b");
          for (let a = 0; a < 5; a++) {
            rect(u + 4 + a * 15, -h + 12, 7, 14, wood);
            rect(u + a * 15, -h - 4, 10, 8, cream);
          }
        }
        for (let j = 0; j < 20; j++) {
          const v = -142 + Math.sin(j * 0.31) * 14;
          poly(
            j % 2 ? tint : gold,
            x - 90 + j * 16,
            v,
            x - 75 + j * 16,
            v,
            x - 83 + j * 16,
            v + 16,
          );
        }
        break;
      case 17:
        for (let j = 0; j < 3; j++) {
          const u = x - 48 + j * 68,
            v = -106 + j * 31;
          rect(u - 62, v, 124, -v, cream);
          dot(u, v, 69, 12, tint);
          falls(u + 29, v, 23);
        }
        for (let j = 0; j < 3; j++) {
          const v = -133 - r(42);
          line(x + 92 + j * 27, roof, x + 92 + j * 27, v, wood, 1);
          ring(x + 92 + j * 27, v, 9, cream, 2);
          rect(x + 90 + j * 27, v + 9, 5, 20, tint);
        }
        break;
      case 18:
        for (let i = 0; i < 5; i++)
          crystal(x - 98 + r(56), -4, 27 + r(57), 11, tint);
        for (let i = 0; i < 4; i++) {
          const u = x + 48 + i * 24,
            v = -64 + r(15);
          line(u, v, u, -22, wood, 1);
          dot(u, v, 10, 5, tint);
          line(u + 7, v, u + 11, v - 17, tint, 3);
          dot(u + 12, v - 17, 4, 3, tint);
        }
        break;
      case 19:
        poly(
          rock,
          x - 131,
          0,
          x - 84,
          -122,
          x - 29,
          -151,
          x + 78,
          -143,
          x + 128,
          -81,
          x + 158,
          0,
          x + 82,
          0,
          x + 58,
          -89,
          x + 14,
          -111,
          x - 33,
          -86,
          x - 54,
          0,
        );
        line(x - 65, -128, x + 72, -131, "#ffa457", 7);
        ring(x, -129, 11, gold, 3);
        for (const u of [-81, 120]) {
          dot(x + u, -20, 9, 37, leaf);
          dot(x + u + 9, -22, 13, 6, leaf);
          bloom(x + u, -57, 4, "#ff6783");
        }
        break;
      case 20:
        for (const d of [-1, 1]) {
          tree(x + d * 101, -8, 55, d === 1 ? tint : "#ffc246");
          poly(
            rock,
            x + 165 * d,
            0,
            x + 136 * d,
            -94,
            x + 76 * d,
            -58,
            x + 40 * d,
            0,
          );
        }
        for (let j = 0; j < 3; j++) {
          dot(x - j * 29, -30, 15, 10, wood);
          dot(x - j * 29 + 12, -30, 5, 4, "#f59879");
          for (let i = 0; i < 3; i++)
            line(
              x - j * 29 - 9 + i * 6,
              -37,
              x - j * 29 - 6 + i * 6,
              -30,
              gold,
            );
        }
        break;
      case 22:
        falls(x + 83, -130, 38);
        bridge(x - 146, -102, 112, "#78657e");
        break;
      case 23:
        for (let a = -103; a < 212; a += 106) {
          tree(x + a, 0, 53, "#7db136");
          for (let j = 0; j < 24; j++)
            dot(x + a - 51 + r(102), -76 - r(53), 5, 5, tint);
        }
        break;
      case 28:
        for (let j = 0; j < 3; j++) {
          const u = x - 80 + j * 94;
          rect(u, -135, 30, 136, "#e29848");
          rect(u - 6, -141, 42, 14, cream);
          ring(u + 15, -105, 8, gold);
          dot(u + 36, -38, 21, 21, gold);
          dot(u + 9, -24, 14, 11, leaf);
          line(u - 1, -31, u + 13, -31, tint, 4);
        }
        break;
      case 30:
        dot(x, -80, 80, 80, wood);
        for (const a of [73, 48, 18]) ring(x, -80, a, gold, 4);
        for (let i = 0; i < 12; i++)
          line(
            x + 18 * Math.sin(i * 0.524),
            -80 + 18 * Math.cos(i * 0.524),
            x + 71 * Math.sin(i * 0.524),
            -80 + 71 * Math.cos(i * 0.524),
            gold,
          );
        for (const d of [-1, 1]) crystal(x + 95 * d, 0, 119, 39, tint);
        glow(x, -80, 60, gold);
        break;
      case 31:
        for (let j = 0; j < 4; j++)
          ring(x, -7, 114 + j * 20, j % 2 ? wood : "#68303b", 21);
        for (let j = 0; j < 26; j++) {
          const u = x - 90 + r(180),
            v = -16 - r(32);
          dot(u, v, 9, 12, "#d98445");
          dot(u, v - 7, 11, 6, wood);
        }
        glow(x, -87, 66, gold);
        bell(x, -92);
        break;
      case 32:
      case 33:
        tusks(x, -8);
        if (id === 33) {
          line(x + 119, 0, x + 119, -178, dark, 5);
          poly(
            "#c5253e",
            x + 119,
            -172,
            x + 191,
            -172,
            x + 168,
            -155,
            x + 191,
            -141,
            x + 119,
            -141,
          );
          bell(x + 139, -155);
        } else
          for (let i = 0; i < 48; i++) {
            const u = x + 42 + r(114);
            line(u, 0, u + 12, -r(52), i % 2 ? cream : tint, 3);
          }
        break;
      case 36:
        for (const d of [-1, 1]) {
          const a = x + d * 122;
          rect(a - 18, roof, 36, -roof, rock);
          for (let j = -22; j > roof; j -= 36) rect(a - 21, j, 42, 6, dark);
          line(a, -206, x, -116, "#9f6b49", 4);
        }
        wheel(x, -134, 54);
        line(x, roof, x, -82, gold, 2);
        glow(x, -82, 66, tint);
        bell(x, -82);
        poly(
          dark,
          x - 105,
          -47,
          x - 62,
          -20,
          x + 62,
          -20,
          x + 105,
          -47,
          x + 62,
          -4,
          x - 62,
          -4,
        );
        for (let j = 0; j < 21; j++)
          rect(x - 132 + r(246), -r(22), r(30) + 6, 2, "#6edecdaa");
        break;
      case 34:
        wheel(x - 63, -104, 48);
        wheel(x + 155, -73, 63);
        dot(x + 43, -30, 73, 76, rock);
        rect(x - 25, -29, 137, 29, rock);
        rect(x - 1, -74, 91, 34, dark);
        glow(x + 47, -56, 43, tint);
        dot(x + 47, -56, 10, 10, tint);
        for (let i = 0; i < 18; i++)
          dot(x - 8 + r(94), -98 + r(16), 12, 6, leaf);
        break;
      case 37: {
        for (const d of [-1, 1]) {
          const u = x + d * 86;
          rect(u - 22, -122, 44, 122, rock);
          rect(u - 28, -130, 56, 12, haze);
          for (let j = 0; j < 5; j++)
            rect(u - 20 + (j % 2) * 10, -116 + j * 23, 34, 3, dark);
          dot(u, -132, 30, 12, leaf);
        }
        rect(x - 58, -92, 116, 92, rock);
        poly(dark, x - 70, -92, x - 48, -128, x + 48, -128, x + 70, -92);
        dot(x, -112, 24, 15, haze);
        dot(x, -112, 14, 9, tint);
        line(x - 64, -88, x + 64, -88, gold, 3);
        for (let j = 0; j < 6; j++) {
          const u = x - 104 + j * 42;
          line(u, -118 - (j % 2) * 14, u + 8, -28, leaf, 4);
          dot(u + 8, -28, 11, 6, leaf);
          bloom(u - 4, -124 - (j % 2) * 14, 5, j % 2 ? cream : tint);
        }
        break;
      }
      case 38: {
        for (const d of [-1, 1]) {
          const a = x + d * 104;
          poly(
            rock,
            a - 32 * d,
            0,
            a - 10 * d,
            -164,
            a + 34 * d,
            -128,
            a + 58 * d,
            0,
          );
        }
        for (let j = 0; j < 5; j++) {
          const u = x - 96 + j * 48,
            h = 58 + r(54);
          rect(u - 4, -h, 8, h, wood);
          dot(u, -h - 7, 23, 12, "#7bf7e2");
          glow(u, -h - 7, 40, "#58f3e0");
          dot(u - 6, -h - 9, 5, 3, cream);
        }
        for (let j = 0; j < 12; j++) {
          const u = x - 130 + r(260),
            v = -70 - r(130);
          glow(u, v, 13, tint);
          dot(u, v, 2, 2, cream);
        }
        bloom(x + 18, -22, 8, tint);
        break;
      }
      case 39: {
        line(x - 124, -14, x + 124, -26, "#d6c4a5", 9);
        for (let j = 0; j < 5; j++) {
          const u = x - 98 + j * 45,
            h = 144 + r(35);
          poly("#eadcbd", u, -18, u + 16, -h, u + 30, -h + 6, u + 20, -18);
          poly(
            "#b7a38c",
            u + 14,
            -20,
            u + 25,
            -h + 12,
            u + 32,
            -h + 10,
            u + 24,
            -20,
          );
        }
        dot(x - 98, -48, 32, 24, "#f2e5c9");
        dot(x - 108, -34, 15, 11, "#f2e5c9");
        dot(x - 106, -48, 5, 5, dark);
        line(x - 82, -66, x - 70, -88, "#f2e5c9", 5);
        line(x - 90, -64, x - 84, -90, "#f2e5c9", 5);
        for (let j = 0; j < 7; j++) {
          const u = x - 70 + j * 27;
          glow(u, -6 - (j % 3) * 4, 12, tint);
          dot(u, -6 - (j % 3) * 4, 3, 2, tint);
        }
        break;
      }
      case 40: {
        for (const d of [-1, 1]) {
          const a = x + d * 112;
          poly("#d7f5ff", a - 26, 0, a - 12, -152, a + 8, -196, a + 36, 0);
          poly("#93c8e8", a + 2, 0, a + 12, -118, a + 22, 0);
        }
        for (let j = 0; j < 5; j++) {
          const u = x - 84 + j * 42,
            h = 82 + r(92);
          crystal(u, 0, h, 17 + r(9), j % 2 ? tint : "#a8e7ff");
        }
        falls(x + 62, -170, 30);
        for (let j = 0; j < 7; j++) {
          const u = x - 40 + r(150),
            v = -196 - r(52);
          dot(u, v, 17, 6, "#e9fbff");
        }
        break;
      }
      case 41: {
        for (let j = 0; j < 4; j++) {
          const u = x - 104 + j * 68,
            v = -96 - (j % 2) * 32;
          dot(u, v, 36, 17, "#fff9e6");
          dot(u + 15, v - 10, 27, 15, "#fff9e6");
        }
        dot(x - 6, -184, 82, 54, tint);
        poly(
          "#e9675b",
          x - 54,
          -184,
          x + 4,
          -242,
          x + 56,
          -184,
          x + 32,
          -158,
          x - 30,
          -158,
        );
        line(x - 44, -184, x + 46, -184, cream, 3);
        line(x - 26, -158, x - 38, -112, wood, 3);
        line(x + 30, -158, x + 42, -112, wood, 3);
        rect(x - 44, -116, 88, 28, "#8c5a48");
        rect(x - 40, -110, 80, 8, gold);
        line(x, -150, x, -16, wood, 5);
        line(x - 86, -124, x + 86, -124, wood, 3);
        for (const d of [-70, 70]) {
          rect(x + d - 24, -92, 48, 22, "#9a6040");
          line(x + d, -70, x + d, 0, wood, 4);
          glow(x + d, -92, 26, tint);
        }
        for (let j = 0; j < 8; j++)
          dot(x - 120 + r(240), -r(70), 20, 5, "#fff8dd99");
        break;
      }
      case 42: {
        for (let j = 0; j < 11; j++) {
          const u = x - 112 + j * 23,
            h = 144 + r(118);
          rect(u, -h, 6, h, j % 2 ? "#4f9a45" : "#75b84f");
          for (let k = 18; k < h; k += 27)
            line(u, -k, u + 7, -k - 2, "#2f6f48", 1.6);
          line(u, -h, u + 20, -h - 9, leaf, 3);
          line(u, -h + 20, u - 17, -h + 10, leaf, 3);
          if (j % 3 === 1) {
            glow(u + 4, -h - 16, 36, tint);
            rect(u + 1, -h - 8, 9, 13, tint);
            rect(u + 3, -h + 5, 5, 15, wood);
          }
        }
        line(x - 102, -12, x + 102, -12, wood, 5);
        for (let j = 0; j < 6; j++) {
          const u = x - 96 + j * 38;
          line(u, -12, u, -56, wood, 3);
          rect(u - 12, -78, 24, 22, "#8f563f");
          rect(u - 10, -76, 20, 18, "#df9a5c");
        }
        break;
      }
      case 43: {
        poly(
          rock,
          x - 136,
          0,
          x - 88,
          -118,
          x - 34,
          -174,
          x + 52,
          -170,
          x + 116,
          -88,
          x + 144,
          0,
        );
        rect(x - 42, -136, 84, 136, haze);
        rect(x - 36, -124, 72, 124, "#7d638a");
        poly("#a84a55", x - 58, -136, x - 6, -182, x + 58, -136);
        line(x - 6, -180, x - 6, -204, gold, 4);
        bell(x - 6, -198);
        for (let j = 0; j < 3; j++) {
          const u = x - 28 + j * 24;
          rect(u - 8, -98, 16, 36, "#33294b");
          dot(u, -110, 8, 8, "#33294b");
        }
        rect(x - 10, -58, 20, 58, wood);
        line(x - 52, -50, x + 52, -50, gold, 2);
        for (let j = 0; j < 14; j++) {
          const u = j % 2 ? x + 84 + r(48) : x - 122 + r(44);
          dot(u, -r(10), 3, 2, j % 4 < 2 ? cream : tint);
        }
        for (let j = 0; j < 4; j++) {
          const u = x - 118 + r(236);
          dot(u, -6, 16, 6, leaf);
          bloom(u, -14, 4, j % 2 ? cream : tint);
        }
        break;
      }
      case 44: {
        wheel(x - 46, -86, 58, tint);
        wheel(x + 72, -140, 42, "#7e6a9c");
        rect(x - 34, -188, 22, 188, rock);
        rect(x - 38, -198, 30, 12, gold);
        line(x - 24, -94, x + 46, -94, wood, 6);
        dot(x + 10, -94, 11, 11, gold);
        dot(x + 10, -94, 4, 4, dark);
        line(x + 28, -142, x + 28, -94, "#b8a6c9", 3);
        for (let j = 0; j < 6; j++) {
          const u = x - 92 + j * 37;
          glow(u, -26, 18, tint);
          dot(u, -26, 7, 4, j % 2 ? tint : "#6b5a87");
        }
        for (let j = 0; j < 5; j++) {
          const u = x - 108 + r(216),
            v = -112 - r(70);
          glow(u, v, 10, tint);
          dot(u, v, 2, 2, cream);
        }
        break;
      }
    }
    c.restore();
  }
  if ([0, 1, 2, 5, 10, 14, 15, 20, 23, 25, 42].includes(id)) {
    for (let x = 0; x < w; x += 12) {
      const h = 22 + Math.sin(x / 49) * 10 + r(17);
      dot(x, -4, 20, h, leaf);
      dot(x, -h, 15, 8, "#65a84c");
      bloom(x, -h - 5, 2 + r(3), r(3) ? cream : "#ff8593");
    }
  }
  if ([6, 29, 30, 31, 34, 36, 38, 40].includes(id)) {
    for (let x = 0; x < w; x += 17) {
      const v = -Math.floor((logicalHeight - extra) * 0.68) + r(31);
      poly(dark, x - 17, roof, x + 23, roof, x + 21, v, x, v + r(27));
      if (id === 6 || id === 29 || id === 38 || id === 40)
        poly(tint, x, v, x + 12, v - 12, x + 4, v + 39);
    }
  }
  // Keep the climb framed by scenery above the cloud line.
  if ([7, 8, 27, 30, 33, 35].includes(id)) {
    for (let x = 46; x < w + 90; x += 179) {
      const y = -260 - r(94);
      if (id === 7) {
        cap(x, y, 49);
        rect(x - 6, y + 16, 12, 23, gold);
        glow(x, y + 25, 31, gold);
      }
      if (id === 8) {
        poly(rock, x - 54, y, x + 54, y, x + 14, y + 43);
        dot(x, y, 55, 5, leaf);
        rect(x - 21, y - 52, 15, 52, cream);
        rect(x - 24, y - 57, 22, 6, cream);
      }
      if (id === 30 || id === 35) {
        crystal(x, -163, 112 + r(141), 27, tint);
        glow(x, y, 48, tint);
      }
      if (id === 33 || id === 27) {
        poly(rock, x - 101, -183, x, y, x + 106, -183);
        poly("#fff3ca99", x - 23, y + 36, x, y, x + 23, y + 36, x - 4, y + 15);
      }
    }
  }
  if ([5, 11, 16, 17, 18, 26, 29, 38].includes(id))
    water(
      id === 18 ? -42 : -23,
      id === 18
        ? "#9fdffc"
        : id === 5
          ? "#de807f"
          : id === 26 || id === 29
            ? "#423693"
            : id === 38
              ? "#2d6f8a"
              : "#3dbbc8",
    );
  if (id !== 13) rect(0, roof, w, -roof, haze + "21");
}
