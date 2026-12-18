// Two-Faced Table card data: suits, the 240 two-faced cards, rivals,
// charms and tables. Every card attacks upright with its first suit and
// guards its lane inverted with its second suit while mending its owner.

export const SUITS = {
  EMBER: { name: 'EMBER', color: '#e8490f', soft: '#ffb37a', dark: '#7a1e02', shape: 'flame', beats: 'LEAF' },
  LEAF: { name: 'LEAF', color: '#2e9e4f', soft: '#a5e3b0', dark: '#0f4d24', shape: 'leaf', beats: 'STONE' },
  STONE: { name: 'STONE', color: '#8a6d3b', soft: '#e3cfa3', dark: '#4a3512', shape: 'diamond', beats: 'TIDE' },
  TIDE: { name: 'TIDE', color: '#1b6fd1', soft: '#9fd0ff', dark: '#0a3566', shape: 'wave', beats: 'EMBER' },
};

export const SUIT_ORDER = ['EMBER', 'LEAF', 'STONE', 'TIDE'];

// The counter ring: EMBER beats LEAF, LEAF beats STONE, STONE beats TIDE,
// TIDE beats EMBER. A counter hit deals +2 damage.
export function counterOf(suit) {
  return SUIT_ORDER.find((s) => SUITS[s].beats === suit);
}

export function beats(a, b) {
  return SUITS[a].beats === b;
}

// Forty named figures across the six suit pairings.
// Row: [name, attack suit, guard suit, cost, attack, guard, heal]
const FIGURES = [
  ['Cinder Fox', 'EMBER', 'LEAF', 2, 4, 3, 2],
  ['Ashen Dryad', 'EMBER', 'LEAF', 3, 5, 4, 3],
  ['Kindle Sprite', 'EMBER', 'LEAF', 1, 3, 2, 1],
  ['Charcoal Stag', 'EMBER', 'LEAF', 4, 7, 5, 3],
  ['Ember Herbalist', 'EMBER', 'LEAF', 2, 3, 4, 4],
  ['Pyre Gardener', 'EMBER', 'LEAF', 3, 6, 3, 2],
  ['Soot Owl', 'EMBER', 'LEAF', 2, 4, 2, 3],
  ['Magma Golem', 'EMBER', 'STONE', 5, 8, 8, 2],
  ['Forge Smith', 'EMBER', 'STONE', 3, 5, 6, 2],
  ['Basalt Imp', 'EMBER', 'STONE', 1, 3, 3, 1],
  ['Kiln Keeper', 'EMBER', 'STONE', 4, 6, 7, 3],
  ['Cinder Knight', 'EMBER', 'STONE', 4, 7, 6, 2],
  ['Obsidian Wolf', 'EMBER', 'STONE', 3, 6, 4, 2],
  ['Furnace Monk', 'EMBER', 'STONE', 2, 4, 5, 3],
  ['Steam Dancer', 'EMBER', 'TIDE', 2, 4, 3, 3],
  ['Boiler Witch', 'EMBER', 'TIDE', 4, 7, 4, 4],
  ['Spark Eel', 'EMBER', 'TIDE', 1, 3, 2, 2],
  ['Geyser Giant', 'EMBER', 'TIDE', 5, 8, 6, 4],
  ['Lantern Fisher', 'EMBER', 'TIDE', 2, 3, 4, 4],
  ['Mist Arsonist', 'EMBER', 'TIDE', 3, 6, 3, 3],
  ['Coal Mermaid', 'EMBER', 'TIDE', 3, 5, 5, 4],
  ['Moss Titan', 'LEAF', 'STONE', 5, 6, 9, 4],
  ['Root Warden', 'LEAF', 'STONE', 3, 4, 7, 3],
  ['Pebble Sprout', 'LEAF', 'STONE', 1, 2, 4, 2],
  ['Fern Mason', 'LEAF', 'STONE', 3, 5, 6, 3],
  ['Briar Bear', 'LEAF', 'STONE', 4, 7, 6, 3],
  ['Lichen Hermit', 'LEAF', 'STONE', 2, 3, 5, 4],
  ['Thorn Quarryman', 'LEAF', 'STONE', 4, 6, 7, 2],
  ['River Nymph', 'LEAF', 'TIDE', 2, 4, 3, 5],
  ['Kelp Archer', 'LEAF', 'TIDE', 3, 6, 3, 3],
  ['Pond Sprite', 'LEAF', 'TIDE', 1, 2, 3, 3],
  ['Mangrove Elder', 'LEAF', 'TIDE', 5, 7, 7, 5],
  ['Lotus Duelist', 'LEAF', 'TIDE', 3, 5, 4, 4],
  ['Reed Piper', 'LEAF', 'TIDE', 2, 3, 4, 4],
  ['Tidal Shaman', 'STONE', 'TIDE', 4, 6, 6, 4],
  ['Coral Sentinel', 'STONE', 'TIDE', 3, 4, 8, 3],
  ['Shell Hermit', 'STONE', 'TIDE', 1, 2, 5, 2],
  ['Abyss Mason', 'STONE', 'TIDE', 5, 8, 7, 3],
  ['Pearl Guard', 'STONE', 'TIDE', 2, 3, 6, 3],
  ['Breakwater Bard', 'STONE', 'TIDE', 3, 5, 5, 5],
];

