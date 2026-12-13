# 🏮 Tidebound Lantern

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/isnoop4/tidebound-lantern/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/isnoop4/tidebound-lantern/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
You are the lantern-keeper climbing a flooded, storm-battered tower. Draft cards,
read enemy intents, chain **💧 Wet + ⚡ lightning** and ignite **🛢️ Oil + 🔥 fire**,
choose your road up **15 floors** of battles, elites, events, rests and shops —
beat the **⚓ Drowned Admiral** on floor 8, then face **🌩️ The Storm Warden** on the roof.

- **43 cards** with upgrades, combo statuses, powers and exhaust plays
- **11 storm-creatures, 3 elites and 2 bosses**, all with readable intents
  (Attack / Guard / Buff / Summon / Charging…)
- **12 relics, 6 potions** on a clickable belt, card-reward drafts, rest sites,
  a shop and story events across a **15-floor** branching map
- Seeded runs (`?seed=`), keyboard (1–5, E) and mouse, WebAudio sound, no network

## Play

Static files, no build step — serve `game/` with any static server:

    python3 -m http.server -d game 8080   # then open http://localhost:8080

## Hand in

Node 22, standard library only:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

MIT licensed.
