// cards.js — the data of Two-Faced Table: 240 two-faced cards, 24 rivals, 36 charms, 12 tables.
// Every card has an upright attacking face and a reversed guarding face in a different suit.
// Suits are told apart by colour AND shape, never by text alone.

export const SUITS = [
  { id: 'EMBER', shape: 'triangle', color: '#e4572e', soft: '#f6a582', ink: '#7a2408' },
  { id: 'TIDE', shape: 'circle', color: '#1d7fb8', soft: '#8fcbe8', ink: '#0a3d5c' },
  { id: 'LEAF', shape: 'diamond', color: '#3d9b4f', soft: '#a5d8ae', ink: '#174d24' },
  { id: 'STONE', shape: 'square', color: '#7b5ea7', soft: '#c3b0dd', ink: '#38225c' },
];
export const suitById = (id) => SUITS.find((s) => s.id === id);
// The counter wheel: EMBER burns LEAF, LEAF roots through STONE, STONE dams TIDE, TIDE douses EMBER.
export const COUNTERS = { EMBER: 'LEAF', LEAF: 'STONE', STONE: 'TIDE', TIDE: 'EMBER' };
export const counterOf = (suitId) => Object.keys(COUNTERS).find((k) => COUNTERS[k] === suitId);
export const suitBeats = (a, b) => COUNTERS[a] === b;

const FIGURES = [
  'Paper Fox', 'Clockwork Heron', 'Tin Admiral', 'Velvet Mole', 'Brass Badger', 'Porcelain Crab',
  'Paper Crane', 'Iron Gardener', 'Glass Eel', 'Copper Owl', 'Ivory Stag', 'Slate Turtle',
  'Amber Bee', 'Quiet Giant', 'Scarlet Kite', 'Marble Mouse', 'Willow Witch', 'Ember Scribe',
  'Tidal Barber', 'Stone Singer', 'Leaf Archer', 'Mirror Twins', 'Button Knight', 'Ribbon Snake',
  'Candle Keeper', 'Harbour Cat', 'Meadow Judge', 'Frost Baker', 'Dune Drummer', 'River Nun',
  'Thorn Dancer', 'Cloud Shepherd', 'Ash Librarian', 'Pearl Diver', 'Fern Falcon', 'Onyx Poet',
  'Honey Thief', 'Storm Tailor', 'Moss Captain', 'Sun Juggler',
];
const PAIRS = [
  ['EMBER', 'TIDE'], ['EMBER', 'LEAF'], ['EMBER', 'STONE'],
  ['TIDE', 'LEAF'], ['TIDE', 'STONE'], ['LEAF', 'STONE'],
];
const EPITHETS = ['of the First Face', 'of the Second Face', 'Turned Twice', 'of the Open Hand', 'of the Long Table', 'Reversed at Dawn'];

// 40 figures x 6 suit pairings = 240 unique two-faced cards, each with its own cost, attack and guard.
export function buildCardLibrary240() {
  const library = [];
  FIGURES.forEach((figure, fi) => {
    PAIRS.forEach(([pairA, pairB], pi) => {
      // Direction alternates by figure, so every suit attacks upright on some cards and guards reversed on others.
      const [suitA, suitB] = (fi + pi) % 2 ? [pairB, pairA] : [pairA, pairB];
      const seed = fi * 6 + pi;
      const cost = 1 + (seed * 7 + fi) % 4;               // 1..4
      const atk = 1 + cost + (seed * 11 + pi * 3) % 5;    // upright strike, decorrelated from cost
      const grd = 1 + cost + (seed * 17 + fi * 2) % 5;    // reversed guard body
      library.push({
        id: `card-${seed}`, figure, name: `${figure} ${EPITHETS[pi]}`,
        suitA, suitB, cost, atk, grd, heal: Math.max(1, Math.floor(grd / 3)),
        rarity: cost >= 4 ? 'rare' : cost === 3 ? 'uncommon' : 'common',
      });
    });
  });
  return library;
}
export const CARD_LIBRARY = buildCardLibrary240();

// 24 campaign rivals: name, title, life, favoured suit, and the charm they guard.
const RIVAL_ROWS = [
  ['Mina', 'the Paper Dealer', 'LEAF'], ['Boro', 'Keeper of Buttons', 'STONE'],
  ['Sable', 'the Quiet Counter', 'TIDE'], ['Rurik', 'the Tin Admiral', 'EMBER'],
  ['Anais', 'Dealer of Second Faces', 'TIDE'], ['Goro', 'the Stone Singer', 'STONE'],
  ['Petra', 'the Meadow Judge', 'LEAF'], ['Ilya', 'the Ash Librarian', 'EMBER'],
  ['Noor', 'the Pearl Diver', 'TIDE'], ['Fen', 'the Fern Falconer', 'LEAF'],
  ['Odo', 'the Moss Captain', 'STONE'], ['Vera', 'the Mirror Twin', 'EMBER'],
  ['Tomas', 'the Clockwork Heron', 'TIDE'], ['Ines', 'the Thorn Dancer', 'LEAF'],
  ['Kaito', 'the Storm Tailor', 'EMBER'], ['Luma', 'the Candle Keeper', 'STONE'],
  ['Rhea', 'the River Nun', 'TIDE'], ['Silas', 'the Honey Thief', 'LEAF'],
  ['Mara', 'the Sun Juggler', 'EMBER'], ['Dario', 'the Dune Drummer', 'STONE'],
  ['Yuki', 'the Frost Baker', 'TIDE'], ['Alba', 'the Cloud Shepherd', 'LEAF'],
  ['Corin', 'the Onyx Poet', 'STONE'], ['The Dealer', 'who plays both faces at once', 'EMBER'],
];
export const RIVALS = RIVAL_ROWS.map(([name, title, suit], i) => ({
  index: i, name, title, suit, life: 24 + i, energy: 3 + Math.floor(i / 8),
  taunt: `${name} turns a card over, slowly, so you can watch.`,
}));

