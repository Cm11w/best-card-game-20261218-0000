// shots.js — deterministic screenshot presets (?shot=1..4), real renders of the game's own code.
// 1 is the cover: a full mid-duel table. 2 title, 3 victory draft, 4 defeat.
import { CARD_LIBRARY } from './cards.js';
import { newCampaign, newDuel, computePlan } from './engine.js';

const pick = (figure, suitA) => CARD_LIBRARY.find((c) => c.figure === figure && c.suitA === suitA) || CARD_LIBRARY.find((c) => c.figure === figure) || CARD_LIBRARY[0];
const unit = (card, flipped, hp) => ({ card, flipped, hp, maxHp: hp, born: 0 });

export function shotState(n) {
  const campaign = newCampaign(20261218);
  campaign.rivalIndex = 6; campaign.score = 2850; campaign.charms = ['charm-0', 'charm-4', 'charm-13'];
  const state = newDuel(campaign, 424242);
  state.round = 5; state.season = 'TIDE'; state.energy = 4; state.maxEnergy = 4;
  state.playerLife = 23; state.rivalLife = 17;
  state.hand = [pick('Paper Fox', 'EMBER'), pick('Glass Eel', 'TIDE'), pick('Ivory Stag', 'LEAF'), pick('Copper Owl', 'STONE'), pick('Scarlet Kite', 'EMBER')];
  state.oppHand = [pick('Tin Admiral', 'EMBER'), pick('Velvet Mole', 'LEAF'), pick('Porcelain Crab', 'TIDE'), pick('Brass Badger', 'EMBER'), pick('Clockwork Heron', 'TIDE')];
  state.boardO = [unit(pick('Slate Turtle', 'LEAF'), true, 9), unit(pick('Amber Bee', 'EMBER'), false, 6), null];
  state.boardP = [unit(pick('Willow Witch', 'LEAF'), false, 7), null, unit(pick('Marble Mouse', 'TIDE'), true, 10)];
  state.selected = 1; state.flipped = true;
  state.rival = { ...state.rival, energy: 6 };
  state.plan = computePlan(state); state.intent = state.plan[0] || null;
  state.log = ['Intent is open: counter its suit, or reverse a guard into its lane.'];
  if (n === 2) { state.screen = 'title'; return state; }
  if (n === 3) {
    state.screen = 'victory'; state.rivalLife = 0; state.campaign.score = 3400;
    state.draft = [
      { id: 'charm-3', name: 'Season Ticket', text: 'season bonus is +2 for you' },
      { id: 'charm-16', name: 'Iron Ribbon', text: 'guards counter for 2 when struck' },
      { id: 'charm-25', name: 'Paper Storm', text: 'three cards in a round: deal 3' },
    ];
    return state;
  }
  if (n === 4) { state.screen = 'defeat'; state.playerLife = 0; state.round = 9; return state; }
  return state;
}
export const sampleTitleCards = () => [pick('Paper Fox', 'EMBER'), pick('Glass Eel', 'TIDE'), pick('Ivory Stag', 'LEAF')];
