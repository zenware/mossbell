import {
  profile,
  traveler,
  type Profile,
  random,
  loot,
  perk,
  power,
  add,
  maxHP,
  attack,
  xp,
  itemName,
  total,
} from "./profile.ts";
// Stage numbers 0–8 and job numbers 0–3 are part of the existing save format.
export const schools = [
  {
    town: "Ironward",
    theme: "Fortress city",
    hall: "Lion Barracks",
    teacher: "Captain Orla",
    door: 440,
    trail: 3,
    color: "#ff7157",
    line: "Plant your feet. Let them come close, then break their guard.",
  },
  {
    town: "Briarholt",
    theme: "Ancient forest",
    hall: "Yew Lodge",
    teacher: "Rowan",
    door: 580,
    trail: 2,
    color: "#8de478",
    line: "Watch the leaves. Loose your arrows before the wind turns.",
  },
  {
    town: "Tideglass",
    theme: "Rainy canals",
    hall: "Tidal Observatory",
    teacher: "Mira",
    door: 510,
    trail: 5,
    color: "#6aeaff",
    line: "What looks like a puddle may be a door. Let me show you.",
  },
  {
    town: "Saffron Reach",
    theme: "Desert bazaar",
    hall: "Veiled Lantern",
    teacher: "Kestrel",
    door: 690,
    trail: 4,
    color: "#ffc04a",
    line: "A footprint in sand lasts longer than a good ambush.",
  },
];
export const schoolStart = 9;
export const areas = [
  "Willowbell",
  "Honeyleaf Hill",
  "Whisper Woods",
  "Old Mill Road",
  "Rosewind Ridge",
  "Mushroom Hollow",
  "Crystal Mine",
  "Mooncap Keep",
  "Sky Ruins",
  ...schools.map((s) => s.town),
];
export const levels = [0, 1, 2, 3, 5, 7, 9, 12, 16, ...schools.map(() => 0)];
export const routes = [
  [1, 2, 3],
  [0, 2, 4],
  [0, 1, 5],
  [0, 5, 6],
  [1, 5, 7],
  [2, 3, 4, 6, 7],
  [3, 5, 8],
  [4, 5, 8],
  [6, 7],
  ...schools.map((s) => [0, s.trail]),
];
schools.forEach(({ trail }, i) => {
  routes[0].push(schoolStart + i);
  routes[trail].push(schoolStart + i);
});
export const beasts = [
  "Slime",
  "Puffcap",
  "Snail",
  "Bat",
  "Boar",
  "Spider",
  "Beetle",
  "Wisp",
  "Mimic",
  "Sprout",
  "Golem",
  "Shaman",
  "Cap King",
  "Sky Warden",
];
const packs = [
  [],
  [0, 2, 0, 9, 1, 2],
  [3, 9, 5, 0, 1, 3],
  [6, 4, 8, 2, 4, 6],
  [3, 7, 4, 6, 9, 7],
  [1, 5, 11, 0, 1, 11],
  [8, 10, 3, 5, 10, 8],
  [1, 11, 2, 6, 0, 12],
  [7, 3, 10, 11, 7, 13],
];
export const end = 1440;
export const merchant = 205,
  elder = 375;
