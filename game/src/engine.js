// Two-Faced Table duel engine: deterministic, seeded, and headless-testable.
// The rival plays with an open hand. Its next play is planned in advance and
// published as an intent, so the player can always read and counter it.
import { CARDS, CHARMS, RIVALS, TABLES, SUIT_ORDER, beats, counterOf } from './cards.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(rng, items) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function buildDeck(rng, favourSuit) {
  const pool = CARDS.filter((c) => !favourSuit || c.atkSuit === favourSuit || c.grdSuit === favourSuit);
  const deck = [];
  const bag = shuffled(rng, pool.length >= 30 ? pool : CARDS);
  for (let i = 0; i < 30; i++) deck.push(bag[i % bag.length]);
  return shuffled(rng, deck);
}

export function charmTotals(charms) {
  const t = { atk: 0, grd: 0, heal: 0, life: 0, energy: 0, counter: 0, season: 0, draw: 0 };
  for (const c of charms) for (const k of Object.keys(t)) t[k] += c.effect[k] || 0;
  return t;
}

export function createRun(seed) {
  return {
    seed,
    rng: makeRng(seed),
    screen: 'title',
    rivalIndex: 0,
    score: 0,
    wins: 0,
    charms: [],
    playerMaxLife: 30,
    playerLife: 30,
    duel: null,
    draft: [],
    message: '',
  };
}

export function startDuel(run) {
  const rival = RIVALS[run.rivalIndex % RIVALS.length];
  const table = TABLES[(run.rivalIndex + (run.seed % 5)) % TABLES.length];
  const lanes = table.rule.lanes || 3;
  const lifeBonus = table.rule.lifeBonus || 0;
  const duel = {
    rival,
    table,
    lanes,
    round: 1,
    seasonIndex: Math.floor(run.rng() * 4),
    playerLife: run.playerLife + lifeBonus,
    playerMaxLife: run.playerMaxLife + lifeBonus,
    rivalLife: rival.life + lifeBonus,
    rivalMaxLife: rival.life + lifeBonus,
    energy: 3,
    maxEnergy: 3,
    playerDeck: buildDeck(run.rng, null),
    rivalDeck: buildDeck(run.rng, rival.suit),
    playerHand: [],
    rivalHand: [],
    playerBoard: Array(lanes).fill(null),
    rivalBoard: Array(lanes).fill(null),
    intent: null,
    log: [],
    over: false,
    won: false,
  };
  drawCards(duel, 'player', 5);
  drawCards(duel, 'rival', 5);
  planIntent(run, duel);
  run.duel = duel;
  run.screen = 'duel';
  run.message = `${rival.name} ${rival.title} sits down at ${table.name}.`;
  return duel;
}

function drawCards(duel, side, n) {
  const hand = side === 'player' ? duel.playerHand : duel.rivalHand;
  const deck = side === 'player' ? duel.playerDeck : duel.rivalDeck;
  for (let i = 0; i < n && hand.length < 7; i++) {
    if (deck.length === 0) deck.push(...CARDS.slice(0, 30));
    hand.push(deck.pop());
  }
}

export function seasonSuit(duel) {
  return SUIT_ORDER[duel.seasonIndex % 4];
}

function counterBonus(run, duel, side) {
  const base = duel.table.rule.counterBonus || 2;
  return side === 'player' ? base + charmTotals(run.charms).counter : base;
}

function seasonBonus(run, duel, side) {
  const base = duel.table.rule.seasonBonus || 1;
  return side === 'player' ? base + charmTotals(run.charms).season : base;
}

// Plan the rival's next play now, in the open: which card from its visible
// hand, which face, which lane, and what it will be worth.
export function planIntent(run, duel) {
  const empty = [];
  duel.rivalBoard.forEach((slot, i) => { if (!slot) empty.push(i); });
  if (duel.rivalHand.length === 0 || empty.length === 0) {
    duel.intent = null;
    return null;
  }
  let best = null;
  duel.rivalHand.forEach((card, handIndex) => {
    for (const face of ['atk', 'grd']) {
      for (const lane of empty) {
        let value = face === 'atk' ? card.atk : card.grd + card.heal;
        const suit = face === 'atk' ? card.atkSuit : card.grdSuit;
        if (suit === seasonSuit(duel)) value += 1;
        const foe = duel.playerBoard[lane];
        if (face === 'atk' && foe && foe.face === 'grd' && beats(card.atkSuit, foe.card.grdSuit)) value += 2;
        if (face === 'grd' && foe && foe.face === 'atk' && beats(card.grdSuit, foe.card.atkSuit)) value += 2;
        value += run.rng() * (11 - duel.rival.skill) * 0.35;
        if (!best || value > best.value) best = { handIndex, card, face, lane, value };
      }
    }
  });
  const suit = best.face === 'atk' ? best.card.atkSuit : best.card.grdSuit;
  duel.intent = {
    handIndex: best.handIndex,
    card: best.card,
    face: best.face,
    lane: best.lane,
    suit,
    amount: best.face === 'atk' ? best.card.atk : best.card.grd,
    counterSuit: counterOf(suit),
  };
  return duel.intent;
}

