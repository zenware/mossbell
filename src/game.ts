import {
  weaving,
  artisan,
  kitVisit,
  localRecipes,
  advanceWeaving,
  craft,
  craftBlock,
  result,
  setText,
} from "./workshop.ts";
import {
  guideGoal,
  customs,
  errands,
  observations,
  materials,
  relay,
  harvest,
} from "./lore.ts";
import { brush } from "./brush.ts";
import { emblem } from "./costume.ts";
import { illustrate } from "./creatures.ts";
import { layout } from "./layout.ts";
import { pattern, rewards } from "./wardrobe.ts";
import {
  basement,
  summitDeck,
  marked,
  circuit,
  branches,
  edges,
  isTownStage,
} from "./regions.ts";
import {
  basementLock,
  specialize,
  atShortcut,
  takeShortcut,
  technique,
  arrowCost,
  advanceRelay,
  refer,
  deliver,
  eat,
  eatSpecial,
  fletch,
  schools,
  areas,
  gates,
  atGate,
  atCart,
  fare,
  ride,
  rescue,
  pickup,
  drink,
  drinkMana,
  nearby,
  schoolStart,
  school,
  interaction,
  door,
  train,
  levels,
  beasts,
  packs,
  towns,
  residents,
  parcel,
  inspectPost,
  contact,
  contract,
  tower,
  summit,
  ring,
  claim,
  bossStatus,
  create,
  step,
  travel,
  type FX,
} from "./world.ts";
import {
  profile,
  specializations,
  specialty,
  collections,
  equippedPieces,
  traveler,
  parse,
  type Profile,
  type Item,
  colors,
  scarves,
  species,
  jobs,
  skills,
  stats,
  stat,
  arms,
  heldArm,
  armor,
  slots,
  hues,
  itemName,
  itemStory,
  effect,
  sell,
  value,
  add,
  maxHP,
  manaPerSecond,
  attack,
  need,
  points,
  transfer,
  equip,
  usable,
  requirement,
  statHints,
  trainingLevel,
  classSet,
  fullKit,
  trialGoal,
  kitSize,
  veteran,
  stock,
  validateItem,
} from "./profile.ts";
import {
  presentation,
  materialIcon,
  draw,
  resize,
  particles,
  floats,
  rings,
  portrait,
} from "./art.ts";
import { enable, music, chime, unlock } from "./sound.ts";
import { clampStick, stickDirection, type StickDirection } from "./touch.ts";
const el = (id: string) => document.getElementById(id)!;
const main = document.querySelector("main")!;
const saves = [0, 1, 2].map((i) => "mossbell.v2." + i);
const held = new Map<string, string>();
let w = create(),
  p = w.p,
  slot = -1,
  screen = "Home",
  draft = profile(),
  sound = true,
  perf = false,
  delay = 0,
  last = performance.now(),
  lag = 0,
  frames = 0,
  sample = last,
  simTime = 0,
  renderTime = 0;
let jump = false,
  release = false,
  tap = false,
  skill = 0,
  auto = false,
  mirror = false,
  storageOK = true;
const coarsePointer =
  matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
let touchMode: "stick" | "buttons" = coarsePointer ? "stick" : "buttons";
try {
  const savedTouch = localStorage.getItem("mossbell.touch");
  if (savedTouch === "stick" || savedTouch === "buttons")
    touchMode = savedTouch;
} catch {}
let stick: {
  key: string;
  originX: number;
  originY: number;
  radius: number;
  dir: StickDirection;
} | null = null;
let bannerTicks = 0,
  lastPlace = "",
  bossKey = "";