// 36 draftable charms: one is offered in a pick-one-of-three after every won duel.
const CHARM_ROWS = [
  ['Second Glance', '+1 attack when your suit counters'], ['Soft Landing', 'reversed cards heal +1'],
  ['Open Palm', 'draw 1 extra card each round'], ['Season Ticket', 'season bonus is +2 for you'],
  ['Heavy Sleeve', 'guards enter with +2 body'], ['Quick Fingers', '+1 energy every third round'],
  ['Mirror Polish', 'flipping a card heals 1, once a round'], ['Long Table', 'your lanes strike through for 1'],
  ['Paper Armour', 'your life total +4'], ['Bold Print', 'rare cards cost 1 less'],
  ['Quiet Room', 'every planned rival card is flagged'], ['Warm Hands', 'first card each round costs 1 less'],
  ['Sharp Corner', 'attackers enter ready to strike twice'], ['Deep Pocket', 'hand size +1'],
  ['Glass Table', 'see the opponent deck top card'], ['Second Serving', 'healing also draws a card'],
  ['Iron Ribbon', 'guards counter for 2 when struck'], ['Sun Dial', 'you choose the starting season'],
  ['Lucky Crease', 'one redraw of your whole hand per duel'], ['Velvet Chair', 'win a duel, heal 6'],
  ['Counting House', 'score from wins +50%'], ['Twin Stitch', 'playing both faces in one round draws 1'],
  ['High Window', 'opponent guards enter with -1 body'], ['Low Door', 'cards of cost 1 gain +2 attack'],
  ['Brass Bell', 'round start: deal 1 to a random enemy'], ['Paper Storm', 'three cards in a round: deal 3'],
  ['Still Water', 'TIDE cards heal +1'], ['Dry Tinder', 'EMBER cards strike +1'],
  ['Root Mat', 'LEAF guards +2 body'], ['Quarry Step', 'STONE cards cost 1 less'],
  ['Open Book', 'intent also names the lane'], ['Half Light', 'reversed cards strike back 1'],
  ['Full House', 'three lanes filled: all strike +1'], ['Last Card', 'empty hand: draw 3'],
  ['Dealer Smile', 'rivals start with -2 life'], ['Both Faces', 'every card may flip after playing, once'],
];
export const CHARMS = CHARM_ROWS.map(([name, text], i) => ({ id: `charm-${i}`, name, text }));

// 12 tables: the room itself changes one rule per duel.
const TABLE_ROWS = [
  ['Morning Market Table', 'EMBER strikes +1'], ['Flooded Steps', 'TIDE guards heal +1'],
  ['Orchard Shade', 'LEAF cards cost 1 less'], ['Quarry Bench', 'STONE bodies +2'],
  ['Paper Theatre', 'flipping draws a card, once a round'], ['Clock Tower Table', 'season turns twice as fast'],
  ['Glass Conservatory', 'both hands always open'], ['Night Train Table', 'energy +1, life -4'],
  ['Harbour Steps', 'the loser of a lane draws a card'], ['Meadow Blanket', 'healing is doubled'],
  ['Mirror Hall', 'intent is always exact'], ['The Long Table', 'four rounds of rising stakes, score doubled'],
];
export const TABLES = TABLE_ROWS.map(([name, rule], i) => ({ id: `table-${i}`, name, rule }));

export function deckForSuitBias(rng, suitId, size = 20) {
  // Drawn without replacement: no duplicate card ids inside one deck.
  const shuffled = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const favoured = shuffled(CARD_LIBRARY.filter((c) => c.suitA === suitId || c.suitB === suitId));
  const rest = shuffled(CARD_LIBRARY.filter((c) => c.suitA !== suitId && c.suitB !== suitId));
  const deck = [];
  while (deck.length < size && (favoured.length || rest.length)) {
    const pool = rng() < 0.72 && favoured.length ? favoured : rest.length ? rest : favoured;
    deck.push({ ...pool.pop() });
  }
  return deck;
}
export function draftChoices(rng, ownedIds) {
  const pool = CHARMS.filter((c) => !ownedIds.includes(c.id));
  const picks = [];
  while (picks.length < 3 && pool.length) picks.push(pool.splice(Math.floor(rng() * pool.length), 1)[0]);
  return picks;
}