export function intentText(duel) {
  const it = duel.intent;
  if (!it) return 'The rival has no play planned. Strike freely.';
  const faceWord = it.face === 'atk' ? `ATK ${it.amount}` : `GRD ${it.amount} + mend ${it.card.heal}`;
  return `NEXT: ${duel.rival.name} plays ${it.card.name} ${faceWord} ${it.suit} in lane ${it.lane + 1}. Counter it with ${it.counterSuit}.`;
}

export function playPlayerCard(run, handIndex, face, lane) {
  const duel = run.duel;
  if (!duel || duel.over) return 'The duel is over.';
  const card = duel.playerHand[handIndex];
  if (!card) return 'No such card.';
  if (lane < 0 || lane >= duel.lanes || duel.playerBoard[lane]) return 'That lane is taken.';
  if (card.cost > duel.energy) return `Needs ${card.cost} energy.`;
  const totals = charmTotals(run.charms);
  duel.energy -= card.cost;
  duel.playerHand.splice(handIndex, 1);
  duel.playerBoard[lane] = {
    card,
    face,
    hp: face === 'grd' ? card.grd + totals.grd + (duel.table.rule.grdBonus || 0) : card.grd,
    fresh: true,
  };
  duel.log.push(`You play ${card.name} ${face === 'atk' ? 'upright' : 'inverted'} in lane ${lane + 1}.`);
  return '';
}

function strike(run, duel, side) {
  const mine = side === 'player' ? duel.playerBoard : duel.rivalBoard;
  const theirs = side === 'player' ? duel.rivalBoard : duel.playerBoard;
  const totals = charmTotals(run.charms);
  let dealt = 0;
  mine.forEach((slot, lane) => {
    if (!slot || slot.face !== 'atk') return;
    let dmg = slot.card.atk + (side === 'player' ? totals.atk : 0);
    if (duel.table.rule.suitAtk === slot.card.atkSuit) dmg += 1;
    if (slot.card.atkSuit === seasonSuit(duel)) dmg += seasonBonus(run, duel, side);
    const guard = theirs[lane];
    if (guard && guard.face === 'grd') {
      if (beats(slot.card.atkSuit, guard.card.grdSuit)) dmg += counterBonus(run, duel, side);
      guard.hp -= dmg;
      dealt += dmg;
      if (duel.table.rule.reflect) {
        if (side === 'player') duel.playerLife -= duel.table.rule.reflect;
        else duel.rivalLife -= duel.table.rule.reflect;
      }
      if (guard.hp <= 0) {
        theirs[lane] = null;
        duel.log.push(`${guard.card.name} guarding lane ${lane + 1} breaks.`);
      }
    } else {
      if (side === 'player') duel.rivalLife -= dmg;
      else duel.playerLife -= dmg;
      dealt += dmg;
    }
  });
  return dealt;
}

function mend(run, duel, side) {
  const mine = side === 'player' ? duel.playerBoard : duel.rivalBoard;
  const totals = charmTotals(run.charms);
  let healed = 0;
  for (const slot of mine) {
    if (!slot || slot.face !== 'grd') continue;
    healed += slot.card.heal + (duel.table.rule.healBonus || 0) + (side === 'player' ? totals.heal : 0);
  }
  healed = Math.max(0, healed);
  if (side === 'player') duel.playerLife = Math.min(duel.playerMaxLife, duel.playerLife + healed);
  else duel.rivalLife = Math.min(duel.rivalMaxLife, duel.rivalLife + healed);
  return healed;
}

