// engine.js — duel rules of Two-Faced Table: orientation, lanes, counter wheel, season, open intent.
// Pure state transitions with a seeded RNG, so a duel is deterministic for a given seed and choices.
import { CARD_LIBRARY, RIVALS, TABLES, COUNTERS, counterOf, suitBeats, deckForSuitBias, draftChoices } from './cards.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const shuffle = (rng, arr) => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
export const SEASONS = ['EMBER', 'TIDE', 'LEAF', 'STONE'];
export const faceSuit = (card, flipped) => (flipped ? card.suitB : card.suitA);
export const faceValue = (card, flipped) => (flipped ? card.grd : card.atk);
export const hasCharm = (state, n) => state.campaign.charms.includes(`charm-${n}`);
export const tableIndex = (state) => state.rival.index % TABLES.length;
// Charm and table effects are real rules, read here and in strike/endTurn, never flavour text.
export function costOf(state, card, side = 'player') {
  let cost = card.cost;
  if (side === 'player') {
    if (hasCharm(state, 9) && card.rarity === 'rare') cost -= 1;
    if (hasCharm(state, 11) && state.playedThisRound === 0) cost -= 1;
    if (hasCharm(state, 29) && (card.suitA === 'STONE' || card.suitB === 'STONE')) cost -= 1;
  }
  if (tableIndex(state) === 2 && (card.suitA === 'LEAF' || card.suitB === 'LEAF')) cost -= 1; // Orchard Shade
  return Math.max(0, cost);
}
function guardBody(state, card, flipped, side) {
  let body = card.grd + (flipped ? 3 : 0);
  if (flipped && side === 'player' && hasCharm(state, 4)) body += 2;
  if (flipped && side === 'player' && hasCharm(state, 28) && card.suitB === 'LEAF') body += 2;
  if (flipped && side === 'rival' && hasCharm(state, 22)) body -= 1;
  if ((flipped ? card.suitB : card.suitA) === 'STONE' && tableIndex(state) === 3) body += 2; // Quarry Bench
  return Math.max(1, body);
}
function healOf(state, card) {
  let heal = card.heal;
  if (hasCharm(state, 1)) heal += 1;
  if (hasCharm(state, 26) && card.suitB === 'TIDE') heal += 1;
  if (tableIndex(state) === 1 && card.suitB === 'TIDE') heal += 1; // Flooded Steps
  if (tableIndex(state) === 9) heal *= 2; // Meadow Blanket
  return heal;
}
export function flipSelected(state) {
  state.flipped = !state.flipped;
  if (hasCharm(state, 6) && !state.flipHealedThisRound) { state.flipHealedThisRound = true; state.playerLife += 1; }
  if (tableIndex(state) === 4 && !state.flipDrewThisRound && state.deck.length) { state.flipDrewThisRound = true; state.hand.push(state.deck.pop()); } // Paper Theatre
  return state.flipped;
}

export function newCampaign(seed = 1) {
  return { seed, rivalIndex: 0, score: 0, charms: [], wins: 0, playerLifeBonus: 0 };
}

export function newDuel(campaign, seed) {
  const rng = makeRng(seed);
  const rival = RIVALS[campaign.rivalIndex % RIVALS.length];
  const table = TABLES[campaign.rivalIndex % TABLES.length];
  const playerDeck = shuffle(rng, deckForSuitBias(rng, SEASONS[campaign.rivalIndex % 4], 24));
  const rivalDeck = shuffle(rng, deckForSuitBias(rng, rival.suit, 24));
  const state = {
    screen: 'duel', campaign, rival, table, rng, seed,
    round: 1, season: SEASONS[Math.floor(rng() * 4)],
    playerLife: 30 + campaign.playerLifeBonus + (campaign.healNext || 0) - (campaign.rivalIndex % TABLES.length === 7 ? 4 : 0), rivalLife: rival.life - (campaign.charms.includes('charm-34') ? 2 : 0),
    energy: campaign.rivalIndex % TABLES.length === 7 ? 4 : 3, maxEnergy: campaign.rivalIndex % TABLES.length === 7 ? 4 : 3, selected: 0, flipped: false,
    hand: playerDeck.splice(0, 5), deck: playerDeck,
    oppHand: rivalDeck.splice(0, 5), oppDeck: rivalDeck,
    boardP: [null, null, null], boardO: [null, null, null],
    intent: null, log: [`${rival.name}, ${rival.title}. ${table.name}: ${table.rule}.`],
    floaters: [], particles: [], shake: 0, lastPlayAt: 0, draft: [], message: '',
    playedThisRound: 0, facesThisRound: new Set(), plan: [], fatigue: 0, flipHealedThisRound: false, flipDrewThisRound: false,
  };
  if (hasCharm(state, 17)) state.season = 'EMBER'; // Sun Dial
  if (hasCharm(state, 14) && state.oppDeck.length) state.log.push(`Glass Table: rival deck top is ${state.oppDeck[state.oppDeck.length - 1].figure}.`);
  campaign.healNext = 0;
  state.plan = computePlan(state);
  state.intent = state.plan[0] || null;
  return state;
}

