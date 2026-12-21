# Mossbell 0.4

[Play The Bellkeeper’s Trail](https://zenware.github.io/mossbell/)

A solo browser action RPG. Start as a Traveler in Willowbell. You can fight with a wooden blade and earn levels before training.

## Finding your way

Walk out of Willowbell through one of three portals. Every road works in both directions. You arrive beside the return gate, so you can turn around immediately. The map records places you’ve visited and marks unknown exits. Suggested levels are optional.

Four towns along the roads have trainers. Explore buildings and talk to the people inside. You can decline training or switch classes for free later. Your weapon adapts, skill ranks are refunded and other progress stays with you.

Towns heal you on arrival. A road cart charges 500 GP per trip between towns you’ve already visited. Walking is free.

## Playing

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move | Left / right | A / D or arrow keys |
| Climb | Hold up at a ladder, down to descend | W / S |
| Jump | Hold ↑ on the right for height, press again in the air | Space |
| Drop through | Hold down and jump | S + Space |
| Attack | Hold crossed swords | X or J |
| Class movement | Lower left skill | Shift |
| Two combat skills | Top two skills | Q / E |
| Talk or explore | Nearby prompt | Enter |
| Collect nearby drops | Pick up | Z or Enter |
| Map / inventory / menu | Top buttons | M / B / P or Escape |

Health, energy and experience run from top to bottom. Skills use 12, 20 or 35 energy, which regenerates automatically. Menu includes automatic basic attacks, left-handed mode, sound, and FPS and simulation timing.

- Knight charges, stuns and hits groups. Ranger fires from range and backflips. Mage blinks and freezes. Rogue moves quickly and can ambush foes.
- Collect bells for healing and XP. Earn three attribute points and one skill rank per level up to level 20. Spend or reset points in Build.
- Claim optional rewards in Quests. After eight kills, equip the boots in Bag. Follow gold sparks over the third platform with three full jumps, timing the next jump at each apex.
- Fern sells gear in Willowbell. Equip or sell loot in Bag. Weapon materials change with power. Rarity is separate.
- Step out of the marked area while a spider winds up or a sprout tunnels. Their target stays fixed.
- Coins and gear need to land before pickup. A full bag leaves gear on the ground. Loose drops stay when you backtrack, but disappear on reload or character change.
- Defeat the Cap King and Sky Warden and collect the royal reward. The world stays open afterward.

## Saves

Three versioned localStorage slots per browser and origin. Progress saves periodically, on menu open, on travel and when leaving the page. Reloading starts you at the area entrance with fresh health and enemies. Use **Menu → Export save** for backups or to move devices. **Import save** on the title screen uses an empty slot. Private browsing or clearing site data can erase local progress. There is no server, account or multiplayer.

## Development

Use Node 24 and npm. Run `npm ci`, `npm test`, then `npm run build`. Open index.html directly or run `npm run serve` with Python 3 and visit http://localhost:8080. Commit the rebuilt index.html alongside source changes. GitHub Pages serves the root of main.

- src/world.ts runs the fixed 60 Hz simulation, including enemy behavior, movement, combat and routes.
- src/profile.ts holds character progression, seeded loot and save validation.
- src/art.ts renders procedural pixel scenery and layered character sprites on Canvas 2D.
- src/sound.ts synthesizes the soundtrack and effects with Web Audio.
- src/game.ts handles controls, menus, persistence, timing and effects.
- src/shell.html supplies the layout. The build inlines JavaScript without external assets or runtime dependencies.
