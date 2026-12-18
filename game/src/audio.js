// Two-Faced Table sound: small synthesized tones, no audio files.
// The context is created on the first user gesture, as browsers require.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, start, length, type, gainPeak) {
  const ac = ensureContext();
  if (!ac || muted) return;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const t = ac.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(gainPeak, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + length);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + length + 0.05);
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

export function isMuted() {
  return muted;
}

export const sfx = {
  select() { tone(660, 0, 0.09, 'triangle', 0.08); },
  flip() { tone(440, 0, 0.08, 'sine', 0.09); tone(880, 0.07, 0.1, 'sine', 0.07); },
  play() { tone(220, 0, 0.14, 'triangle', 0.14); tone(330, 0.05, 0.12, 'triangle', 0.1); },
  strike() { tone(160, 0, 0.16, 'sawtooth', 0.1); tone(90, 0.03, 0.2, 'square', 0.06); },
  mend() { tone(523, 0, 0.16, 'sine', 0.08); tone(784, 0.1, 0.2, 'sine', 0.07); },
  turn() { tone(392, 0, 0.1, 'triangle', 0.08); },
  victory() { [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.3, 'triangle', 0.12)); },
  defeat() { [392, 330, 262, 196].forEach((f, i) => tone(f, i * 0.16, 0.34, 'sine', 0.11)); },
  draft() { tone(784, 0, 0.14, 'triangle', 0.1); tone(1175, 0.09, 0.2, 'triangle', 0.09); },
};
