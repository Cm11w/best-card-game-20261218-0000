// Two-Faced Table browser entry: canvas sizing, mouse and keyboard input,
// and the wiring between the duel engine, the renderer and the sound.
import { chooseCharm, createRun, endTurn, playPlayerCard, startDuel } from './engine.js';
import { H, W, draw } from './render.js';
import { shotRun } from './shots.js';
import { isMuted, sfx, toggleMute } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 20261218;
let run = shotRun(params.get('shot'), seed) || createRun(seed);
const ui = { selected: -1, face: 'atk', muted: isMuted() };
let regions = [];

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}

function frame(t) {
  regions = draw(ctx, run, ui, t);
  requestAnimationFrame(frame);
}

function newRun() {
  run = createRun((Math.random() * 1e9) | 0);
  ui.selected = -1;
  ui.face = 'atk';
}

function begin() {
  if (run.screen === 'title') {
    startDuel(run);
    sfx.play();
  }
}

function act(region) {
  if (!region) return;
  if (region.id === 'mute') {
    ui.muted = toggleMute();
    return;
  }
  if (region.id === 'start') begin();
  else if (region.id === 'again') {
    newRun();
    begin();
  } else if (region.id === 'hand') {
    ui.selected = ui.selected === region.data ? -1 : region.data;
    sfx.select();
  } else if (region.id === 'face') {
    ui.face = ui.face === 'atk' ? 'grd' : 'atk';
    sfx.flip();
  } else if (region.id === 'lane') {
    if (ui.selected < 0) return;
    const error = playPlayerCard(run, ui.selected, ui.face, region.data);
    if (error) {
      run.message = error;
      sfx.select();
    } else {
      ui.selected = -1;
      run.message = '';
      sfx.play();
    }
  } else if (region.id === 'end') {
    const before = run.screen;
    endTurn(run);
    ui.selected = -1;
    if (run.screen === 'victory' && before !== 'victory') sfx.victory();
    else if (run.screen === 'defeat') sfx.defeat();
    else sfx.strike();
  } else if (region.id === 'charm') {
    chooseCharm(run, region.data);
    ui.selected = -1;
    sfx.draft();
  }
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * W;
  const y = ((event.clientY - rect.top) / rect.height) * H;
  const hit = [...regions].reverse().find(
    (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h,
  );
  act(hit);
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') {
    ui.muted = toggleMute();
    return;
  }
  if (run.screen === 'title' && (key === 'enter' || key === ' ')) {
    begin();
    return;
  }
  if (run.screen === 'defeat' && key === 'enter') {
    newRun();
    begin();
    return;
  }
  if (run.screen === 'victory' && ['1', '2', '3'].includes(key)) {
    act({ id: 'charm', data: Number(key) - 1 });
    return;
  }
  if (run.screen !== 'duel') return;
  if (['1', '2', '3', '4', '5', '6', '7'].includes(key)) {
    const i = Number(key) - 1;
    if (i < run.duel.playerHand.length) {
      ui.selected = i;
      sfx.select();
    }
  } else if (key === 'f') {
    ui.face = ui.face === 'atk' ? 'grd' : 'atk';
    sfx.flip();
  } else if (key === 'enter') {
    act({ id: 'end' });
  } else if (['q', 'w', 'e', 'r'].includes(key) && ui.selected >= 0) {
    act({ id: 'lane', data: 'qwer'.indexOf(key) });
  }
});

window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