// The opponent's next play is open information: card, orientation and lane, named in the banner.
export function computeIntent(state) {
  let best = null;
  state.oppHand.forEach((card, index) => {
    if (costOf(state, card, 'rival') > state.rival.energy) return;
    for (const flipped of [false, true]) {
      for (let lane = 0; lane < 3; lane++) {
        if (state.boardO[lane]) continue;
        let value = faceValue(card, flipped);
        const target = state.boardP[lane];
        if (!flipped && target && suitBeats(card.suitA, faceSuit(target.card, target.flipped))) value += 3;
        if (!flipped && !target) value += 2;                 // striking your life is tempting
        if (flipped && state.rivalLife < 12) value += 2;     // a hurt rival guards
        if (!best || value > best.value) best = { index, flipped, lane, value, card };
      }
    }
  });
  return best;
}
// The rival's full plan for next turn: every card it will play, within its energy, all announced.
export function computePlan(state) {
  const plan = []; let energy = state.rival.energy;
  const usedLanes = new Set(); const usedCards = new Set();
  for (let step = 0; step < 3; step++) {
    let best = null;
    state.oppHand.forEach((card, index) => {
      if (usedCards.has(index) || costOf(state, card, 'rival') > energy) return;
      for (const flipped of [false, true]) for (let lane = 0; lane < 3; lane++) {
        if (state.boardO[lane] || usedLanes.has(lane)) continue;
        let value = faceValue(card, flipped);
        const target = state.boardP[lane];
        if (!flipped && target && suitBeats(card.suitA, faceSuit(target.card, target.flipped))) value += 3;
        if (!flipped && !target) value += 2;
        if (flipped && state.rivalLife < 12) value += 2;
        if (!best || value > best.value) best = { index, flipped, lane, value, card };
      }
    });
    if (!best) break;
    plan.push(best); usedCards.add(best.index); usedLanes.add(best.lane); energy -= costOf(state, best.card, 'rival');
  }
  return plan;
}
export const intentCounterSuit = (state) => (state.intent ? counterOf(faceSuit(state.intent.card, state.intent.flipped)) : null);

function log(state, line) { state.log.push(line); if (state.log.length > 5) state.log.shift(); }
function floater(state, x, y, text, color) { state.floaters.push({ x, y, text, color, born: performance.now() }); }
export function burst(state, x, y, color, n = 16) {
  for (let i = 0; i < n; i++) state.particles.push({ x, y, vx: (state.rng() - 0.5) * 7, vy: -state.rng() * 5 - 1, life: 1, color, size: 3 + state.rng() * 5 });
}

export function playSelectedToLane(state, lane, now = performance.now()) {
  const card = state.hand[state.selected];
  if (!card || state.screen !== 'duel') return { ok: false, why: 'no card selected' };
  if (!Number.isInteger(lane) || lane < 0 || lane > 2) return { ok: false, why: 'no such lane' };
  if (state.boardP[lane]) return { ok: false, why: 'lane occupied' };
  const cost = costOf(state, card);
  if (cost > state.energy) return { ok: false, why: 'not enough energy' };
  state.energy -= cost;
  state.hand.splice(state.selected, 1);
  const flipped = state.flipped;
  const body = guardBody(state, card, flipped, 'player');
  state.boardP[lane] = { card, flipped, hp: body, maxHp: body, born: now };
  state.playedThisRound++; state.facesThisRound.add(flipped ? 'guard' : 'attack');
  if (flipped) {
    const heal = healOf(state, card);
    state.playerLife += heal;
    if (hasCharm(state, 15) && state.deck.length) state.hand.push(state.deck.pop()); // Second Serving
    log(state, `You reverse ${card.figure}: ${card.suitB} guard ${card.grd}, heal ${heal}.`);
    floater(state, 300 + lane * 300, 430, `+${heal} life`, '#3d9b4f');
  } else {
    log(state, `You play ${card.figure} upright: ${card.suitA} attack ${card.atk} in lane ${lane + 1}.`);
  }
  if (hasCharm(state, 35) && flipped) { state.boardP[lane].flipped = false; log(state, `Both Faces: ${card.figure} flips upright after guarding.`); }
  burst(state, 300 + lane * 300, 440, flipped ? '#3d9b4f' : '#e4572e', 12);
  state.selected = Math.max(0, Math.min(state.selected, state.hand.length - 1));
  state.flipped = false; state.lastPlayAt = now;
  return { ok: true };
}

