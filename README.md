# Two-Faced Table — every card attacks upright and guards reversed

**240 two-faced cards · 24 rivals · 36 charms · 12 tables · open opponent intent.** Read the plan, counter its suit, flip your face.

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Cm11w/best-card-game-20261218/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Cm11w/best-card-game-20261218/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

An original card game for the [Make the best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000) on make.fun.

Every card in **Two-Faced Table** is two cards. Played **upright**, it attacks its lane with its first suit. Played **reversed**, it guards the lane with its second suit and heals you. You choose the face before you play, so every hand is a decision about which of your ten faces the table needs. The four suits are told apart by colour and shape at once: EMBER the orange triangle burns LEAF the green diamond, LEAF roots through STONE the purple square, STONE dams TIDE the blue circle, and TIDE douses EMBER. Countering a suit strikes for two extra.

The rival plays with an **open hand and a named intent**. The banner over the table states the exact card, face, value and lane the rival will play next, and names the suit that counters it. Nothing is hidden: the whole game is reading the plan and answering it, by countering its suit, reversing a guard into its lane, or racing its life total before the intent lands. A **season wheel** turns every round and strengthens one suit, so when you play a card matters as much as which face you show.

## The campaign

- **240 two-faced cards** — 40 named figures in all 6 suit pairings, each with its own cost, attack, guard and heal.
- **24 rivals** with names, titles, life totals and favoured suits, from Mina the Paper Dealer to The Dealer, who plays both faces at once.
- **36 charms**, drafted one of three after every won duel: Season Ticket, Iron Ribbon, Paper Storm and 33 more.
- **12 tables** that change one rule of the room, from the Morning Market Table to the Mirror Hall where intent is always exact.
- Three lanes, energy that grows over rounds, attackers that wear down as they strike, fatigue when a deck runs out, score, quick duel, full keyboard play (1–5 select, F flip face, Q/W/E lanes, Space end turn, M mute), WebAudio card flips and strikes, and a bright paper theatre table that never hides a card.

## Playing it

Open `game/index.html` in a desktop browser, or run `node serve.ts` and visit http://localhost:8080. Everything is static and offline: no network request, no library, no build step, system fonts only. Click a card, flip its face, click a lane. Screenshot presets live at `?shot=1` to `?shot=4`: the full duel table, the title, the victory draft, and defeat.

## Layout

- `main.ts` hands the entry in: it copies `game/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library.
- `game/src/cards.js` is the data: 240 two-faced cards, 24 rivals, 36 charms, 12 tables, the counter wheel.
- `game/src/engine.js` is the rules: orientation, lanes, season, open intent, draft, and a headless simulation proof.
- `game/src/render.js` paints the paper theatre table, split two-colour cards, intent banner and season wheel.
- `game/src/main.js` is input and the game loop, with a `window.__game` surface for automated play-testing.
- `game/src/shots.js` holds the deterministic screenshot presets; `game/src/audio.js` is the WebAudio table sounds.
- `vendor/makefun-game.ts` is the kit library, copied unchanged. MIT licensed; see `LICENSE`.
