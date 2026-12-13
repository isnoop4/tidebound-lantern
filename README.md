# 🏮 Tidebound Lantern

[![make.fun bounty](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/isnoop4/tidebound-lantern/rank.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/isnoop4/tidebound-lantern/reward.svg)](https://make.fun/c/best-roguelike-deckbuilder-game-20261212-1600)

A roguelike deckbuilder for the [make.fun best roguelike deckbuilder game bounty](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600).
You are the lantern-keeper climbing a flooded, storm-battered tower. Draft cards,
read enemy intents, chain **💧 Wet + ⚡ lightning** and ignite **🛢️ Oil + 🔥 fire**,
choose your road on a branching map of battles, elites, events, rests and shops —
and face **🌩️ The Storm Warden** on the roof.

- 30+ cards with upgrades, combo statuses, powers and exhaust plays
- 9 storm-creatures, 3 elites and a two-phase boss, all with readable intents
  (Attack / Guard / Buff / Summon / Charging…)
- 10 relics, card-reward drafts, rest sites, a shop and story events
- Seeded runs (`?seed=`), keyboard (1–5, E) and mouse, WebAudio sound, no network

## Play

Static files, no build step — serve `game/` with any static server:

    python3 -m http.server -d game 8080   # then open http://localhost:8080

## Hand in

Node 22, standard library only:

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

MIT licensed.