function strikeSide(state, attackers, defenders, defenderLifeKey, label) {
  for (let lane = 0; lane < 3; lane++) {
    const unit = attackers[lane];
    if (!unit || unit.flipped) continue;                       // guards hold, attackers strike
    const side = attackers === state.boardP ? 'player' : 'rival';
    let damage = unit.card.atk;
    if (side === 'player' && hasCharm(state, 23) && unit.card.cost === 1) damage += 2;
    if (side === 'player' && hasCharm(state, 27) && unit.card.suitA === 'EMBER') damage += 1;
    if (unit.card.suitA === 'EMBER' && tableIndex(state) === 0) damage += 1; // Morning Market
    if (side === 'player' && hasCharm(state, 32) && attackers.every(Boolean)) damage += 1;
    if (faceSuit(unit.card, false) === state.season) damage += 1 + (side === 'player' && hasCharm(state, 3) ? 1 : 0); // season bonus
    const target = defenders[lane];
    if (target) {
      if (suitBeats(unit.card.suitA, faceSuit(target.card, target.flipped))) damage += 2 + (side === 'player' && hasCharm(state, 0) ? 2 : 0); // counter wheel
      target.hp -= damage;
      floater(state, 300 + lane * 300, defenders === state.boardO ? 250 : 440, `-${damage}`, '#c0392b');
      log(state, `${unit.card.figure} strikes ${target.card.figure} for ${damage}${suitBeats(unit.card.suitA, faceSuit(target.card, target.flipped)) ? ' (counter!)' : ''}.`);
      if (target.flipped && side === 'rival' && hasCharm(state, 16)) { unit.hp -= 2; log(state, `Iron Ribbon: ${target.card.figure} counters for 2.`); }
      if (target.flipped && side === 'rival' && hasCharm(state, 31)) unit.hp -= 1; // Half Light
      if (target.hp <= 0) {
        const excess = -target.hp;
        log(state, `${target.card.figure} is turned face down and gone.`); defenders[lane] = null;
        burst(state, 300 + lane * 300, defenders === state.boardO ? 250 : 440, '#888', 18);
        if (side === 'player' && hasCharm(state, 7) && excess > 0) state.rivalLife -= Math.min(1, excess); // Long Table
        if (tableIndex(state) === 8) { const deck = side === 'player' ? state.oppDeck : state.deck; const hand = side === 'player' ? state.oppHand : state.hand; if (deck.length) hand.push(deck.pop()); } // Harbour Steps
      }
    } else {
      state[defenderLifeKey] -= damage;
      floater(state, defenderLifeKey === 'rivalLife' ? 1080 : 200, 90, `-${damage}`, '#c0392b');
      state.shake = Math.min(10, damage);
      log(state, `${unit.card.figure} strikes ${label} for ${damage}.`);
    }
    if (!(side === 'player' && hasCharm(state, 12))) unit.hp -= 1; // striking wears the attacker
    if (unit.hp <= 0) attackers[lane] = null;
  }
}

function checkEnd(state) {
  if (state.rivalLife <= 0) {
    state.screen = 'victory';
    state.campaign.wins++;
    let gained = 400 + state.playerLife * 10 + state.round * 5; if (hasCharm(state, 20)) gained = Math.floor(gained * 1.5); if (tableIndex(state) === 11) gained *= 2; state.campaign.score += gained; if (hasCharm(state, 19)) state.campaign.healNext = 6;
    state.draft = draftChoices(state.rng, state.campaign.charms);
    log(state, `${state.rival.name} folds both faces. Victory.`);
    return true;
  }
  if (state.playerLife <= 0) { state.screen = 'defeat'; log(state, 'Your last face turns down. Defeat.'); return true; }
  return false;
}

