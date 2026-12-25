const OLD_STORAGE_KEY = 'kids_ar_progress_v1';
const STORAGE_KEY = 'kids_ar_state_v2';

export const SHOP_CATALOG = [
  // Mascot hats
  { id: 'hat-none', category: 'hat', labelAr: 'بدون', icon: '🤖', price: 0 },
  { id: 'hat-crown', category: 'hat', labelAr: 'تاج الملك', icon: '👑', price: 15 },
  { id: 'hat-wizard', category: 'hat', labelAr: 'قبعة الساحر', icon: '🎩', price: 25 },
  { id: 'hat-glasses', category: 'hat', labelAr: 'نظارة البطل', icon: '🕶️', price: 35 },
  { id: 'hat-headphones', category: 'hat', labelAr: 'سماعة النجوم', icon: '🎧', price: 45 },

  // Blaster skins
  { id: 'blaster-star', category: 'blaster', labelAr: 'مدفع النجوم', icon: '🌟', price: 0 },
  { id: 'blaster-bubble', category: 'blaster', labelAr: 'مدفع الفقاعات', icon: '🫧', price: 20 },
  { id: 'blaster-rainbow', category: 'blaster', labelAr: 'شعاع قوس قزح', icon: '🌈', price: 30 },
  { id: 'blaster-rocket', category: 'blaster', labelAr: 'صاروخ الفضاء', icon: '🚀', price: 50 },

  // Balloon skins
  { id: 'balloon-classic', category: 'balloon', labelAr: 'ألوان مبهجة', icon: '🎈', price: 0 },
  { id: 'balloon-glow', category: 'balloon', labelAr: 'بالونات متوهجة', icon: '✨', price: 25 },
  { id: 'balloon-royal', category: 'balloon', labelAr: 'بالونات ملكية', icon: '👑', price: 40 }
];

export const SUBJECT_LABELS_AR = {
  math: { labelAr: 'الحساب والأرقام', icon: '🔢', color: '#ff6b6b' },
  shapes: { labelAr: 'الأشكال 3D', icon: '🔷', color: '#22b8cf' },
  arabic: { labelAr: 'اللغة العربية', icon: '🔤', color: '#20c997' },
  english: { labelAr: 'اللغة الإنجليزية', icon: '🍎', color: '#845ef7' },
  science: { labelAr: 'العلوم والفضاء', icon: '🪐', color: '#339af0' },
  flashcards: { labelAr: 'الكروت السحرية', icon: '🃏', color: '#fcc419' }
};

function createDefaultBySubject() {
  return {
    math: { attempts: 0, correct: 0 },
    shapes: { attempts: 0, correct: 0 },
    arabic: { attempts: 0, correct: 0 },
    english: { attempts: 0, correct: 0 },
    science: { attempts: 0, correct: 0 },
    flashcards: { attempts: 0, correct: 0 }
  };
}

function createDefaultState() {
  return {
    stageStars: {},
    coins: 0,
    unlockedItems: ['hat-none', 'blaster-star', 'balloon-classic'],
    equipped: {
      hat: 'hat-none',
      blaster: 'blaster-star',
      balloon: 'balloon-classic'
    },
    settings: {
      musicOn: true,
      timerMode: false,
      muted: false
    },
    analytics: {
      totalAnswered: 0,
      totalCorrect: 0,
      bestStreak: 0,
      sessions: 0,
      bySubject: createDefaultBySubject()
    }
  };
}

