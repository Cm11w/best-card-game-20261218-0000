// Two-Faced Table rendering: one canvas, a felt duel table, big two-colour
// cards split on the diagonal, an intent banner you can read at a glance,
// and title, victory draft and defeat screens. draw() returns click regions.
import { SUITS, SUIT_ORDER } from './cards.js';
import { intentText, seasonSuit } from './engine.js';

export const W = 1280;
export const H = 800;

const INK = '#fff7e8';
const DIM = '#d8c9a8';
const PANEL = 'rgba(24,16,10,0.82)';
const GOLD = '#f2c14e';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, align = 'left', weight = 'bold') {
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(s, x, y);
}

function wrap(ctx, s, x, y, maxW, size, color, align = 'center', lh = 1.25) {
  ctx.font = `bold ${size}px Georgia, serif`;
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxW && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => text(ctx, l, x, y + i * size * lh, size, color, align));
  return lines.length;
}

export function drawSuitShape(ctx, suit, x, y, r, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.22);
  ctx.beginPath();
  if (suit === 'EMBER') {
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r, y - r * 0.1, x + r * 0.55, y + r * 0.7);
    ctx.quadraticCurveTo(x + r * 0.25, y + r, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.25, y + r, x - r * 0.55, y + r * 0.7);
    ctx.quadraticCurveTo(x - r, y - r * 0.1, x, y - r);
    ctx.fill();
  } else if (suit === 'LEAF') {
    ctx.moveTo(x - r * 0.7, y + r * 0.8);
    ctx.quadraticCurveTo(x - r * 0.8, y - r * 0.7, x + r * 0.8, y - r * 0.9);
    ctx.quadraticCurveTo(x + r * 0.8, y + r * 0.7, x - r * 0.7, y + r * 0.8);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.moveTo(x - r * 0.6, y + r * 0.7);
    ctx.quadraticCurveTo(x, y, x + r * 0.65, y - r * 0.75);
    ctx.stroke();
  } else if (suit === 'STONE') {
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.8, y);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.8, y);
    ctx.closePath();
    ctx.fill();
  } else {
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.arc(x, y + i * r * 0.55, r * 0.62, Math.PI * 0.08, Math.PI * 0.92);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function pill(ctx, x, y, label, value, suit, pw = 76) {
  const s = SUITS[suit];
  rr(ctx, x, y, pw, 36, 18);
  ctx.fillStyle = s.dark;
  ctx.fill();
  ctx.strokeStyle = s.soft;
  ctx.lineWidth = 3;
  ctx.stroke();
  drawSuitShape(ctx, suit, x + 14, y + 18, 9, s.soft);
  text(ctx, `${label} ${value}`, x + 25, y + 19, 16, '#ffffff');
}

export function drawCard(ctx, card, x, y, w, h, opts = {}) {
  const atk = SUITS[card.atkSuit];
  const grd = SUITS[card.grdSuit];
  ctx.save();
  if (opts.lift) y -= 14;
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.selected ? 22 : 10;
  ctx.shadowOffsetY = 5;
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = atk.color;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fillStyle = grd.color;
  ctx.fill();
  const grad = ctx.createLinearGradient(x, y, x + w, y + h);
  grad.addColorStop(0, 'rgba(255,255,255,0.20)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0)');
  grad.addColorStop(1, 'rgba(0,0,0,0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = 'rgba(255,247,232,0.85)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + w, y);
  ctx.lineTo(x, y + h);
  ctx.stroke();
  drawSuitShape(ctx, card.atkSuit, x + w * 0.30, y + h * 0.34, Math.min(30, w * 0.2), 'rgba(255,255,255,0.92)');
  drawSuitShape(ctx, card.grdSuit, x + w * 0.72, y + h * 0.66, Math.min(30, w * 0.2), 'rgba(255,255,255,0.92)');
  ctx.restore();

  rr(ctx, x, y, w, h, 14);
  ctx.strokeStyle = opts.selected ? GOLD : '#2a1a0c';
  ctx.lineWidth = opts.selected ? 5 : 3;
  ctx.stroke();

  let nameSize = w >= 140 ? 16 : 12;
  ctx.font = `bold ${nameSize}px Georgia, serif`;
  while (ctx.measureText(card.name).width > w - 18 && nameSize > 9) {
    nameSize -= 1;
    ctx.font = `bold ${nameSize}px Georgia, serif`;
  }
  rr(ctx, x + 6, y + 6, w - 12, nameSize + 14, 8);
  ctx.fillStyle = 'rgba(20,12,6,0.78)';
  ctx.fill();
  text(ctx, card.name, x + w / 2, y + 6 + (nameSize + 14) / 2, nameSize, INK, 'center');

  if (h >= 121) {
    const orbR = w >= 120 ? 24 : 19;
    ctx.beginPath();
    ctx.arc(x + orbR + 4, y + h - 44 - orbR, orbR, 0, Math.PI * 2);
    ctx.fillStyle = GOLD;
    ctx.fill();
    ctx.strokeStyle = '#7a5510';
    ctx.lineWidth = 4;
    ctx.stroke();
    text(ctx, String(card.cost), x + orbR + 4, y + h - 43 - orbR, w >= 120 ? 27 : 22, '#3a2703', 'center');
  }

  if (w >= 120 && h >= 130) {
    const pw = Math.max(76, Math.floor((w - 12) / 2));
    pill(ctx, x + 2, y + h - 42, 'ATK', card.atk, card.atkSuit, pw);
    pill(ctx, x + w - 2 - pw, y + h - 42, 'GRD', card.grd, card.grdSuit, pw);
    rr(ctx, x + w / 2 - 2, y + h - 76, 78, 25, 12);
    ctx.fillStyle = 'rgba(20,12,6,0.78)';
    ctx.fill();
    text(ctx, `mend ${card.heal}`, x + w / 2 + 37, y + h - 63, 15, INK, 'center');
  } else if (h >= 121) {
    text(ctx, `ATK ${card.atk}`, x + 7, y + h - 16, 14, '#ffffff');
    text(ctx, `GRD ${card.grd}`, x + w - 7, y + h - 16, 14, '#ffffff', 'right');
  }
  if (opts.face) {
    const label = opts.face === 'atk' ? `ATK ${card.atk} ${card.atkSuit}` : `GRD ${card.grd} ${card.grdSuit}`;
    rr(ctx, x + w / 2 - 65, y + h / 2 - 16, 130, 32, 16);
    ctx.fillStyle = 'rgba(15,9,4,0.88)';
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, label, x + w / 2, y + h / 2 + 1, 16, GOLD, 'center');
  }
  if (opts.hp !== undefined) {
    ctx.beginPath();
    ctx.arc(x + w - 20, y + 44, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#b81f2d';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    text(ctx, String(opts.hp), x + w - 20, y + 45, 16, '#ffffff', 'center');
  }
}

function background(ctx, t) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, 820);
  g.addColorStop(0, '#4a2c17');
  g.addColorStop(0.55, '#2e1a0e');
  g.addColorStop(1, '#140b05');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.translate(W / 2, H / 2 + 10);
  ctx.scale(1, 0.62);
  ctx.beginPath();
  ctx.arc(0, 0, 560, 0, Math.PI * 2);
  const felt = ctx.createRadialGradient(0, 0, 60, 0, 0, 560);
  felt.addColorStop(0, '#1f6b4a');
  felt.addColorStop(0.8, '#14503a');
  felt.addColorStop(1, '#0b3527');
  ctx.fillStyle = felt;
  ctx.fill();
  ctx.lineWidth = 16;
  ctx.strokeStyle = '#6b4423';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = 'rgba(242,193,78,0.55)';
  ctx.beginPath();
  ctx.arc(0, 0, 520, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2 + t * 0.00004;
    const x = W / 2 + Math.cos(a) * 590;
    const y = H / 2 + Math.sin(a) * 330;
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(242,193,78,0.5)';
    ctx.fill();
  }
}

