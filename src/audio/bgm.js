let bgmCtx = null;
let bgmGain = null;
let timerId = null;
let playing = false;
let enabled = true;
let muted = false;
let step = 0;

// Soft cheerful major pentatonic marimba loop (Hz)
const MELODY = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 659.25, 783.99, 1046.5,
  880.0, 783.99, 659.25, 587.33,
  523.25, 0, 587.33, 659.25
];

function ensureCtx() {
  if (bgmCtx) return bgmCtx;
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AudioCtx) return null;
  bgmCtx = new AudioCtx();
  bgmGain = bgmCtx.createGain();
  bgmGain.gain.value = 0.042;
  bgmGain.connect(bgmCtx.destination);
  return bgmCtx;
}

function playNote(freq) {
  if (!freq || !bgmCtx || !bgmGain || muted || !enabled) return;
  const now = bgmCtx.currentTime;
  const osc = bgmCtx.createOscillator();
  const env = bgmCtx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);

  env.gain.setValueAtTime(0.0001, now);
  env.gain.linearRampToValueAtTime(0.9, now + 0.025);
  env.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

  osc.connect(env);
  env.connect(bgmGain);
  osc.start(now);
  osc.stop(now + 0.45);
}

export function startBgm() {
  if (!enabled || muted) return;
  const ctx = ensureCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  if (playing) return;
  playing = true;
  step = 0;
  timerId = setInterval(() => {
    playNote(MELODY[step % MELODY.length]);
    step += 1;
  }, 420);
}

export function stopBgm() {
  playing = false;
  if (timerId) {
    clearInterval(timerId);
    timerId = null;
  }
}

export function setBgmEnabled(nextEnabled) {
  enabled = Boolean(nextEnabled);
  if (!enabled) stopBgm();
  else startBgm();
}

export function isBgmEnabled() {
  return enabled;
}

export function setBgmMuted(nextMuted) {
  muted = Boolean(nextMuted);
  if (muted) stopBgm();
  else if (enabled) startBgm();
}

export function duckBgm(ducking) {
  if (!bgmCtx || !bgmGain) return;
  const target = ducking ? 0.014 : 0.042;
  bgmGain.gain.setTargetAtTime(target, bgmCtx.currentTime, 0.08);
}
