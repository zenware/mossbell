import { areas, create, step, count, bossAlive, ready, end } from "./world.ts";
import { draw, particles, resize } from "./art.ts";
import { enable, chime, music, unlock } from "./sound.ts";
const el = (id: string) => document.getElementById(id)!;
const dialog = document.querySelector("dialog")!;
let w = create(),
  sound = true,
  started = false,
  jump = false,
  tap = false,
  previous = performance.now(),
  lag = 0;
let best = 0;
try {
  best = Number(localStorage.getItem("mossbell.best")) || 0;
} catch {}
function effect(kind: string, x: number, y: number) {
  if (sound) chime(kind);
  if (kind === "portal") particles.length = 0;
  for (let i = 0; i < (kind === "slash" ? 0 : kind === "jump" ? 4 : 16); i++)
    particles.push({
      x,
      y,
      vx: Math.random() * 4 - 2,
      vy: Math.random() * 3,
      n: 24,
      color:
        kind === "hurt" ? "#ff5555" : kind === "bell" ? "#ffdb39" : "#fff9cc",
    });
}
const held = new Map<string, string>();
function refresh() {
  for (const b of document.querySelectorAll<HTMLButtonElement>("footer button"))
    b.classList.toggle("down", [...held.values()].includes(b.id));
}
function release(key: string) {
  held.delete(key);
  refresh();
}
function clear() {
  held.clear();
  jump = tap = false;
  refresh();
}
function press(key: string, id: string) {
  if (dialog.open) return;
  if (!started) {
    started = true;
    if (sound) sound = enable(true);
  }
  held.set(key, id);
  refresh();
  if (id === "jump") jump = true;
  if (id === "attack") tap = true;
}
for (const b of document.querySelectorAll<HTMLButtonElement>("footer button")) {
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    press(String(e.pointerId), b.id);
  };
  b.onlostpointercapture =
    b.onpointerup =
    b.onpointercancel =
      (e) => release(String(e.pointerId));
  b.onpointermove = (e) => {
    const k = String(e.pointerId),
      old = held.get(k),
      to = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest("button")?.id;
    if (
      (old === "left" || old === "right") &&
      (to === "left" || to === "right") &&
      to !== old
    )
      press(k, to);
  };
}
const keys: Record<string, string> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  Space: "jump",
  ArrowUp: "jump",
  KeyW: "jump",
  KeyX: "attack",
  KeyJ: "attack",
};
window.onkeydown = (e) => {
  if ((e.code === "Escape" || e.code === "KeyP") && !e.repeat) {
    e.preventDefault();
    if (!dialog.open) pause();
    else if (!w.done && w.hp) resume();
    return;
  }
  if (keys[e.code] && !dialog.open) {
    e.preventDefault();
    if (!e.repeat) press(e.code, keys[e.code]);
  }
};
window.addEventListener(
  "touchend",
  () => {
    if (sound && started && !dialog.open) unlock();
  },
  { passive: true },
);
window.onkeyup = (e) => release(e.code);
window.oncontextmenu = (e) => e.preventDefault();
window.onblur = clear;
document.onvisibilitychange = () => {
  if (document.hidden && started && !dialog.open) pause();
};
el("audio").onclick = () => {
  started = true;
  sound = enable(!sound);
  hud();
};
function pause() {
  clear();
  enable(false);
  best = Math.max(best, w.score);
  try {
    localStorage.setItem("mossbell.best", String(best));
  } catch {}
  el("score").textContent = "SCORE " + w.score + "   /   BEST " + best;
  document.querySelector("h1")!.textContent = w.done
    ? "Bells restored!"
    : !w.hp
      ? "Out of hearts"
      : "Mossbell";
  document.querySelector("p")!.textContent = w.done
    ? "All eighteen bells are ringing. The valley is awake again."
    : !w.hp
      ? "Pick up bells to heal. Hold the sword button to keep swinging."
      : "Collect six bells per area and enter the gate on the right. Defeat the crowned slime in the keep. Tap jump twice to double jump. Hold the sword to attack. Keyboard controls are A/D, Space, X and P.";
  el("resume").hidden = w.done || !w.hp;
  dialog.showModal();
}
function resume() {
  dialog.close();
  clear();
  lag = 0;
  previous = performance.now();
  if (sound && started) enable(true);
}
dialog.oncancel = (e) => e.preventDefault();
el("resume").onclick = resume;
el("pause").onclick = pause;
el("restart").onclick = () => {
  w = create();
  particles.length = 0;
  started = true;
  resume();
};
let last = "";
function hud() {
  const n = count(w);
  const pending = w.bells.find((b) => !b.taken);
  const goal = pending?.x ?? (bossAlive(w) ? w.mobs[5].x : end);
  const arrow = goal < w.x ? "← " : " →";
  const msg = ready(w)
    ? "Enter the gate " + arrow
    : n === 6
      ? "Defeat the crowned slime " + arrow
      : w.t < 280 && w.stage === 0
        ? matchMedia("(pointer: coarse)").matches
          ? "Collect 6 bells • Tap ↑ twice to jump higher"
          : "A / D to move   •   Space twice to jump   •   X to attack"
        : "Bell " + (n + 1) + " of 6 " + arrow;
  const key = [w.stage, w.hp, n, msg, sound].join();
  if (last === key) return;
  last = key;
  el("hp").textContent = "♥".repeat(w.hp) + "♡".repeat(5 - w.hp);
  el("bells").textContent = n + "/6";
  el("area").innerHTML =
    "<small>TRAIL  0" + (w.stage + 1) + "</small>" + areas[w.stage];
  el("hint").textContent = msg;
  el("mute").style.display = sound ? "none" : "";
}
function frame(now: number) {
  lag += Math.min(100, Math.max(0, now - previous));
  previous = now;
  if (!dialog.open) {
    if (started) {
      while (lag >= 1000 / 60) {
        const down = [...held.values()];
        step(
          w,
          {
            move:
              Number(down.includes("right")) - Number(down.includes("left")),
            jump,
            attack: tap || down.includes("attack"),
          },
          effect,
        );
        jump = tap = false;
        lag -= 1000 / 60;
        for (let j = particles.length - 1; j >= 0; j--) {
          const p = particles[j];
          p.x += p.vx;
          p.y += p.vy;
          p.vy -= 0.14;
          if (--p.n <= 0) particles.splice(j, 1);
        }
        if (!w.hp || w.done) {
          pause();
          break;
        }
      }
      if (sound) music(w.stage);
    } else lag = 0;
    draw(w);
    hud();
  } else lag = 0;
  requestAnimationFrame(frame);
}
window.onresize = () => {
  resize();
  draw(w);
};
resize();
requestAnimationFrame(frame);