function button(ctx, regions, id, x, y, w, h, label, fill, data) {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 21, INK, 'center');
  regions.push({ id, x, y, w, h, data });
}

function lifeBar(ctx, x, y, w, life, max, label) {
  text(ctx, label, x, y - 14, 17, INK);
  rr(ctx, x, y, w, 20, 10);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fill();
  const frac = Math.max(0, Math.min(1, life / max));
  if (frac > 0) {
    rr(ctx, x + 2, y + 2, (w - 4) * frac, 16, 8);
    ctx.fillStyle = frac > 0.35 ? '#3ecf6e' : '#e8490f';
    ctx.fill();
  }
  text(ctx, `${Math.max(0, life)} / ${max}`, x + w / 2, y + 11, 15, '#ffffff', 'center');
}

function seasonWheel(ctx, duel, x, y) {
  const active = seasonSuit(duel);
  // The lit suit on the wheel is this round's season.
  SUIT_ORDER.forEach((suit, i) => {
    const a = -Math.PI / 2 + i * Math.PI / 2 + duel.round * 0.0;
    const cx = x + Math.cos(a) * 34;
    const cy = y + Math.sin(a) * 34;
    ctx.beginPath();
    ctx.arc(cx, cy, suit === active ? 24 : 17, 0, Math.PI * 2);
    ctx.fillStyle = SUITS[suit].color;
    ctx.fill();
    ctx.strokeStyle = suit === active ? GOLD : 'rgba(255,255,255,0.4)';
    ctx.lineWidth = suit === active ? 4 : 1;
    ctx.stroke();
    drawSuitShape(ctx, suit, cx, cy, 11, '#ffffff');
  });
  text(ctx, `${active} +1`, x, y + 66, 16, SUITS[active].soft, 'center');
}

