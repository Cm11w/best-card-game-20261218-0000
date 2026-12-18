// audio.js — tiny WebAudio table sounds: card flip, snap, strike, victory flourish. No audio files.
let ctx = null;
export let muted = false;
export function toggleMute() { muted = !muted; return muted; }
function ensure() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
function tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slide = 0) {
  if (muted) return;
  const ac = ensure(); if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator(), g = ac.createGain();
  osc.type = type; osc.frequency.setValueAtTime(freq, t0);
  if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t0 + dur);
  g.gain.setValueAtTime(gain, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(ac.destination); osc.start(t0); osc.stop(t0 + dur + 0.02);
}
export const playFlip = () => { tone(520, 0.09, 'triangle', 0.1, 0, 380); tone(880, 0.07, 'triangle', 0.07, 0.05); };
export const playSnap = () => { tone(180, 0.08, 'square', 0.08, 0, -90); tone(720, 0.06, 'triangle', 0.09, 0.02); };
export const playStrike = () => { tone(120, 0.18, 'sawtooth', 0.1, 0, -60); tone(340, 0.1, 'triangle', 0.08, 0.03, -160); };
export const playHeal = () => { tone(523, 0.14, 'sine', 0.1); tone(784, 0.18, 'sine', 0.1, 0.1); };
export const playVictory = () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.32, 'triangle', 0.13, i * 0.13));
export const playDefeat = () => [392, 330, 262, 196].forEach((f, i) => tone(f, 0.36, 'triangle', 0.11, i * 0.16));
