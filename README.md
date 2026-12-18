# Two-Faced Table

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/Cm11w/best-card-game-20261218-0000/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/Cm11w/best-card-game-20261218-0000/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A duel card game where every card has two faces. Play a card upright and it
attacks with its first suit. Play it inverted and it guards its lane with its
second suit while mending your life total. The rival plays with an open hand:
a banner always names the exact card, face, value and lane coming next, and
the suit that counters it, so every turn is a decision about what to flip.

Four suits chase each other in a ring. EMBER beats LEAF, LEAF beats STONE,
STONE beats TIDE and TIDE beats EMBER, and a counter hit deals +2 damage. A
season wheel turns each round and strengthens one suit. Win a duel and draft
one of three charms before the next rival, at a new table that bends one rule.

The collection holds 240 two-faced cards built from 40 named figures across
the six suit pairings, 24 named rivals, 36 charms and 12 rule-bending tables.

## Play

Serve the game folder with any static server, or run:

    node serve.ts

Then open the printed address in a desktop browser. Click a card in your
hand, choose its ATK or GRD face, then click a lane. Keys 1 to 5 select a
card, F flips the chosen face, and Enter ends the turn.

## Hand in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

This copies game/ and screenshots/ into out/ and writes out/dossier.json.