function drawTitle(ctx, run, ui, regions) {
  text(ctx, 'TWO-FACED TABLE', W / 2, 128, 84, GOLD, 'center');
  text(ctx, 'Every card attacks upright. Every card guards inverted.', W / 2, 188, 27, INK, 'center');
  text(ctx, 'The rival plays open-handed. Read the banner. Flip the counter.', W / 2, 224, 22, DIM, 'center');
  const demo = [
    { name: 'Cinder Fox the Bold', atkSuit: 'EMBER', grdSuit: 'LEAF', cost: 2, atk: 5, grd: 3, heal: 2 },
    { name: 'River Nymph the Kind', atkSuit: 'LEAF', grdSuit: 'TIDE', cost: 2, atk: 3, grd: 3, heal: 7 },
    { name: 'Coral Sentinel the Grand', atkSuit: 'STONE', grdSuit: 'TIDE', cost: 4, atk: 6, grd: 10, heal: 4 },
    { name: 'Steam Dancer the Grim', atkSuit: 'EMBER', grdSuit: 'TIDE', cost: 3, atk: 7, grd: 2, heal: 2 },
  ];
  demo.forEach((card, i) => {
    drawCard(ctx, card, 250 + i * 205, 268, 180, 250, { face: i % 2 ? 'grd' : 'atk' });
  });
  SUIT_ORDER.forEach((suit, i) => {
    const x = 210 + i * 245;
    drawSuitShape(ctx, suit, x, 578, 18, SUITS[suit].soft);
    text(ctx, `${suit} beats ${SUITS[suit].beats}`, x + 28, 579, 18, INK);
  });
  text(ctx, '240 two-faced cards · 24 rivals · 36 charms · 12 tables', W / 2, 632, 21, DIM, 'center');
  button(ctx, regions, 'start', W / 2 - 150, 664, 300, 64, 'SIT DOWN AND DUEL', '#8a3b12');
  button(ctx, regions, 'mute', W - 150, 24, 126, 44, ui.muted ? 'SOUND OFF' : 'SOUND ON', PANEL);
}

