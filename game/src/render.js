// render.js — painting Two-Faced Table: paper theatre table, split two-colour cards, open hands, intent banner.
// The cover screenshot is this duel table at its fullest: both hands open, intent named, life and score large.
import { SUITS, suitById, counterOf } from './cards.js';
import { faceSuit, faceValue, intentCounterSuit } from './engine.js';

export const W = 1280, H = 800;
export const LANE_X = [330, 640, 950];
const FONT = 'Georgia, "Times New Roman", serif';
const SANS = 'Verdana, Geneva, sans-serif';

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function text(ctx, s, x, y, size, color, align = 'center', font = SANS, weight = 'bold') {
  ctx.font = `${weight} ${size}px ${font}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}
export function drawSuitShape(ctx, suitId, x, y, r, color) {
  const suit = suitById(suitId);
  ctx.fillStyle = color || suit.color; ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 2;
  ctx.beginPath();
  if (suit.shape === 'triangle') { ctx.moveTo(x, y - r); ctx.lineTo(x + r, y + r * 0.8); ctx.lineTo(x - r, y + r * 0.8); ctx.closePath(); }
  else if (suit.shape === 'circle') ctx.arc(x, y, r * 0.85, 0, Math.PI * 2);
  else if (suit.shape === 'diamond') { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.75, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.75, y); ctx.closePath(); }
  else ctx.rect(x - r * 0.8, y - r * 0.8, r * 1.6, r * 1.6);
  ctx.fill(); ctx.stroke();
}

// A two-faced card: diagonal split of its two suit colours, cream band, big cost, ATK and GRD both readable.
export function drawTwoFacedCard(ctx, card, x, y, w, h, opts = {}) {
  const { flipped = false, selected = false, intent = false, dim = false, lift = 0 } = opts;
  const topSuit = suitById(flipped ? card.suitB : card.suitA);
  const botSuit = suitById(flipped ? card.suitA : card.suitB);
  ctx.save();
  ctx.translate(0, -lift);
  ctx.shadowColor = 'rgba(60,30,0,.45)'; ctx.shadowBlur = selected ? 22 : 10; ctx.shadowOffsetY = 6;
  rr(ctx, x, y, w, h, 14); ctx.fillStyle = '#fff8e7'; ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.save(); rr(ctx, x, y, w, h, 14); ctx.clip();
  ctx.fillStyle = topSuit.soft; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.fillStyle = botSuit.soft; ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,231,.9)'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w, y); ctx.lineTo(x, y + h); ctx.stroke();
  ctx.restore();
  rr(ctx, x, y, w, h, 14);
  ctx.strokeStyle = intent ? '#c0392b' : selected ? '#f39c12' : '#5b4326';
  ctx.lineWidth = intent || selected ? 6 : 3; ctx.stroke();
  if (dim) { rr(ctx, x, y, w, h, 14); ctx.fillStyle = 'rgba(40,30,20,.45)'; ctx.fill(); }
  // Cost orb, figure name, big suit shape. Large hand cards get a bigger orb and cost
  // numeral so the price reads at screenshot size; small cards keep the compact orb.
  const large = w > 130;
  const orbR = large ? 23 : 19, orbX = x + (large ? 27 : 24), orbY = y + (large ? 27 : 24);
  ctx.beginPath(); ctx.arc(orbX, orbY, orbR, 0, Math.PI * 2); ctx.fillStyle = '#2c3e50'; ctx.fill();
  ctx.strokeStyle = '#f7dc6f'; ctx.lineWidth = large ? 4 : 3; ctx.stroke();
  text(ctx, String(card.cost), orbX, orbY + 1, large ? 29 : 24, '#fff');
  let nameSize = large ? 15 : 11;
  ctx.font = `bold ${nameSize}px ${SANS}`;
  const displayName = w < 130 ? card.figure.split(' ').slice(-1)[0].toUpperCase() : card.figure.toUpperCase();
  ctx.font = `bold ${nameSize}px ${SANS}`;
  while (ctx.measureText(displayName).width > w - (large ? 58 : 56) && nameSize > 8) { nameSize--; ctx.font = `bold ${nameSize}px ${SANS}`; }
  text(ctx, displayName, x + (large ? 55 : 48), y + 22, nameSize, '#2c2416', 'left');
  drawSuitShape(ctx, topSuit.id, x + w / 2, y + h * 0.42, Math.min(30, w * 0.2));
  if (h > 160) text(ctx, topSuit.id, x + w / 2, y + h * 0.42 + Math.min(30, w * 0.2) + 14, 14, topSuit.ink);
  // Both faces named at the foot: upright attack on the left, reversed guard on the right.
  // Large hand cards get taller, outlined ATK/GRD pills with bigger numerals for the cover
  // screenshot; the suit line moves up a touch so nothing overlaps the taller pills.
  const pillH = large ? 40 : 34;
  const footY = y + h - (large ? 25 : 26);
  rr(ctx, x + 7, footY - pillH / 2, w / 2 - 10, pillH, 9); ctx.fillStyle = flipped ? 'rgba(255,255,255,.72)' : '#c0392b'; ctx.fill();
  ctx.strokeStyle = 'rgba(44,36,22,.55)'; ctx.lineWidth = 2; ctx.stroke();
  rr(ctx, x + w / 2 + 3, footY - pillH / 2, w / 2 - 10, pillH, 9); ctx.fillStyle = flipped ? '#1e8449' : 'rgba(255,255,255,.72)'; ctx.fill();
  ctx.strokeStyle = 'rgba(44,36,22,.55)'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `ATK ${card.atk}`, x + w / 4 + 2, footY + 1, large ? 21 : 15, flipped ? '#7a2408' : '#fff');
  text(ctx, `GRD ${card.grd}`, x + (3 * w) / 4 - 2, footY + 1, large ? 21 : 15, flipped ? '#fff' : '#174d24');
  text(ctx, `${card.suitA} / ${card.suitB}`, x + w / 2, y + h - (large ? 56 : 52), large ? 13 : 12, '#3d2f1a');
  if (flipped) {
    ctx.save(); ctx.translate(x + w / 2, y + 46); ctx.rotate(-0.06);
    rr(ctx, -62, -13, 124, 26, 13); ctx.fillStyle = '#1e8449'; ctx.fill();
    text(ctx, 'REVERSED', 0, 1, 15, '#fff'); ctx.restore();
  }
  if (intent) {
    rr(ctx, x + w / 2 - 58, y - 16, 116, 30, 15); ctx.fillStyle = '#c0392b'; ctx.fill();
    text(ctx, '★ INTENT ★', x + w / 2, y - 1, 16, '#fff');
  }
  ctx.restore();
}

function drawBackdrop(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#fdf3d8'); g.addColorStop(0.55, '#f7e3b0'); g.addColorStop(1, '#eec98a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // Morning sun and paper bunting: a bright market table, never a dark casino.
  ctx.beginPath(); ctx.arc(1228, 168, 34, 0, Math.PI * 2); ctx.fillStyle = '#f9c74f'; ctx.fill();
  ctx.strokeStyle = '#e4572e'; ctx.lineWidth = 4; ctx.stroke();
  const cols = ['#e4572e', '#1d7fb8', '#3d9b4f', '#7b5ea7', '#f39c12'];
  for (let i = 0; i < 16; i++) {
    const x = i * 82 + 10, sway = Math.sin(t / 700 + i) * 4;
    ctx.fillStyle = cols[i % 5];
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 44, 0); ctx.lineTo(x + 22 + sway, 40); ctx.closePath(); ctx.fill();
  }
  // Teal felt oval table with a stitched rim.
  ctx.beginPath(); ctx.ellipse(640, 430, 610, 300, 0, 0, Math.PI * 2); ctx.fillStyle = '#177e70'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(640, 430, 610, 300, 0, 0, Math.PI * 2); ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 18; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(640, 430, 575, 268, 0, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(255,248,231,.55)'; ctx.lineWidth = 3; ctx.setLineDash([10, 8]); ctx.stroke(); ctx.setLineDash([]);
}

function drawSeasonWheel(ctx, state, x, y) {
  rr(ctx, x - 42, y - 72, 84, 24, 12); ctx.fillStyle = 'rgba(255,248,231,.92)'; ctx.fill(); text(ctx, 'SEASON', x, y - 59, 13, '#5b4326');
  SUITS.forEach((suit, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 2;
    const sx = x + Math.cos(a) * 34, sy = y + Math.sin(a) * 34;
    const active = state.season === suit.id;
    ctx.beginPath(); ctx.arc(sx, sy, active ? 24 : 18, 0, Math.PI * 2);
    ctx.fillStyle = active ? suit.color : '#fff8e7'; ctx.fill();
    ctx.strokeStyle = suit.color; ctx.lineWidth = active ? 5 : 2; ctx.stroke();
    drawSuitShape(ctx, suit.id, sx, sy, active ? 13 : 10, active ? '#fff' : suit.color);
  });
  text(ctx, `${state.season} +1`, x, y + 62, 15, suitById(state.season).ink);
}

function drawLifeBar(ctx, x, y, w, life, max, label, color) {
  rr(ctx, x, y, w, 34, 17); ctx.fillStyle = 'rgba(44,36,22,.85)'; ctx.fill();
  const frac = Math.max(0, Math.min(1, life / max));
  rr(ctx, x + 4, y + 4, (w - 8) * frac, 26, 13); ctx.fillStyle = color; ctx.fill();
  text(ctx, `${label}  ♥ ${life}`, x + w / 2, y + 18, 20, '#fff');
}

export function drawDuelTable(ctx, state, t) {
  ctx.save();
  if (state.shake > 0) { ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake); state.shake *= 0.85; if (state.shake < 0.4) state.shake = 0; }
  drawBackdrop(ctx, t);
  const rival = state.rival;
  // Header: rival, life totals, score, round, campaign progress, season wheel.
  text(ctx, `RIVAL ${rival.index + 1}/24 · ${rival.name.toUpperCase()}`, 24, 62, 24, '#2c2416', 'left', FONT);
  text(ctx, rival.title, 24, 90, 15, '#6b543a', 'left', FONT, 'italic');
  drawLifeBar(ctx, 24, 108, 300, state.rivalLife, rival.life, rival.name.toUpperCase(), '#c0392b');
  drawLifeBar(ctx, 24, 668, 190, state.playerLife, 30 + state.campaign.playerLifeBonus, 'YOU', '#1e8449');
  text(ctx, `SCORE ${state.campaign.score}`, 1256, 62, 24, '#2c2416', 'right', FONT);
  text(ctx, `ROUND ${state.round} · ${state.table.name}`, 1256, 90, 15, '#6b543a', 'right');
  text(ctx, `⚡ ENERGY ${state.energy}/${state.maxEnergy}`, 1256, 716, 22, '#7a4a08', 'right');
  text(ctx, `charms ${state.campaign.charms.length} · deck ${state.deck.length}`, 1256, 744, 15, '#6b543a', 'right');
  drawSeasonWheel(ctx, state, 142, 330);
  // Campaign dots: 24 rivals.
  for (let i = 0; i < 24; i++) {
    ctx.beginPath(); ctx.arc(36 + i * 13, 162, i === rival.index ? 6 : 4, 0, Math.PI * 2);
    ctx.fillStyle = i < rival.index ? '#1e8449' : i === rival.index ? '#f39c12' : 'rgba(91,67,38,.35)'; ctx.fill();
  }
  // Opponent open hand across the top, intent card flagged.
  const oppW = 118, oppH = 140, oppGap = 14;
  const oppTotal = state.oppHand.length * oppW + (state.oppHand.length - 1) * oppGap;
  state.ui = { hand: [], opp: [], lanes: [], buttons: [] };
  state.oppHand.forEach((card, i) => {
    const x = 640 - oppTotal / 2 + i * (oppW + oppGap), y = 60;
    const planEntry = (state.plan || []).find((p) => p.index === i); const isIntent = !!planEntry;
    drawTwoFacedCard(ctx, card, x, y, oppW, oppH, { flipped: isIntent && planEntry.flipped, intent: isIntent, lift: isIntent ? 8 + Math.sin(t / 300) * 3 : 0 });
    state.ui.opp.push({ x, y, w: oppW, h: oppH, index: i });
  });
  // Intent banner: the readable, counterable plan.
  if (state.intent) {
    const c = state.intent.card, flipped = state.intent.flipped;
    const suit = faceSuit(c, flipped), counter = intentCounterSuit(state);
    rr(ctx, 292, 206, 696, 44, 22); ctx.fillStyle = 'rgba(192,57,43,.96)'; ctx.fill();
    ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = 3; ctx.stroke();
    const rest = (state.plan || []).slice(1).map((p) => `+ ${p.card.figure.split(' ').slice(-1)[0]} ${p.flipped ? 'guard' : 'atk'} lane ${p.lane + 1}`).join(' ');
    text(ctx, `INTENT: ${c.figure} ${flipped ? 'REVERSED guard' : 'upright'} ${faceValue(c, flipped)} ${suit} → lane ${state.intent.lane + 1}${rest ? ' ' + rest : ''} · counter ${counter}`, 664, 229, rest ? 17 : 19, '#fff');
    drawSuitShape(ctx, counter, 322, 228, 12, suitById(counter).color);
  }
  // Board lanes: rival row, clash arrows, your row.
  LANE_X.forEach((cx, lane) => {
    rr(ctx, cx - 86, 256, 172, 118, 16); ctx.fillStyle = 'rgba(255,248,231,.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,231,.5)'; ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
    rr(ctx, cx - 86, 402, 172, 118, 16); ctx.fillStyle = 'rgba(255,248,231,.16)'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,248,231,.5)'; ctx.stroke();
    text(ctx, `LANE ${lane + 1}`, cx, 388, 15, 'rgba(255,248,231,.9)');
    const enemy = state.boardO[lane], mine = state.boardP[lane];
    if (enemy) drawBoardUnit(ctx, enemy, cx - 62, 256, t);
    if (mine) drawBoardUnit(ctx, mine, cx - 62, 402, t);
    if (enemy && mine && !enemy.flipped && !mine.flipped) text(ctx, '⚔', cx, 388, 26, '#f9c74f');
    state.ui.lanes.push({ x: cx - 86, y: 402, w: 172, h: 118, lane });
  });
  // Your hand, large and readable, selected card lifted.
  const handW = 150, handH = 196, handGap = 16;
  const handTotal = state.hand.length * handW + Math.max(0, state.hand.length - 1) * handGap;
  state.hand.forEach((card, i) => {
    const x = 640 - handTotal / 2 + i * (handW + handGap), y = 548;
    const selected = i === state.selected;
    drawTwoFacedCard(ctx, card, x, y, handW, handH, {
      flipped: selected && state.flipped, selected, dim: card.cost > state.energy,
      lift: selected ? 26 : 0,
    });
    state.ui.hand.push({ x, y: y - (selected ? 26 : 0), w: handW, h: handH, index: i });
  });
  // Controls and the last log line.
  drawButton(ctx, state, 'flip', 24, 600, 150, 52, state.flipped ? '↺ FACE: GUARD' : '↻ FLIP CARD (F)', '#1d7fb8');
  drawButton(ctx, state, 'end', 1106, 600, 150, 52, 'END TURN ⏎', '#c0392b');
  const last = state.log[state.log.length - 1] || '';
  rr(ctx, 240, 756, 800, 34, 17); ctx.fillStyle = 'rgba(44,36,22,.82)'; ctx.fill();
  text(ctx, last, 640, 774, 16, '#fdf3d8');
  drawEffects(ctx, state, t);
  ctx.restore();
}

function drawBoardUnit(ctx, unit, x, y, t) {
  const age = Math.min(1, (t - (unit.born || 0)) / 350);
  ctx.save(); ctx.translate(x + 62, y + 59); ctx.scale(0.7 + 0.3 * age, 0.7 + 0.3 * age); ctx.translate(-(x + 62), -(y + 59));
  drawTwoFacedCard(ctx, unit.card, x, y, 124, 118, { flipped: unit.flipped });
  ctx.restore();
  rr(ctx, x + 28, y + 100, 68, 26, 13); ctx.fillStyle = unit.hp <= 3 ? '#c0392b' : '#2c3e50'; ctx.fill();
  text(ctx, `♥ ${unit.hp}`, x + 62, y + 114, 17, '#fff');
}

export function drawButton(ctx, state, id, x, y, w, h, label, color) {
  rr(ctx, x, y, w, h, 16); ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = '#fff8e7'; ctx.lineWidth = 3; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 17, '#fff');
  if (state && state.ui) state.ui.buttons.push({ id, x, y, w, h });
}

function drawEffects(ctx, state, t) {
  state.particles = state.particles.filter((p) => p.life > 0);
  state.particles.forEach((p) => {
    p.x += p.vx; p.y += p.vy; p.vy += 0.25; p.life -= 0.03;
    ctx.globalAlpha = Math.max(0, p.life); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1;
  });
  state.floaters = state.floaters.filter((f) => t - f.born < 1300);
  state.floaters.forEach((f) => {
    const k = (t - f.born) / 1300;
    ctx.globalAlpha = 1 - k; text(ctx, f.text, f.x, f.y - k * 56, 30, f.color); ctx.globalAlpha = 1;
  });
}

export function drawTitleScreen(ctx, state, t, sampleCards) {
  drawBackdrop(ctx, t);
  text(ctx, 'TWO-FACED TABLE', 640, 120, 92, '#2c2416', 'center', FONT);
  rr(ctx, 270, 158, 740, 46, 23); ctx.fillStyle = 'rgba(255,248,231,.92)'; ctx.fill();
  text(ctx, 'Every card attacks upright — and guards reversed. Choose its face.', 640, 182, 27, '#6b2d12', 'center', FONT, 'italic');
  rr(ctx, 290, 212, 700, 44, 22); ctx.fillStyle = '#2c3e50'; ctx.fill();
  text(ctx, '240 two-faced cards · 24 rivals · 36 charms · 12 tables · open intent', 640, 235, 21, '#f7dc6f');
  sampleCards.forEach((card, i) => {
    ctx.save(); ctx.translate(430 + i * 210, 470); ctx.rotate((i - 1) * 0.09 + Math.sin(t / 900 + i) * 0.015);
    drawTwoFacedCard(ctx, card, -85, -112, 170, 224, { flipped: i === 1 });
    ctx.restore();
  });
  state.ui = { hand: [], opp: [], lanes: [], buttons: [] };
  drawButton(ctx, state, 'campaign', 440, 640, 190, 60, '▶ CAMPAIGN', '#1e8449');
  drawButton(ctx, state, 'quick', 650, 640, 190, 60, '⚡ QUICK DUEL', '#c0392b');
  text(ctx, 'Opponent hand and intent are open: read the plan, counter its suit, flip your face.', 640, 736, 19, '#4a3a22');
  text(ctx, 'EMBER ▲ burns LEAF ◆ · LEAF roots STONE ■ · STONE dams TIDE ● · TIDE douses EMBER', 640, 766, 18, '#6b543a');
}

export function drawVictoryDraft(ctx, state, t) {
  drawBackdrop(ctx, t);
  text(ctx, '★ VICTORY ★', 640, 110, 96, '#1e8449', 'center', FONT);
  rr(ctx, 330, 152, 620, 46, 23); ctx.fillStyle = 'rgba(255,248,231,.92)'; ctx.fill();
  text(ctx, `${state.rival.name} folds both faces. Score ${state.campaign.score} · life ♥ ${state.playerLife}`, 640, 176, 26, '#2c2416');
  rr(ctx, 430, 202, 420, 44, 22); ctx.fillStyle = 'rgba(255,248,231,.92)'; ctx.fill(); text(ctx, 'Draft one charm for the road ahead:', 640, 225, 24, '#6b2d12', 'center', FONT, 'italic');
  state.ui = { hand: [], opp: [], lanes: [], buttons: [] };
  state.draft.forEach((charm, i) => {
    const x = 240 + i * 290, y = 270;
    rr(ctx, x, y, 260, 300, 20); ctx.fillStyle = '#fff8e7'; ctx.fill();
    ctx.strokeStyle = '#f39c12'; ctx.lineWidth = 5; ctx.stroke();
    text(ctx, '✦', x + 130, y + 58, 54, '#f39c12');
    wrapText(ctx, charm.name.toUpperCase(), x + 130, y + 122, 220, 26, '#2c2416');
    wrapText(ctx, charm.text, x + 130, y + 196, 216, 20, '#6b543a');
    state.ui.buttons.push({ id: `draft-${i}`, x, y, w: 260, h: 300 });
  });
  text(ctx, `Next rival: ${state.campaign.rivalIndex + 2} of 24 · click a charm (or press 1–3)`, 640, 640, 22, '#2c2416');
  drawEffects(ctx, state, t);
}

export function drawDefeatScreen(ctx, state, t) {
  drawBackdrop(ctx, t);
  ctx.fillStyle = 'rgba(44,36,22,.45)'; ctx.fillRect(0, 0, W, H);
  text(ctx, 'DEFEAT', 640, 200, 110, '#fdf3d8', 'center', FONT);
  text(ctx, `${state.rival.name}, ${state.rival.title}, turns your last face down.`, 640, 290, 28, '#f7e3b0');
  text(ctx, `Reached rival ${state.rival.index + 1} of 24 · score ${state.campaign.score} · round ${state.round}`, 640, 344, 24, '#fff');
  state.ui = { hand: [], opp: [], lanes: [], buttons: [] };
  drawButton(ctx, state, 'retry', 500, 430, 280, 64, '↻ NEW CAMPAIGN', '#c0392b');
  text(ctx, 'Tip: the intent banner names the suit to counter. A reversed guard can save a lane.', 640, 560, 21, '#fdf3d8');
  drawEffects(ctx, state, t);
}

function wrapText(ctx, s, x, y, maxW, size, color) {
  ctx.font = `bold ${size}px ${SANS}`;
  const words = s.split(' '); const lines = []; let line = '';
  for (const word of words) { if (ctx.measureText(`${line} ${word}`).width > maxW && line) { lines.push(line); line = word; } else line = line ? `${line} ${word}` : word; }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * (size + 6), size, color));
}
export { counterOf };

export function drawChampionScreen(ctx, state, t) {
  drawBackdrop(ctx, t);
  text(ctx, '★ CHAMPION ★', 640, 180, 96, '#b9770e', 'center', FONT);
  rr(ctx, 290, 240, 700, 52, 26); ctx.fillStyle = 'rgba(255,248,231,.94)'; ctx.fill();
  text(ctx, 'The Dealer folds. You hold both faces of the table.', 640, 267, 26, '#2c2416');
  text(ctx, `24 rivals beaten · ${state.campaign.charms.length} charms drafted · final score ${state.campaign.score}`, 640, 340, 26, '#fdf3d8');
  state.ui = { hand: [], opp: [], lanes: [], buttons: [] };
  drawButton(ctx, state, 'retry', 500, 430, 280, 64, '↻ NEW CAMPAIGN', '#1e8449');
  drawEffects(ctx, state, t);
}
