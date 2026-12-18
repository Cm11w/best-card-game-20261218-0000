// Screenshot presets for Two-Faced Table. A ?shot= name builds a real,
// deterministic game state through the same engine the player uses, so the
// cover and screens are honest renders of the game's own code.
import { CARDS, CHARMS } from './cards.js';
import { createRun, planIntent, startDuel } from './engine.js';

function cardNamed(fragment) {
  return CARDS.find((c) => c.name.startsWith(fragment)) || CARDS[0];
}

function duelPreset(seed) {
  const run = createRun(seed);
  run.rivalIndex = 9;
  run.score = 1450;
  run.wins = 9;
  run.charms = [CHARMS[0], CHARMS[4], CHARMS[6]];
  run.playerMaxLife = 34;
  run.playerLife = 26;
  const duel = startDuel(run);
  duel.round = 5;
  duel.seasonIndex = 0;
  duel.energy = 5;
  duel.maxEnergy = 6;
  duel.playerLife = 24;
  duel.rivalLife = 19;
  duel.playerHand = [
    cardNamed('Cinder Fox'),
    cardNamed('River Nymph'),
    cardNamed('Coral Sentinel'),
    cardNamed('Steam Dancer'),
    cardNamed('Moss Titan'),
  ];
  duel.rivalHand = [
    cardNamed('Boiler Witch'),
    cardNamed('Kelp Archer'),
    cardNamed('Magma Golem'),
    cardNamed('Lotus Duelist'),
    cardNamed('Briar Bear'),
  ];
  const guard = cardNamed('Root Warden');
  const attacker = cardNamed('Obsidian Wolf');
  const foeGuard = cardNamed('Pearl Guard');
  duel.playerBoard[0] = { card: guard, face: 'grd', hp: guard.grd, fresh: false };
  duel.playerBoard[1] = { card: attacker, face: 'atk', hp: attacker.grd, fresh: false };
  duel.playerBoard[2] = null;
  duel.rivalBoard[0] = { card: foeGuard, face: 'grd', hp: foeGuard.grd, fresh: false };
  duel.rivalBoard[1] = null;
  duel.rivalBoard[2] = { card: cardNamed('Spark Eel'), face: 'atk', hp: 2, fresh: false };
  duel.log = ['Root Warden guards lane 1.', 'Obsidian Wolf strikes lane 2.'];
  planIntent(run, duel);
  run.message = 'Round 5. The season turns to EMBER.';
  return run;
}

function victoryPreset(seed) {
  const run = duelPreset(seed);
  run.screen = 'victory';
  run.duel.rivalLife = 0;
  run.duel.over = true;
  run.duel.won = true;
  run.draft = [CHARMS[20], CHARMS[4], CHARMS[35]];
  return run;
}

function defeatPreset(seed) {
  const run = duelPreset(seed);
  run.screen = 'defeat';
  run.duel.playerLife = 0;
  run.duel.over = true;
  run.duel.won = false;
  return run;
}

export function shotRun(name, seed) {
  if (name === 'duel') return duelPreset(seed);
  if (name === 'victory') return victoryPreset(seed);
  if (name === 'defeat') return defeatPreset(seed);
  if (name === 'title') return createRun(seed);
  return null;
}
