import { isMuted } from './sfx.js';
import { duckBgm } from './bgm.js';

let cachedArVoice = null;
let cachedEnVoice = null;
let voicesReady = false;

let manifest = null;
let manifestPromise = null;
let currentAudio = null;
let playToken = 0;

function loadManifest() {
  if (manifestPromise) return manifestPromise;
  manifestPromise = fetch('./audio/eg/manifest.json')
    .then((r) => (r.ok ? r.json() : null))
    .then((data) => {
      manifest = data;
      return data;
    })
    .catch(() => null);
  return manifestPromise;
}

function toRelativeAudioUrl(url) {
  if (!url) return url;
  return url.startsWith('/') ? `.${url}` : url;
}

if (typeof window !== 'undefined') {
  loadManifest();
}

function normalizePhrase(text) {
  return String(text || '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function scoreVoice(voice, preferredLangs) {
  const lang = (voice.lang || '').toLowerCase();
  const name = (voice.name || '').toLowerCase();
  let score = 0;

  if (lang === preferredLangs[0]) score += 40;
  else if (lang === preferredLangs[1]) score += 25;
  else if (lang.startsWith(preferredLangs[0].slice(0, 2))) score += 12;
  else return -1;

  if (/natural|neural|online|google|microsoft|siri|salma|shakir|hoda/.test(name)) {
    score += 20;
  }
  return score;
}

function refreshVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return;

  let bestAr = null;
  let bestArScore = -1;
  let bestEn = null;
  let bestEnScore = -1;

  for (const v of voices) {
    const arScore = scoreVoice(v, ['ar-eg', 'ar-sa']);
    if (arScore > bestArScore) {
      bestArScore = arScore;
      bestAr = v;
    }
    const enScore = scoreVoice(v, ['en-us', 'en-gb']);
    if (enScore > bestEnScore) {
      bestEnScore = enScore;
      bestEn = v;
    }
  }

  cachedArVoice = bestAr;
  cachedEnVoice = bestEn;
  voicesReady = true;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.('voiceschanged', refreshVoices);
}

export function stopSpeech() {
  playToken += 1;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    currentAudio = null;
  }
  try {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    duckBgm(false);
  } catch {
    // Ignore errors
  }
}

function buildUtterance(text, lang, voice, rate, pitch, onDone) {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  if (voice) u.voice = voice;
  u.rate = rate;
  u.pitch = pitch;
  u.onend = () => onDone?.();
  u.onerror = () => onDone?.();
  return u;
}

function resolveMathClipUrls(text) {
  if (!manifest?.math) return null;
  const match = text.match(/^(\d+)\s+(زائد|ناقص|في|على)\s+(\d+)\s+يساوي كام\??$/);
  if (!match) return null;

  const a = Number(match[1]);
  const opWord = match[2];
  const b = Number(match[3]);
  if (!Number.isInteger(a) || !Number.isInteger(b) || a < 0 || a > 20 || b < 0 || b > 20) {
    return null;
  }

  const opKey = opWord === 'زائد' ? 'plus' : opWord === 'ناقص' ? 'minus' : opWord === 'في' ? 'times' : 'divide';
  const urls = [
    manifest.math[`n${a}`],
    manifest.math[opKey],
    manifest.math[`n${b}`],
    manifest.math.eq_q
  ];
  return urls.every(Boolean) ? urls : null;
}

function playClipUrl(url, token) {
  return new Promise((resolve) => {
    if (token !== playToken || isMuted()) {
      resolve(false);
      return;
    }
    const audio = new Audio(toRelativeAudioUrl(url));
    audio.volume = 0.96;
    currentAudio = audio;
    const finish = (ok) => {
      if (currentAudio === audio) currentAudio = null;
      resolve(ok);
    };
    audio.onended = () => finish(true);
    audio.onerror = () => finish(false);
    audio.play().catch(() => finish(false));
  });
}

async function playUrlsSequential(urls, token) {
  for (const url of urls) {
    if (token !== playToken || isMuted()) return false;
    const ok = await playClipUrl(url, token);
    if (!ok) return false;
  }
  return true;
}

function speakTtsFallback(text, lang, rate, pitch, token) {
  if (token !== playToken || isMuted() || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return Promise.resolve();
  }
  if (!voicesReady) refreshVoices();
  return new Promise((resolve) => {
    const isEn = lang === 'en';
    const voice = isEn ? cachedEnVoice : cachedArVoice;
    const voiceLang = voice?.lang || (isEn ? 'en-US' : 'ar-EG');
    try {
      window.speechSynthesis.speak(buildUtterance(text, voiceLang, voice, rate, pitch, () => resolve()));
    } catch {
      resolve();
    }
  });
}

async function speakSingleItem(item, token) {
  const clean = normalizePhrase(item?.text);
  if (!clean || token !== playToken || isMuted()) return;

  if (item.lang === 'en') {
    await speakTtsFallback(clean, 'en', 0.88, 1.05, token);
    return;
  }

  // Try neural Egyptian Arabic MP3 clip first
  if (!manifest) {
    await loadManifest();
  }
  const directUrl = manifest?.phrases?.[clean];
  if (directUrl) {
    const ok = await playClipUrl(directUrl, token);
    if (ok) return;
  }

  // Try stitched neural Egyptian math tokens (0..20)
  const mathUrls = resolveMathClipUrls(clean);
  if (mathUrls) {
    const ok = await playUrlsSequential(mathUrls, token);
    if (ok) return;
  }

  // Final fallback: browser speechSynthesis tuned for Arabic
  await speakTtsFallback(clean, 'ar', 0.94, 1.04, token);
}

export function speakArabic(text, { interrupt = true, rate = 0.94, pitch = 1.04 } = {}) {
  if (isMuted() || !text) return;
  if (interrupt) stopSpeech();
  const token = playToken;
  duckBgm(true);
  speakSingleItem({ lang: 'ar', text, rate, pitch }, token).finally(() => {
    if (token === playToken) duckBgm(false);
  });
}

export function speakEnglish(text, { interrupt = true } = {}) {
  if (isMuted() || !text) return;
  if (interrupt) stopSpeech();
  const token = playToken;
  duckBgm(true);
  speakSingleItem({ lang: 'en', text }, token).finally(() => {
    if (token === playToken) duckBgm(false);
  });
}

export function speakSequence(items) {
  if (isMuted() || !Array.isArray(items) || items.length === 0) return;
  stopSpeech();
  const token = playToken;
  duckBgm(true);

  (async () => {
    for (const item of items) {
      if (token !== playToken || isMuted()) break;
      await speakSingleItem(item, token);
    }
    if (token === playToken) duckBgm(false);
  })();
}

const PRAISE_AR = [
  'برافو يا بطل! 🌟',
  'شاطر جدًا! 🎉',
  'هايل يا نجم! ⭐',
  'ممتاز! إجابة صح! 🥳',
  'الله عليك! كمل كده! 🚀'
];

const RETRY_AR = [
  'قريب أوي! جرب تاني 💪',
  'حاول مرة كمان يا بطل! ✨',
  'فكر شوية وشوف التلميح 🙂'
];

export function getRandomPraiseAr() {
  return PRAISE_AR[Math.floor(Math.random() * PRAISE_AR.length)];
}

export function getRandomRetryAr() {
  return RETRY_AR[Math.floor(Math.random() * RETRY_AR.length)];
}