type Particle = (typeof particles)[number];
type FloatLabel = (typeof floats)[number];
type Ring = (typeof rings)[number];
const particlePool: Particle[] = Array.from({ length: 512 }, () => ({
  x: 0,
  y: 0,
  vx: 0,
  vy: 0,
  n: 0,
  color: "",
}));
const floatPool: FloatLabel[] = Array.from({ length: 64 }, () => ({
  x: 0,
  y: 0,
  text: "",
  dir: 0,
  force: 1,
  color: "#fff3c9",
  n: 0,
}));
const ringPool: Ring[] = Array.from({ length: 8 }, () => ({
  x: 0,
  y: 0,
  r: 0,
  job: 0,
}));
let poolWarned = false;
// A bank transfer and its character update commit in one localStorage write.
// Keep old slots untouched for migration. Reject stale writers from other tabs.
try {
  const setting = localStorage.getItem("mossbell.reduced");
  if (setting !== null) presentation.reduced = setting === "true";
} catch {}
const bookKey = "mossbell.book.1";
let snapshot: string | null = null;
let book: { slots: (string | null)[]; bank: Item[] } = {
  slots: [null, null, null],
  bank: [],
};
function loadBook() {
  try {
    snapshot = localStorage.getItem(bookKey);
    if (snapshot === null)
      book = { slots: saves.map((k) => localStorage.getItem(k)), bank: [] };
    else {
      const data = JSON.parse(snapshot);
      if (
        !Array.isArray(data.slots) ||
        data.slots.length !== 3 ||
        !Array.isArray(data.bank) ||
        data.bank.length > 60
      )
        throw Error();
      book = { slots: data.slots, bank: data.bank.map(validateItem) };
    }
    storageOK = true;
  } catch {
    storageOK = false;
  }
}
function read(i: number): Profile | null {
  try {
    const raw = book.slots[i];
    return raw ? parse(raw) : null;
  } catch {
    // An unreadable slot must not disable saves in the other slots.
    return null;
  }
}
function write(raw: string | null, bank = book.bank) {
  if (slot < 0 || !storageOK) return false;
  try {
    if (localStorage.getItem(bookKey) !== snapshot) throw Error();
    const slots = book.slots.slice();
    slots[slot] = raw;
    const next = JSON.stringify({ slots, bank });
    localStorage.setItem(bookKey, next);
    snapshot = next;
    book = { slots, bank };
    return true;
  } catch {
    storageOK = false;
    toast("Save changed or unavailable · export before reloading");
    return false;
  }
}
function save() {
  if (slot < 0) return false;
  p.mana = Math.floor(w.energy);
  p.health = w.hp || Math.ceil(maxHP(p) * 0.35);
  return write(JSON.stringify(p));
}
function toast(s: string) {
  el("toast").textContent = s;
  delay = 170;
}
function poolExhausted() {
  if (poolWarned) return;
  poolWarned = true;
  console.warn(
    "Mossbell effect pool exhausted; allocating beyond its capacity",
  );
}
function spawnParticle(
  x: number,
  y: number,
  vx: number,
  vy: number,
  n: number,
  color: string,
) {
  const a = particlePool.pop();
  if (!a) {
    poolExhausted();
    particles.push({ x, y, vx, vy, n, color });
    return;
  }
  a.x = x;
  a.y = y;
  a.vx = vx;
  a.vy = vy;
  a.n = n;
  a.color = color;
  particles.push(a);
}
function spawnFloat(
  text: string,
  x: number,
  y: number,
  dir: number,
  force: number,
  color: string,
) {
  const a = floatPool.pop();
  if (!a) {
    poolExhausted();
    floats.push({ text, x, y, dir, force, color, n: 48 });
    return;
  }
  a.text = text;
  a.x = x;
  a.y = y;
  a.dir = dir;
  a.force = force;
  a.color = color;
  a.n = 48;
  floats.push(a);
}
function spawnRing(x: number, y: number, job: number) {
  const a = ringPool.pop();
  if (!a) {
    poolExhausted();
    rings.push({ x, y, r: 0, job });
    return;
  }
  a.x = x;
  a.y = y;
  a.r = 0;
  a.job = job;
  rings.push(a);
}
const fx: FX = (k, x, y, text, dir = 0, force = 1) => {
  if (k === "land") {
    if (sound && force >= 6) chime("land");
    if (!presentation.reduced)
      for (const side of [-1, 1])
        for (let j = 0; j < 5; j++)
          spawnParticle(
            x + side * 7,
            y,
            side * (0.5 + j * 0.46),
            Math.random() * 1.25,
            10 + j,
            "#ffe8be",
          );
    return;
  }
  if (k === "empty" && text) {
    toast(text);
    return;
  }
  if (sound) chime(k === "nova" ? "slash" : k, heldArm(p), force);
  if (text) {
    if (text.length > 12) toast(text);
    else
      spawnFloat(
        text,
        x,
        y,
        dir,
        force,
        k === "hurt"
          ? "#ff9d85"
          : k === "hit"
            ? text.includes("!") || force === 4
              ? "#ffdb43"
              : "#fff6d0"
            : "#ffda67",
      );
  }
  if (k === "nova") spawnRing(x, y, w.stage === tower ? 4 : p.job);
  for (
    let i = 0;
    i < (presentation.reduced ? 2 : k === "slash" ? 2 : k === "jump" ? 5 : 13);
    i++
  )
    spawnParticle(
      x,
      y,
      dir * force * 0.52 + Math.random() * 4 - 2,
      Math.random() * 3,
      24,
      k === "hurt" ? "#ff5555" : k === "bell" ? "#ffdb39" : "#fff9cc",
    );
};
function clean() {
  held.clear();
  padContacts.clear();
  endStick();
  jump = release = tap = false;
  skill = 0;
  document.querySelectorAll(".held").forEach((b) => b.classList.remove("held"));
}
function resetFX() {
  for (const a of particles) particlePool.push(a);
  for (const a of floats) floatPool.push(a);
  for (const a of rings) ringPool.push(a);
  particles.length = floats.length = rings.length = 0;
  el("toast").textContent = "";
  el("banner").classList.remove("show");
  bannerTicks = 0;
  lastPlace = "";
  bossKey = "";
  el("bossbar").hidden = true;
  delay = 0;
}
function start(i: number, a: Profile) {
  slot = i;
  p = a;
  w = create(p);
  resetFX();
  draw(w);
  close();
  if (!w.stage && !p.kills && p.contracts[0] < 0) {
    toast("Meet Pipkin and Mayor Alder →");
    delay = 100;
  }
}
function arrive() {
  resetFX();
  draw(w);
  close();
}
function close() {
  clean();
  screen = "";
  el("shade").hidden = true;
  el("hud").hidden = false;
  main.replaceChildren();
  if (sound) sound = enable(true);
  save();
  lag = 0;
  last = performance.now();
  hud();
}
const actions: (() => void)[] = [];
function button(label: string, run: () => void, cls = "", disabled = false) {
  return (
    '<button class="' +
    cls +
    '" data-id="' +
    (actions.push(run) - 1) +
    '" ' +
    (disabled ? "disabled" : "") +
    ">" +
    label +
    "</button>"
  );
}
main.onclick = (e) => {
  const b = (e.target as HTMLElement).closest<HTMLButtonElement>(
    "button[data-id]",
  );
  if (b && !b.disabled) actions[Number(b.dataset.id)]();
};
function row(s: string) {
  return '<div class="row">' + s + "</div>";
}
const artItems: Item[] = [];
function gearIcon(it: Item) {
  artItems.push(it);
  return '<canvas class="gear-icon" aria-hidden="true" width="112" height="112"></canvas>';
}
function tile(s: string) {
  return '<div class="tile">' + s + "</div>";
}
function grid(s: string) {
  return '<div class="grid">' + s + "</div>";
}
function portraits(items: (Profile | null)[]) {
  for (const node of document.querySelectorAll<HTMLElement>("[data-cat]")) {
    const a = items[Number(node.dataset.cat)];
    if (a) node.replaceChildren(portrait(a));
  }
}
let offlineStatus = "";
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .catch(() => console.warn("Mossbell offline setup unavailable"));
  navigator.serviceWorker.ready
    .then(async (registration) => {
      const entry = new URL("index.html", registration.scope).href;
      if (!(await caches.match(entry))) return;
      offlineStatus = "Ready for offline play";
      const status = document.getElementById("offline");
      if (status) status.textContent = offlineStatus;
    })
    .catch(() => console.warn("Mossbell offline setup unavailable"));
}
function home() {
  loadBook();
  const items = saves.map((_, i) => read(i));
  let html =
    '<h1>Mossbell</h1><div class="kicker">The Bellkeeper’s Trail</div><div class="slots">';
  items.forEach((a, i) => {
    if (!a && book.slots[i] !== null) {
      html += button(
        "Slot " + (i + 1) + " · Unreadable save",
        () => {},
        "tile",
        true,
      );
      return;
    }
    html += button(
      '<div data-cat="' +
        i +
        '">' +
        (a ? "" : "<b>＋</b>") +
        "</div><span>" +
        (a
          ? "<b>" +
            a.name +
            "</b><small>Lv " +
            a.level +
            " " +
            jobs[a.job] +
            " · " +
            areas[a.stage] +
            "</small>"
          : "<b>New character</b><small>Slot 0" + (i + 1) + "</small>") +
        "</span>›",
      () => {
        if (a) start(i, a);
        else {
          slot = -1;
          editing = i;
          draft = profile(["Pip", "Maple", "Juniper"][i]);
          draft.seed = 1 + Math.floor(Math.random() * 2147483646);
          show("Create");
        }
      },
      "tile",
    );
  });
  html +=
    "</div>" +
    button(
      "Import save",
      () => el("file").click(),
      "",
      book.slots.every((s) => s !== null),
    );
  return (
    html +
    '<small style="margin-top:10px">' +
    (!storageOK
      ? "Storage unavailable or unreadable. Export before closing."
      : book.slots.every((s) => s !== null)
        ? "All slots full · manage in Menu"
        : "Saved on this device · v0.16") +
    '</small><small id="offline">' +
    offlineStatus +
    "</small>"
  );
}
let editing = 0;
function creation() {
  function swatches(list: string[], field: "fur" | "scarf") {
    return (
      "<section>" +
      list
        .map((color, i) =>
          button(
            "",
            () => {
              draft[field] = i;
              show("Create");
            },
            "swatch" + (i === draft[field] ? " on" : ""),
          ).replace(
            "data-id",
            'aria-label="' +
              field +
              " " +
              (i + 1) +
              '" style="background:' +
              color +
              '" data-id',
          ),
        )
        .join("") +
      "</section>"
    );
  }
  return (
    row("<h2>New character</h2>" + button("Back", () => show("Home"))) +
    row(
      '<div id="preview" data-cat="0"></div><div class="grow"><input aria-label="Name" id="name" maxlength="16" value="' +
        draft.name +
        '"><select aria-label="Species" style="margin-top:9px" id="species">' +
        species
          .map(
            (a, i) =>
              "<option " +
              (draft.kind === i ? "selected" : "") +
              ">" +
              a +
              "</option>",
          )
          .join("") +
        "</select></div>",
    ) +
    "<small>Fur</small>" +
    swatches(colors, "fur") +
    "<small>Scarf</small>" +
    swatches(scarves, "scarf") +
    "<p>Start as a Traveler. Reach level 5 and explore the roads to learn a class.</p>" +
    row(
      button(
        "Begin adventure",
        () => {
          draft.name = draft.name.trim();
          if (!/^[\p{L}\p{N} _-]{1,16}$/u.test(draft.name)) {
            alert("Enter a name using letters, numbers, spaces, _ or -");
            return;
          }
          try {
            if (book.slots[editing] !== null) {
              alert("That slot contains a save. Choose a different slot.");
              show("Home");
              return;
            }
          } catch {
            storageOK = false;
          }
          start(editing, draft);
        },
        "primary",
      ) +
        button(sound ? "Sound on" : "Muted", () => {
          sound = !sound;
          show("Create");
        }),
    )
  );
}
function known(i: number) {
  return marked(p.visited, i);
}
let focusArea = 0;
function elevationMap(id: number) {
  const { ledges, climbs } = layout(id);
  const width = ledges[0][1];
  const height = Math.max(300, ...ledges.map((l) => l[2] + 80));
  const marker = id === p.stage && !w.inside;
  const y = (n: number) => height - 22 - n;
  return `<svg viewBox="-20 0 ${width + 40} ${height}" role="img" aria-label="Platforms and climbs in ${areas[id]}" style="display:block;width:100%;background:#18172d;border-radius:8px;margin:8px 0">
 ${climbs.map((a) => `<path d="M${a.x} ${y(a.base)}V${y(a.top)}" stroke="${a.rope ? "#dda566" : "#9ea6cd"}" stroke-width="9"/>`).join("")}
 ${ledges.map(([l, r, h]) => `<path d="M${l} ${y(h)}H${r}" stroke="#83dabb" stroke-linecap="round" stroke-width="14"/>`).join("")}
 ${marker ? `<circle cx="${w.x}" cy="${y(Math.min(height - 70, w.y)) - 24}" r="25" stroke="#191834" stroke-width="7" fill="#ffda7d"/>` : ""}
 </svg>`;
}
function mapPage() {
  const visible = (id: number) =>
    known(id) || gates[id].some((g) => g.to !== tower && known(g.to));
  const colors = ["#ffbf64", "#90e9a4", "#72d6ff", "#f9ac6a", "#fc8993"];
  let roads = "",
    pins = "";
  function position(i: number, r: number) {
    const theta = (i * Math.PI) / 10 - Math.PI / 2;
    return [50 + Math.cos(theta) * r, 50 + Math.sin(theta) * r];
  }
  function line(a: number[], b: number[], lit: boolean) {
    roads +=
      '<path d="M' +
      a.join(" ") +
      " L" +
      b.join(" ") +
      '" stroke="' +
      (lit ? "#f7d692" : "#7586a0") +
      '" stroke-width=".83" ' +
      (lit ? "" : 'stroke-dasharray="1.1 1.3"') +
      "/>";
  }
  function pin(id: number, i: number, r: number) {
    const [x, y] = position(i, r),
      town = isTownStage(id),
      seen = known(id);
    const color = colors[Math.floor(i / 4)];
    const name = seen ? areas[id] : "Unexplored";
    const icon = seen
      ? town
        ? '<svg viewBox="0 0 20 20"><path fill="currentColor" d="M1 9 10 1 19 9H17V18H12V12H8V18H3V9Z"/></svg>'
        : levels[id]
      : "?";
    const action =
      actions.push(() => {
        focusArea = id;
        show("Map");
      }) - 1;
    pins +=
      '<button aria-label="' +
      name +
      '" data-id="' +
      action +
      '" class="pin' +
      (town && seen ? " village" : "") +
      (p.stage === id ? " here" : "") +
      (focusArea === id ? " selected" : "") +
      '" style="left:' +
      x +
      "%;top:" +
      y +
      "%;color:" +
      (seen ? color : "#b6bed5") +
      '">' +
      icon +
      "</button>";
    if (seen && town) {
      const [u, v] = position(i, 45);
      pins +=
        '<b style="left:' +
        Math.min(87, Math.max(13, u)) +
        "%;top:" +
        (i === 4 || i === 16 ? 22 : v) +
        '%">' +
        name +
        "</b>";
    }
  }
  circuit.forEach((id, i) => {
    const next = circuit[(i + 1) % 20];
    line(position(i, 36), position(i + 1, 36), known(id) && known(next));
    if (visible(id)) pin(id, i, 36);
    if (i % 4 !== 2) return;
    const branch = branches[(i - 2) / 4];
    for (let n = 1; n <= 3; n++) {
      if (!visible(branch[n])) continue;
      line(
        position(i, 36 - 9 * (n - 1)),
        position(i, 36 - 9 * n),
        known(branch[n - 1]) && known(branch[n]),
      );
      pin(branch[n], i, 36 - 9 * n);
    }
  });
  const id = focusArea;
  const exits = gates[id]
    .filter((g) => g.to !== tower)
    .sort((a, b) => a.x - b.x);
  const found = known(id);
  const info =
    id === basement
      ? "<h3>Belltower Basement</h3><p>Return to the tower through the west gate. Meals and potions share a five-second cooldown here.</p>"
      : id === tower
        ? "<h3>Off the chart</h3><p>The west gate returns to your summit. The east gate requires level 20 and 20 armor.</p>"
        : !found
          ? "<h3>Unexplored road</h3><p>Walk through a portal to discover this area.</p>"
          : "<small>" +
            (id === p.stage ? "YOU ARE HERE" : "EXPLORED") +
            "</small><h3>" +
            areas[id] +
            "</h3><p>" +
            (isTownStage(id)
              ? "Town · Mayor, bank and four shops"
              : "Level " +
                levels[id] +
                (edges.has(id) ? " · Rest at either gate" : "")) +
            "</p>" +
            (packs[id]?.length
              ? "<small>" +
                [...new Set(packs[id])].map((k) => beasts[k]).join(" · ") +
                "</small>"
              : "") +
            elevationMap(id) +
            exits
              .map(
                ({ x, to, y = 0 }, k) =>
                  '<div class="road"><strong>' +
                  (p.stage === id &&
                  !w.inside &&
                  Math.abs(w.y - y) <= 38 &&
                  Math.abs(w.x - x) < 46
                    ? "Here"
                    : y === summitDeck
                      ? "↑"
                      : exits.length === 3 && k === 1
                        ? "Fork"
                        : x < 100
                          ? "←"
                          : "→") +
                  "</strong> " +
                  (known(to) || y === summitDeck ? areas[to] : "Unexplored") +
                  "</div>",
              )
              .join("");
  return (
    '<div class="chart"><div id="atlas"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="36" fill="none" stroke="#101a2a" stroke-width="3"/>' +
    roads +
    "</svg>" +
    pins +
    '</div><div class="guide">' +
    info +
    "<small>Tap a stop to inspect it. Numbers show enemy levels.</small>" +
    (id !== p.stage
      ? button("Find me", () => {
          focusArea = p.stage;
          show("Map");
        })
      : "") +
    "</div></div>"
  );
}
function cartPage() {
  const choices = areas
    .map((a, i) =>
      i !== p.stage && known(i) && isTownStage(i)
        ? button(
            a + " · " + fare + " GP",
            () => {
              if (ride(w, i)) arrive();
            },
            "green",
            p.coins < fare,
          )
        : "",
    )
    .join("");
  return (
    "<h2>Road cart</h2><p>“I only take passengers to towns they’ve visited. The roads are free if you walk.”</p><strong>" +
    p.coins +
    " GP · " +
    fare +
    " GP per ride</strong>" +
    (choices ? grid(choices) : "<p>No other towns discovered yet.</p>")
  );
}
function masteryPanel(trainer = false) {
  if (p.job === traveler) return "";
  const choice = p.masteries[p.job];
  const hint =
    "<p>Return to " +
    schools[p.job].teacher +
    " at level 12 to specialize.</p>";
  if (p.level < 12) return hint;
  if (!trainer) {
    if (choice < 0)
      return (
        "<p>Specialization available at " +
        schools[p.job].hall +
        " in " +
        schools[p.job].town +
        ".</p>"
      );
    const [name, description] = specializations[p.job][choice];
    return (
      "<h3>" +
      name +
      "</h3><p>" +
      description +
      (specialty(p) !== heldArm(p)
        ? " Equip a " + specialty(p) + " to activate."
        : " Active.") +
      "</p>"
    );
  }
  return (
    "<h3>Specialization</h3><p>Choose a weapon path. You can change it here for free.</p>" +
    specializations[p.job]
      .map(([name, description], i) =>
        tile(
          "<span>" +
            name +
            "<small>" +
            description +
            "</small></span>" +
            button(
              choice === i ? "Learned" : "Learn",
              () => {
                specialize(w, i);
                show("Train");
              },
              choice === i ? "on" : "green",
              choice === i,
            ),
        ),
      )
      .join("")
  );
}
function trainer() {
  const s = school(w),
    j = w.stage - schoolStart;
  const same = p.job === j;
  return (
    "<small>" +
    s.town +
    " / " +
    s.hall +
    "</small><h2>" +
    s.teacher +
    "</h2><p>“" +
    s.line +
    "”</p><strong>" +
    jobs[j] +
    " · " +
    skills[j].slice(0, 3).join(" / ") +
    "</strong><p>" +
    skills[j][3] +
    "</p>" +
    (p.level < trainingLevel
      ? "<p>Come back at level " + trainingLevel + " to train.</p>"
      : same
        ? commission(true) + masteryPanel(true)
        : p.job === traveler
          ? ""
          : "<p>Changing class refunds your skill points. Incompatible items return to your bag.</p>") +
    row(
      button("Leave hall", leaveHall) +
        (p.referral === j
          ? button(
              "Deliver letter · 25 GP" + (j === 1 ? " + 60 arrows" : ""),
              () => {
                deliver(w);
                show("Train");
              },
              "green",
            )
          : "") +
        (same || p.level < trainingLevel
          ? ""
          : button(
              (p.job === traveler ? "Become " : "Switch to ") + jobs[j],
              () => {
                if (train(w)) {
                  resetFX();
                  show("Train");
                }
              },
              "primary",
            )),
    )
  );
}
function leaveHall() {
  w.x = 60;
  w.y = 0;
  door(w);
  resetFX();
  draw(w);
  close();
}
function interact() {
  const action = context();
  if (action === "Shortcut") {
    takeShortcut(w, fx);
    hud();
    save();
  } else if (action === "Ring") {
    if (!ring(w, fx)) toast("Gather six chimes to ring the summit bell");
    else {
      if (sound) chime("portal");
      save();
      hud();
    }
  } else if (action === "Enter" || action === "Exit") {
    door(w);
    resetFX();
    draw(w);
    hud();
  } else if (action === "Pickup") {
    pickup(w, fx);
    save();
    hud();
  } else if (action === "Portal") {
    const g = atGate(w);
    const lock = g?.to === basement && basementLock(p);
    if (lock) toast(lock);
    else if (g && travel(w, g.to)) arrive();
  } else if (action) show(action);
}
function build() {
  function list(skill: boolean) {
    const a = skill ? p.skills : p.stats,
      left = points(p, skill);
    return (
      "<h3>" +
      (skill ? "Skills" : "Attributes") +
      " · " +
      left +
      " free</h3>" +
      a
        .map((v, i) =>
          tile(
            "<span>" +
              (skill ? skills[p.job][i] : stats[i]) +
              " · " +
              v +
              (!skill && stat(p, i) > v
                ? " + " + (stat(p, i) - v) + " gear"
                : "") +
              "<small>" +
              (skill
                ? i
                  ? "+12% damage per rank"
                  : "Faster cooldown"
                : statHints(p)[i]) +
              "</small></span>" +
              button(
                "+",
                () => {
                  a[i]++;
                  if (!skill) w.hp += i === 1 ? 4 : i === 0 ? 1 : 0;
                  show("Build");
                },
                "green",
                !left || (skill && v >= 10),
              ),
          ),
        )
        .join("")
    );
  }
  return (
    row(
      '<div data-cat="0"></div><span>' +
        p.name +
        " · Lv " +
        p.level +
        " " +
        jobs[p.job] +
        "<small>" +
        attack(p) +
        " attack · " +
        maxHP(p) +
        " HP · " +
        manaPerSecond(p).toFixed(1) +
        " mana/s · " +
        p.xp +
        " / " +
        need(p) +
        " XP</small></span>" +
        button("Reset", () => {
          p.stats.fill(0);
          p.skills.fill(0);
          w.hp = Math.min(w.hp, maxHP(p));
          show("Build");
        }),
    ) +
    masteryPanel() +
    list(false) +
    (p.job === traveler
      ? "<p>Skill points are saved until you train.</p>"
      : list(true))
  );
}
function commission(atTrainer = false) {
  const j = p.job,
    set = classSet(j);
  if (!set || p.level < trainingLevel) return "";
  const school = schools[j],
    progress = p.kits[j],
    teacher = school.teacher + " · " + school.hall + " in " + school.town;
  const title = "<h3>" + set.name + " · " + jobs[j] + "</h3>";
  const visit = (text: string) =>
    button(
      text,
      () => {
        kitVisit(w);
        show("Train");
      },
      "green",
    );
  if (progress < 0)
    return (
      title +
      (atTrainer
        ? "<p>“" +
          [
            "Every guard carries a piece of the gate. Ask Anvil to forge your sword from the hinge pins.",
            "Ash cuts a bow to the reach of your arm. Bring a strand of silk to measure it.",
            "The marsh shines through the grain of Mist’s staves. Pick one that lights up when you touch it.",
            "Gilt can fit a dagger to the fold of your sleeve. He’ll need a mold that holds its shape.",
          ][j] +
          "”</p><p>Make five pieces with the local weaponsmith, armorer and banker. Wear all five to earn the set bonus.</p>" +
          visit("Accept equipment quest")
        : "<p>Ask " + teacher + " about your class equipment.</p>")
    );
  const summary = "<small>" + setText(p, set) + "</small>";
  if (progress < kitSize) {
    const recipe = set.pieces[progress],
      npc = artisan(set, recipe);
    return (
      title +
      summary +
      "<p>" +
      progress +
      "/5 made · Next, visit " +
      npc.name +
      " (" +
      npc.role +
      ") in " +
      school.town +
      " for " +
      itemName(result(recipe)) +
      ".</p>"
    );
  }
  if (progress === veteran)
    return (
      title +
      summary +
      "<p>Veteran training complete. Wear all five pieces to keep the bonus.</p>"
    );
  const ready = progress === trialGoal;
  return (
    title +
    summary +
    "<p>Equipment complete. Equip all five pieces in Bag. Starting at Lv 11, defeat 20 monsters on Lv 11+ trails in this outfit. Return to " +
    teacher +
    " wearing the set for +9 " +
    stats[set.stat] +
    " and +5 Vitality in place of the starter bonus.</p><strong>" +
    (progress - kitSize) +
    "/20</strong>" +
    (ready && atTrainer && fullKit(p) ? visit("Claim veteran bonus") : "")
  );
}
let made = "";
function openWorkshop() {
  made = "";
  show("Workshop");
}
function workshop() {
  const recipes = localRecipes(w);
  const set = collections.find((s) => s.stage === w.stage),
    npc = contact(w);
  if (!set || !npc) return "";
  const line =
    npc.role === "Bank"
      ? "“We used to press these marks into ferry coins. Hold still while I fit yours.”"
      : npc.role === "Weapons"
        ? "“I’ll mark the grip. Show it to the armorer so the gloves fit.”"
        : "“Bring the materials here and I’ll cut the pieces to fit you.”";
  return (
    "<h2>" +
    npc.name +
    " · Workshop</h2><p>" +
    (made || line) +
    "</p>" +
    (set.stage
      ? commission()
      : "<h3>" + set.name + "</h3><p>" + setText(p, set) + "</p>") +
    recipes
      .map((recipe) => {
        const it = result(recipe),
          [, a, n, b, q] = recipe;
        const blocked = craftBlock(w, set, recipe);
        function ingredients(id: number, count: number) {
          const carries = (stage: number) =>
            packs[stage].some((k) => harvest(k, stage) === id);
          const nearby = gates[w.stage].find((g) => carries(g.to));
          const source =
            nearby?.to ??
            packs.findIndex((_, index) => known(index) && carries(index));
          const hint =
            beasts[id >= 14 ? 0 : id] +
            (source < 0 ? "" : " · " + areas[source]);
          return (
            materials[id] +
            " " +
            p.materials[id] +
            "/" +
            count +
            (p.materials[id] < count ? " · " + hint : " ✓")
          );
        }
        return tile(
          gearIcon(it) +
            "<span>" +
            itemName(it) +
            (set.stage && set.pieces.indexOf(recipe) < p.kits[p.job]
              ? " · Replacement"
              : "") +
            "<small>" +
            effect(it) +
            " · " +
            requirement(it) +
            "<br>" +
            ingredients(a, n) +
            "<br>" +
            ingredients(b, q) +
            "</small></span>" +
            button(
              blocked || "Craft",
              () => {
                if (craft(w, set, recipe)) {
                  made =
                    itemName(it) +
                    " added to Bag" +
                    (it.design === "cuffs" && p.weaving === 4
                      ? ". Take the impression to Thorn in Briarholt."
                      : "");
                  if (sound) chime("bell");
                  show("Workshop");
                  main.scrollTop = 0;
                }
              },
              "green",
              !!blocked,
            ),
        );
      })
      .join("")
  );
}
function dishStatus() {
  if (!p.dishTicks) return "";
  const left = Math.ceil(p.dishTicks / 60);
  return (
    customs[p.dish].effect +
    " · " +
    Math.floor(left / 60) +
    ":" +
    String(left % 60).padStart(2, "0")
  );
}
function supplies() {
  const stacks = p.materials
    .map((count, i) =>
      count
        ? tile(
            '<canvas class="sample" width="84" height="84" data-stack="' +
              i +
              '"></canvas><span>' +
              materials[i] +
              " ×" +
              count +
              "<small>" +
              observations[i] +
              "</small></span>" +
              button(
                "Fletch 30",
                () => {
                  fletch(p, i);
                  show("Bag");
                },
                "green",
              ),
          )
        : "",
    )
    .join("");
  return (
    "<h2>Supplies</h2><p>Arrows ×" +
    p.arrows +
    " · Shot 1 / Volley 3 / Rain 5</p>" +
    grid(
      button(
        "Health potion ×" + p.potions + " · 40% HP · +30% XP for 50 kills",
        () => {
          drink(w, fx);
          show("Bag");
        },
        "green",
        !!w.healingDelay || !p.potions || w.hp >= maxHP(p),
      ) +
        button(
          "Mana potion ×" + p.manaPotions + " · +50 MP",
          () => {
            drinkMana(w, fx);
            show("Bag");
          },
          "green",
          !!w.healingDelay || !p.manaPotions || w.energy >= 100,
        ) +
        p.meals
          .map((n, i) =>
            n
              ? button(
                  customs[i].meal + " ×" + n + " · 25% HP",
                  () => {
                    eat(w, i);
                    show("Bag");
                  },
                  "green",
                  !!w.healingDelay || w.hp >= maxHP(p),
                )
              : "",
          )
          .join(""),
    ) +
    (p.dishTicks
      ? "<p>Active · " + customs[p.dish].special + " · " + dishStatus() + "</p>"
      : "") +
    grid(
      p.specials
        .map((n, i) =>
          n
            ? button(
                customs[i].special +
                  " ×" +
                  n +
                  " · " +
                  customs[i].effect +
                  " · 5 min" +
                  (p.dishTicks ? " · Replaces current meal effect" : ""),
                () => {
                  eatSpecial(w, i);
                  show("Bag");
                },
                "green",
                !!w.healingDelay,
              )
            : "",
        )
        .join(""),
    ) +
    "<p>Fletching uses one material per bundle. Keep some for town requests. Weapon shops also sell arrows.</p>" +
    stacks
  );
}
let bagFilter = -1;
function bag() {
  const order = [0, 4, 5, 1, 6, 7, 2, 10, 3, 8, 9];
  const protection = armor(p);
  const filters = [-1, ...order]
    .map((k) => {
      const it = p.bag[p.gear[k]];
      const label = k < 0 ? "All items" : slots[k];
      return button(
        label +
          '<small style="color:' +
          (bagFilter === k ? "#392546" : it ? hues[it.tier] : "#c6c6c6") +
          '">' +
          (it ? itemName(it) : k < 0 ? p.bag.length + " / 40" : "—") +
          "</small>",
        () => {
          bagFilter = k;
          show("Bag");
          main.scrollTop = 0;
        },
        bagFilter === k ? "on" : "",
      );
    })
    .join("");

  return (
    '<div class="dressing"><div data-cat="0"></div><div><strong>' +
    p.name +
    " · " +
    jobs[p.job] +
    "</strong><small>" +
    p.coins +
    " gold · " +
    protection +
    " armor · " +
    Math.round((protection * 100) / (100 + protection)) +
    "% less damage</small>" +
    (p.gear[0] === -1 ? "<small>Practice " + heldArm(p) + "</small>" : "") +
    button(
      bagFilter === -2
        ? "Equipment"
        : "Supplies · " +
            (p.job === 1
              ? p.arrows + " arrows"
              : p.materials.reduce((a, b) => a + b, 0) + " materials"),
      () => {
        bagFilter = bagFilter === -2 ? -1 : -2;
        show("Bag");
        main.scrollTop = 0;
      },
      "green",
    ) +
    "</div></div>" +
    collections
      .filter((set) => equippedPieces(p, set) > 0)
      .map((set) => "<small>" + setText(p, set) + "</small>")
      .join("") +
    (bagFilter === -2
      ? supplies()
      : '<div class="outfit">' +
        filters +
        "</div>" +
        (bagFilter >= 0 && !p.bag.some((it) => it.slot === bagFilter)
          ? "<p>No items for this slot yet.</p>"
          : "") +
        order
          .filter(
            (k) =>
              (bagFilter < 0 || bagFilter === k) &&
              p.bag.some((it) => it.slot === k),
          )
          .map(
            (k) =>
              "<strong>" +
              slots[k] +
              (k === 4 && arms[heldArm(p)][2] === 2
                ? " · Requires a one-handed weapon"
                : "") +
              "</strong>" +
              p.bag
                .map((it, i) => {
                  if (it.slot !== k) return "";
                  const on = p.gear[k] === i;
                  return tile(
                    gearIcon(it) +
                      '<span style="color:' +
                      hues[it.tier] +
                      '">' +
                      itemName(it) +
                      "<small>" +
                      effect(it) +
                      " · " +
                      requirement(it) +
                      "<br>" +
                      itemStory(it) +
                      "</small></span>" +
                      button(
                        on ? "Worn" : "Equip",
                        () => {
                          equip(p, i);
                          main.scrollTop = 0;
                          w.hp = Math.min(w.hp, maxHP(p));
                          show("Bag");
                        },
                        on ? "on" : "green",
                        on ||
                          !usable(p, it) ||
                          (it.slot === 4 && arms[heldArm(p)][2] === 2),
                      ) +
                      (on
                        ? button("Remove", () => {
                            p.gear[k] = -1;
                            main.scrollTop = 0;
                            if (k === 0 && arms[heldArm(p)][2] === 2)
                              p.gear[4] = -1;
                            w.hp = Math.min(w.hp, maxHP(p));
                            show("Bag");
                          })
                        : button("Sell " + value(it), () => {
                            sell(p, i);
                            show("Bag");
                          })),
                  );
                })
                .join(""),
          )
          .join("<br>"))
  );
}
function bank() {
  const npc = contact(w);
  if (npc?.role !== "Bank") return "";
  if (!storageOK)
    return "<p>Bank unavailable. Export your save and reload.</p>";
  function line(it: Item, i: number, deposit: boolean) {
    if (deposit && p.gear.includes(i)) return "";
    return tile(
      gearIcon(it) +
        '<span style="color:' +
        hues[it.tier] +
        '">' +
        itemName(it) +
        "<small>" +
        requirement(it) +
        " · " +
        effect(it) +
        "</small></span>" +
        button(
          deposit ? "Deposit" : "Withdraw",
          () => {
            const next = parse(JSON.stringify(p)),
              vault = book.bank.slice();
            if (
              transfer(next, vault, i, deposit) &&
              write(JSON.stringify(next), vault)
            )
              p = w.p = next;
            show("Bank");
          },
          "green",
          deposit ? book.bank.length >= 60 : p.bag.length >= 40,
        ),
    );
  }
  return (
    "<h2>" +
    npc.name +
    " · Shared bank</h2><small>All three characters in this browser share these items. Individual exports exclude the bank.</small><h3>Vault · " +
    book.bank.length +
    "/60</h3>" +
    (book.bank.map((it, i) => line(it, i, false)).join("") || "<p>Empty</p>") +
    "<h3>Bag · " +
    p.bag.length +
    "/40</h3>" +
    (p.bag.map((it, i) => line(it, i, true)).join("") ||
      "<p>Remove worn gear in Bag before depositing it.</p>")
  );
}
function shop() {
  const npc = contact(w);
  if (!npc) return "";
  const i = towns.findIndex((t) => t.stage === w.stage);
  const title =
    "<h2>" +
    npc.name +
    " · " +
    npc.role +
    "</h2><strong>" +
    p.coins +
    " GP</strong>";
  function buy(label: string, cost: number, run: () => void, full = false) {
    return button(
      label + " · " + cost + " GP",
      () => {
        p.coins -= cost;
        run();
        show(npc!.role);
      },
      "green",
      full || p.coins < cost,
    );
  }
  if (npc.role === "Potions")
    return (
      title +
      "<p>Restore 40% HP · Carrying " +
      p.potions +
      "</p>" +
      buy(
        "Health potion · +30% XP for 50 kills",
        8,
        () => p.potions++,
        p.potions >= 999,
      ) +
      "<p>Restore 50 mana · Carrying " +
      p.manaPotions +
      "</p>" +
      buy("Mana potion", 6, () => p.manaPotions++, p.manaPotions >= 999) +
      button("Auto potions", () => show("AutoPotions"))
    );
  if (npc.role === "Food")
    return (
      title +
      "<p>" +
      customs[i].greeting +
      "</p><p>Eat from Bag → Supplies for 25% HP · Carrying " +
      p.meals[i] +
      "</p>" +
      buy(customs[i].meal, 4, () => p.meals[i]++, p.meals[i] >= 1e12) +
      "<p>House specialty · " +
      customs[i].effect +
      " for 5 minutes · Carrying " +
      p.specials[i] +
      ". Only one specialty can be active.</p>" +
      buy(customs[i].special, 12, () => p.specials[i]++, p.specials[i] >= 1e12)
    );
  const weapons = npc.role === "Weapons";
  const goods = stock(p, school(w) ? w.stage - schoolStart : undefined).filter(
    (it) => (it.slot === 0 || it.slot === 4) === weapons,
  );
  return (
    title +
    (!weapons && i > 0 && (p.job !== i - 1 || p.kits[i - 1] < 0)
      ? "<p>For " +
        jobs[i - 1] +
        " equipment, speak to " +
        schools[i - 1].teacher +
        " at " +
        schools[i - 1].hall +
        " from Lv 5.</p>"
      : "") +
    "<p>Equip purchases in Bag. Monsters carry rarer pieces.</p>" +
    (weapons
      ? grid(
          buy("60 arrows", 5, () => (p.arrows += 60), p.arrows > 1e12 - 60) +
            (p.arrows === 0
              ? button("Free 10 arrows", () => {
                  p.arrows = 10;
                  show("Weapons");
                })
              : "<small>Quiver ×" + p.arrows + "</small>"),
        )
      : "") +
    goods
      .map((it) => {
        const price = value(it) * 2;
        return tile(
          gearIcon(it) +
            '<span style="color:' +
            hues[it.tier] +
            '">' +
            itemName(it) +
            "<small>" +
            effect(it) +
            " · " +
            requirement(it) +
            "</small></span>" +
            button(
              price + "g",
              () => {
                p.coins -= price;
                add(p, it);
                show(npc.role);
              },
              "green",
              p.coins < price || p.bag.length >= 40,
            ),
        );
      })
      .join("")
  );
}
function destination(name: string) {
  const town = towns.find((t) =>
    residents(t.stage).some((r) => r.name === name),
  )!;
  return name + " · " + areas[town.stage];
}
function deliveries(speaker?: string) {
  let html = "";
  for (const [i, job] of errands.entries()) {
    const state = p.parcels[i];
    const target = state ? job.to : job.from;
    if (speaker ? speaker !== target : !state) continue;
    html +=
      "<h3>" +
      job.title +
      (state === 2 ? " ✓" : "") +
      "</h3><p>“" +
      (state === 2 ? job.reply : job.offer) +
      "”</p>";
    if (state < 2) {
      html += "<small>To " + destination(job.to) + " · 35 GP + 120 XP</small>";
      if (speaker)
        html += button(
          state ? "Deliver" : "Accept",
          () => {
            parcel(w, i, fx);
            show("Quests");
          },
          "green",
        );
    }
  }
  return html;
}
function seam(speaker?: string) {
  const step = weaving[p.weaving];
  if (speaker ? speaker !== step?.name : !p.weaving) return "";
  if (!step)
    return "<h3>Two halves ✓</h3><p>“" + weaving[4].line + "” — Thorn</p>";
  const hint = [
    "",
    "Bring 2 Spider Silk from Whisper Woods · " + p.materials[5] + "/2",
    "Take the edging to Keel",
    "Weave a sample with Keel · 1 Shaman Leaf and 1 Spider Silk",
    "Return the impression for 90 GP and 3 Spider Silk",
  ][p.weaving];
  return (
    "<h3>Two halves · " +
    destination(step.name) +
    "</h3>" +
    (speaker ? "<p>“" + step.line + "”</p>" : "") +
    "<small>" +
    hint +
    "</small>" +
    (speaker
      ? button(
          step.action,
          () => {
            advanceWeaving(w);
            show(p.weaving === 1 || p.weaving === 3 ? "Armor" : "Quests");
          },
          "green",
          (p.weaving === 1 && p.materials[5] < 2) ||
            (p.weaving === 3 && (!p.materials[5] || !p.materials[11])),
        )
      : "")
  );
}
function requests() {
  const npc = contact(w);
  if (!npc) return "";
  const stop = relay[p.relay];
  const ferry =
    stop && towns[stop.town].stage === w.stage && stop.role === npc.role;
  const tasks =
    (localRecipes(w).length
      ? button("Craft equipment", openWorkshop, "green")
      : "") +
    deliveries(npc.name) +
    seam(npc.name) +
    (ferry ? story(true) : "");
  return tasks ? "<h2>" + npc.name + " · Requests</h2>" + tasks : "";
}
function story(atCounter = false) {
  const stop = relay[p.relay];
  if (!stop)
    return "<h3>The ferry bell · Complete</h3><p>" + relay[5].line + "</p>";
  const t = towns[stop.town],
    v = residents(t.stage).find((n) => n.role === stop.role)!;
  const here = atCounter && contact(w)?.name === v.name;
  return (
    "<h3>" +
    stop.title +
    " · " +
    (p.relay + 1) +
    "/6</h3>" +
    (p.relay
      ? "<p>“" + relay[p.relay - 1].line + "”</p>"
      : "<p>The oldest bell in Willowbell has fallen silent.</p>") +
    tile(
      "<span>" +
        v.name +
        " · " +
        areas[t.stage] +
        "<small>" +
        (stop.count
          ? materials[stop.id] +
            " · " +
            p.materials[stop.id] +
            "/" +
            stop.count +
            "<br>" +
            beasts[stop.id] +
            " · " +
            areas[stop.trail] +
            "<br>" +
            (p.relay === 5 ? "150 GP + 600 XP" : "30 GP + 160 XP")
          : "Start the journey around the old shore") +
        "</small></span>" +
        (here
          ? button(
              stop.count ? "Give ×2" : "Accept",
              () => {
                advanceRelay(w, fx);
                show("Quests");
                main.scrollTop = 0;
              },
              "green",
              p.materials[stop.id] < stop.count,
            )
          : ""),
    )
  );
}
function letters() {
  const j = p.referral,
    s = schools[j],
    here = contact(w)?.role === "Mayor";
  return (
    "<h3>Letters of introduction</h3>" +
    (p.level < trainingLevel
      ? "<p>At level " +
        trainingLevel +
        ", speak to any mayor about a trade.</p>"
      : (s
          ? "<p>Deliver the " +
            jobs[j] +
            " letter to " +
            s.teacher +
            ". Look inside " +
            s.hall +
            " in " +
            s.town +
            ". Reward 25 GP" +
            (j === 1 ? " and 60 arrows" : "") +
            ".</p>"
          : p.letters === 15
            ? "<p>All four letters delivered.</p>"
            : "<p>Choose a trade with any mayor. You can train independently.</p>") +
        (here && p.letters !== 15
          ? "<small>Choosing another trade replaces the current letter.</small>" +
            grid(
              schools
                .map((_, k) =>
                  button(
                    jobs[k] +
                      (p.letters & (1 << k)
                        ? " ✓"
                        : k === j
                          ? " · Active"
                          : ""),
                    () => {
                      refer(w, k);
                      show("Mayor");
                    },
                    k === j ? "on" : "",
                    !!(p.letters & (1 << k)) || k === j,
                  ),
                )
                .join(""),
            )
          : ""))
  );
}
function mayor() {
  const i = towns.findIndex((t) => t.stage === w.stage);
  return (
    "<h2>Mayor " +
    customs[i].mayor +
    " · " +
    areas[w.stage] +
    "</h2>" +
    letters()
  );
}
function journal() {
  const local = screen === "Keeper";
  return (
    (local
      ? "<h2>" + contact(w)?.name + " · " + contact(w)?.title + "</h2>"
      : "<h2>Requests</h2>" +
        commission() +
        deliveries() +
        seam() +
        story() +
        letters() +
        "<h3>Local hunts</h3>") +
    towns
      .map((t, i) => {
        const n = p.contracts[i],
          here = local && w.stage === t.stage;
        if (local && !here) return "";
        if (!here && n < 0)
          return known(t.stage)
            ? "<p>" + areas[t.stage] + " · Speak to " + t.giver + "</p>"
            : "";
        const done = n > t.count;
        return tile(
          "<span>" +
            t.name +
            "<small>" +
            customs[i].hunt +
            "<br>" +
            t.giver +
            " · " +
            areas[t.stage] +
            "<br>" +
            t.targets.map((k) => beasts[k]).join(" or ") +
            " · " +
            areas[t.trail] +
            " · " +
            Math.max(0, Math.min(t.count, n)) +
            "/" +
            t.count +
            "<br>" +
            pattern(rewards[i])[1] +
            " · " +
            [
              "double jump at Lv 3",
              "life steal",
              "swift",
              "double gold",
              "life steal",
            ][i] +
            "</small></span>" +
            (done
              ? "Done"
              : here
                ? button(
                    n < 0
                      ? "Accept"
                      : p.bag.length >= 40
                        ? "Bag full"
                        : "Claim",
                    () => {
                      contract(w, i, fx);
                      show("Keeper");
                    },
                    "green",
                    n >= 0 && (n < t.count || p.bag.length >= 40),
                  )
                : n === t.count
                  ? "Return"
                  : ""),
        );
      })
      .join("") +
    (local
      ? ""
      : tile(
          "<span>Two crowns<small>Defeat both bosses · " +
            ((p.bosses & 1) + (p.bosses >> 1)) +
            "/2 · Royal sword</small></span>" +
            button(
              p.quests & 4 ? "Done" : "Claim",
              () => {
                claim(w, 2, fx);
                show("Quests");
              },
              "green",
              !!(p.quests & 4) || p.bosses !== 3 || p.bag.length >= 40,
            ),
        )) +
    (!local && p.rang ? "<p>Dawn chorus · +20% monster XP</p>" : "")
  );
}
function fieldGuide() {
  const tells = [
    "Hops toward you. Step back as it lands.",
    "Fires a fan of three spores.",
    "Creeps closer on the ground.",
    "Swoops up and down as it follows you.",
    "Locks its direction just before charging.",
    "Drops on the marked spot. Move clear of the silk.",
    "Patrols a short stretch of its platform.",
    "Watch the dotted line. Step away from the marked spot before the bolt fires.",
    "Leaps when you approach the chest.",
    "Tunnels to the marked spot before bursting out.",
    "Sends stone shots in both directions.",
    "Restores nearby monsters’ health.",
    "Jumps and fires sideways. Below half HP, jump over the marked spore bed.",
    "Fires a fan. Below half HP, move between the three lightning lanes.",
    "Jump over the flood. Step out of the marked lanes. Below half HP, three lanes strike and the warnings shorten. Meals and potions share a five-second cooldown.",
  ];
  const seen = p.guideKills.filter((n) => n > 0).length;
  const unlocked = p.guideKills.filter((n, k) => n >= guideGoal(k)).length;
  const entries = beasts
    .map((name, i) => {
      const kills = p.guideKills[i],
        goal = guideGoal(i);
      if (!kills) return "";
      if (kills < goal)
        return `<article class="research"><strong>${name}</strong>
      <small>${kills} / ${goal} defeated</small>
      <progress value="${kills}" max="${goal}" aria-label="${name} progress"></progress>
      <small>${goal - kills} more to unlock</small></article>`;
      const drop =
        i === 14
          ? "Ferryman’s Obol"
          : i
            ? materials[i]
            : "lime, azure or rose slime drops by habitat";
      return `<article><canvas data-kind="${i}" aria-hidden="true" width="360" height="300"></canvas>
      <strong>${name}</strong><small>${kills} defeated</small><small>${tells[i]}<br>Drops ${drop}</small></article>`;
    })
    .join("");
  return `<h2>Field Guide · ${unlocked}/${beasts.length} unlocked</h2>
    <p>Defeat ${guideGoal(0)} of a kind or beat a boss once to reveal its portrait, attacks and drops. Elite kills count toward their species.</p>
    ${seen === 0 ? "<p>Defeat your first creature to start tracking it here.</p>" : ""}
    <div class="field-guide">${entries}</div>
    ${seen < beasts.length ? "<p>" + (beasts.length - seen) + " still undiscovered</p>" : ""}`;
}
function autoPotions() {
  function choices(key: "autoHealth" | "autoMana", title: string, max: number) {
    return (
      "<h3>" +
      title +
      " · " +
      (p[key] ? p[key] + "%" : "Off") +
      "</h3>" +
      '<div class="thresholds">' +
      Array.from({ length: max / 10 + 1 }, (_, index) => {
        const value = index * 10;
        return button(
          value ? value + "%" : "Off",
          () => {
            p[key] = value;
            show("AutoPotions");
          },
          p[key] === value ? "on" : "",
        );
      }).join("") +
      "</div>"
    );
  }
  return (
    "<h2>Auto potions</h2><p>On hunting trails and in the basement, use a potion when the bar reaches the selected percentage or lower. Settings apply to " +
    p.name +
    ".</p>" +
    choices("autoHealth", "Health ×" + p.potions, 40) +
    choices("autoMana", "Mana ×" + p.manaPotions, 50) +
    "<p>Health potions restore 40% HP. Mana potions restore 50 MP. In the basement, health takes priority and both share the five-second cooldown with meals.</p>" +
    button("Back to menu", () => show("Menu"))
  );
}
function menu() {
  return (
    "<h2>" +
    p.name +
    " · " +
    jobs[p.job] +
    "</h2><p>" +
    skills[p.job][3] +
    "</p>" +
    grid(
      button(sound ? "Mute sound" : "Enable sound", () => {
        sound = !sound;
        show("Menu");
      }) +
        button(perf ? "Hide metrics" : "Show metrics", () => {
          perf = !perf;
          show("Menu");
        }) +
        button("Auto potions", () => show("AutoPotions")) +
        button(auto ? "Auto attack on" : "Auto attack off", () => {
          auto = !auto;
          show("Menu");
        }) +
        button(mirror ? "Left-handed" : "Right-handed", () => {
          mirror = !mirror;
          el("hud").classList.toggle("mirror", mirror);
          show("Menu");
        }) +
        button(
          touchMode === "stick" ? "Touch: Drag stick" : "Touch: Buttons",
          () => {
            touchMode = touchMode === "stick" ? "buttons" : "stick";
            try {
              localStorage.setItem("mossbell.touch", touchMode);
            } catch {}
            applyTouchMode();
            show("Menu");
          },
        ) +
        button(
          presentation.reduced ? "Effects · Reduced" : "Effects · Full",
          () => {
            presentation.reduced = !presentation.reduced;
            try {
              localStorage.setItem(
                "mossbell.reduced",
                String(presentation.reduced),
              );
            } catch {}
            show("Menu");
          },
        ) +
        button("Field Guide", () => show("Guide"), "green") +
        button("Export save", () => download(p, p.name)) +
        button(
          "Back up all + bank",
          () => download({ format: bookKey, ...book }, "Mossbell-backup"),
          "",
          !storageOK,
        ) +
        button("Characters", () => {
          save();
          slot = -1;
          show("Home");
        }),
    ) +
    (!matchMedia("(display-mode: standalone)").matches &&
    navigator.maxTouchPoints > 0
      ? "<p>On iPhone, back up first. In Safari choose Share → Add to Home Screen → Open as Web App. Launch online and use Import save on the empty title screen. The app and browser save separately.</p>"
      : "") +
    "<p>Look for ! above townspeople. Inspect crossed oars on the roads and read the notes on items in your Bag.</p>" +
    "<p>Chain three basic attacks within a second of each other for a stronger finisher. A gold attack button means the finisher is ready. Taking damage interrupts the chain. Look for crowned elites, smash crates on high ledges and ask your trainer about class gear at Lv 5. On tall trails, approach a class marker on the ground and interact for a shortcut.</p>" +
    "<p>Defeat another monster within 5 seconds at 75% HP or higher for ★ up to +25% XP based on attack from stats and gear. Tap ✚ or press H for health, ◆ or F for mana. Set thresholds in Menu → Auto potions. Healing starts five seconds after the last hit. Hold attack to swing or shoot. Hold jump for height. Double jump at Lv 5 (Lv 3 with Cloud boots), triple jump at Lv 20. Hold ↑ or ↓ on ropes and ladders. Press ↓ and jump to drop through a platform.</p><small>A/D move · W/S climb · Space jump · X attack · Shift evade · Q/E skills · Enter interact · Z pick up · M map · B bag · P pause · Touch: drag the left stick (Menu switches to buttons)</small>" +
    grid(
      button("Delete character", () => show("Delete")) +
        button("View roads", () => show("Map"), "green"),
    )
  );
}
function show(page: string) {
  const scroll = page === screen ? main.scrollTop : 0;
  if (page === "Map" && screen !== "Map") focusArea = p.stage;
  if (page === "Bag" && screen !== page) bagFilter = -1;
  screen = page;
  clean();
  enable(false);
  if (slot >= 0) save();
  el("hud").hidden = true;
  el("shade").hidden = false;
  actions.length = 0;
  artItems.length = 0;
  main.className = page === "Home" ? "home" : page === "Map" ? "map" : "";
  const nav =
    "<nav>" +
    button("Play", close, "green") +
    ["Map", "Bag", "Build", "Quests", "Menu"]
      .map((a) => button(a, () => show(a), a === page ? "on" : ""))
      .join("") +
    "</nav>";
  const pages: Record<string, () => string> = {
    Guide: fieldGuide,
    Map: mapPage,
    Cart: cartPage,
    Train: trainer,
    Bag: bag,
    Build: build,
    Quests: journal,
    Weapons: shop,
    Armor: shop,
    Workshop: workshop,
    Food: shop,
    Potions: shop,
    Mayor: mayor,
    Keeper: journal,
    Inspect: () => {
      const note = inspectPost(w);
      return note ? "<h2>" + note[0] + "</h2><p>" + note[1] + "</p>" : "";
    },
    Bank: bank,
    Menu: menu,
    AutoPotions: autoPotions,
  };
  if (page === "Home") main.innerHTML = home();
  else if (page === "Create") {
    main.innerHTML = creation();
    el("name").oninput = (e) =>
      (draft.name = (e.target as HTMLInputElement).value.replace(
        /[^\p{L}\p{N} _-]/gu,
        "",
      ));
    el("species").onchange = (e) => {
      draft.kind = (e.target as HTMLSelectElement).selectedIndex;
      show("Create");
    };
  } else if (page === "Fall")
    main.innerHTML =
      "<h2>Rescued by Pipkin</h2><p>You kept your bag. Uncollected drops remain on the trail this session.</p>" +
      button(
        "Wake in Willowbell",
        () => {
          rescue(w);
          arrive();
        },
        "primary",
      );
  else if (page === "Delete")
    main.innerHTML =
      "<h2>Delete " +
      p.name +
      " permanently?</h2>" +
      grid(
        button("Cancel", () => show("Menu")) +
          button("Delete save", () => {
            if (!write(null)) {
              alert("Could not delete. Reload first.");
              return;
            }
            slot = -1;
            show("Home");
          }),
      );
  else
    main.innerHTML =
      nav + (page === contact(w)?.role ? requests() : "") + pages[page]();
  main.querySelectorAll<HTMLCanvasElement>("[data-stack]").forEach((node) => {
    const g = node.getContext("2d")!;
    g.translate(42, 42);
    g.scale(3, 3);
    materialIcon(brush(g), Number(node.dataset.stack));
  });
  if (page === "Guide")
    main
      .querySelectorAll<HTMLCanvasElement>(".field-guide canvas")
      .forEach((node) => {
        const k = Number(node.dataset.kind);
        const g = node.getContext("2d")!;
        g.translate(180, 32);
        g.scale(2.5, 2.5);
        illustrate(g, k, k === 13 ? 3.8 : 0.8);
      });
  main.querySelectorAll<HTMLCanvasElement>(".gear-icon").forEach((node, i) => {
    const g = node.getContext("2d")!;
    g.translate(56, 56);
    g.scale(1.55, 1.55);
    emblem(g, artItems[i]);
  });
  if (page !== "Home") portraits([page === "Create" ? draft : p]);
  else portraits(saves.map((_, i) => read(i)));
  main.scrollTop = scroll;
}
function download(data: unknown, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(data)], { type: "application/json" }),
  );
  link.download = name + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
el("file").onchange = async (e) => {
  const field = e.target as HTMLInputElement,
    f = field.files?.[0];
  field.value = "";
  if (!f) return;
  try {
    if (f.size > 262144) throw Error();
    const raw = await f.text();
    if (screen !== "Home") return;
    const data = JSON.parse(raw);
    if (data.format === bookKey) {
      if (
        !storageOK ||
        localStorage.getItem(bookKey) !== snapshot ||
        book.slots.some((s) => s !== null) ||
        book.bank.length
      ) {
        alert(
          "A full backup needs empty character slots and an empty bank. Your current saves are unchanged.",
        );
        return;
      }
      if (
        !Array.isArray(data.slots) ||
        data.slots.length !== 3 ||
        !Array.isArray(data.bank) ||
        data.bank.length > 60
      )
        throw Error();
      const slots = data.slots.map((s: unknown) => {
        if (s === null) return null;
        if (typeof s !== "string") throw Error();
        return JSON.stringify(parse(s));
      });
      const bank = data.bank.map(validateItem);
      localStorage.setItem(bookKey, JSON.stringify({ slots, bank }));
      show("Home");
      return;
    }
    if (f.size > 65536) throw Error();
    const a = parse(raw);
    const i = book.slots.indexOf(null);
    if (i < 0 || screen !== "Home") return;
    start(i, a);
  } catch {
    alert("Unable to import this save. Choose a valid Mossbell JSON file.");
  }
};
function context() {
  const loot = nearby(w);
  if (
    loot.length &&
    ((!atGate(w) && !atShortcut(w)) ||
      p.bag.length < 40 ||
      loot.some((d) => d.kind !== "gear"))
  )
    return "Pickup";
  if (summit(w)) return "Ring";
  if (atGate(w)) return "Portal";
  if (atCart(w)) return "Cart";
  if (atShortcut(w)) return "Shortcut";
  if (inspectPost(w)) return "Inspect";
  return contact(w)?.role ?? interaction(w);
}
el("context").onclick = () => {
  interact();
};
el("pause").onclick = () => show("Menu");
function usePotion(use = drink) {
  if (!screen && use(w, fx)) {
    save();
    hud();
  }
}
el("potion").onclick = () => usePotion();
el("mana").onclick = () => usePotion(drinkMana);
el("map").onclick = () => show("Map");
el("bag").onclick = () => show("Bag");
const buttons = ["dash", "one", "two"];
function buzz(ms: number) {
  try {
    navigator.vibrate?.(ms);
  } catch {}
}
function press(k: string, id: string) {
  if (screen || held.has(k)) return;
  held.set(k, id);
  el(id).classList.add("held");
  if (id === "jump") {
    jump = true;
    release = false;
  }
  if (id === "attack") tap = true;
  if (buttons.includes(id)) skill = buttons.indexOf(id) + 1;
}
function lift(k: string) {
  const id = held.get(k);
  held.delete(k);
  if (id === "jump") release = true;
  if (id && ![...held.values()].includes(id)) el(id).classList.remove("held");
}
// Each finger owns just its own action. Reconcile every touch snapshot,
// including releases outside the HUD, even when pointer capture is lost.
const controls = document.querySelector("footer")!;
const padContacts = new Set<string>();
const pad = ["left", "right", "up", "down"];
function blockZoom(e: Event) {
  if (!screen && e.cancelable) e.preventDefault();
}
function applyTouchMode() {
  endStick();
  el("hud").classList.toggle("stick", touchMode === "stick");
}
function setDirection(key: string, dir: StickDirection) {
  const previous = held.get(key);
  if (previous === dir) return;
  if (previous) {
    held.delete(key);
    if (![...held.values()].includes(previous))
      el(previous).classList.remove("held");
  }
  if (dir) {
    held.set(key, dir);
    el(dir).classList.add("held");
  }
}
function startStick(key: string, x: number, y: number) {
  if (screen || stick) return;
  const r = el("pad").getBoundingClientRect();
  stick = {
    key,
    originX: x,
    originY: y,
    radius: Math.max(30, Math.min(r.width, r.height) * 0.34),
    dir: "",
  };
  const base = el("stick");
  base.style.left = x - r.left + "px";
  base.style.top = y - r.top + "px";
  base.classList.add("on");
  el("knob").style.transform = "";
  buzz(5);
}
function moveStick(key: string, x: number, y: number) {
  if (!stick || stick.key !== key) return;
  let dx = x - stick.originX,
    dy = y - stick.originY;
  const reach = Math.hypot(dx, dy);
  // Draggable origin: beyond the rim the base follows the thumb so reversing
  // direction only costs one stick radius of travel.
  if (reach > stick.radius) {
    const ux = dx / reach,
      uy = dy / reach;
    stick.originX = x - ux * stick.radius;
    stick.originY = y - uy * stick.radius;
    dx = ux * stick.radius;
    dy = uy * stick.radius;
    const r = el("pad").getBoundingClientRect();
    const base = el("stick");
    base.style.left = stick.originX - r.left + "px";
    base.style.top = stick.originY - r.top + "px";
  }
  const next = stickDirection(dx, dy, stick.dir, stick.radius);
  if (next !== stick.dir) {
    stick.dir = next;
    setDirection(stick.key, next);
    if (next) buzz(4);
  }
  const knob = clampStick(dx, dy, stick.radius);
  el("knob").style.transform =
    "translate(" + knob.x.toFixed(1) + "px," + knob.y.toFixed(1) + "px)";
}
function endStick(key?: string) {
  if (key && stick && stick.key !== key) return;
  const base = el("stick"),
    knob = el("knob");
  if (stick) {
    const previous = held.get(stick.key);
    held.delete(stick.key);
    if (previous && ![...held.values()].includes(previous))
      el(previous).classList.remove("held");
    stick = null;
  }
  base.classList.remove("on");
  base.style.left = "";
  base.style.top = "";
  knob.style.transform = "";
}
function drift(key: string, x: number, y: number) {
  if (!padContacts.has(key)) return;
  const from = held.get(key);
  const to = document.elementFromPoint(x, y)?.closest("footer button")?.id;
  if (from === to) return;
  if (to && pad.includes(to)) {
    lift(key);
    press(key, to);
  } else if (from) {
    // Keep a small gutter around the button so slight thumb drift is harmless.
    const r = el(from).getBoundingClientRect();
    if (
      x < r.left - 10 ||
      x > r.right + 10 ||
      y < r.top - 10 ||
      y > r.bottom + 10
    )
      lift(key);
  }
}
function begin(key: string, id: string) {
  if (screen) return;
  if (pad.includes(id)) padContacts.add(key);
  if (!held.has(key)) buzz(6);
  press(key, id);
}
function endContact(key: string) {
  endStick(key);
  padContacts.delete(key);
  lift(key);
}
function touches(e: TouchEvent) {
  if (screen) return;
  const live = new Set<string>();
  for (const t of Array.from(e.touches)) live.add("t" + t.identifier);
  for (const key of held.keys())
    if (key.startsWith("t") && !live.has(key)) endContact(key);
  for (const key of padContacts)
    if (key.startsWith("t") && !live.has(key)) endContact(key);
  if (e.type === "touchmove" && e.touches.length > 1) blockZoom(e);
  for (const t of Array.from(e.changedTouches)) {
    const key = "t" + t.identifier;
    if (e.type === "touchstart") {
      const target = t.target as Element;
      if (touchMode === "stick" && target.closest("#pad")) {
        if (!stick) startStick(key, t.clientX, t.clientY);
        continue;
      }
      const b = target.closest<HTMLButtonElement>("footer button");
      if (b) {
        endContact(key);
        begin(key, b.id);
      }
    } else if (e.type === "touchmove") {
      if (stick?.key === key) moveStick(key, t.clientX, t.clientY);
      else drift(key, t.clientX, t.clientY);
    } else endContact(key);
  }
}
controls.addEventListener("touchstart", blockZoom, { passive: false });
for (const type of [
  "touchstart",
  "touchmove",
  "touchend",
  "touchcancel",
] as const)
  window.addEventListener(type, touches, {
    capture: true,
    passive: type !== "touchmove",
  });
for (const type of ["gesturestart", "gesturechange"])
  document.addEventListener(type, blockZoom, { passive: false });

// Use one event family per contact. Mouse, pen and pointer-only browsers
// still get captured drags and window-level release handling.
const nativeTouch = "ontouchstart" in window;
controls.onpointerdown = (e) => {
  if (e.pointerType === "touch" && nativeTouch) return;
  const target = e.target as Element;
  if (touchMode === "stick" && target.closest("#pad")) {
    e.preventDefault();
    if (stick) return;
    const key = "p" + e.pointerId;
    el("pad").setPointerCapture(e.pointerId);
    startStick(key, e.clientX, e.clientY);
    return;
  }
  const b = target.closest<HTMLButtonElement>("footer button");
  if (!b) return;
  e.preventDefault();
  const key = "p" + e.pointerId;
  endContact(key);
  b.setPointerCapture(e.pointerId);
  begin(key, b.id);
};
for (const type of [
  "pointerup",
  "pointercancel",
  "lostpointercapture",
] as const)
  window.addEventListener(type, (e) => endContact("p" + e.pointerId), true);
window.addEventListener(
  "pointermove",
  (e) => {
    const key = "p" + e.pointerId;
    if (!e.buttons && e.pointerType !== "touch") endContact(key);
    else if (stick?.key === key) moveStick(key, e.clientX, e.clientY);
    else drift(key, e.clientX, e.clientY);
  },
  true,
);
const keys: Record<string, string> = {
  KeyA: "left",
  ArrowLeft: "left",
  KeyD: "right",
  ArrowRight: "right",
  KeyW: "up",
  ArrowUp: "up",
  KeyS: "down",
  ArrowDown: "down",
  Space: "jump",
  KeyX: "attack",
  KeyJ: "attack",
  ShiftLeft: "dash",
  ShiftRight: "dash",
  KeyQ: "one",
  KeyE: "two",
};
window.onkeydown = (e) => {
  if (e.repeat || slot < 0 || screen === "Fall") return;
  if (e.code === "KeyP" || e.code === "Escape") {
    e.preventDefault();
    if (screen) close();
    else show("Menu");
    return;
  }
  if (screen) return;
  if (e.code === "KeyH") usePotion();
  if (e.code === "KeyF") usePotion(drinkMana);
  if (e.code === "KeyM") show("Map");
  if (e.code === "KeyB") show("Bag");
  if (e.code === "Enter" || (e.code === "KeyZ" && context() === "Pickup")) {
    e.preventDefault();
    interact();
  }
  if (keys[e.code]) {
    e.preventDefault();
    press(e.code, keys[e.code]);
  }
};
window.onkeyup = (e) => lift(e.code);
window.onblur = clean;
window.onpagehide = () => {
  clean();
  save();
};
window.addEventListener(
  "touchend",
  () => {
    if (sound && !screen) unlock();
  },
  { passive: true },
);
document.onvisibilitychange = () => {
  if (document.hidden && !screen) show("Menu");
};
function bar(v: number, max: number, col: string) {
  return (
    '<meter style="--t:' +
    col +
    '" min="0" max="' +
    max +
    '" value="' +
    v +
    '"></meter>'
  );
}
let prev = "";
function placeInfo() {
  if (w.inside) {
    const s = school(w);
    return { title: s.hall, sub: "Training hall · " + s.teacher };
  }
  if (w.stage === tower)
    return {
      title: areas[tower],
      sub: w.p.rang ? "Dawn chorus" : "Climb the tower · gather six chimes",
    };
  if (w.stage === basement)
    return {
      title: areas[basement],
      sub: "Lv 20 · Meals and potions share a 5s cooldown",
    };
  return {
    title: areas[w.stage],
    sub: w.level ? "Lv " + w.level + " · Hunting trail" : "Town",
  };
}
function showBanner() {
  const info = placeInfo(),
    b = el("banner");
  b.classList.remove("show");
  void b.offsetWidth;
  (b.querySelector("strong") as HTMLElement).textContent = info.title;
  (b.querySelector("small") as HTMLElement).textContent = info.sub;
  b.classList.add("show");
  bannerTicks = 160;
}
function syncBoss() {
  const box = el("bossbar"),
    s = bossStatus(w);
  if (!s) {
    if (bossKey) {
      bossKey = "";
      box.hidden = true;
    }
    return;
  }
  const key = [s.kind, s.hp, s.max, s.phase, s.warning].join();
  if (key === bossKey) return;
  bossKey = key;
  box.hidden = false;
  box.setAttribute("aria-label", s.name + " health");
  el("bossname").textContent = s.name;
  el("bossphase").textContent = s.phase === 2 ? "Phase II" : "Phase I";
  el("bosshp").style.width =
    Math.max(0, Math.min(100, (s.hp / s.max) * 100)) + "%";
  el("bosswarn").textContent = s.warning;
}
function hud() {
  const place = (w.inside ? "h:" : "a:") + w.stage;
  if (place !== lastPlace) {
    lastPlace = place;
    showBanner();
  }
  const bhp = maxHP(p);
  const key = [
    w.inside,
    w.chain,
    p.potions,
    p.manaPotions,
    p.dish,
    Math.ceil(p.dishTicks / 60),
    Math.ceil(w.healingDelay / 60),
    p.boostedKills,
    p.arrows,
    Math.ceil(p.rest / 60),
    p.chimes,
    p.rang,
    p.stage,
    p.level,
    w.hp,
    Math.floor(w.energy),
    p.xp,
    p.coins,
    p.job,
    context(),
    atGate(w)?.to,
    nearby(w).length,
    perf,
    bhp,
    points(p, true),
  ].join();
  if (key !== prev) {
    prev = key;
    el("attack").classList.toggle("ready", w.chain === 2);
    el("attack").setAttribute(
      "aria-label",
      w.chain === 2 ? "Finisher ready" : "Attack",
    );
    const flask = el("potion") as HTMLButtonElement;
    flask.textContent = w.healingDelay
      ? Math.ceil(w.healingDelay / 60) + "s"
      : "✚ " + p.potions;
    flask.disabled = !!w.healingDelay || !p.potions || w.hp >= maxHP(p);
    const mana = el("mana") as HTMLButtonElement;
    mana.hidden = p.job === traveler;
    mana.textContent = w.healingDelay
      ? Math.ceil(w.healingDelay / 60) + "s"
      : "◆ " + p.manaPotions;
    mana.disabled = !!w.healingDelay || !p.manaPotions || w.energy >= 100;
    const buffs: string[] = [];
    if (p.dishTicks)
      buffs.push(
        '<span class="buff dish" title="' +
          customs[p.dish].special +
          '">✦ ' +
          dishStatus() +
          "</span>",
      );
    if (p.boostedKills && p.level < 20)
      buffs.push(
        '<span class="buff xp" title="Potion XP bonus">XP+ ' +
          p.boostedKills +
          "</span>",
      );
    if (!p.rest && w.hp < bhp)
      buffs.push(
        '<span class="buff regen" title="Recovering health">✚ regen</span>',
      );
    el("vitals").innerHTML =
      row(
        "<span>Lv " +
          p.level +
          "</span><span>♥ " +
          w.hp +
          "/" +
          bhp +
          (w.hp < bhp
            ? p.rest
              ? " · " + Math.ceil(p.rest / 60) + "s"
              : " +"
            : "") +
          "</span>" +
          (w.chain
            ? '<span class="combo' +
              (w.chain === 2 ? " ready" : "") +
              '">⚔ ×' +
              w.chain +
              (w.chain === 2 ? " ★" : "") +
              "</span>"
            : "") +
          "<strong>" +
          p.coins +
          "g" +
          (p.job === 1 ? " · ➶ " + p.arrows : "") +
          "</strong>",
      ) +
      bar(w.hp, bhp, "#ff716e") +
      bar(w.energy, 100, "#5ed7ea") +
      bar(p.level === 20 ? need(p) : p.xp, need(p), "#ffd56a") +
      (buffs.length ? '<div class="buffs">' + buffs.join("") + "</div>" : "");
    el("location").textContent =
      (w.inside ? school(w).hall : areas[p.stage]) +
      (w.stage === tower
        ? p.rang
          ? " · Dawn chorus"
          : " · " + w.bells.filter((b) => b.taken).length + "/8"
        : w.level
          ? " · Lv " + w.level
          : "");
    el("context").hidden = !context();
    const g = atGate(w);
    el("context").textContent =
      context() === "Inspect"
        ? "Inspect"
        : context() === "Shortcut"
          ? technique[p.job]
          : context() === "Pickup"
            ? "Pick up ×" + nearby(w).length
            : g
              ? g.to === basement
                ? "↓ Basement · Lv 20"
                : known(g.to) || g.y === summitDeck
                  ? "To " + areas[g.to]
                  : "Enter portal"
              : context() === "Cart"
                ? "Road cart"
                : context() === "Enter"
                  ? "Enter"
                  : context() === "Exit"
                    ? "Leave hall"
                    : context() === "Train"
                      ? "Talk · " + school(w).teacher
                      : context() === "Ring"
                        ? "Ring bell"
                        : "Talk · " + (contact(w)?.name ?? context());
    el("perf").hidden = !perf;
    el("pause").textContent =
      (p.job !== traveler && points(p, true)) || points(p, false)
        ? "☰ +"
        : "☰";
  }
  buttons.forEach((b, k) => {
    el(b).hidden = p.job === traveler;
    if (p.job === traveler) return;
    const n = w.cool[k + 1],
      label = n ? (n / 60).toFixed(1) : skills[p.job][k];
    if (el(b).textContent !== label) el(b).textContent = label;
    el(b).classList.toggle(
      "cool",
      n > 0 || w.energy < [12, 20, 35][k] || p.arrows < arrowCost(p, k + 1),
    );
  });
  syncBoss();
}
function updateFX() {
  if (bannerTicks && !--bannerTicks) el("banner").classList.remove("show");
  if (delay && !--delay) el("toast").textContent = "";
  for (let j = particles.length - 1; j >= 0; j--) {
    const a = particles[j];
    a.x += a.vx;
    a.y += a.vy;
    a.vy -= 0.14;
    if (--a.n <= 0) {
      particles[j] = particles[particles.length - 1];
      particles.pop();
      particlePool.push(a);
    }
  }
  for (let j = floats.length - 1; j >= 0; j--) {
    const a = floats[j];
    a.y += a.n > 38 ? 1.55 : 0.48;
    a.x += a.dir * 0.33 * (a.n / 48);
    if (!--a.n) {
      floats[j] = floats[floats.length - 1];
      floats.pop();
      floatPool.push(a);
    }
  }
  for (let j = rings.length - 1; j >= 0; j--) {
    const a = rings[j];
    if ((a.r += 4) > 138) {
      rings[j] = rings[rings.length - 1];
      rings.pop();
      ringPool.push(a);
    }
  }
}
function tick() {
  const crowns = p.bosses,
    level = p.level;
  if (w.freeze) {
    w.freeze--;
    // Hit stop holds actors still, but effects and UI keep moving.
    updateFX();
    return;
  }
  const down = [...held.values()];
  const key = heldArm(p);
  const reach =
    key === "spear"
      ? specialty(p) === "spear"
        ? 135
        : 100
      : key === "kunai"
        ? 166
        : ["bow", "crossbow", "staff", "wand"].includes(key)
          ? 220
          : p.job === 0
            ? 62
            : 48;

  step(
    w,
    {
      move: +down.includes("right") - +down.includes("left"),
      jump,
      attack:
        tap ||
        down.includes("attack") ||
        (auto &&
          w.mobs.some(
            (m) =>
              m.hp && Math.abs(w.x - m.x) < reach && Math.abs(w.y - m.y) < 50,
          )),
      release,
      up: down.includes("up"),
      down: down.includes("down"),
      skill,
    },
    fx,
  );
  jump = release = tap = false;
  skill = 0;
  if (!w.hp) {
    show("Fall");
    return;
  }
  if (w.unlocked.length) {
    const names = w.unlocked.map((k) => beasts[k]).join(", ");
    const crown =
      crowns === p.bosses
        ? ""
        : p.bosses === 3
          ? " · Both crowns won! Claim your reward in Quests."
          : " · First crown won! Check Quests.";
    toast("Field Guide unlocked · " + names + crown);
  }
  if (w.unlocked.length || p.level !== level || w.t % 180 === 0) save();
  updateFX();
}
function frame(now: number) {
  lag += Math.min(100, Math.max(0, now - last));
  last = now;
  if (!screen) {
    const t = performance.now();
    while (lag >= 1000 / 60 && !screen) {
      tick();
      lag -= 1000 / 60;
    }
    simTime += performance.now() - t;
    if (sound) music(w.stage);
    const r = performance.now();
    draw(w);
    hud();
    renderTime += performance.now() - r;
    frames++;
    if (now - sample > 750) {
      el("perf").textContent =
        Math.round((frames * 1000) / (now - sample)) +
        " fps · sim " +
        (simTime / frames).toFixed(2) +
        " ms · draw " +
        (renderTime / frames).toFixed(2) +
        " ms";
      frames = simTime = renderTime = 0;
      sample = now;
    }
  } else {
    lag = frames = simTime = renderTime = 0;
    sample = now;
  }
  requestAnimationFrame(frame);
}
window.onresize = () => {
  resize();
  draw(w);
  if (screen === "Map") show("Map");
};
applyTouchMode();
resize();
draw(w);
show("Home");
requestAnimationFrame(frame);
