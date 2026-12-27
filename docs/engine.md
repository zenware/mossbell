# Engine notes and the game dev cheat sheet

Reference: [gamedev-cheatsheet.com](https://gamedev-cheatsheet.com) by Nicolas Zu
([@NicolasZu](https://x.com/NicolasZu)) — "Game dev terms to use in your AI
prompts". It covers 39 concepts across seven chapters (3D basics, game feel,
game loop & time, collisions & queries, systems, textures & materials, and
drawing less), each with a live demo and a ready-to-paste prompt line.

This page adapts those ideas to Mossbell: which ones the codebase already
implements, where they live, which ones do not apply to a 2D Canvas game, and
which are worth borrowing next. It is a working reference for engine changes.

## Is Mossbell a custom procedural game engine?

**Yes — a small, purpose-built engine.** It has the engine-shaped concerns that
most games would otherwise import from a framework:

| Engine concern            | Mossbell implementation                                                                                                                                                                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Game loop and timing      | Fixed 60 Hz accumulator in `src/game.ts` (`frame`, `tick`), render on `requestAnimationFrame`                                                                                                                                                                                  |
| Deterministic simulation  | `src/world.ts` (`step`) advances in integer ticks from profile + input; physics, combat, drops, AI and timers live here                                                                                                                                                        |
| Input layer               | Keyboard, multi-touch action buttons and a draggable floating stick normalized into held actions and edge flags in `src/game.ts`; dead zone and dominant-axis output live in `src/touch.ts`                                                                                    |
| Rendering                 | Canvas 2D scene graph by convention: `src/art.ts` camera, baked layers and draw order; `src/brush.ts`, `src/landscape.ts`, `src/scenery.ts`, `src/costume.ts`, `src/creatures.ts` draw everything from code                                                                    |
| Procedural asset pipeline | No image or audio files ship: 15 enemy species built from curves and cached poses (`src/creatures.ts`), heroes and equipment (`src/costume.ts`), landscapes (`src/scenery.ts`), and a Web Audio score synthesizer (`src/sound.ts`). PNG icons are generated in `src/icons.mjs` |
| Content and rules data    | `src/regions.ts` (map ring, gates, encounters), `src/layout.ts` (platform geometry), `src/lore.ts`, `src/profile.ts` (progression, seeded loot, saves), `src/wardrobe.ts`, `src/workshop.ts`                                                                                   |
| Persistence               | Versioned localStorage slots, save migration and validation (`src/profile.ts`, `src/game.ts`)                                                                                                                                                                                  |
| Platform shell            | Single-file build (`build.mjs`, esbuild), installable manifest, hash-versioned service worker (`src/worker.js`)                                                                                                                                                                |
| Tooling                   | Deterministic unit/simulation tests (`test.mjs`) and headless economy/pacing runs (`pace.mjs`)                                                                                                                                                                                 |

It is deliberately **not a general-purpose engine**: there is no editor, scene
graph, scripting layer, ECS, physics or audio middleware, asset loader, or 3D
pipeline. The "engine" and the game are the same codebase, with a clean split
between `world.ts` (simulation), `art.ts` (presentation), and `game.ts` (shell,
input, menus, persistence). That is the same shape as a custom engine, just
scoped to one game.

Practical consequence: Mossbell has no runtime dependencies and stays fully
offline, at the cost of reimplementing anything the game needs. The cheat sheet
is a good checklist for which reimplementations matter.

## Cheat sheet coverage

Status legend: **Yes** implemented, **Partial** a working variant or analogue,
**N/A** does not apply to this 2D Canvas pipeline, **Gap** not present and only
worth adding if the game's scale calls for it.

### 3D basics

| Concept         | In Mossbell                                                                                                               | Status |
| --------------- | ------------------------------------------------------------------------------------------------------------------------- | ------ |
| Z-fighting      | No depth buffer; ordering is explicit draw order and baked layers in `src/art.ts`.                                        | N/A    |
| Fragment shader | No shaders; effects are Canvas 2D paths, gradients, `globalAlpha` and tints (`src/brush.ts`, `src/art.ts`).               | N/A    |
| Billboarding    | Damage numbers and labels (`floats` in `src/game.ts`, `label`/warning text in `src/art.ts`) are already screen-facing 2D. | N/A    |
| Normals         | No lighting vectors; `daylight()` is a tint overlay and collision uses axis-aligned boxes and ledge crossings.            | N/A    |

### Game feel

| Concept                   | In Mossbell                                                                                                                                                                                                                    | Status  |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------- |
| Hit stop                  | `impactPause()` sets `w.freeze` from hit weight (1–4 ticks, about 17–67 ms; player hurt is 3 ticks / 50 ms). `tick()` pauses the simulation while `updateFX()` keeps particles, floating text, rings and toasts moving.        | Yes     |
| Coyote time               | `coyoteTicks = 6` (100 ms) in `src/world.ts`; refreshed on landing, consumed on jump, cleared on drop-through. Covered by a test.                                                                                              | Yes     |
| Screen shake              | `w.trauma` (0–1) rises by 0.24–0.6 per hit in `impactPause()` and decays by 1 per second. `src/art.ts` offsets the view by max 8/5 px × trauma² × smooth deterministic value noise, with reduced-motion opt-out.               | Yes     |
| Input buffering           | Jump press sets `w.buffer = 7` (about 117 ms); fires on the first grounded or air-jump frame, then clears. Flags survive a freeze because `tick()` returns before consuming them.                                              | Yes     |
| Invincibility frames      | `w.immune = 65` ticks (about 1.08 s) after `hurt()`, knockback included; sprite blinks at `immune % 6 < 4` (`src/art.ts`); dash and special moves set shorter windows.                                                         | Yes     |
| Acceleration and friction | Per-tick velocity smoothing: `vx += (target - vx) * (ground ? 0.46 : 0.26)`, knockback push decays by `0.82`, gravity varies by vertical phase (`src/world.ts`).                                                               | Yes     |
| Easing                    | Camera follow is exponential smoothing (`camera += (cameraTarget - camera) * 0.13`); there is no tween/easing helper.                                                                                                          | Partial |
| Camera deadzone           | Trail camera holds still inside a centred box a quarter of the screen wide; crossing an edge moves the target by the exact overshoot, then the camera eases toward it (`src/art.ts`). Town views keep their own follow camera. | Yes     |
| Squash and stretch        | Creature draw scale squashes on windup, plunge, jump and stride, with inverse scale on the cross axis (`src/creatures.ts`).                                                                                                    | Yes     |

### Game loop and time

| Concept        | In Mossbell                                                                                                                                                                                           | Status                |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| Delta time     | Not used in simulation. Everything is expressed per fixed tick, which is the stronger form of frame-rate independence; wall-clock time only drives the frame accumulator and audio.                   | Yes (via fixed ticks) |
| Frame budget   | `frame()` times `tick()` and `draw(w)` + `hud()` separately and shows fps, sim ms and draw ms behind **Menu → Show metrics** (`#perf`).                                                               | Yes                   |
| Time slicing   | All mobs update every tick linearly; populations are only a handful per map (`packs` in `src/world.ts`), so it is unnecessary today.                                                                  | Gap                   |
| Fixed timestep | Core design: `lag` accumulates elapsed ms (clamped to 100 ms), `while (lag >= 1000/60)` runs `tick()`, then one draw per animation frame. The simulation is deterministic under a given input stream. | Yes                   |

### Collisions and queries

| Concept              | In Mossbell                                                                                                                                                                                                                                                         | Status               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- |
| Tunneling            | Landings use a swept vertical crossing (`w.y >= y && w.y + w.vy <= y`). Projectiles test the whole segment from last tick to current tick against targets with `sweptHit()` in `src/world.ts`; enemy body contact remains a per-tick AABB check. Covered by a test. | Yes                  |
| Spatial partitioning | No broadphase; projectiles scan `w.mobs` (about six enemies per trail). Fine at this scale.                                                                                                                                                                         | Gap (not needed yet) |
| Raycasting           | No rays; ranged attacks spawn travelling `shots`, and AI uses distance/height thresholds (`src/world.ts`).                                                                                                                                                          | Gap                  |
| Hitbox and hurtbox   | Attack range, vertical window (`abs(Δy) < 60`) and per-swing hit tracking (`hit` array per projectile, `m.home` keys); enemy contact is AABB; active frames are implicit in timers and pose phase.                                                                  | Partial              |

### Systems

| Concept              | In Mossbell                                                                                                                                                                                                                                                                              | Status  |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------- |
| Chunk streaming      | Areas are compact, hand-authored strips (`src/layout.ts`); `create`/`arrive` rebuild the world on travel, and scenery layers are baked per visit. No streaming needed.                                                                                                                   | N/A     |
| Steering behaviors   | AI uses deterministic per-species patterns, patrol clamps and windup/recovery timers instead.                                                                                                                                                                                            | Gap     |
| Particle system      | `fx()` uses `spawnParticle`, `spawnFloat` and `spawnRing` backed by preallocated free lists in `src/game.ts` (512 particles, 64 labels, 8 rings; grows with a one-time console warning if exhausted). `updateFX()` advances them, including during hit stop; reduced motion cuts counts. | Yes     |
| Finite state machine | Implicit states: per-species `switch` on `kind`, plus `phase`, `storm`, `aim`, `stun`, `t`, and player flags (`ground`, `rope`, `dash`). No explicit transition table.                                                                                                                   | Partial |
| A\* pathfinding      | Not used; levels are side-view platforms with lanes and patrol ranges.                                                                                                                                                                                                                   | N/A     |
| Object pooling       | Bullets recycle through `w.shotPool` via `nextShot()`/`retireShot()` and in-place compaction in `step()` (`src/world.ts`); effects use the `src/game.ts` free lists. Shot-recycling path is covered by a test.                                                                           | Yes     |
| Seeded noise         | Seeded PRNG in `src/profile.ts` (`random(p)`, Lehmer, seed saved) drives loot, crits and drops; `src/art.ts` and `src/sound.ts` have separate deterministic seeds. World geometry is authored, not noise-generated. `Math.random` is confined to cosmetics, audio and new save seeds.    | Partial |

### Textures and materials

| Concept                | In Mossbell                                                                                                                                                                                             | Status                |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------- |
| Texture atlas          | No textures. The analogue is the on-demand creature pose bitmap cache keyed by species + frame (`src/creatures.ts`), cleared on area change, with hero face caching in `src/art.ts`.                    | N/A (analogue exists) |
| UV mapping             | No meshes or textures.                                                                                                                                                                                  | N/A                   |
| Texture filtering      | Canvas 2D `imageSmoothingEnabled`; no texture sampling controls.                                                                                                                                        | N/A                   |
| Mipmaps                | No textures; resolution is capped by logical pixel size and DPI in `resize()` (`src/art.ts`).                                                                                                           | N/A                   |
| Sprite sheet animation | Procedural equivalent: 16 authored poses per creature, selected by simulated tick `t` at a species rate, then rasterized and cached (`src/creatures.ts`). Animation speed is decoupled from render fps. | Yes (analogue)        |
| Normal map             | No per-pixel lighting; detail is painted with paths and gradients.                                                                                                                                      | N/A                   |
| PBR maps               | No material system; shading is baked into `brush.ts`/`scenery.ts` colors.                                                                                                                               | N/A                   |

### Drawing less

| Concept         | In Mossbell                                                                                                                                                                                                            | Status             |
| --------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------ |
| Draw calls      | Canvas 2D has no draw-call API, but the same discipline shows up as baked static layers (`far`, `near`, `ground` in `src/art.ts`), cached scenery, cached actor poses, and skipping off-screen mobs (`m.x` vs camera). | Partial (analogue) |
| Overdraw        | Baked layers avoid re-rasterizing scenery; reduced motion cuts particle counts. No overdraw counter or fill-rate pass.                                                                                                 | Partial            |
| Frustum culling | Mobs outside the camera window are skipped in `draw()`; the world is a single screen-wide strip, so there is no general bounding-volume culling.                                                                       | Partial            |
| Level of detail | No LOD system; the equivalent levers are cached poses, capped canvas resolution, and fixed decorative counts.                                                                                                          | N/A                |

## Adopted from the cheat sheet

The gaps identified in the first pass have been closed where they mattered:

- **Effects during hit stop:** `updateFX()` runs before the freeze return in
  `tick()`, so particles, floating damage numbers, rings and toasts keep
  animating while actors are paused.
- **Frame budget:** `#perf` now reports simulation ms and draw/HUD ms
  separately, alongside fps.
- **Trauma-based screen shake:** integer `shake`/`kick` counters were replaced
  by a 0–1 trauma value with quadratic amplitude and smooth deterministic
  value noise, still disabled under reduced motion.
- **Camera deadzone:** the trail camera holds still inside a centred box a
  quarter of the screen wide and only moves by the player's overshoot past an
  edge, keeping small steps and turnarounds steady.
- **Object pooling:** bullets recycle through `w.shotPool`, and particles,
  floating labels and rings come from preallocated free lists in
  `src/game.ts`. Pools grow with a warning if they ever run out.
- **Swept projectile collision:** every projectile tests its whole path
  between ticks against players, crates and enemies instead of only its new
  position.

## HUD and feedback vocabulary pass

A pass over common game-development vocabulary found most concepts already in
Mossbell (telegraphing, invincibility frames, hit stop, knockback, damage
numbers, loot drops, elites, fast travel, parallax layers and the world map).
Five missing HUD and feedback ideas were added as small, local changes:

- **Location banner:** `#banner` in `src/shell.html` fades in once per area or
  hall change, driven by `placeInfo()` and `showBanner()` in `src/game.ts`.
  Its subtitle carries the old arrival hints for the tower and basement.
- **Boss health bar:** `bossStatus()` in `src/world.ts` snapshots the living
  boss's health, phase and locked dodge warning from the same timers as the
  canvas telegraph. `syncBoss()` updates `#bossbar`; the canvas keeps only the
  lane and flood warnings.
- **Combo counter:** the vitals row shows `⚔ ×1` / `⚔ ×2 ★` from `w.chain`,
  matching the existing gold attack button without changing the combo rules.
- **Buff icons:** specialty meals, the potion XP buff and active regeneration
  render as compact `.buff` chips inside the vitals panel.
- **Rarity glow:** gear drops with tier 1 or better emit a pulsing halo in
  `drops()` (`src/art.ts`) using the same `hues[tier]` palette as the inventory.

`test.mjs` covers the boss snapshot's phase and warning transitions.

## Remaining ideas

1. **Render interpolation (optional).** Draw still shows the latest 60 Hz
   tick. On high-refresh displays each simulation state is shown twice; if
   motion ever looks steppy, keep previous and current state and interpolate
   only the draw transform.
2. **Explicit state machines for complex actors.** A small transition table
   (state, event, next state, enter/update/exit) would make bosses and future
   enemies easier to extend than growing `phase`/`storm`/`aim` conditionals.
3. **Scale-driven optimizations only when needed.** Time slicing, spatial
   partitioning, A\*, steering, chunk streaming, LOD, atlases, shaders or PBR
   solve scale or 3D problems this game does not have at its current entity
   counts, map sizes and Canvas 2D pipeline. Revisit if any of those change.

## Prompt checklist for engine changes

Adapted from the cheat sheet's one-line prompt snippets. Paste the relevant
lines when asking an AI to change Mossbell:

- **Time:** keep simulation in `src/world.ts` at fixed 60 Hz ticks; express
  durations in ticks (6 ticks = 100 ms, 60 ticks = 1 s); never use frame delta
  or wall-clock time inside `step()`.
- **Game feel:** timers and windows live in `World` and tick down in `step()`;
  put coroutine-like sequences in fields such as `phase`, `storm`, `cool`;
  preserve input buffering and coyote time when editing movement.
- **Hit stop:** freeze simulation briefly on impact, but keep input capture,
  particles, floating text and UI responsive; skip cosmetic motion under
  `presentation.reduced`.
- **Collisions:** test the swept segment when an object can move more than about
  half its hitbox per tick; keep per-swing hit lists so one attack damages a
  target once.
- **Determinism:** use `random(p)` for anything that affects gameplay or saves
  and store it in the profile; reserve `Math.random` for visuals and audio.
  Tests must still pass with identical inputs.
- **Rendering:** draw procedurally in the existing modules and cache baked
  layers/poses rather than adding image assets; bound caches to the current
  area; skip off-screen actors; cap DPI as `resize()` does.
- **Performance:** measure before optimizing; time simulation and draw/HUD
  separately against 16.67 ms (`#perf`); fix the largest cost first; prefer
  preallocation and reuse for high-churn objects and bullets.
- **Easing:** move UI or camera over a known duration with a 0–1 progress value
  and an easing curve (about 0.3 s for UI, overshoot sparingly), never with a
  per-frame random step.

## Adding a location theme or extra map

Stage IDs are save keys, so never reorder or reuse IDs `0–36`. Append new
areas after `36`; the save parser, `visited`/`crates`/`secrets` bitsets and the
map's `elevationMap()` accept appended IDs automatically.

Rendering is deliberately one step removed from stage IDs:

- **Vista themes (`src/scenery.ts`):** `vista()` and the `colors` palette table
  are keyed by vista theme ID, not stage ID. `src/themes.ts` holds the
  `vistas` table; new maps can point at an existing vista theme immediately.
  A brand-new vista theme appends one palette row, a `vista()` switch case and
  any ground-cover entries, then increments `vistaThemeCount`.
- **Platform themes (`src/landscape.ts`):** `platform()` takes a named
  `PlatformTheme` from `platformThemes` (`garden`, `pier`, `sand`, `gem`,
  `stone`, `plain`, and their accent variants). `src/themes.ts` maps each
  stage to one of those names. Adding a new string to `platforms` fails the
  TypeScript build until a matching look exists in `platformThemes`.
- **Ambient cues (`src/art.ts`):** indoor daylight opt-out, wind, rain,
  fireflies and gold motes read the stage's vista theme, so a new map that
  reuses a cave or desert vista inherits the matching atmosphere.
- **Music (`src/regions.ts` + `src/sound.ts`):** `themes[stage]` selects one
  of the musical settings; each new stage still gets its own seeded score.
- **Towns:** `isTownStage()`/`townStages` in `src/regions.ts` mark the five
  real towns. Do not create a non-town map at level `0`; map labels, cart
  travel and the atlas read this explicit list instead of `!levels[id]`.

The current world uses that pipeline for eight off-atlas spurs (areas
`37–44`, listed in the exported `spurs` table): Overgrown Temple,
Bioluminescent Grotto, Leviathan Graveyard, Glacier Cave, Airship Dock,
Bamboo Forest, Cliffside Monastery and Clockwork Tower. Each hangs off a
branch trail, has a symmetric return gate, six or seven authored shelves,
two upper-deck roosts, its own vista palette/case, and reuses a platform theme.
Clockwork Tower reaches 212 units so it also receives the class shortcut.

To add an off-atlas spur such as a grotto or temple:

1. Append the area name, music theme, level, vista index and platform theme.
2. Add a `paths[newId]` shelf list in `src/layout.ts` (and any climb/cloud
   geometry); the map preview reads the same layout.
3. Add `packs[newId]` in `src/world.ts` and optional `roosts[newId]` for upper
   decks. Add gates both ways with `road()` or matching `gates[...]` entries.
4. Give the new area a `scenery.ts` vista case only if it needs a new visual
   family; otherwise reuse an existing vista ID and palette.
5. Update `test.mjs` expectations if the map topology (ring/branches) changes.
   The atlas pin ring still draws the 20-node circuit and five branches; an
   off-atlas spur appears in its parent area's exit list without a new pin.

## Where to look

- Loop, input, UI, effects and persistence: `src/game.ts`
- Simulation, combat, AI, drops and routing: `src/world.ts`
- Rendering, camera, baked layers: `src/art.ts` plus `brush.ts`, `scenery.ts`,
  `landscape.ts`, `costume.ts`, `creatures.ts`; stage → vista/platform theme
  mapping lives in `src/themes.ts`
- Content data: `regions.ts`, `layout.ts`, `lore.ts`, `wardrobe.ts`,
  `workshop.ts`, `profile.ts`
- Audio: `src/sound.ts`
- Build, offline shell and tests: `build.mjs`, `src/worker.js`, `test.mjs`,
  `pace.mjs`