export function endTurn(state) {
  if (state.screen !== 'duel') return state;
  if (hasCharm(state, 21) && state.facesThisRound.size === 2 && state.deck.length) state.hand.push(state.deck.pop()); // Twin Stitch
  if (hasCharm(state, 25) && state.playedThisRound >= 3) { state.rivalLife -= 3; log(state, 'Paper Storm: three cards played, rival takes 3.'); }
  strikeSide(state, state.boardP, state.boardO, 'rivalLife', state.rival.name);
  if (checkEnd(state)) return state;
  // The rival plays exactly the announced plan, card for card, within its energy. Nothing extra.
  const plays = (state.plan || []).filter((p) => state.oppHand[p.index] === p.card && !state.boardO[p.lane]);
  [...plays].sort((a, b) => b.index - a.index).forEach((p) => {
    state.oppHand.splice(p.index, 1);
    const body = guardBody(state, p.card, p.flipped, 'rival');
    state.boardO[p.lane] = { card: p.card, flipped: p.flipped, hp: body, maxHp: body, born: performance.now() };
    log(state, `${state.rival.name} plays ${p.card.figure} ${p.flipped ? 'reversed as a guard' : 'upright to attack'} in lane ${p.lane + 1}, as announced.`);
  });
  strikeSide(state, state.boardO, state.boardP, 'playerLife', 'you');
  if (checkEnd(state)) return state;
  // New round: season turns, energy grows slowly, both hands refill toward five.
  state.round++;
  const seasonSteps = tableIndex(state) === 5 ? 2 : 1; // Clock Tower Table
  state.season = SEASONS[(SEASONS.indexOf(state.season) + seasonSteps) % 4];
  state.maxEnergy = Math.min(5, 3 + Math.floor((state.round - 1) / 3)) + (tableIndex(state) === 7 ? 1 : 0);
  state.energy = state.maxEnergy + (hasCharm(state, 5) && state.round % 3 === 0 ? 1 : 0);
  // Guards decay every round and empty decks fatigue even with a full hand: no guard-lock softlock.
  for (const board of [state.boardP, state.boardO]) for (let lane = 0; lane < 3; lane++) {
    const unit = board[lane];
    if (unit && unit.flipped) { unit.hp -= 1; if (unit.hp <= 0) { log(state, `${unit.card.figure} guard crumbles away.`); board[lane] = null; } }
  }
  const handTarget = 5 + (hasCharm(state, 2) || hasCharm(state, 13) ? 1 : 0);
  while (state.hand.length < handTarget && state.deck.length) state.hand.push(state.deck.pop());
  while (state.oppHand.length < 5 && state.oppDeck.length) state.oppHand.push(state.oppDeck.pop());
  if (hasCharm(state, 33) && !state.hand.length) while (state.hand.length < 3 && state.deck.length) state.hand.push(state.deck.pop()); // Last Card
  if (hasCharm(state, 18) && state.hand.length && state.hand.every((c) => costOf(state, c) > state.energy) && state.deck.length) {
    state.deck.push(...state.hand.splice(0)); while (state.hand.length < handTarget && state.deck.length) state.hand.push(state.deck.pop());
    log(state, 'Lucky Crease: unaffordable hand redrawn.');
  }
  if (hasCharm(state, 24)) { const foes = state.boardO.filter(Boolean); if (foes.length) { foes[0].hp -= 1; if (foes[0].hp <= 0) state.boardO[state.boardO.indexOf(foes[0])] = null; } else state.rivalLife -= 1; log(state, 'Brass Bell tolls for 1.'); }
  if (!state.deck.length) { state.fatigue++; state.playerLife -= state.fatigue; log(state, `Your deck is empty: fatigue ${state.fatigue}.`); }
  if (!state.oppDeck.length) { state.rivalLife -= 2; log(state, `${state.rival.name} deck is empty: fatigue 2.`); }
  state.flipHealedThisRound = false; state.flipDrewThisRound = false;
  state.playedThisRound = 0; state.facesThisRound = new Set();
  state.selected = 0; state.flipped = false;
  state.plan = computePlan(state);
  state.intent = state.plan[0] || null;
  checkEnd(state);
  return state;
}

export function chooseDraft(state, charm) {
  if (charm) state.campaign.charms.push(charm.id);
  if (charm && charm.id === 'charm-8') state.campaign.playerLifeBonus += 4; // Paper Armour
  if (state.campaign.rivalIndex >= RIVALS.length - 1) {
    state.screen = 'champion';
    state.campaign.score += 2000;
    log(state, 'The Dealer folds. You hold both faces of the table: champion.');
    return state;
  }
  state.campaign.rivalIndex++;
  return newDuel(state.campaign, state.seed + state.campaign.rivalIndex * 7919);
}

// Headless proof: a greedy player finishes duels, so the rules terminate with a winner.
export function simulateDuel(seed = 7, maxRounds = 60) {
  const campaign = newCampaign(seed);
  const state = newDuel(campaign, seed);
  let guard = 0;
  while (state.screen === 'duel' && guard++ < maxRounds) {
    let acted = true;
    while (acted) {
      acted = false;
      for (let i = 0; i < state.hand.length; i++) {
        const card = state.hand[i];
        if (costOf(state, card) > state.energy) continue;
        const lane = state.boardP.findIndex((b) => !b);
        if (lane < 0) break;
        state.selected = i;
        state.flipped = state.playerLife < 12 && card.heal >= 2;
        if (playSelectedToLane(state, lane, 0).ok) { acted = true; break; }
      }
    }
    endTurn(state);
  }
  return { screen: state.screen, round: state.round, playerLife: state.playerLife, rivalLife: state.rivalLife, librarySize: CARD_LIBRARY.length };
}
export { COUNTERS, counterOf };
