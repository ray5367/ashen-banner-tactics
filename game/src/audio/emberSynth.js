// All sound is synthesised live: sword and bow and fire from oscillators
// and noise, a low war-drum ambient under the battle, a horn for victory.
// No audio files. M toggles mute; the first user gesture wakes the context.

let ctx = null;
let master = null;
let muted = false;
let ambientNodes = null;

export function wakeAudio() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
  } catch { ctx = null; }
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
  gain.gain.setValueAtTime(vol, t0);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

function noise(dur, vol = 0.2, filterFreq = 1200, delay = 0) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = filterFreq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  select: () => tone(660, 0.07, 'triangle', 0.12),
  move: () => noise(0.12, 0.08, 500),
  swing: () => noise(0.16, 0.16, 2400),
  hit: () => { noise(0.14, 0.25, 900); tone(140, 0.16, 'square', 0.12, 70); },
  heightHit: () => { noise(0.2, 0.3, 1100); tone(220, 0.25, 'square', 0.16, 60); tone(880, 0.18, 'triangle', 0.12, 1320, 0.03); },
  miss: () => noise(0.18, 0.1, 3200),
  death: () => tone(320, 0.5, 'sawtooth', 0.14, 55),
  heal: () => { tone(523, 0.22, 'sine', 0.14); tone(784, 0.3, 'sine', 0.12, null, 0.1); },
  shield: () => tone(392, 0.2, 'triangle', 0.14, 523),
  fire: () => noise(0.4, 0.22, 700),
  horn: () => { tone(196, 0.5, 'sawtooth', 0.16); tone(294, 0.6, 'sawtooth', 0.16, null, 0.18); tone(392, 0.9, 'sawtooth', 0.18, null, 0.36); },
  defeat: () => { tone(220, 0.7, 'sawtooth', 0.14, 110); tone(165, 1.0, 'sawtooth', 0.12, 82, 0.3); },
  turn: () => tone(440, 0.08, 'triangle', 0.08),
};

export function sfxForEvents(events) {
  for (const ev of events) {
    if (ev.type === 'hit') ev.height ? sfx.heightHit() : sfx.hit();
    else if (ev.type === 'miss') sfx.miss();
    else if (ev.type === 'death') sfx.death();
    else if (ev.type === 'heal') sfx.heal();
    else if (ev.type === 'shield') sfx.shield();
    else if (ev.type === 'burn') sfx.fire();
    else if (ev.type === 'move') sfx.move();
    else if (ev.type === 'end') ev.result === 'victory' ? sfx.horn() : sfx.defeat();
  }
}

// A slow war-drum and ember drone under everything. Started once.
export function startAmbient() {
  if (!ctx || ambientNodes) return;
  const drone = ctx.createOscillator();
  drone.type = 'sine';
  drone.frequency.value = 55;
  const droneGain = ctx.createGain();
  droneGain.gain.value = 0.05;
  drone.connect(droneGain).connect(master);
  drone.start();
  const drum = () => {
    if (!ambientNodes) return;
    tone(72, 0.35, 'sine', 0.22, 40);
    ambientNodes.timer = setTimeout(drum, 1600 + Math.random() * 700);
  };
  ambientNodes = { drone, timer: setTimeout(drum, 400) };
}
