# Pasar Malam Terlarang — Roguelike Deckbuilder

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Ranger-putih/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Ranger-putih/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

An original roguelike deckbuilder set in an Indonesian night market that
never closes. You are the lantern keeper: lamp oil is your energy, charms
and street food are your cards (Tusuk Sate, Payung Kertas, Kembang Api,
Kopi Pahit…), and the market ghosts — the ticket keeper, the wooden
puppet, the living food cart, the great black market cat — show their
intent before they move. Walk a branching map of eight tent rows, build
your deck from rewards, buy relics at the midnight shop, rest or sharpen
a card, and face the Queen of the Market in the final tent, where the
run ends one way or the other.

## How to play

- **Click a card** (or keys **1–9**) — play it from your hand
- **Click an enemy** (or **Tab**) — choose the attack target
- **E / Enter** — end turn; enemies then act on their shown intents
- **Click a glowing tent** — walk the branching map
- **D** deck viewer · **H** help · **M** sound on/off

## What is in the game

- A complete deckbuilder loop: 10-card starter deck, draw 5, 3 lamp-oil
  energy, block, discard reshuffle, exhaust, curses in your deck
- 24 cards across starter/common/uncommon/rare, every one upgradeable,
  plus 8 passive relics (extra draw, thorns, shop discount…)
- Enemies with telegraphed intents — attack, guard, curse, strengthen,
  weaken, burn, summon — and statuses: burn, poison, weak, vulnerable,
  strength
- A seeded branching map of 8 tent rows (combat / elite / shop / rest /
  event) ending at the boss tent; elite fights drop relics
- Reward draft (pick 1 of 3), a shop that also burns cards out of your
  deck, rest tents (heal or upgrade), and three strange events
- Run saved to localStorage, synthesised gamelan-ish sound, all art
  drawn with canvas shapes — no image or audio files

## Run it locally

```sh
node serve.ts
# open http://localhost:8080
```

No external libraries and no network requests — everything is static
files under `game/`, drawn on one canvas. `?selftest=1` plays 24 full
runs with a greedy bot through the real rules and reports in the title.

## Layout

- `game/index.html` — the page
- `game/src/config.js` — numbers, palette, status and node styles
- `game/src/cards.js` — the card pool and relics (effects as data)
- `game/src/enemies.js` — market ghosts, intents, encounter table
- `game/src/mapgen.js` — the branching tent map
- `game/src/combat.js` — turns, energy, statuses, damage, reshuffle
- `game/src/run.js` — run state, rewards, shop, rest, events, saving
- `game/src/art.js` — night-market background and character art
- `game/src/render.js` — every screen: title, map, combat, shop…
- `game/src/input.js` — keyboard and mouse
- `game/src/audio.js` — synthesised sounds
- `game/src/shots.js` — deterministic screenshot scenes
- `game/src/main.js` — boot, frame loop, self-test bot
- `main.ts` — the make.fun hand-in program
- `serve.ts` — a tiny local static server