// Six printed variants of every figure: 40 figures x 6 variants = 240 cards.
const VARIANTS = [
  { epithet: 'the Bold', cost: 0, atk: 1, grd: 0, heal: 0 },
  { epithet: 'the Patient', cost: 0, atk: 0, grd: 1, heal: 1 },
  { epithet: 'the Swift', cost: -1, atk: 0, grd: -1, heal: 0 },
  { epithet: 'the Grand', cost: 1, atk: 2, grd: 2, heal: 1 },
  { epithet: 'the Kind', cost: 0, atk: -1, grd: 0, heal: 2 },
  { epithet: 'the Grim', cost: 1, atk: 3, grd: -1, heal: -1 },
];

function buildCards() {
  const cards = [];
  FIGURES.forEach(([name, atkSuit, grdSuit, cost, atk, grd, heal], fi) => {
    VARIANTS.forEach((v, vi) => {
      cards.push({
        id: fi * 6 + vi,
        name: `${name} ${v.epithet}`,
        figure: name,
        atkSuit,
        grdSuit,
        cost: Math.max(1, cost + v.cost),
        atk: Math.max(1, atk + v.atk),
        grd: Math.max(1, grd + v.grd),
        heal: Math.max(0, heal + v.heal),
      });
    });
  });
  return cards;
}

export const CARDS = buildCards();
export const FIGURE_COUNT = FIGURES.length;

// Twenty-four named rivals, weakest first. Row: [name, title, life, skill, suit]
const RIVAL_ROWS = [
  ['Pip', 'the Errand Runner', 18, 1, 'LEAF'],
  ['Mara', 'of the Market Steps', 20, 1, 'TIDE'],
  ['Old Fen', 'the Net Mender', 21, 2, 'TIDE'],
  ['Sister Brume', 'of the Low Chapel', 22, 2, 'STONE'],
  ['Tomas', 'the Cartwright', 23, 2, 'STONE'],
  ['Vex', 'the Alley Fox', 24, 3, 'EMBER'],
  ['Captain Rua', 'of the Night Ferry', 25, 3, 'TIDE'],
  ['Haldor', 'the Quarry Foreman', 26, 3, 'STONE'],
  ['Ilya', 'the Greenhouse Thief', 27, 4, 'LEAF'],
  ['Mother Sable', 'of the Ash Court', 28, 4, 'EMBER'],
  ['Renwick', 'the Toll Keeper', 29, 4, 'STONE'],
  ['Aiko', 'the Rain Dancer', 30, 5, 'TIDE'],
  ['Bram', 'the Bell Founder', 31, 5, 'EMBER'],
  ['Ysolde', 'of the Sunken Garden', 32, 5, 'LEAF'],
  ['Karg', 'the Mountain Herald', 33, 6, 'STONE'],
  ['Noor', 'the Lantern Cartographer', 34, 6, 'EMBER'],
  ['Vesna', 'the Winter Gardener', 35, 6, 'LEAF'],
  ['Admiral Coe', 'of the Glass Fleet', 36, 7, 'TIDE'],
  ['Petra', 'the Volcano Widow', 37, 7, 'EMBER'],
  ['Silas', 'the Root Collector', 38, 7, 'LEAF'],
  ['Ondine', 'Queen of the Undertow', 40, 8, 'TIDE'],
  ['Gorath', 'the Living Bastion', 42, 8, 'STONE'],
  ['Seraphine', 'of the Second Face', 44, 9, 'EMBER'],
  ['The Dealer', 'who never blinks', 48, 10, 'LEAF'],
];

export const RIVALS = RIVAL_ROWS.map(([name, title, life, skill, suit], i) => ({
  id: i, name, title, life, skill, suit,
}));

