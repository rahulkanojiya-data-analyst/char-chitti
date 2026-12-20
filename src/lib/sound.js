// Zero-dependency synthetic sound effects using the browser's Web Audio API.

let ctx = null;
let muted = false;
try {
  muted = localStorage.getItem('cc_muted') === '1';
} catch {
  /* ignore */
}

function getCtx() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

/** Call from a user gesture (click/tap) so mobile browsers allow audio. */
export function unlockAudio() {
  getCtx();
}

export function isMuted() {
  return muted;
}

export function setMuted(value) {
  muted = value;
  try {
    localStorage.setItem('cc_muted', value ? '1' : '0');
  } catch {
    /* ignore */
  }
}

function envelope(gain, t, attack, decay, peak) {
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(peak, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
}

function noiseSource(c, seconds) {
  const buffer = c.createBuffer(1, Math.max(1, Math.floor(c.sampleRate * seconds)), c.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buffer;
  return src;
}

/** Soft paper swipe when a chit is passed. */
export function playSwipe() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  const src = noiseSource(c, 0.35);
  const filter = c.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 0.9;
  filter.frequency.setValueAtTime(1200, t);
  filter.frequency.exponentialRampToValueAtTime(4200, t + 0.25);
  const gain = c.createGain();
  envelope(gain, t, 0.06, 0.24, 0.35);
  src.connect(filter).connect(gain).connect(c.destination);
  src.start(t);
  src.stop(t + 0.35);
}

/** Alarm bell when someone claims the win. */
export function playBell() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const start = c.currentTime;
  const partials = [1, 2.76, 5.4];
  for (let ring = 0; ring < 4; ring++) {
    const t = start + ring * 0.22;
    partials.forEach((p, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.value = 880 * p;
      envelope(gain, t, 0.008, 0.28 / (i + 1), 0.22 / (i + 1));
      osc.connect(gain).connect(c.destination);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }
}

/** Bubbly pop when tapping. */
export function playPop() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(720, t);
  osc.frequency.exponentialRampToValueAtTime(140, t + 0.13);
  envelope(gain, t, 0.005, 0.13, 0.6);
  osc.connect(gain).connect(c.destination);
  osc.start(t);
  osc.stop(t + 0.2);
}

/** Funny descending trombone "wah wah wah waaah" + buzzer for last place. */
export function playTrombone() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const t0 = c.currentTime;
  const notes = [
    { f: 392.0, d: 0.32 },
    { f: 369.99, d: 0.32 },
    { f: 349.23, d: 0.32 },
    { f: 329.63, d: 0.95, slide: 196 },
  ];
  let t = t0;
  notes.forEach((n) => {
    const osc = c.createOscillator();
    const lp = c.createBiquadFilter();
    const gain = c.createGain();
    const vibrato = c.createOscillator();
    const vibGain = c.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(n.f, t);
    if (n.slide) osc.frequency.exponentialRampToValueAtTime(n.slide, t + n.d);
    lp.type = 'lowpass';
    lp.frequency.value = 1100;
    vibrato.frequency.value = n.slide ? 7 : 5;
    vibGain.gain.value = n.slide ? 9 : 3;
    vibrato.connect(vibGain).connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.35, t + 0.04);
    gain.gain.setValueAtTime(0.35, t + n.d - 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + n.d);
    osc.connect(lp).connect(gain).connect(c.destination);
    osc.start(t);
    vibrato.start(t);
    osc.stop(t + n.d + 0.02);
    vibrato.stop(t + n.d + 0.02);
    t += n.d + 0.04;
  });
  // Buzzer at the end
  const buzz = c.createOscillator();
  const bg = c.createGain();
  buzz.type = 'square';
  buzz.frequency.value = 110;
  envelope(bg, t, 0.01, 0.45, 0.25);
  buzz.connect(bg).connect(c.destination);
  buzz.start(t);
  buzz.stop(t + 0.5);
}

/** Little rising chime used for "your turn" and for non-losers at results. */
export function playDing() {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  const t = c.currentTime;
  [660, 990].forEach((f, i) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.value = f;
    envelope(gain, t + i * 0.09, 0.01, 0.25, 0.25);
    osc.connect(gain).connect(c.destination);
    osc.start(t + i * 0.09);
    osc.stop(t + i * 0.09 + 0.35);
  });
}
