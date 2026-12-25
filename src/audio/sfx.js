import { setBgmMuted } from './bgm.js';

let audioCtx = null;
let muted = false;

function getContext() {
  if (audioCtx) return audioCtx;
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AudioCtx) return null;
  audioCtx = new AudioCtx();
  return audioCtx;
}

export function unlockAudio() {
  try {
    const ctx = getContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Ignore autoplay errors gracefully
  }
}

export function setMuted(nextMuted) {
  muted = Boolean(nextMuted);
  setBgmMuted(muted);
}

export function isMuted() {
  return muted;
}

function playTone({ freq, endFreq = null, duration = 0.16, type = 'sine', gain = 0.16, delay = 0 }) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
  }

  amp.gain.setValueAtTime(0.0001, now);
  amp.gain.linearRampToValueAtTime(gain, now + 0.015);
  amp.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(amp);
  amp.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playPopNoise(delay = 0) {
  if (muted) return;
  const ctx = getContext();
  if (!ctx) return;

  const duration = 0.08;
  const sampleCount = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < sampleCount; i += 1) {
    const env = Math.pow(1 - i / sampleCount, 2.5);
    data[i] = (Math.random() * 2 - 1) * env;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 950;
  filter.Q.value = 1.2;

  const gain = ctx.createGain();
  gain.gain.value = 0.24;

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(ctx.currentTime + delay);
}

export function playClick() {
  playTone({ freq: 520, endFreq: 740, duration: 0.08, type: 'triangle', gain: 0.12 });
}

export function playBlaster() {
  playTone({ freq: 920, endFreq: 320, duration: 0.12, type: 'sine', gain: 0.14 });
  playTone({ freq: 1240, endFreq: 680, duration: 0.09, type: 'triangle', gain: 0.08, delay: 0.02 });
}

export function playCorrect() {
  playPopNoise(0);
  const notes = [523.25, 659.25, 783.99, 1046.5];
  notes.forEach((freq, idx) => {
    playTone({ freq, duration: 0.22, type: 'triangle', gain: 0.16, delay: 0.04 + idx * 0.07 });
  });
}

export function playCombo(level = 2) {
  const boost = Math.min(4, Math.max(0, level - 1)) * 55;
  [659.25, 880, 1174.66].forEach((f, idx) => {
    playTone({ freq: f + boost, duration: 0.18, type: 'triangle', gain: 0.13, delay: 0.12 + idx * 0.055 });
  });
}

export function playWrong() {
  playTone({ freq: 260, endFreq: 175, duration: 0.24, type: 'sine', gain: 0.15, delay: 0 });
  playTone({ freq: 210, endFreq: 155, duration: 0.18, type: 'sine', gain: 0.11, delay: 0.1 });
}

export function playCoin() {
  playTone({ freq: 987.77, duration: 0.09, type: 'sine', gain: 0.14, delay: 0 });
  playTone({ freq: 1318.5, duration: 0.24, type: 'sine', gain: 0.15, delay: 0.08 });
}

export function playMagicCard() {
  [523.25, 659.25, 783.99, 987.77, 1318.5].forEach((f, idx) => {
    playTone({ freq: f, duration: 0.26, type: 'sine', gain: 0.11, delay: idx * 0.06 });
  });
}

export function playVictory() {
  const melody = [
    { f: 523.25, d: 0.16, t: 0 },
    { f: 659.25, d: 0.16, t: 0.13 },
    { f: 783.99, d: 0.16, t: 0.26 },
    { f: 1046.5, d: 0.28, t: 0.39 },
    { f: 783.99, d: 0.14, t: 0.64 },
    { f: 1046.5, d: 0.42, t: 0.78 }
  ];
  melody.forEach((n) => {
    playTone({ freq: n.f, duration: n.d, type: 'triangle', gain: 0.18, delay: n.t });
  });
}