export const heights = [
  [45, 82, 45, 58, 93, 40],
  [52, 91, 48, 68, 106, 54],
  [68, 110, 72, 40, 85, 120],
  [42, 78, 117, 66, 38, 80],
  [57, 105, 139, 93, 45, 78],
  [86, 45, 94, 60, 113, 70],
  [40, 86, 132, 98, 76, 42],
  [55, 97, 75, 38, 74, 120],
  [75, 123, 88, 133, 85, 44],
];
export function create(p = profile()) {
  const stage = p.stage,
    level = levels[stage];
  const ledges = [
    [0, end + 70, 0],
    ...(heights[stage] ?? []).map((h, i) => {
      const x = 155 + 182 * i + ((stage * i * 19) % 59);
      return [x, x + 118, h];
    }),
  ];
  const bells = ledges.slice(1).map(([a, b, y], i) => ({
    x: (a + b) / 2,
    y: y + 19,
    taken: !stage || !!(p.bells[stage] & (1 << i)),
  }));
  const mobs = (packs[stage] ?? []).map((kind, i) => {
    const boss = kind >= 12,
      life = (19 + level * 8) * (boss ? 9 : 1);
    const x = [262, 455, 650, 833, 1040, 1280][i];
    return {
      kind,
      home: x,
      x,
      y: 0,
      vy: 0,
      dx: 1,
      hp: life,
      life,
      boss,
      flash: 0,
      stun: 0,
      respawn: 0,
      t: 0,
    };
  });
  const clouds = level
    ? [
        [606, 756, 282],
        [815, 920, 328 + (stage % 3) * 10],
        [990, 1110, 298],
      ]
    : [];
  return {
    p,
    stage,
    inside: false,
    level,
    ledges,
    clouds,
    bells,
    mobs,
    x: 80,
    y: 0,
    vx: 0,
    vy: 0,
    dir: 1,
    hp: maxHP(p),
    energy: 100,
    ground: true,
    jumps: 1,
    coyote: 6,
    buffer: 0,
    immune: 0,
    drop: 0,
    t: 0,
    slash: 0,
    dash: 0,
    cool: [0, 0, 0, 0],
    shots: [] as {
      x: number;
      y: number;
      v: number;
      vy: number;
      dmg: number;
      hostile: boolean;
      pierce: boolean;
      ttl: number;
      hit: number[];
    }[],
    freeze: 0,
    rope: false,
  };
}
export type World = ReturnType<typeof create>;
type Mob = World["mobs"][number];
export type Input = {
  move: number;
  jump: boolean;
  attack: boolean;
  up?: boolean;
  down?: boolean;
  skill?: number;
  release?: boolean;
};
export type FX = (kind: string, x: number, y: number, text?: string) => void;
export function travel(w: World, n: number) {
  if (
    n !== 0 &&
    !routes[w.stage].includes(n) &&
    !(n >= 0 && n < areas.length && w.p.visited & (1 << n))
  )
    return;
  const p = w.p;
  p.stage = n;
  p.visited |= 1 << n;
  const hp = w.hp;
  Object.assign(w, create(p));
  if (w.level) w.hp = hp;
}
export const trainerX = 232;
export function school(w: World) {
  return schools[w.stage - schoolStart];
}
export function interaction(w: World) {
  const s = school(w);
  if (!s || w.y > 32) return "";
  if (!w.inside) return Math.abs(w.x - s.door) <= 54 ? "Enter" : "";
  if (w.x < 98) return "Exit";
  return Math.abs(w.x - trainerX) <= 66 ? "Train" : "";
}
export function door(w: World) {
  const action = interaction(w);
  if (action !== "Enter" && action !== "Exit") return;
  w.inside = action === "Enter";
  w.x = w.inside ? 60 : school(w).door;
  w.vx = w.vy = w.y = w.dash = w.slash = 0;
  w.ground = true;
  w.dir = 1;
  w.shots = [];
}
export function train(w: World) {
  if (interaction(w) !== "Train" || w.p.job === w.stage - schoolStart)
    return false;
  w.p.job = w.stage - schoolStart;
  w.p.skills.fill(0);
  w.cool.fill(0);
  w.hp = maxHP(w.p);
  w.energy = 100;
  w.shots = [];
  w.dash = w.vx = 0;
  return true;
}
export function gain(w: World, n: number, fx: FX) {
  if (xp(w.p, n)) {
    w.hp = maxHP(w.p);
    fx(
      "portal",
      w.x,
      w.y + 44,
      "Level " + w.p.level + "! Spend points in Build",
    );
  }
}
export function secret(w: World) {
  return (
    w.level > 0 &&
    w.y >= 298 &&
    w.y < 338 &&
    Math.abs(w.x - 1050) < 26 &&
    !(w.p.secrets & (1 << w.stage))
  );
}
export function quests(p: Profile) {
  return [
    {
      name: "A quiet road",
      goal: "Defeat 8 monsters",
      done: p.kills >= 8,
      prize: "Cloud boots · extra jump",
    },
    {
      name: "The lost chime",
      goal: "Find 12 bells",
      done: total(p) >= 12,
      prize: "Sun charm · double gold",
    },
    {
      name: "Two crowns",
      goal: "Defeat both bosses",
      done: p.bosses === 3,
      prize: "Royal weapon · life steal",
    },
  ];
}
export function claim(w: World, i: number, fx: FX) {
  const p = w.p;
  if (!quests(p)[i]?.done || p.quests & (1 << i) || p.bag.length >= 40) return;
  p.quests |= 1 << i;
  add(p, {
    slot: [2, 3, 0][i],
    tier: i === 2 ? 3 : 2,
    power: [4, 7, 18][i],
    perk: [0, 3, 1][i],
  });
  gain(w, [90, 160, 500][i], fx);
}
function hurt(w: World, dmg: number, x: number, fx: FX) {
  if (w.immune || !w.hp) return;
  w.hp = Math.max(0, w.hp - dmg);
  w.immune = 65;
  w.rope = false;
  w.vx = Math.sign(w.x - x) * 5;
  w.vy = 3;
  fx("hurt", w.x, w.y + 36, "−" + dmg);
}
function hit(w: World, m: Mob, d: number, fx: FX) {
  if (!m.hp || !w.hp) return;
  const p = w.p,
    crit = random(p) < 0.06 + 0.008 * p.stats[3] + 0.01 * power(p, 3);
  const amount = Math.ceil(
    d * (crit ? 1.8 : 1) * (m.kind === 2 && w.x < m.x ? 0.55 : 1),
  );
  m.hp = Math.max(0, m.hp - amount);
  m.flash = 6;
  if (perk(p, 1)) w.hp = Math.min(maxHP(p), w.hp + Math.ceil(amount * 0.06));
  fx("hit", m.x, m.y + 25, String(amount) + (crit ? "!" : ""));
  if (m.hp) return;
  m.respawn = m.boss ? 1800 : 540;
  p.kills++;
  if (m.boss) p.bosses |= 1 << (m.kind - 12);
  const coins = (w.level + 3) * (m.boss ? 10 : 1) * (perk(p, 3) ? 2 : 1);
  p.coins += coins;
  const reward = (12 + w.level * 5) * (m.boss ? 6 : 1);
  fx("poof", m.x, m.y + 49, "+" + reward + " XP  +" + coins + "g");
  if (m.boss || random(p) < 0.43) {
    const it = loot(p, w.level, m.boss);
    fx(
      "bell",
      m.x,
      m.y + 68,
      add(p, it) ? itemName(p.job, it) : "Bag full · drop sold",
    );
  }
  gain(w, reward, fx);
}
function cast(w: World, s: number, fx: FX) {
  const p = w.p,
    j = p.job,
    rank = p.skills[s - 1] ?? 0;
  const cost = [0, 12, 20, 35][s];
  if (j === traveler && s !== 0) return;
  if (w.cool[s] || w.energy < cost) return;
  w.cool[s] = [[24, 21, 28, 14, 24][j], 85 - rank * 4, 80, 150][s];
  w.energy -= cost;
  const targets = w.mobs
    .filter((m) => m.hp && Math.abs(m.y - w.y) < 60)
    .sort((a, b) => Math.abs(w.x - a.x) - Math.abs(w.x - b.x));
  const foe = targets[0];
  if (s === 1) {
    if (j === 2) w.x += w.dir * 90;
    else {
      w.dash = j === 0 ? 12 : 9;
      w.vx = (j === 1 ? -1 : 1) * w.dir * 8;
      w.vy = j === 1 ? 5 : 1;
    }
    w.immune = Math.max(w.immune, 18);
    w.rope = false;
    fx("jump", w.x, w.y);
    if (j !== 0) return;
  }
  if (foe && Math.abs(w.x - foe.x) < (j === 1 || j === 2 ? 235 : 70))
    w.dir = Math.sign(foe.x - w.x) || w.dir;
  const d =
    attack(p) *
    [1.15, 0.95, 1.25, 0.78, 1][j] *
    [1, 1.6, 2.2, 3][s] *
    (1 + rank * 0.12);
  w.slash = 12;
  fx(s === 3 ? "nova" : "slash", w.x, w.y + 16);
  if ((j === 1 || j === 2) && s !== 3) {
    const aim = foe
      ? Math.max(
          -1.8,
          Math.min(
            1.8,
            ((foe.y - w.y) * 6) / Math.max(20, Math.abs(w.x - foe.x)),
          ),
        )
      : 0;
    for (const a of j === 1 && s === 2 ? [-0.65, 0, 0.65] : [0])
      w.shots.push({
        x: w.x,
        y: w.y + 17,
        v: w.dir * 6,
        vy: aim + a,
        dmg: d * (j === 1 && s === 2 ? 0.6 : 1),
        hostile: false,
        pierce: j === 2 && s === 2,
        ttl: 44,
        hit: [],
      });
    return;
  }
  if (j === 3 && s === 2 && foe && Math.abs(w.x - foe.x) < 150) {
    w.x = foe.x + 12;
    w.dir = -1;
    w.immune = 20;
  }
  for (const m of w.mobs) {
    const dx = (m.x - w.x) * w.dir;
    if (!m.hp || m.y < 0 || Math.abs(w.y - m.y) > (s === 3 ? 120 : 55))
      continue;
    if (
      s === 3
        ? Math.abs(dx) < (j === 1 ? 200 : 137)
        : dx >= -15 && dx < (s ? 98 : j === 0 ? 62 : 48)
    ) {
      if ((j === 0 && s === 2) || (j === 2 && s === 3))
        m.stun = m.boss ? 20 : 75;
      hit(w, m, d, fx);
      w.freeze = 2;
    }
  }
}
function enemy(w: World, m: Mob, fx: FX) {
  if (!m.hp) {
    if (!--m.respawn)
      Object.assign(m, {
        x: m.home,
        hp: m.life,
        y: 0,
        vy: 0,
        t: 0,
        stun: 0,
        flash: 0,
      });
    return;
  }
  if (m.flash) m.flash--;
  if (m.stun) {
    m.stun--;
    return;
  }
  const d = w.x - m.x,
    k = m.kind,
    dir = Math.sign(d) || 1,
    t = ++m.t,
    cycle = t % 120;
  const dmg = 5 + Math.round(w.level * 1.7) + (m.boss ? 8 : 0);
  const fire = (v: number, vy: number) =>
    w.shots.push({
      x: m.x,
      y: m.y + 16,
      v,
      vy,
      hostile: true,
      dmg,
      pierce: false,
      ttl: 105,
      hit: [],
    });
  if (Math.abs(d) < 220) {
    switch (k) {
      case 0:
      case 12:
        if (!m.y && t % 60 === 0) m.vy = m.boss ? 4.8 : 2.9;
        if (m.y) m.x += dir * 1.3;
        if (m.boss && cycle === 0) {
          fire(-2, 0);
          fire(2, 0);
        }
        break;
      case 1:
        if (!cycle) for (const v of [-1, 0, 1]) fire(v, 1);
        break;
      case 2:
        m.x += dir * 0.36;
        break;
      case 3:
        m.y = 38 + 30 * Math.sin(t * 0.065);
        m.x += dir * 1.25;
        break;
      case 4:
        if (cycle === 69) m.dx = dir;
        if (cycle >= 70 && cycle < 99) m.x += m.dx * 4;
        break;
      case 5:
        m.y = Math.max(0, 90 - Math.max(0, cycle - 30) * 3);
        break;
      case 6:
        m.x = m.home + Math.sin(t * 0.04) * 82;
        break;
      case 7:
      case 13:
        m.y = 40 + Math.sin(t * 0.06) * 23;
        if (t % (m.boss ? 52 : 105) === 0) {
          fire(2 * dir, ((w.y - m.y) * 2) / Math.max(30, Math.abs(d)));
          if (m.boss) {
            fire(dir * 2, 1);
            fire(dir * 2, -1);
          }
        }
        break;
      case 8:
        if (Math.abs(d) < 73) {
          if (!m.y && t % 42 === 0) m.vy = 3;
          m.x += dir * 1.7;
        }
        break;
      case 9:
        m.y = cycle < 60 ? -22 : 0;
        if (cycle === 60) m.x = w.x;
        break;
      case 10:
        m.x += dir * 0.52;
        if (cycle === 80) {
          fire(3, 0);
          fire(-3, 0);
        }
        break;
      case 11:
        if (!cycle)
          for (const a of w.mobs)
            if (a.hp && Math.abs(a.x - m.x) < 155)
              a.hp = Math.min(a.life, a.hp + 14);
        break;
    }
  }
  if (m.y < 0 && Math.abs(d) >= 220) m.y = 0;
  if (k === 0 || k === 8 || k === 12) {
    m.y = Math.max(0, m.y + m.vy);
    m.vy = Math.max(-6, m.vy - 0.21);
  }
  m.x = Math.min(end - 10, Math.max(150, m.x));
  if (
    m.y >= 0 &&
    !m.flash &&
    Math.abs(m.x - w.x) < (m.boss ? 31 : 18) &&
    Math.abs(w.y - m.y) < (m.boss ? 37 : 24)
  )
    hurt(w, dmg, m.x, fx);
}
export function step(w: World, i: Input, fx: FX = () => {}) {
  if (!w.hp) return;
  const p = w.p;
  w.t++;
  w.energy = Math.min(100, w.energy + 0.32);
  if (w.immune) w.immune--;
  if (w.slash) w.slash--;
  if (w.drop) w.drop--;
  w.cool.forEach((n, k) => {
    if (n) w.cool[k]--;
  });
  const ladder = w.ledges
    .slice(1)
    .find(([x, , h]) => Math.abs(w.x - x - 14) < 12 && w.y <= h + 2);
  if (ladder && i.up) w.rope = true;
  if (!ladder || i.move || i.jump) w.rope = false;
  if (i.move && !w.dash) w.dir = i.move;
  if (i.jump && i.down && w.ground && w.y) {
    w.drop = 10;
    w.coyote = w.buffer = 0;
  } else if (i.jump) w.buffer = 7;
  if (w.buffer && (w.coyote || w.jumps)) {
    if (!w.coyote) w.jumps--;
    w.vy = 6.15;
    w.buffer = w.coyote = 0;
    fx("jump", w.x, w.y);
  }
  if (i.release && w.vy > 4.25) w.vy = 4.25;
  if (w.buffer) w.buffer--;
  if (w.coyote) w.coyote--;
  const speed =
    2.4 +
    Math.min(1.3, p.stats[2] * 0.025 + power(p, 2) * 0.04) +
    (perk(p, 2) ? 0.4 : 0);
  if (w.dash) w.dash--;
  else w.vx += (i.move * speed - w.vx) * (w.ground ? 0.46 : 0.26);
  w.x += w.vx;
  w.ground = false;
  if (w.rope && ladder) {
    w.vx = w.vy = 0;
    w.y = Math.min(ladder[2], Math.max(0, w.y + (i.up ? 2 : i.down ? -2 : 0)));
    if (!w.y || w.y === ladder[2]) w.rope = false;
  }
  if (!w.rope) {
    w.vy = Math.max(-8, w.vy - 0.21);
    for (const [l, r, y] of [...w.ledges, ...w.clouds]) {
      if (
        w.x >= l - 4 &&
        w.x <= r + 4 &&
        (!y || !w.drop) &&
        w.vy <= 0 &&
        w.y >= y &&
        w.y + w.vy <= y
      ) {
        w.vy = 0;
        w.y = y;
        w.ground = true;
        w.coyote = 6;
        w.jumps = perk(p, 0) ? 2 : 1;
      }
    }
    w.y += w.vy;
  }
  if (i.skill) cast(w, i.skill, fx);
  else if (i.attack) cast(w, 0, fx);
  w.x = Math.max(
    20,
    Math.min(w.inside ? 340 : school(w) ? 940 : end + 32, w.x),
  );
  w.bells.forEach((b, k) => {
    if (!b.taken && Math.abs(b.x - w.x) < 20 && Math.abs(b.y - w.y - 15) < 24) {
      b.taken = true;
      p.bells[w.stage] |= 1 << k;
      p.coins += 5;
      w.hp = Math.min(maxHP(p), w.hp + 22);
      fx("bell", b.x, b.y, "+5g");
      gain(w, 12 + w.level * 2, fx);
    }
  });
  if (secret(w)) {
    p.secrets |= 1 << w.stage;
    p.coins += 75;
    const it = loot(p, w.level + 5, true);
    fx(
      "portal",
      w.x,
      w.y + 32,
      add(p, it) ? "Hidden cache · " + itemName(p.job, it) : "Cache sold",
    );
    gain(w, 100, fx);
  }
  for (const m of w.mobs) enemy(w, m, fx);
  w.shots = w.shots.filter((b) => {
    b.x += b.v;
    b.y += b.vy;
    if (b.hostile) {
      if (Math.abs(w.x - b.x) < 14 && Math.abs(w.y + 18 - b.y) < 21) {
        hurt(w, b.dmg, b.x, fx);
        return false;
      }
    } else
      for (const m of w.mobs) {
        if (
          m.hp &&
          m.y >= 0 &&
          !b.hit.includes(m.home) &&
          Math.abs(m.x - b.x) < 18 &&
          Math.abs(m.y + 14 - b.y) < (m.boss ? 32 : 19)
        ) {
          hit(w, m, b.dmg, fx);
          b.hit.push(m.home);
          if (!b.pierce) return false;
        }
      }
    return --b.ttl > 0;
  });
}
