// Run the production simulation without a DOM or wall clock. One step = 1/60 s.
import {
  profile,
  points,
  usable,
  equip,
  sell,
  jobs,
  maxHP,
} from "./src/profile.ts";
import {
  create,
  step,
  atGate,
  travel,
  gates,
  door,
  train,
  schools,
  trainerX,
  pickup,
  fletch,
  rescue,
  drink,
} from "./src/world.ts";
import assert from "node:assert/strict";
function play(job, mode = "equipped", seed = 51) {
  const p = profile("Pace");
  p.seed = seed;
  const w = create(p);
  let deaths = 0,
    used = 0,
    dir = 1,
    frames = 0,
    trained = 0;
  // Each bot walks to its hall, then hunts up one escalating branch.
  const east = [0, 1, 14, 2, 10, 15, 16];
  const west = [0, 23, 22, 21, 9, 3, 20];
  const itinerary = [
    [...west, 31, 32, 33],
    [...east, 26, 27, 8],
    [...east, 5, 11, 17, 18, 28, 29, 30],
    [...west, 19, 12, 4, 18, 28, 29, 30],
  ][job];
  const path = itinerary.map((id, i) => [
    id,
    i === 1
      ? 3
      : i === 2
        ? 4
        : i === itinerary.length - 4
          ? 7
          : i === itinerary.length - 3
            ? 11
            : i === itinerary.length - 2
              ? 15
              : i === itinerary.length - 1
                ? 20
                : 1,
  ]);
  while (p.level < 20 && frames < 60 * 60 * 90) {
    frames++;
    if (w.freeze) {
      w.freeze--;
      continue;
    }
    if (!w.hp) {
      rescue(w);
      deaths++;
      continue;
    }
    if (mode === "supplied") {
      if (!w.level && !w.inside && p.potions < 60) {
        const count = Math.min(60 - p.potions, Math.floor(p.coins / 8));
        p.coins -= count * 8;
        p.potions += count;
      }
      if ((!p.boostedKills || w.hp <= maxHP(p) * 0.6) && drink(w)) used++;
    }
    if (points(p, false)) {
      if (mode === "generalist") {
        p.stats[0]++;
        p.stats[5]++;
      } else p.stats[[0, 4, 5, 4][p.job] ?? 4] += 2;
      p.stats[1]++;
      if (p.job !== 4) p.skills[p.skills[1] < 10 ? 1 : 2]++;
    }
    const index = path.findIndex(([id]) => w.stage === id);
    const goal = path[index][1],
      dest = path[index + 1]?.[0];
    let target;
    if (w.stage === job + 9 && (p.job === 4 || w.inside)) {
      target = w.inside ? (p.job === 4 ? trainerX : 60) : schools[job].door;
      if (Math.abs(target - w.x) < 8 && w.ground) {
        if (w.inside && p.job === 4) {
          assert.ok(train(w));
          trained = frames;
        } else door(w);
        continue;
      }
    } else if (p.level >= goal) {
      if (atGate(w)?.to === dest) {
        travel(w, dest);
        dir = 1;
        continue;
      }
      target = gates[w.stage].find((g) => g.to === dest).x;
    } else {
      if (w.x > 1330) dir = -1;
      if (w.x < 150) dir = 1;
      target = dir > 0 ? 1360 : 120;
    }
    if (p.job === 1 && p.arrows < 10)
      fletch(
        p,
        p.materials.findIndex((n) => n > 0),
      );
    const range = [50, 190, 190, 40, 40][p.job];
    const foe = w.mobs.find(
      (m) => m.hp && m.y >= 0 && m.y < 46 && Math.abs(m.x - w.x) < range,
    );
    const skill = foe && p.job !== 4 && !w.cool[2] && w.energy >= 20 ? 2 : 0;
    step(w, {
      jump: false,
      move: foe ? 0 : Math.sign(target - w.x),
      attack: p.job !== 1 || !!foe,
      skill,
    });
    if (frames % 10 === 0 && pickup(w)) {
      for (let i = p.bag.length - 1; i >= 0; i--) {
        if (p.gear.includes(i)) continue;
        const it = p.bag[i],
          old = p.bag[p.gear[it.slot]];
        if (
          mode !== "generalist" &&
          usable(p, it) &&
          (!old || it.power > old.power || (it.perk === 1 && old.perk !== 1))
        )
          equip(p, i);
        else if (p.bag.length > 30) sell(p, i);
      }
      w.hp = Math.min(w.hp, maxHP(p));
    }
  }
  return {
    job: jobs[job],
    minutes: +(frames / 3600).toFixed(2),
    level: p.level,
    kills: p.kills,
    deaths,
    used,
    trainingSeconds: Math.round(trained / 60),
  };
}
const compare = process.argv.includes("--compare");
const ids = process.argv
  .slice(2)
  .filter((arg) => arg !== "--compare")
  .map(Number);
for (const job of ids.length ? ids : [0, 1, 2, 3]) {
  let previous = Infinity;
  for (const mode of compare
    ? ["generalist", "equipped", "supplied"]
    : ["equipped"]) {
    const result = play(job, mode);
    console.log({ mode, ...result });
    assert.equal(result.level, 20);
    if (mode === "equipped")
      assert.ok(result.minutes >= 30 && result.minutes <= 60);
    if (mode === "supplied") assert.ok(result.used > 3);
    assert.ok(
      result.minutes < previous * 0.95,
      mode + " should save at least 5%",
    );
    previous = result.minutes;
    assert.ok(result.trainingSeconds > 0);
  }
}
