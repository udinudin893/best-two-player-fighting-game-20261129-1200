// Tiny synthesized sound effects (WebAudio, no audio files, no network).
// The audio context is created lazily on the first user gesture, so the
// game stays silent (and error-free) in headless screenshot runs.
let ctx = null;
let muted = false;

function ac() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    return ctx;
  } catch {
    return null;
  }
}

export function unlockAudio() {
  const c = ac();
  if (c && c.state === 'suspended') c.resume().catch(() => {});
}

export function setMuted(m) { muted = m; }

function blip(freqA, freqB, dur, type, vol, delay = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime + delay;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freqA, t0);
    o.frequency.exponentialRampToValueAtTime(Math.max(1, freqB), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  } catch { /* audio is cosmetic; never break the game */ }
}

function noiseBurst(dur, vol, delay = 0) {
  if (muted) return;
  const c = ac();
  if (!c) return;
  try {
    const t0 = c.currentTime + delay;
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    src.connect(f).connect(g).connect(c.destination);
    src.start(t0);
  } catch { /* cosmetic */ }
}

export const sfx = {
  punch() { noiseBurst(0.09, 0.5); blip(220, 90, 0.09, 'square', 0.25); },
  kick() { noiseBurst(0.13, 0.55); blip(160, 60, 0.13, 'square', 0.3); },
  block() { blip(900, 700, 0.06, 'triangle', 0.2); },
  special() { blip(300, 1200, 0.25, 'sawtooth', 0.2); noiseBurst(0.2, 0.25); },
  hit() { noiseBurst(0.08, 0.4); },
  ko() { blip(120, 30, 0.7, 'sine', 0.6); noiseBurst(0.5, 0.6); blip(60, 25, 0.8, 'square', 0.3, 0.05); },
  round() { blip(440, 440, 0.12, 'triangle', 0.35); blip(660, 660, 0.18, 'triangle', 0.35, 0.12); },
  fight() { blip(523, 523, 0.1, 'square', 0.3); blip(784, 784, 0.22, 'square', 0.3, 0.1); },
  jump() { blip(280, 520, 0.12, 'sine', 0.15); },
};
