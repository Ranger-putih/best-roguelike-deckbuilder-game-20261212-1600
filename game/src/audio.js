// Synthesised WebAudio sounds — no audio files, no network.
// A soft gamelan-ish pluck for cards, thuds for hits, chimes for gold.

let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, gain = 0.1, delay = 0) {
  const ac = ensure();
  if (!ac || muted) return;
  const t0 = ac.currentTime + delay;
  const buffer = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 900;
  const amp = ac.createGain();
  amp.gain.value = gain;
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

const PELOG = [262, 294, 330, 392, 440, 524]; // a market-gamelan-ish scale

export function playSound(name) {
  if (muted) return;
  switch (name) {
    case 'card': tone(PELOG[Math.floor(Math.random() * PELOG.length)], 0.18, 'triangle', 0.1); break;
    case 'hit': noise(0.12, 0.16); tone(160, 0.14, 'square', 0.06, 70); break;
    case 'hurt': tone(220, 0.2, 'sawtooth', 0.07, 110); break;
    case 'kill': tone(523, 0.25, 'triangle', 0.12); tone(784, 0.35, 'triangle', 0.1, null, 0.09); break;
    case 'power': tone(392, 0.3, 'sine', 0.12, 784); break;
    case 'turn': tone(330, 0.15, 'triangle', 0.08); break;
    case 'deny': tone(140, 0.15, 'square', 0.06); break;
    case 'gold': tone(988, 0.12, 'sine', 0.1); tone(1319, 0.2, 'sine', 0.09, null, 0.07); break;
    case 'win': [392, 494, 587, 784].forEach((f, i) => tone(f, 0.35, 'triangle', 0.11, null, i * 0.11)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.45, 'sine', 0.1, null, i * 0.16)); break;
    case 'step': tone(PELOG[1], 0.12, 'triangle', 0.07); break;
    default: break;
  }
}