function loadRawState() {
  const defaults = createDefaultState();
  try {
    const raw = globalThis.localStorage?.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        ...defaults,
        ...parsed,
        stageStars: { ...(parsed.stageStars || {}) },
        unlockedItems: Array.isArray(parsed.unlockedItems)
          ? Array.from(new Set([...defaults.unlockedItems, ...parsed.unlockedItems]))
          : [...defaults.unlockedItems],
        equipped: { ...defaults.equipped, ...(parsed.equipped || {}) },
        settings: { ...defaults.settings, ...(parsed.settings || {}) },
        analytics: {
          ...defaults.analytics,
          ...(parsed.analytics || {}),
          bySubject: {
            ...createDefaultBySubject(),
            ...(parsed.analytics?.bySubject || {})
          }
        }
      };
    }

    // One-time migration from v1 stars
    const oldRaw = globalThis.localStorage?.getItem(OLD_STORAGE_KEY);
    if (oldRaw) {
      const oldParsed = JSON.parse(oldRaw);
      if (oldParsed && typeof oldParsed === 'object') {
        let migratedStars = 0;
        const map = {
          'math-balloons': 'g1-math',
          'shapes-3d': 'g1-shapes',
          'english-words': 'g1-english'
        };
        Object.entries(oldParsed).forEach(([k, v]) => {
          const stars = Math.max(0, Math.min(3, Number(v) || 0));
          const targetKey = map[k] || k;
          defaults.stageStars[targetKey] = stars;
          migratedStars += stars;
        });
        defaults.coins = migratedStars * 5;
        saveRawState(defaults);
      }
    }
  } catch {
    // Ignore storage errors
  }
  return defaults;
}

function saveRawState(state) {
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

let memoryState = loadRawState();

export function getState() {
  return memoryState;
}

export function getStageStars(stageId) {
  const val = Number(memoryState.stageStars[stageId] ?? 0);
  return Number.isFinite(val) ? Math.max(0, Math.min(3, val)) : 0;
}

export function getTotalStars() {
  return Object.values(memoryState.stageStars).reduce(
    (sum, n) => sum + (Number.isFinite(Number(n)) ? Number(n) : 0),
    0
  );
}

export function getCoins() {
  return Math.max(0, Math.floor(Number(memoryState.coins) || 0));
}

export function addCoins(amount) {
  const safe = Math.max(0, Math.round(amount));
  memoryState.coins = getCoins() + safe;
  saveRawState(memoryState);
  return memoryState.coins;
}

export function awardAnswer({ subject = 'math', isCorrect = false, streak = 0 } = {}) {
  const analytics = memoryState.analytics;
  if (!analytics.bySubject[subject]) {
    analytics.bySubject[subject] = { attempts: 0, correct: 0 };
  }

  analytics.totalAnswered += 1;
  analytics.bySubject[subject].attempts += 1;

  let earned = 0;
  if (isCorrect) {
    analytics.totalCorrect += 1;
    analytics.bySubject[subject].correct += 1;
    if (streak > analytics.bestStreak) analytics.bestStreak = streak;
    earned = 2 + (streak >= 2 ? 1 : 0);
    memoryState.coins = getCoins() + earned;
  }

  saveRawState(memoryState);
  return { earned, coins: memoryState.coins };
}

export function recordStageCompletion(stageId, stars) {
  const safeStars = Math.max(0, Math.min(3, Math.round(stars)));
  const prev = Number(memoryState.stageStars[stageId] ?? 0);
  memoryState.stageStars[stageId] = Math.max(prev, safeStars);
  memoryState.analytics.sessions += 1;
  const winBonus = 5;
  memoryState.coins = getCoins() + winBonus;
  saveRawState(memoryState);
  return { bestStars: memoryState.stageStars[stageId], winBonus, coins: memoryState.coins };
}

export function buyOrEquipItem(itemId) {
  const item = SHOP_CATALOG.find((x) => x.id === itemId);
  if (!item) return { ok: false, reason: 'not-found' };

  const alreadyUnlocked = memoryState.unlockedItems.includes(item.id);
  if (!alreadyUnlocked) {
    if (getCoins() < item.price) {
      return { ok: false, reason: 'not-enough-coins', needed: item.price - getCoins() };
    }
    memoryState.coins = getCoins() - item.price;
    memoryState.unlockedItems.push(item.id);
    memoryState.equipped[item.category] = item.id;
    saveRawState(memoryState);
    return { ok: true, action: 'bought', item, coins: memoryState.coins };
  }

  memoryState.equipped[item.category] = item.id;
  saveRawState(memoryState);
  return { ok: true, action: 'equipped', item, coins: memoryState.coins };
}

export function updateSettings(partial) {
  memoryState.settings = {
    ...memoryState.settings,
    ...partial
  };
  saveRawState(memoryState);
  return memoryState.settings;
}

export function resetAllProgress() {
  memoryState = createDefaultState();
  saveRawState(memoryState);
  return memoryState;
}
