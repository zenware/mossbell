# Mossbell

[Play in a browser](https://zenware.github.io/mossbell/)

Guide a scarf-wearing cat through Honeyleaf Hill, Rosewind Ridge and Mooncap Keep. Pick up six bells in each area, then enter the gate at the right edge. Each bell heals one heart. Defeat the crowned slime to open the last gate.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move | Hold left or right | A / D or arrows |
| Jump, double jump | Tap up once, then again in the air | Space, W or Up |
| Swing sword | Hold sword | X or J |
| Pause and see score | Pause button | P or Escape |

Sound starts with the first control press. Tap the note to mute. Turn the phone sideways for a wider view. The game pauses when the tab is hidden. Only the best score persists in local storage. A refresh starts a new run.

## Development

Use Node 24 and npm. Run `npm ci`, `npm test`, then `npm run build`. Open index.html directly or run `npm run serve` with Python 3 and visit http://localhost:8080. Commit the rebuilt index.html alongside any source changes. Pages serves the root of main without an Actions workflow.

- src/world.ts contains the fixed 60 Hz simulation. It has no browser dependencies.
- src/art.ts builds pixel scenery on cached canvases and draws animated sprites.
- src/sound.ts schedules synthesized notes and effects with Web Audio.
- src/game.ts handles input, timing, UI, audio and rendering.
- src/shell.html supplies the screen layout. The build inlines the bundled JavaScript.

This is a single-player prototype. No backend, database, external assets, runtime dependencies or network requests are required. Tests check jumping, locked gates and replay of an entire run.
