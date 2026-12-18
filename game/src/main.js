// main.js — Two-Faced Table game loop and input: mouse and keyboard, campaign and quick duel.
// Select a card, flip its face with F, click a lane to play it; the rival then plays its open intent.
import { newCampaign, newDuel, playSelectedToLane, endTurn, chooseDraft, simulateDuel, flipSelected } from './engine.js';
import { drawDuelTable, drawTitleScreen, drawVictoryDraft, drawDefeatScreen, drawChampionScreen, W, H } from './render.js';
import { shotState, sampleTitleCards } from './shots.js';
import { playFlip, playSnap, playStrike, playHeal, playVictory, playDefeat, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W; canvas.height = H;
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;

let campaign = newCampaign(seed);
let state = params.get('shot') ? shotState(Number(params.get('shot'))) : { screen: 'title', campaign, ui: null, log: [], particles: [], floaters: [] };
let announcedEnd = '';

function announce() {
  const line = state.screen === 'duel'
    ? `Round ${state.round}. Your life ${state.playerLife}, ${state.rival.name} life ${state.rivalLife}. Intent ${state.intent ? state.intent.card.figure : 'none'}.`
    : state.screen;
  if (status && status.textContent !== line) status.textContent = line;
}
function startCampaign() { campaign = newCampaign(seed + Math.floor(Math.random() * 100000)); state = newDuel(campaign, campaign.seed); announcedEnd = ''; }
function startQuick() { campaign = newCampaign(seed); campaign.rivalIndex = 11; state = newDuel(campaign, seed + 99); announcedEnd = ''; }

function afterAction() {
  if (state.screen === 'victory' && announcedEnd !== 'victory') { announcedEnd = 'victory'; playVictory(); }
  if (state.screen === 'defeat' && announcedEnd !== 'defeat') { announcedEnd = 'defeat'; playDefeat(); }
  announce();
}
function tryPlay(lane) {
  const before = state.playerLife;
  const result = playSelectedToLane(state, lane);
  if (result.ok) { playSnap(); if (state.playerLife > before) playHeal(); }
  afterAction();
  return result;
}
function doEndTurn() { playStrike(); endTurn(state); afterAction(); }

const hit = (r, x, y) => r && x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (W / rect.width);
  const y = (event.clientY - rect.top) * (H / rect.height);
  const ui = state.ui || { hand: [], lanes: [], buttons: [] };
  for (const b of ui.buttons) {
    if (!hit(b, x, y)) continue;
    if (b.id === 'campaign' || b.id === 'retry') startCampaign();
    else if (b.id === 'quick') startQuick();
    else if (b.id === 'flip') { flipSelected(state); playFlip(); }
    else if (b.id === 'end') doEndTurn();
    else if (b.id.startsWith('draft-')) { state = chooseDraft(state, state.draft[Number(b.id.slice(6))]); announcedEnd = ''; playSnap(); }
    afterAction(); return;
  }
  if (state.screen !== 'duel') return;
  for (const h of ui.hand) if (hit(h, x, y)) { state.selected = h.index; playFlip(); return; }
  for (const l of ui.lanes) if (hit(l, x, y)) { tryPlay(l.lane); return; }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { toggleMute(); return; }
  if (state.screen === 'title') {
    if (key === 'enter' || key === 'c') startCampaign();
    if (key === 'q') startQuick();
    return;
  }
  if (state.screen === 'victory') {
    const i = Number(key) - 1;
    if (state.draft[i]) { state = chooseDraft(state, state.draft[i]); announcedEnd = ''; }
    return;
  }
  if (state.screen === 'defeat' || state.screen === 'champion') { if (key === 'r' || key === 'enter') startCampaign(); return; }
  if (key >= '1' && key <= '5') { const i = Number(key) - 1; if (state.hand[i]) state.selected = i; }
  else if (key === 'f') { flipSelected(state); playFlip(); }
  else if (key === 'arrowleft') state.selected = Math.max(0, state.selected - 1);
  else if (key === 'arrowright') state.selected = Math.min(state.hand.length - 1, state.selected + 1);
  else if (key === 'q') tryPlay(0);
  else if (key === 'w') tryPlay(1);
  else if (key === 'e') tryPlay(2);
  else if (key === 'enter') tryPlay(state.boardP.findIndex((b) => !b));
  else if (key === ' ' || key === 's') { event.preventDefault(); doEndTurn(); }
  afterAction();
});

function frame(t) {
  if (state.screen === 'title') drawTitleScreen(ctx, state, t, sampleTitleCards());
  else if (state.screen === 'victory') drawVictoryDraft(ctx, state, t);
  else if (state.screen === 'defeat') drawDefeatScreen(ctx, state, t);
  else if (state.screen === 'champion') drawChampionScreen(ctx, state, t);
  else drawDuelTable(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
announce();

// Automated play-test surface: same paths as mouse and keyboard, plus a headless rules proof.
window.__game = {
  get state() { return state; },
  startCampaign, startQuick, tryPlay, doEndTurn, simulateDuel,
  select(i) { state.selected = i; }, flip() { flipSelected(state); },
};
