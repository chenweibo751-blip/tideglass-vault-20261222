// audio.js — every sound is synthesised in WebAudio: brass clicks, a padlock
// clunk, the safe's tumblers, a distant bell, and the sea under the window.
// No audio files, no network. M mutes; the first click wakes the context.

let ctx = null;
let master = null;
let seaGain = null;
let muted = false;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.9;
  master.connect(ctx.destination);
  startSea();
}

export function setMuted(m) {
  muted = m;
  if (master) master.gain.value = m ? 0 : 0.9;
}

function tone(freq, dur, type, gain, slideTo) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(gain || 0.15, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(g); g.connect(master);
  osc.start(t); osc.stop(t + dur + 0.02);
}

function noiseBurst(dur, filterFreq, gain, type) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = type || 'bandpass';
  f.frequency.value = filterFreq;
  const g = ctx.createGain();
  g.gain.value = gain;
  src.connect(f); f.connect(g); g.connect(master);
  src.start(t);
}

// The sea: looped filtered noise breathing on a slow LFO, kept low so the
// room's small brass sounds sit on top of it.
function startSea() {
  const len = ctx.sampleRate * 3;
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = last * 0.96 + white * 0.04;
    data[i] = last * 3.2;
  }
  const src = ctx.createBufferSource();
  src.buffer = buf; src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass'; f.frequency.value = 520;
  seaGain = ctx.createGain();
  seaGain.gain.value = 0.05;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.09;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.028;
  lfo.connect(lfoGain); lfoGain.connect(seaGain.gain);
  src.connect(f); f.connect(seaGain); seaGain.connect(master);
  src.start(); lfo.start();
}

export const sfx = {
  hover()  { tone(1400, 0.03, 'sine', 0.015); },
  click()  { noiseBurst(0.05, 2600, 0.12); tone(880, 0.05, 'triangle', 0.05); },
  wheel()  { noiseBurst(0.04, 1800, 0.14); tone(520, 0.07, 'square', 0.03, 390); },
  keypad() { tone(1180, 0.06, 'sine', 0.09); noiseBurst(0.03, 3200, 0.06); },
  denied() { tone(160, 0.22, 'sawtooth', 0.06, 110); noiseBurst(0.12, 300, 0.1, 'lowpass'); },
  pickup() { tone(660, 0.12, 'triangle', 0.1, 990); tone(1320, 0.16, 'sine', 0.05); },
  unlock() {
    noiseBurst(0.08, 900, 0.22, 'lowpass');
    setTimeout(() => { tone(740, 0.18, 'triangle', 0.12); tone(1108, 0.3, 'sine', 0.08); }, 90);
  },
  drawer() { noiseBurst(0.35, 420, 0.16, 'lowpass'); setTimeout(() => sfx.unlock(), 260); },
  safe()   { tone(220, 0.3, 'triangle', 0.12, 165); noiseBurst(0.2, 600, 0.14, 'lowpass'); },
  crank()  { noiseBurst(0.09, 700, 0.12, 'lowpass'); tone(196, 0.12, 'triangle', 0.07, 147); },
  stud()   { tone(1568, 0.25, 'sine', 0.1); tone(2093, 0.35, 'sine', 0.05); },
  bell()   { tone(392, 1.6, 'sine', 0.14); tone(587, 1.2, 'sine', 0.06); tone(784, 0.8, 'sine', 0.03); },
  door()   {
    noiseBurst(0.9, 240, 0.2, 'lowpass');
    setTimeout(() => sfx.bell(), 500);
    setTimeout(() => { tone(523, 0.5, 'triangle', 0.1); tone(659, 0.5, 'triangle', 0.1); tone(784, 0.9, 'triangle', 0.12); }, 800);
  },
};