function rivalPlaysIntent(run, duel) {
  const it = duel.intent;
  if (!it) return;
  const idx = duel.rivalHand.indexOf(it.card);
  if (idx === -1 || duel.rivalBoard[it.lane]) return;
  duel.rivalHand.splice(idx, 1);
  duel.rivalBoard[it.lane] = {
    card: it.card,
    face: it.face,
    hp: it.face === 'grd' ? it.card.grd + (duel.table.rule.grdBonus || 0) : it.card.grd,
    fresh: true,
  };
  duel.log.push(`${duel.rival.name} plays ${it.card.name} ${it.face === 'atk' ? 'upright' : 'inverted'} in lane ${it.lane + 1}.`);
}

function checkEnd(run, duel) {
  if (duel.rivalLife <= 0 && duel.playerLife > 0) {
    duel.over = true;
    duel.won = true;
    run.wins += 1;
    run.score += 100 + duel.rival.skill * 25 + Math.max(0, duel.playerLife) * 2;
    run.playerLife = Math.min(run.playerMaxLife, duel.playerLife);
    const bag = shuffled(run.rng, CHARMS);
    run.draft = bag.slice(0, 3);
    run.screen = 'victory';
    return true;
  }
  if (duel.playerLife <= 0) {
    duel.over = true;
    duel.won = false;
    run.screen = 'defeat';
    return true;
  }
  return false;
}

// End the player's turn: your attackers strike, your guards mend, then the
// rival makes exactly the play its banner promised, strikes and mends, the
// season wheel turns, and a fresh intent is published.
export function endTurn(run) {
  const duel = run.duel;
  if (!duel || duel.over) return;
  const totals = charmTotals(run.charms);
  strike(run, duel, 'player');
  mend(run, duel, 'player');
  if (checkEnd(run, duel)) return;
  rivalPlaysIntent(run, duel);
  strike(run, duel, 'rival');
  mend(run, duel, 'rival');
  if (checkEnd(run, duel)) return;
  duel.round += 1;
  duel.seasonIndex = (duel.seasonIndex + 1) % 4;
  duel.maxEnergy = Math.min(8, 2 + duel.round);
  duel.energy = duel.maxEnergy + totals.energy + (duel.table.rule.energyBonus || 0);
  const drawBonus = duel.table.rule.drawBonus || 0;
  drawCards(duel, 'player', 1 + totals.draw + drawBonus);
  drawCards(duel, 'rival', 1 + drawBonus);
  for (const slot of [...duel.playerBoard, ...duel.rivalBoard]) if (slot) slot.fresh = false;
  if (duel.round > 24) {
    duel.playerLife -= duel.round - 24;
    duel.rivalLife -= duel.round - 24;
    if (checkEnd(run, duel)) return;
  }
  planIntent(run, duel);
  run.message = `Round ${duel.round}. The season turns to ${seasonSuit(duel)}.`;
}

export function chooseCharm(run, index) {
  const charm = run.draft[index];
  if (!charm) return;
  run.charms.push(charm);
  if (charm.effect.life) {
    run.playerMaxLife += charm.effect.life;
    run.playerLife += charm.effect.life;
  }
  if (charm.effect.healNow) {
    run.playerLife = Math.min(run.playerMaxLife, run.playerLife + charm.effect.healNow);
  }
  run.playerLife = Math.min(run.playerMaxLife, run.playerLife + 6);
  run.rivalIndex += 1;
  run.draft = [];
  startDuel(run);
}

// Headless proof that a duel always ends: both sides play greedily.
export function simulateDuel(seed) {
  const run = createRun(seed);
  startDuel(run);
  let guard = 0;
  while (!run.duel.over && guard < 200) {
    guard += 1;
    const duel = run.duel;
    let played = true;
    while (played) {
      played = false;
      for (let h = 0; h < duel.playerHand.length && !played; h++) {
        const card = duel.playerHand[h];
        if (card.cost > duel.energy) continue;
        const lane = duel.playerBoard.findIndex((s) => !s);
        if (lane === -1) break;
        const face = duel.intent && duel.intent.lane === lane && beats(card.grdSuit, duel.intent.suit)
          ? 'grd'
          : (card.atk >= card.grd ? 'atk' : 'grd');
        if (!playPlayerCard(run, h, face, lane)) played = true;
      }
    }
    endTurn(run);
  }
  return {
    seed,
    over: run.duel.over,
    won: run.duel.won,
    rounds: run.duel.round,
    playerLife: run.duel.playerLife,
    rivalLife: run.duel.rivalLife,
    score: run.score,
  };
}
