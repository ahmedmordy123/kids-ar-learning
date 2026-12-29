const DB_URL = 'https://amr-malika-default-rtdb.europe-west1.firebasedatabase.app';

let sid = null;
let startedAt = 0;
let activePlayMs = 0;
let lastTickMs = 0;
let heartbeatTimer = null;

const sessionState = {
  playerName: 'بطل',
  gradeId: 'grade-1',
  cameraMode: 'ar',
  device: 'Desktop',
  source: 'مباشر',
  dateKey: '',
  answered: 0,
  correct: 0,
  bossWins: 0,
  duels: 0,
  flashcards: 0,
  certs: 0,
  quests: 0,
  lastActivity: 'الشاشة الرئيسية',
  stagesPlayed: {}
};

function getLocalDateKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function detectDevice() {
  const ua = navigator.userAgent || '';
  if (/iPad/i.test(ua)) return 'iPad';
  if (/iPhone|iPod/i.test(ua)) return 'iPhone';
  if (/Android/i.test(ua)) return 'Android';
  return 'كمبيوتر';
}

function detectSource() {
  try {
    const params = new URLSearchParams(window.location.search);
    const utm = (params.get('utm_source') || params.get('ref') || '').toLowerCase();
    const ref = (document.referrer || '').toLowerCase();
    const hay = `${utm} ${ref}`;
    if (/facebook|fb\.|fbclid|fb_|instagram|meta/.test(hay)) return 'فيسبوك';
    if (/tiktok|tt\.|bytedance/.test(hay)) return 'تيك توك';
    if (/youtube|youtu\.be/.test(hay)) return 'يوتيوب';
    if (/whatsapp|wa\.me|t\.me|telegram/.test(hay)) return 'واتساب / شات';
    if (ref) {
      const host = new URL(document.referrer).hostname.replace(/^www\./, '');
      if (host && host !== window.location.hostname) return host.slice(0, 28);
    }
  } catch {
    // Ignore
  }
  return 'مباشر / إعلان';
}

function safeStageKey(label) {
  return String(label || 'stage')
    .replace(/[.#$/[\]]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 32) || 'stage';
}

function accrueTime() {
  if (!lastTickMs) return;
  const now = Date.now();
  if (!document.hidden) {
    const delta = now - lastTickMs;
    if (delta > 0 && delta < 120000) activePlayMs += delta;
  }
  lastTickMs = now;
}

function currentDurationSec() {
  accrueTime();
  return Math.max(0, Math.min(43200, Math.round(activePlayMs / 1000)));
}

function buildPayload() {
  return {
    startedAt,
    lastSeenAt: Date.now(),
    durationSec: currentDurationSec(),
    dateKey: sessionState.dateKey,
    playerName: String(sessionState.playerName || 'بطل').slice(0, 24),
    gradeId: sessionState.gradeId,
    cameraMode: sessionState.cameraMode,
    device: sessionState.device,
    source: sessionState.source,
    answered: sessionState.answered,
    correct: sessionState.correct,
    bossWins: sessionState.bossWins,
    duels: sessionState.duels,
    flashcards: sessionState.flashcards,
    certs: sessionState.certs,
    quests: sessionState.quests,
    lastActivity: sessionState.lastActivity,
    stagesPlayed: sessionState.stagesPlayed
  };
}

function pushSession(method = 'PUT', keepalive = false) {
  if (!sid) return;
  try {
    fetch(`${DB_URL}/telemetry/sessions/${encodeURIComponent(sid)}.json`, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(buildPayload()),
      keepalive
    }).catch(() => {});
  } catch {
    // Never break gameplay
  }
}

export function initTelemetry({ playerName = 'بطل', gradeId = 'grade-1', useCameraMode = true } = {}) {
  if (sid || typeof window === 'undefined') return;
  const host = window.location.hostname;
  // Avoid polluting live analytics with automated localhost test runs
  if (host === 'localhost' || host === '127.0.0.1') return;

  sid = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  startedAt = Date.now();
  lastTickMs = startedAt;
  activePlayMs = 0;

  sessionState.playerName = String(playerName || 'بطل').slice(0, 24);
  sessionState.gradeId = gradeId;
  sessionState.cameraMode = useCameraMode ? 'AR' : 'بدون كاميرا';
  sessionState.device = detectDevice();
  sessionState.source = detectSource();
  sessionState.dateKey = getLocalDateKey();

  pushSession('PUT', false);

  heartbeatTimer = window.setInterval(() => {
    if (!document.hidden) pushSession('PATCH', false);
  }, 20000);

  document.addEventListener('visibilitychange', () => {
    accrueTime();
    if (document.hidden) {
      pushSession('PATCH', true);
    } else {
      lastTickMs = Date.now();
    }
  });

  window.addEventListener('pagehide', () => {
    pushSession('PATCH', true);
  });
}

export function trackPlayerMeta({ playerName, gradeId, useCameraMode } = {}) {
  if (!sid) return;
  if (playerName) sessionState.playerName = String(playerName).slice(0, 24);
  if (gradeId) sessionState.gradeId = gradeId;
  if (typeof useCameraMode === 'boolean') sessionState.cameraMode = useCameraMode ? 'AR' : 'بدون كاميرا';
  pushSession('PATCH', false);
}

export function trackStagePlay(stageTitleAr) {
  if (!sid) return;
  const k = safeStageKey(stageTitleAr);
  sessionState.stagesPlayed[k] = (sessionState.stagesPlayed[k] || 0) + 1;
  sessionState.lastActivity = k;
  pushSession('PATCH', false);
}

export function trackAnswer(isCorrect) {
  if (!sid) return;
  sessionState.answered += 1;
  if (isCorrect) sessionState.correct += 1;
  pushSession('PATCH', false);
}

export function trackSpecialEvent(kind) {
  if (!sid) return;
  if (kind === 'boss_win') {
    sessionState.bossWins += 1;
    sessionState.lastActivity = 'معركة وحش الأرقام';
  } else if (kind === 'duel_start') {
    sessionState.duels += 1;
    sessionState.lastActivity = 'ساحة التحدي';
  } else if (kind === 'flashcard') {
    sessionState.flashcards += 1;
    sessionState.lastActivity = 'الكروت السحرية';
  } else if (kind === 'cert_export') {
    sessionState.certs += 1;
    sessionState.lastActivity = 'شهادة البطل';
  } else if (kind === 'quest_claim') {
    sessionState.quests += 1;
    sessionState.lastActivity = 'مهمة اليوم';
  }
  pushSession('PATCH', false);
}

export function stopTelemetry() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}