function drawDuel(ctx, run, ui, regions) {
  const duel = run.duel;
  const rival = duel.rival;
  rr(ctx, 18, 14, 430, 54, 12);
  ctx.fillStyle = PANEL;
  ctx.fill();
  text(ctx, `${rival.name} ${rival.title}`, 34, 32, 20, GOLD);
  lifeBar(ctx, 34, 44, 300, duel.rivalLife, duel.rivalMaxLife, '');
  text(ctx, `SCORE ${run.score}   WINS ${run.wins}   ROUND ${duel.round}`, W / 2, 34, 22, INK, 'center');
  text(ctx, duel.table.name, W / 2, 60, 17, DIM, 'center');
  seasonWheel(ctx, duel, W - 92, 78);
  button(ctx, regions, 'mute', W - 250, 18, 110, 40, ui.muted ? 'MUTED' : 'SOUND', PANEL);

  text(ctx, `${rival.name.toUpperCase()} HAND, FACE UP`, W / 2, 92, 15, DIM, 'center');
  const rh = duel.rivalHand;
  const rw = 104;
  const rStart = W / 2 - (rh.length * (rw + 10) - 10) / 2;
  rh.forEach((card, i) => {
    const isIntent = duel.intent && duel.intent.card === card;
    drawCard(ctx, card, rStart + i * (rw + 10), 104, rw, 128, { selected: isIntent });
    if (isIntent) text(ctx, 'NEXT', rStart + i * (rw + 10) + rw / 2, 242, 15, GOLD, 'center');
  });

  rr(ctx, 48, 250, W - 96, 52, 14);
  ctx.fillStyle = '#5c1408';
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 3;
  ctx.stroke();
  text(ctx, intentText(duel), W / 2, 277, 24, '#ffe9b0', 'center');

  const lanes = duel.lanes;
  const laneW = 168;
  const laneStart = W / 2 - (lanes * (laneW + 26) - 26) / 2;
  for (let lane = 0; lane < lanes; lane++) {
    const x = laneStart + lane * (laneW + 26);
    text(ctx, `LANE ${lane + 1}`, x + laneW / 2, 312, 15, DIM, 'center');
    const foe = duel.rivalBoard[lane];
    if (foe) drawCard(ctx, foe.card, x + 9, 324, 150, 104, { face: foe.face, hp: foe.face === 'grd' ? foe.hp : undefined });
    else {
      rr(ctx, x + 9, 324, 150, 104, 12);
      ctx.strokeStyle = 'rgba(255,247,232,0.35)';
      ctx.setLineDash([7, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const mine = duel.playerBoard[lane];
    if (mine) drawCard(ctx, mine.card, x + 9, 440, 150, 104, { face: mine.face, hp: mine.face === 'grd' ? mine.hp : undefined });
    else {
      rr(ctx, x + 9, 440, 150, 104, 12);
      ctx.fillStyle = ui.selected >= 0 ? 'rgba(242,193,78,0.16)' : 'rgba(0,0,0,0.18)';
      ctx.fill();
      ctx.strokeStyle = ui.selected >= 0 ? GOLD : 'rgba(255,247,232,0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([7, 7]);
      ctx.stroke();
      ctx.setLineDash([]);
      if (ui.selected >= 0) text(ctx, `PLAY ${ui.face.toUpperCase()} HERE`, x + laneW / 2, 492, 16, GOLD, 'center');
      regions.push({ id: 'lane', x: x + 9, y: 440, w: 150, h: 104, data: lane });
    }
  }

  rr(ctx, 18, 318, 250, 226, 12);
  ctx.fillStyle = PANEL;
  ctx.fill();
  text(ctx, duel.table.name, 34, 342, 19, GOLD);
  wrap(ctx, duel.table.text, 34, 372, 218, 16, INK, 'left');
  text(ctx, 'COUNTER RING +2', 34, 428, 15, DIM);
  SUIT_ORDER.forEach((suit, i) => {
    const y = 452 + i * 24;
    drawSuitShape(ctx, suit, 48, y, 9, SUITS[suit].soft);
    text(ctx, `${suit} beats ${SUITS[suit].beats}`, 66, y + 1, 15, INK);
  });

  rr(ctx, W - 268, 318, 250, 226, 12);
  ctx.fillStyle = PANEL;
  ctx.fill();
  text(ctx, run.charms.length ? 'YOUR CHARMS' : 'NO CHARMS YET', W - 252, 342, 17, GOLD);
  run.charms.slice(-6).forEach((c, i) => text(ctx, `• ${c.name}`, W - 252, 370 + i * 24, 16, INK));
  if (!run.charms.length) wrap(ctx, 'Win a duel to draft one of three charms.', W - 252, 376, 218, 16, DIM, 'left');
  const lastLog = duel.log.slice(-2);
  lastLog.forEach((l, i) => wrap(ctx, l, W - 252, 496 + i * 26, 218, 13, DIM, 'left'));

  const hand = duel.playerHand;
  const cw = 158;
  const startX = 56;
  hand.forEach((card, i) => {
    const x = startX + i * (cw + 14);
    const affordable = card.cost <= duel.energy;
    ctx.save();
    if (!affordable) ctx.globalAlpha = 0.45;
    drawCard(ctx, card, x, 566, cw, 204, { selected: ui.selected === i, lift: ui.selected === i });
    ctx.restore();
    text(ctx, String(i + 1), x + cw / 2, 786, 14, DIM, 'center');
    regions.push({ id: 'hand', x, y: 552, w: cw, h: 218, data: i });
  });

  const bx = 1000;
  lifeBar(ctx, bx, 574, 250, duel.playerLife, duel.playerMaxLife, 'YOUR LIFE');
  text(ctx, `ENERGY ${duel.energy} / ${duel.maxEnergy}`, bx, 628, 20, GOLD);
  for (let i = 0; i < duel.maxEnergy; i++) {
    ctx.beginPath();
    ctx.arc(bx + 16 + i * 30, 656, 11, 0, Math.PI * 2);
    ctx.fillStyle = i < duel.energy ? GOLD : 'rgba(255,255,255,0.18)';
    ctx.fill();
  }
  button(ctx, regions, 'face', bx, 682, 250, 46, ui.face === 'atk' ? 'FACE: ATK (F to flip)' : 'FACE: GRD (F to flip)', ui.face === 'atk' ? '#8a3b12' : '#14503a');
  button(ctx, regions, 'end', bx, 738, 250, 52, 'END TURN', '#5c1408');
  if (run.message) text(ctx, run.message, 56, 556, 16, DIM);
}

function drawVictory(ctx, run, ui, regions) {
  const duel = run.duel;
  text(ctx, 'VICTORY', W / 2, 110, 88, GOLD, 'center');
  text(ctx, `${duel.rival.name} folds. Score ${run.score}. Wins ${run.wins}.`, W / 2, 176, 27, INK, 'center');
  text(ctx, 'Draft one charm before the next rival sits down.', W / 2, 216, 22, DIM, 'center');
  run.draft.forEach((charm, i) => {
    const x = 190 + i * 315;
    rr(ctx, x, 268, 285, 330, 18);
    const g = ctx.createLinearGradient(x, 268, x, 598);
    g.addColorStop(0, '#3d2412');
    g.addColorStop(1, '#1d1108');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 3;
    ctx.stroke();
    drawSuitShape(ctx, SUIT_ORDER[i % 4], x + 142, 338, 34, SUITS[SUIT_ORDER[i % 4]].soft);
    wrap(ctx, charm.name, x + 142, 410, 250, 27, GOLD);
    wrap(ctx, charm.text, x + 142, 478, 238, 20, INK);
    text(ctx, `Press ${i + 1} or click`, x + 142, 560, 16, DIM, 'center');
    regions.push({ id: 'charm', x, y: 268, w: 285, h: 330, data: i });
  });
  button(ctx, regions, 'mute', W - 150, 24, 126, 44, ui.muted ? 'SOUND OFF' : 'SOUND ON', PANEL);
}

function drawDefeat(ctx, run, ui, regions) {
  const duel = run.duel;
  text(ctx, 'DEFEAT', W / 2, 150, 88, '#e8490f', 'center');
  text(ctx, `${duel.rival.name} ${duel.rival.title} takes the table.`, W / 2, 224, 28, INK, 'center');
  text(ctx, `Final score ${run.score}. Duels won ${run.wins}. Rounds survived ${duel.round}.`, W / 2, 268, 23, DIM, 'center');
  const demo = [
    { name: 'Soot Owl the Patient', atkSuit: 'EMBER', grdSuit: 'LEAF', cost: 2, atk: 4, grd: 3, heal: 3 },
    { name: 'Shell Hermit the Grand', atkSuit: 'STONE', grdSuit: 'TIDE', cost: 2, atk: 4, grd: 7, heal: 3 },
    { name: 'Pond Sprite the Kind', atkSuit: 'LEAF', grdSuit: 'TIDE', cost: 1, atk: 1, grd: 3, heal: 5 },
  ];
  demo.forEach((card, i) => drawCard(ctx, card, 350 + i * 205, 322, 180, 250, { face: 'grd' }));
  text(ctx, 'Flip earlier. Counter the banner. Guard the lane that matters.', W / 2, 622, 22, DIM, 'center');
  button(ctx, regions, 'again', W / 2 - 150, 656, 300, 64, 'NEW RUN', '#8a3b12');
  button(ctx, regions, 'mute', W - 150, 24, 126, 44, ui.muted ? 'SOUND OFF' : 'SOUND ON', PANEL);
}

export function draw(ctx, run, ui, t = 0) {
  const regions = [];
  background(ctx, t);
  if (run.screen === 'title') drawTitle(ctx, run, ui, regions);
  else if (run.screen === 'victory') drawVictory(ctx, run, ui, regions);
  else if (run.screen === 'defeat') drawDefeat(ctx, run, ui, regions);
  else drawDuel(ctx, run, ui, regions);
  return regions;
}
