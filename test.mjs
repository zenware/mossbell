import test from "node:test";
import assert from "node:assert/strict";
import { create, step, ready, count, end } from "./src/world.ts";
const idle = { jump: false, attack: false, move: 0 };
test("third jump is blocked until landing", () => {
  const w = create();
  for (let i = 0; i < 2; i++) {
    step(w, { ...idle, jump: true });
    assert.ok(w.vy > 5);
    for (let j = 0; j < 16; j++) step(w, idle);
  }
  const vy = w.vy;
  step(w, { ...idle, jump: true });
  assert.ok(w.vy < vy);
  for (let j = 0; j < 90; j++) step(w, idle);
  assert.equal(w.y, 0);
  assert.ok(w.extra);
});
test("gate requires bells and the final guardian", () => {
  const w = create(2);
  w.x = end;
  step(w, idle);
  assert.ok(!w.done);
  w.bells.forEach((b) => (b.taken = true));
  step(w, idle);
  assert.ok(!w.done);
  w.mobs[5].hp = 0;
  step(w, idle);
  assert.ok(w.done);
});
test("complete all maps with ordinary inputs, replay identically", () => {
  const w = create(),
    replay = create();
  let bells = 0;
  for (let j = 0; j < 3500 && !w.done && w.hp; j++) {
    const b = w.bells.find((b) => !b.taken);
    const target = b?.x ?? (ready(w) ? end : w.mobs[5].x - 29);
    const move = Math.abs(target - w.x) > 4 ? Math.sign(target - w.x) : 0;
    const jump =
      !!b &&
      ((w.ground && Math.abs(target - w.x) < 104 && w.y + 30 < b.y) ||
        (!w.ground && w.extra && w.vy < 0 && b.y > w.y + 28));
    const input = { move, jump, attack: true };
    step(w, input, (k) => {
      if (k === "bell") bells++;
    });
    step(replay, input);
  }
  assert.equal(count(w), 6);
  assert.equal(bells, 18);
  assert.ok(w.done);
  assert.deepEqual(replay, w);
});
