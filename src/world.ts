export const areas = ["Honeyleaf Hill", "Rosewind Ridge", "Mooncap Keep"];
export const end = 1440;
export type Input = { move: number; jump: boolean; attack: boolean };
export function create(stage = 0, hp = 5, score = 0) {
  const ledges = [
    [0, end + 70, 0],
    [170, 282, 52],
    [322, 436, 91],
    [505, 635, 48],
    [716, 850, 68],
    [895, 1020, 106],
    [1090, 1210, 54],
  ];
  if (stage === 1)
    for (const p of ledges.slice(1)) {
      p[2] = 145 - p[2];
      p[0] += 15;
      p[1] += 15;
    }
  const bells = ledges
    .slice(1)
    .map(([l, r, y]) => ({ x: (l + r) / 2, y: y + 19, taken: false }));
  const mobs = [258, 465, 694, 812, 1060, 1280].map((x, i) => {
    const boss = stage === 2 && i === 5;
    const life = boss ? 14 : 2 + stage;
    return {
      x,
      home: x,
      y: 0,
      vy: 0,
      hp: life,
      life,
      boss,
      flash: 0,
      wait: i * 12 + 40,
    };
  });
  return {
    x: 76,
    y: 0,
    vx: 0,
    vy: 0,
    dir: 1,
    ground: true,
    coyote: 6,
    buffer: 0,
    extra: true,
    slash: 0,
    immune: 0,
    t: 0,
    stage,
    score,
    hp,
    ledges,
    bells,
    mobs,
    done: false,
  };
}
export type World = ReturnType<typeof create>;
export function count(w: World) {
  return w.bells.filter((b) => b.taken).length;
}
export function bossAlive(w: World) {
  return w.mobs.some((m) => m.boss && m.hp > 0);
}
export function ready(w: World) {
  return count(w) === 6 && !bossAlive(w);
}
export function step(
  w: World,
  i: Input,
  fx: (kind: string, x: number, y: number) => void = () => {},
) {
  if (w.done || w.hp <= 0) return;
  w.t++;
  if (w.immune) w.immune--;
  if (w.slash) w.slash--;
  if (i.jump) w.buffer = 7;
  if (w.buffer > 0) {
    if (w.coyote || w.extra) {
      if (!w.coyote) w.extra = false;
      w.vy = 5.95;
      w.buffer = w.coyote = 0;
      fx("jump", w.x, w.y);
    } else w.buffer--;
  }
  if (w.coyote) w.coyote--;
  if (i.move) w.dir = i.move;
  w.vx += (i.move * 2.45 - w.vx) * (w.ground ? 0.43 : 0.27);
  w.x = Math.max(20, Math.min(end + 32, w.x + w.vx));
  w.vy = Math.max(-7, w.vy - 0.212);
  w.ground = false;
  for (const [l, r, y] of w.ledges) {
    if (
      w.x >= l - 4 &&
      w.x <= r + 4 &&
      w.vy <= 0 &&
      w.y >= y &&
      w.y + w.vy <= y
    ) {
      w.vy = 0;
      w.y = y;
      w.extra = w.ground = true;
      w.coyote = 6;
    }
  }
  w.y += w.vy;
  for (const b of w.bells)
    if (!b.taken && Math.abs(b.x - w.x) < 19 && Math.abs(b.y - w.y - 14) < 23) {
      b.taken = true;
      w.score += 100;
      w.hp = Math.min(5, w.hp + 1);
      fx("bell", b.x, b.y);
    }
  if (i.attack && !w.slash) {
    w.slash = 20;
    fx("slash", w.x, w.y + 15);
  }
  for (const m of w.mobs) {
    if (m.hp <= 0) continue;
    if (m.flash) m.flash--;
    if (m.y <= 0 && --m.wait <= 0) {
      m.vy = m.boss ? 4.7 : 2.25;
      m.wait = m.boss ? 27 : 55;
    }
    m.y = Math.max(0, m.y + m.vy);
    m.vy -= 0.18;
    const d = w.x - m.x,
      r = m.boss ? 23 : 11;
    if (!m.flash && m.y > 0)
      m.x +=
        Math.sign(Math.abs(d) < 128 ? d : m.home - m.x) *
        (m.boss ? 1.45 : 0.93);
    const near = Math.abs(m.y + r - w.y - 14);
    if (
      w.slash >= 11 &&
      !m.flash &&
      Math.abs(d) < r + 38 &&
      near < r + 23 &&
      (d * w.dir < 10 || !i.move)
    ) {
      if (!i.move) w.dir = -Math.sign(d) || 1;
      m.hp--;
      m.flash = 12;
      m.x = Math.max(20, Math.min(end - 20, m.x + w.dir * (m.boss ? 3 : 12)));
      if (!m.hp) w.score += m.boss ? 500 : 50;
      fx(m.hp ? "hit" : "poof", m.x, m.y + r);
    } else if (!w.immune && !m.flash && Math.abs(d) < r + 6 && near < r + 10) {
      w.hp--;
      w.immune = 78;
      w.vy = 3;
      w.vx = Math.sign(d) * 6;
      fx("hurt", w.x, w.y + 16);
    }
  }
  if (w.hp > 0 && ready(w) && Math.abs(w.x - end) < 24 && w.y < 44) {
    if (w.stage === 2) w.done = true;
    else Object.assign(w, create(w.stage + 1, 5, w.score));
    fx("portal", w.x, w.y);
  }
}
