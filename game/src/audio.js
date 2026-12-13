// WebAudio blips, no audio files. Starts on first user gesture.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch (e) { /* audio is decoration */ }
}

export const sfx = {
  card: () => tone(520, 0.12, 'triangle', 0.10, 260),
  hit: () => tone(160, 0.18, 'square', 0.10, -90),
  chain: () => { tone(880, 0.16, 'sawtooth', 0.07, 700); tone(1320, 0.2, 'sawtooth', 0.05, 500); },
  ignite: () => tone(220, 0.35, 'sawtooth', 0.10, 480),
  block: () => tone(340, 0.14, 'triangle', 0.11, -80),
  hurt: () => tone(200, 0.25, 'square', 0.11, -120),
  heal: () => { tone(523, 0.18, 'sine', 0.1); setTimeout(() => tone(784, 0.22, 'sine', 0.1), 110); },
  coin: () => { tone(988, 0.1, 'square', 0.06); setTimeout(() => tone(1319, 0.16, 'square', 0.06), 80); },
  victory: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.12), i * 140)),
  defeat: () => [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.35, 'triangle', 0.11), i * 170)),
  turn: () => tone(440, 0.1, 'triangle', 0.07, 120),
};
