# Cinderheart

![make.fun](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600.svg)
![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/regret-1029/deckbuilder-game/rank.svg)
![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261211-1600/regret-1029/deckbuilder-game/reward.svg)

A roguelike deckbuilder about carrying the last cinder of a drowned
lighthouse up a flooded tower of bells. Build a deck of ember, tide and
bell cards, gather relics, read enemy intents, and silence the Bellkeeper
on floor 15 before your heart goes out.

Entered in the make.fun bounty
[Make the best roguelike deckbuilder game](https://make.fun/c/best-roguelike-deckbuilder-game-20261211-1600)
([bounty page](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261211-1600)).

## Play

```sh
node serve.ts        # then open http://localhost:8080
```

Or serve `game/` with any static file server. No build step, no network,
no libraries — vanilla JS, DOM/CSS and inline SVG art, with WebAudio
synthesis for every sound.

## Controls

- **Mouse**: click a glowing room to climb; click a card to select it,
  then click an enemy to strike (self/all cards play on the second click).
  Right-click or Esc deselects. Click potions to drink, piles to inspect.
- **Keyboard**: `1`–`9` select/play cards, `E` or `Enter` ends the turn,
  `D` opens the deck viewer, `M` mutes, `R` reseeds on the title screen.

## The run

- 15 floors of branching rooms: battles, elites, events, campfires,
  shops, treasure — and the Bellkeeper at the top, who cracks at half
  health and rings in Bell Moths.
- 39 buildable cards across attack/skill/power and ember/tide/bell/ash/
  thorn families, with rarities, upgrades, Retain and Exhaust.
- Mechanics: Block, Strength, Dexterity, Vulnerable, Weak, Frail, Burn,
  Thorns, powers that persist through a fight, and telegraphed enemy
  intents (attack / defend / buff / debuff / summon / curse).
- 14 relics wired into combat and economy, 5 potions, 6 written events
  with real trade-offs, card rewards after every battle, a shop with
  card removal, and rest sites that heal or smith.
- Seeded runs: the seed on the title screen fully determines the map,
  shuffles and enemy rolls, so a climb can be replayed exactly.

## Layout

- `game/index.html` — shell and all CSS (parchment cards, intent badges,
  branching map, floating damage numbers).
- `game/src/rng.js` — mulberry32 seeded RNG and helpers.
- `game/src/cards.js` — the card pool, starter deck, generated rules text.
- `game/src/enemies.js` — enemy definitions, intent patterns, SVG art.
- `game/src/relics.js` — relics, potions and event data.
- `game/src/audio.js` — WebAudio synthesis: card, hit, bell, coin, pad.
- `game/src/state.js` — run state and branching map generation.
- `game/src/combat.js` — turn engine: energy, block, statuses, AI.
- `game/src/render.js` — DOM rendering for every screen.
- `game/src/shots.js` — staged screenshot scenes (`?shot=1` … `?shot=4`).
- `game/src/main.js` — screen flow and mouse/keyboard input.
- `main.ts` — hand-in: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` via `vendor/makefun-game.ts`.
- `serve.ts` — local static server on port 8080.

## Screenshots

Real browser renders of staged in-game scenes (`screenshots/`):
`1-cover.jpg` mid-fight combat, `2-map.jpg` the branching tower map,
`3-shop.jpg` the Gull Market, `4-boss.jpg` the Bellkeeper fight.

## License

MIT — see `LICENSE`.
