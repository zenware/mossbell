import {
  areas,
  gates,
  atGate,
  atCart,
  fare,
  ride,
  rescue,
  pickup,
  nearby,
  schoolStart,
  school,
  interaction,
  door,
  train,
  levels,
  merchant,
  elder,
  quests,
  claim,
  create,
  step,
  travel,
  type FX,
} from "./world.ts";
import {
  profile,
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
  slots,
  hues,
  itemName,
  effect,
  sell,
  value,
  add,
  maxHP,
  attack,
  need,
  points,
  total,
} from "./profile.ts";
import { draw, resize, particles, floats, rings, portrait } from "./art.ts";
import { enable, music, chime, unlock } from "./sound.ts";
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
  simTime = 0;
let jump = false,
  release = false,
  tap = false,
  skill = 0,
  auto = false,
  mirror = false,
  storageOK = true;
function read(i: number): Profile | null {
  try {
    const raw = localStorage.getItem(saves[i]);
    return raw ? parse(raw) : null;
  } catch {
    storageOK = false;
    return null;
  }
}
function save() {
  if (slot < 0) return;
  try {
    localStorage.setItem(saves[slot], JSON.stringify(p));
  } catch {
    storageOK = false;
    toast("Local save unavailable · export before leaving");
  }
}
function toast(s: string) {
  el("toast").textContent = s;
  delay = 170;
}
const fx: FX = (k, x, y, text) => {
  if (sound) chime(k === "nova" ? "slash" : k);
  if (text) {
    if (text.length > 12) toast(text);
    else
      floats.push({
        text,
        x,
        y,
        n: 48,
        color: k === "hurt" ? "#ff9d85" : k === "hit" ? "#fff6d0" : "#ffda67",
      });
  }
  if (k === "nova") rings.push({ x, y, r: 10 });
  for (let i = 0; i < (k === "slash" ? 2 : k === "jump" ? 5 : 13); i++)
    particles.push({
      x,
      y,
      vx: Math.random() * 4 - 2,
      vy: Math.random() * 3,
      n: 24,
      color: k === "hurt" ? "#ff5555" : k === "bell" ? "#ffdb39" : "#fff9cc",
    });
};
function clean() {
  held.clear();
  jump = release = tap = false;
  skill = 0;
  document.querySelectorAll(".held").forEach((b) => b.classList.remove("held"));
}
function resetFX() {
  particles.length = floats.length = rings.length = 0;
  el("toast").textContent = "";
  delay = 0;
}
function start(i: number, a: Profile) {
  slot = i;
  p = a;
  w = create(p);
  resetFX();
  draw(w);
  close();
  if (!w.stage) toast("Walk right to explore the roads →");
}
function arrive() {
  resetFX();
  draw(w);
  close();
  toast(areas[w.stage] + (w.level ? " · Lv " + w.level : " · Health restored"));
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
function home() {
  const items = saves.map((_, i) => read(i));
  let html =
    '<h1>Mossbell</h1><div class="kicker">The Bellkeeper’s Trail</div><div class="slots">';
  items.forEach((a, i) => {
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
    button("Import save", () => el("file").click(), "", items.every(Boolean));
  return (
    html +
    '<small style="margin-top:10px">' +
    (!storageOK
      ? "Storage unavailable or unreadable. Export before closing."
      : items.every(Boolean)
        ? "All slots full · manage in Menu"
        : "Saved on this device · v0.4") +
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
    "<p>Start as a Traveler. Explore beyond Willowbell to learn a class.</p>" +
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
            if (localStorage.getItem(saves[editing]) !== null) {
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
  return !!(p.visited & (1 << i));
}
function mapPage() {
  const routes = gates[p.stage].slice().sort((a, b) => a.x - b.x);
  return (
    "<h2>" +
    areas[p.stage] +
    "</h2><small>Walk to a portal and press Enter or tap its prompt. You can return through the same gate.</small>" +
    routes
      .map(({ x, to }) =>
        tile(
          "<span>" +
            (Math.abs(w.x - x) < 46 ? "Here" : x < w.x ? "← Left" : "Right →") +
            "</span>" +
            (known(to) ? areas[to] : "Unexplored road"),
        ),
      )
      .join("") +
    "<h3>Travel journal</h3>" +
    areas
      .map((name, i) =>
        known(i)
          ? "<p><strong>" +
            name +
            "</strong><small>" +
            gates[i]
              .filter((g) => known(g.to))
              .map((g) => areas[g.to])
              .join(" · ") +
            "</small></p>"
          : "",
      )
      .join("")
  );
}
function cartPage() {
  const choices = areas
    .map((a, i) =>
      i !== p.stage && known(i) && !levels[i]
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
    (same
      ? "<p>You already train here.</p>"
      : p.job === traveler
        ? ""
        : "<p>Changing class refunds your skill points. Your weapon adapts and you keep your progress.</p>") +
    row(
      button("Leave hall", leaveHall) +
        (same
          ? ""
          : button(
              (p.job === traveler ? "Become " : "Switch to ") + jobs[j],
              () => {
                if (train(w)) {
                  resetFX();
                  close();
                  draw(w);
                  fx("portal", w.x, w.y + 35);
                  toast("Training complete · " + jobs[j]);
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
  if (action === "Enter" || action === "Exit") {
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
    if (g && travel(w, g.to)) arrive();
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
              "<small>" +
              (skill
                ? i
                  ? "+12% damage per rank"
                  : "Faster cooldown"
                : ["Attack", "Max health", "Run speed", "Crit and rare drops"][
                    i
                  ]) +
              "</small></span>" +
              button(
                "+",
                () => {
                  a[i]++;
                  if (!skill && i === 1) w.hp += 4;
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
    list(false) +
    (p.job === traveler
      ? "<p>Skill points are saved until you train.</p>"
      : list(true))
  );
}
function bag() {
  return (
    "<p>" +
    p.coins +
    " gold · " +
    p.bag.length +
    "/40 items. Make space before picking up more gear.</p>" +
    slots
      .map(
        (name, k) =>
          "<strong>" +
          name +
          "</strong>" +
          p.bag
            .map((it, i) => {
              if (it.slot !== k) return "";
              const on = p.gear[k] === i;
              return tile(
                '<span style="color:' +
                  hues[it.tier] +
                  '">' +
                  itemName(p.job, it) +
                  "<small>" +
                  effect(it) +
                  "</small></span>" +
                  button(
                    on ? "Worn" : "Equip",
                    () => {
                      p.gear[k] = i;
                      w.hp = Math.min(w.hp, maxHP(p));
                      show("Bag");
                    },
                    on ? "on" : "green",
                    on,
                  ) +
                  (on
                    ? ""
                    : button("Sell " + value(it), () => {
                        sell(p, i);
                        show("Bag");
                      })),
              );
            })
            .join(""),
      )
      .join("<br>")
  );
}
function shop() {
  const stock: Item[] = [0, 1, 2, 3].map((slot) => ({
    slot,
    tier: 1,
    power: 2 + Math.floor(p.level / 3),
    perk: -1,
  }));
  stock.push(
    { slot: 2, tier: 2, power: 5, perk: 0 },
    { slot: 0, tier: 2, power: 8, perk: 1 },
  );
  return (
    "<h2>Fern’s outfitter</h2><p>“See gold dust above the middle of a trail? Jump from a high ledge there. Hold each jump to reach the cloud path.”</p><strong>" +
    p.coins +
    " gold · Equip purchases in Bag</strong>" +
    stock
      .map((it) => {
        const price = it.tier === 2 ? 125 : value(it) * 2;
        return tile(
          "<span>" +
            itemName(p.job, it) +
            "<small>" +
            effect(it) +
            "</small></span>" +
            button(
              price + "g",
              () => {
                p.coins -= price;
                add(p, it);
                show("Shop");
              },
              "green",
              p.coins < price || p.bag.length >= 40,
            ),
        );
      })
      .join("")
  );
}
function journal() {
  return (
    "<h2>Pipkin’s requests</h2><p>" +
    (p.bosses === 3
      ? "“Listen! The bells of Willowbell are ringing again. The valley is yours to explore.”"
      : "“Bring the bells back to Willowbell. They’ll sing again when both crowns fall.”") +
    "</p><strong>" +
    p.kills +
    " kills · " +
    total(p) +
    "/48 bells · " +
    ((p.bosses & 1) + (p.bosses >> 1)) +
    "/2 crowns</strong>" +
    quests(p)
      .map((q, i) =>
        tile(
          "<span>" +
            q.name +
            "<small>" +
            q.goal +
            " · " +
            q.prize +
            "</small></span>" +
            button(
              p.quests & (1 << i) ? "Done" : "Claim",
              () => {
                claim(w, i, fx);
                show("Quests");
              },
              "green",
              !!(p.quests & (1 << i)) || !q.done || p.bag.length >= 40,
            ),
        ),
      )
      .join("") +
    "<small>Keep one bag slot free to claim rewards.</small>"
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
        button(auto ? "Auto attack on" : "Auto attack off", () => {
          auto = !auto;
          show("Menu");
        }) +
        button(mirror ? "Left-handed" : "Right-handed", () => {
          mirror = !mirror;
          el("hud").classList.toggle("mirror", mirror);
          show("Menu");
        }) +
        button("Export save", download) +
        button("Characters", () => {
          save();
          slot = -1;
          show("Home");
        }),
    ) +
    "<p>Hold attack to swing or shoot. Hold jump for height, tap again in the air. Hold ↑ on a ladder to climb. Press ↓ and jump to drop through a platform.</p><small>A/D move · W/S climb · Space jump · X attack · Shift evade · Q/E skills · Enter interact · Z pick up · M map · B bag · P pause</small>" +
    grid(
      button("Delete character", () => show("Delete")) +
        button("View roads", () => show("Map"), "green"),
    )
  );
}
function show(page: string) {
  const scroll = page === screen ? main.scrollTop : 0;
  screen = page;
  clean();
  enable(false);
  if (slot >= 0) save();
  el("hud").hidden = true;
  el("shade").hidden = false;
  actions.length = 0;
  main.className = page === "Home" ? "home" : "";
  const nav =
    "<nav>" +
    button("Play", close, "green") +
    ["Map", "Bag", "Build", "Quests", "Menu"]
      .map((a) => button(a, () => show(a), a === page ? "on" : ""))
      .join("") +
    "</nav>";
  const pages: Record<string, () => string> = {
    Map: mapPage,
    Cart: cartPage,
    Train: trainer,
    Bag: bag,
    Build: build,
    Quests: journal,
    Shop: shop,
    Menu: menu,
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
            localStorage.removeItem(saves[slot]);
            slot = -1;
            show("Home");
          }),
      );
  else main.innerHTML = nav + pages[page]();
  if (page !== "Home") portraits([page === "Create" ? draft : p]);
  else portraits(saves.map((_, i) => read(i)));
  main.scrollTop = scroll;
}
function download() {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(p)], { type: "application/json" }),
  );
  link.download = p.name + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
el("file").onchange = async (e) => {
  const field = e.target as HTMLInputElement,
    f = field.files?.[0];
  field.value = "";
  if (!f) return;
  try {
    if (f.size > 65536) throw Error();
    const a = parse(await f.text());
    const i = saves.findIndex((k) => localStorage.getItem(k) === null);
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
    (!atGate(w) || p.bag.length < 40 || loot.some((d) => d.kind === "coins"))
  )
    return "Pickup";
  if (atGate(w)) return "Portal";
  if (atCart(w)) return "Cart";
  if (school(w)) return interaction(w);
  if (!p.stage && w.y <= 44) {
    if (Math.abs(w.x - merchant) < 55) return "Shop";
    if (Math.abs(w.x - elder) < 55) return "Quests";
  }
  return "";
}
el("context").onclick = () => {
  interact();
};
el("pause").onclick = () => show("Menu");
el("map").onclick = () => show("Map");
el("bag").onclick = () => show("Bag");
const buttons = ["dash", "one", "two"];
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
for (const b of document.querySelectorAll<HTMLButtonElement>("footer button")) {
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    press(String(e.pointerId), b.id);
  };
  b.onpointerup =
    b.onpointercancel =
    b.onlostpointercapture =
      (e) => lift(String(e.pointerId));
  b.onpointermove = (e) => {
    const k = String(e.pointerId),
      from = held.get(k),
      to = document
        .elementFromPoint(e.clientX, e.clientY)
        ?.closest("button")?.id;
    const pad = ["left", "right", "up", "down"];
    if (from && to && from !== to && pad.includes(from) && pad.includes(to)) {
      lift(k);
      press(k, to);
    }
  };
}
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
window.onpagehide = save;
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
function hud() {
  const key = [
    w.inside,
    p.bells[p.stage],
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
    maxHP(p),
    points(p, true),
  ].join();
  if (key !== prev) {
    prev = key;
    el("vitals").innerHTML =
      row(
        "<span>Lv " +
          p.level +
          "</span><span>♥ " +
          w.hp +
          "/" +
          maxHP(p) +
          "</span><strong>" +
          p.coins +
          "g</strong>",
      ) +
      bar(w.hp, maxHP(p), "#ff716e") +
      bar(w.energy, 100, "#5ed7ea") +
      bar(p.level === 20 ? need(p) : p.xp, need(p), "#ffd56a");
    el("location").textContent =
      (w.inside ? school(w).hall : areas[p.stage]) +
      (w.level
        ? " · Lv " +
          w.level +
          " · " +
          w.bells.filter((b) => b.taken).length +
          "/6"
        : "");
    el("context").hidden = !context();
    const g = atGate(w);
    el("context").textContent =
      context() === "Pickup"
        ? "Pick up ×" + nearby(w).length
        : g
          ? known(g.to)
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
                  : "Talk · " + context();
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
    el(b).classList.toggle("cool", n > 0 || w.energy < [12, 20, 35][k]);
  });
}
function tick() {
  const crowns = p.bosses,
    level = p.level;
  if (w.freeze) {
    w.freeze--;
    return;
  }
  const down = [...held.values()];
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
              m.hp &&
              Math.abs(w.x - m.x) < [70, 220, 220, 55, 55][p.job] &&
              Math.abs(w.y - m.y) < 50,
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
  if (crowns !== p.bosses) {
    toast(
      p.bosses === 3
        ? "Both crowns won! Claim your reward in Quests."
        : "First crown won! Check Quests.",
    );
    save();
  } else if (p.level !== level || w.t % 180 === 0) save();
  if (delay && !--delay) el("toast").textContent = "";
  for (let j = particles.length - 1; j >= 0; j--) {
    const a = particles[j];
    a.x += a.vx;
    a.y += a.vy;
    a.vy -= 0.14;
    if (--a.n <= 0) particles.splice(j, 1);
  }
  for (let j = floats.length - 1; j >= 0; j--) {
    const a = floats[j];
    a.y += 0.6;
    if (!--a.n) floats.splice(j, 1);
  }
  for (let j = rings.length - 1; j >= 0; j--)
    if ((rings[j].r += 8) > 138) rings.splice(j, 1);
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
    if (sound) music(school(w) ? (w.stage - schoolStart) % 3 : w.stage);
    draw(w);
    hud();
    frames++;
    if (now - sample > 750) {
      el("perf").textContent =
        Math.round((frames * 1000) / (now - sample)) +
        " fps · sim " +
        (simTime / frames).toFixed(2) +
        " ms/frame";
      frames = simTime = 0;
      sample = now;
    }
  } else {
    lag = frames = simTime = 0;
    sample = now;
  }
  requestAnimationFrame(frame);
}
window.onresize = () => {
  resize();
  draw(w);
};
resize();
draw(w);
show("Home");
requestAnimationFrame(frame);