// Thirty-six charms drafted after a victory. Effects are read by the engine:
// atk, grd, heal, life, energy, counter, season, draw.
const CHARM_ROWS = [
  ['Ember Locket', 'Your attackers deal +1 damage.', { atk: 1 }],
  ['Leaf Brooch', 'Your guards mend +1 more.', { heal: 1 }],
  ['Stone Ring', 'Your guards have +2 health.', { grd: 2 }],
  ['Tide Pearl', 'Gain +4 max life and heal 4.', { life: 4 }],
  ['Counterfeit Coin', 'Counter hits deal +1 more.', { counter: 1 }],
  ['Season Dial', 'Season bonus is +1 stronger.', { season: 1 }],
  ['Deep Pocket', '+1 energy every round.', { energy: 1 }],
  ['Wide Sleeve', 'Draw +1 card each round.', { draw: 1 }],
  ['Iron Teapot', 'Your guards have +1 health and mend +1.', { grd: 1, heal: 1 }],
  ['Glass Dagger', 'Your attackers deal +2, guards mend 1 less.', { atk: 2, heal: -1 }],
  ['Moss Slippers', 'Heal 6 now.', { life: 0, healNow: 6 }],
  ['Brass Compass', 'Counter hits deal +2 more.', { counter: 2 }],
  ['Winter Coat', 'Gain +6 max life and heal 6.', { life: 6 }],
  ['Spark Gloves', 'Your attackers deal +1 and +1 energy.', { atk: 1, energy: 1 }],
  ['River Stone', 'Your guards have +3 health.', { grd: 3 }],
  ['Honey Jar', 'Your guards mend +2 more.', { heal: 2 }],
  ['Second Shadow', 'Draw +1 card and +1 energy.', { draw: 1, energy: 1 }],
  ['Oath Banner', 'Season bonus +1, attackers +1.', { season: 1, atk: 1 }],
  ['Cracked Mirror', 'Counter hits +1, guards +1 health.', { counter: 1, grd: 1 }],
  ['Velvet Mask', 'Gain +3 max life, guards mend +1.', { life: 3, heal: 1 }],
  ['Thunder Kettle', 'Your attackers deal +3.', { atk: 3 }],
  ['Patient Hourglass', '+2 energy every round.', { energy: 2 }],
  ['Open Window', 'Draw +2 cards each round.', { draw: 2 }],
  ['Guardian Bell', 'Your guards have +2 health, mend +2.', { grd: 2, heal: 2 }],
  ['Four Winds Fan', 'Season bonus is +2 stronger.', { season: 2 }],
  ['Blood Orange', 'Heal 10 now.', { life: 0, healNow: 10 }],
  ['Duelist Glove', 'Attackers +1, counter hits +1.', { atk: 1, counter: 1 }],
  ['Marble Heart', 'Gain +8 max life and heal 8.', { life: 8 }],
  ['Foxfire Jar', 'Attackers +2, draw +1.', { atk: 2, draw: 1 }],
  ['Turtle Shell', 'Guards +4 health, mend 1 less.', { grd: 4, heal: -1 }],
  ['Singing Bowl', 'Guards mend +3 more.', { heal: 3 }],
  ['War Drum', 'Attackers +2, energy +1.', { atk: 2, energy: 1 }],
  ['Quiet Library', 'Draw +1, season bonus +1.', { draw: 1, season: 1 }],
  ['Golden Abacus', 'Energy +1, counter hits +1.', { energy: 1, counter: 1 }],
  ['Phoenix Feather', 'Gain +5 max life, attackers +1.', { life: 5, atk: 1 }],
  ['The Other Face', 'Everything +1: attack, guard, mend.', { atk: 1, grd: 1, heal: 1 }],
];

export const CHARMS = CHARM_ROWS.map(([name, text, effect], i) => ({ id: i, name, text, effect }));

// Twelve tables, each bending exactly one rule of the duel.
const TABLE_ROWS = [
  ['The Honest Table', 'No rule is bent here.', {}],
  ['Ember Hearth', 'EMBER attackers deal +1.', { suitAtk: 'EMBER' }],
  ['Leaf Conservatory', 'Guards mend +1 more.', { healBonus: 1 }],
  ['Stone Vault', 'Guards have +2 health.', { grdBonus: 2 }],
  ['Tide Pool', 'Both duelists start with +5 life.', { lifeBonus: 5 }],
  ['Counterfeit Salon', 'Counter hits deal +3 instead of +2.', { counterBonus: 3 }],
  ['Season Carousel', 'The season bonus is +2.', { seasonBonus: 2 }],
  ['Generous Dealer', 'Both sides draw +1 card.', { drawBonus: 1 }],
  ['Rich Table', 'Both sides gain +1 energy.', { energyBonus: 1 }],
  ['Narrow Table', 'Only two lanes are open.', { lanes: 2 }],
  ['Wide Table', 'A fourth lane opens.', { lanes: 4 }],
  ['Mirror Table', 'Guards also deal 1 damage back.', { reflect: 1 }],
];

export const TABLES = TABLE_ROWS.map(([name, text, rule], i) => ({ id: i, name, text, rule }));
