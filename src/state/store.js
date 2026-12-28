const OLD_STORAGE_KEY = 'kids_ar_progress_v1';
const LEGACY_V2_KEY = 'kids_ar_state_v2';
const PROFILES_STORAGE_KEY = 'kids_ar_profiles_v3';

export const PROFILE_AVATARS = [
  { id: 'mascot', src: './assets/img/mascot-happy.png', labelAr: 'بندق' },
  { id: 'star', src: './assets/img/card-star.png', labelAr: 'نجمة' },
  { id: 'cat', src: './assets/img/card-cat.png', labelAr: 'قطة' },
  { id: 'apple', src: './assets/img/card-apple.png', labelAr: 'تفاحة' }
];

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

const DAILY_QUESTS = [
  { id: 'answer-5', titleAr: 'جاوب 5 أسئلة صح اليوم', target: 5, reward: 10, field: 'todayAnswered' },
  { id: 'win-1-stage', titleAr: 'خلّص مرحلة كاملة اليوم', target: 1, reward: 12, field: 'todayStagesWon' },
  { id: 'beat-boss', titleAr: 'اهزم وحش الأرقام مرة اليوم', target: 1, reward: 15, field: 'todayBossWins' }
];

function getLocalDateKey(offsetDays = 0) {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  if (offsetDays !== 0) d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function getLocalDayNumber() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
}

// Week starts Saturday (Egypt/MENA school week)
function getLocalWeekKey() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  const daysSinceSat = (d.getDay() + 1) % 7;
  d.setDate(d.getDate() - daysSinceSat);
  const y = d.getFullYear();
  const jan1 = new Date(y, 0, 1);
  const weekNum = Math.floor((d - jan1) / (7 * 86400000)) + 1;
  return `${y}-W${String(Math.max(1, weekNum)).padStart(2, '0')}`;
}

function getDaysUntilWeekReset() {
  const d = new Date();
  const daysSinceSat = (d.getDay() + 1) % 7;
  return Math.max(1, 7 - daysSinceSat);
}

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

function createDefaultDaily() {
  return {
    lastActiveDate: '',
    streakDays: 0,
    todayDate: getLocalDateKey(0),
    todayAnswered: 0,
    todayStagesWon: 0,
    todayBossWins: 0,
    questClaimed: false,
    bossWinsTotal: 0,
    weekKey: getLocalWeekKey(),
    weeklyPoints: 0
  };
}

function createDefaultData() {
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
    },
    daily: createDefaultDaily()
  };
}

function normalizeData(raw) {
  const defaults = createDefaultData();
  const parsed = raw && typeof raw === 'object' ? raw : {};
  const data = {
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
    },
    daily: { ...createDefaultDaily(), ...(parsed.daily || {}) }
  };
  ensureTodayBucket(data);
  return data;
}

function ensureTodayBucket(data) {
  if (!data.daily || typeof data.daily !== 'object') {
    data.daily = createDefaultDaily();
  }
  const today = getLocalDateKey(0);
  const yesterday = getLocalDateKey(-1);
  if (data.daily.todayDate !== today) {
    data.daily.todayDate = today;
    data.daily.todayAnswered = 0;
    data.daily.todayStagesWon = 0;
    data.daily.todayBossWins = 0;
    data.daily.questClaimed = false;
  }
  if (data.daily.lastActiveDate && data.daily.lastActiveDate !== today && data.daily.lastActiveDate !== yesterday) {
    data.daily.streakDays = 0;
  }
  const wk = getLocalWeekKey();
  if (data.daily.weekKey !== wk) {
    data.daily.weekKey = wk;
    data.daily.weeklyPoints = 0;
  }
}

function touchDailyActivity(data) {
  ensureTodayBucket(data);
  const today = getLocalDateKey(0);
  const yesterday = getLocalDateKey(-1);
  if (data.daily.lastActiveDate === today) {
    if (data.daily.streakDays < 1) data.daily.streakDays = 1;
    return;
  }
  if (data.daily.lastActiveDate === yesterday) {
    data.daily.streakDays = Math.max(1, Number(data.daily.streakDays) || 0) + 1;
  } else {
    data.daily.streakDays = 1;
  }
  data.daily.lastActiveDate = today;
}

function sanitizeName(name) {
  const clean = String(name || '').replace(/\s+/g, ' ').trim().slice(0, 16);
  return clean || 'بطل';
}

function sanitizeAvatar(avatar) {
  return PROFILE_AVATARS.some((a) => a.id === avatar) ? avatar : 'mascot';
}

function sumStars(stageStars) {
  return Object.values(stageStars || {}).reduce(
    (sum, n) => sum + (Number.isFinite(Number(n)) ? Number(n) : 0),
    0
  );
}

function createDefaultStore() {
  return {
    activeProfileId: 'p1',
    profiles: [{ id: 'p1', name: 'بطل', avatar: 'mascot', data: createDefaultData() }]
  };
}

function saveStore(store) {
  try {
    globalThis.localStorage?.setItem(PROFILES_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage errors
  }
}

function loadStore() {
  try {
    const rawV3 = globalThis.localStorage?.getItem(PROFILES_STORAGE_KEY);
    if (rawV3) {
      const parsed = JSON.parse(rawV3);
      if (parsed && Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const profiles = parsed.profiles.map((p, idx) => ({
          id: String(p?.id || `p${idx + 1}`),
          name: sanitizeName(p?.name),
          avatar: sanitizeAvatar(p?.avatar),
          data: normalizeData(p?.data)
        }));
        const activeProfileId = profiles.some((p) => p.id === parsed.activeProfileId)
          ? parsed.activeProfileId
          : profiles[0].id;
        return { activeProfileId, profiles };
      }
    }

    // One-time migration from v2
    const rawV2 = globalThis.localStorage?.getItem(LEGACY_V2_KEY);
    if (rawV2) {
      const migrated = {
        activeProfileId: 'p1',
        profiles: [{ id: 'p1', name: 'بطل', avatar: 'mascot', data: normalizeData(JSON.parse(rawV2)) }]
      };
      saveStore(migrated);
      return migrated;
    }

    // One-time migration from v1
    const oldRaw = globalThis.localStorage?.getItem(OLD_STORAGE_KEY);
    if (oldRaw) {
      const oldParsed = JSON.parse(oldRaw);
      const data = createDefaultData();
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
          data.stageStars[targetKey] = stars;
          migratedStars += stars;
        });
        data.coins = migratedStars * 5;
      }
      const migrated = {
        activeProfileId: 'p1',
        profiles: [{ id: 'p1', name: 'بطل', avatar: 'mascot', data }]
      };
      saveStore(migrated);
      return migrated;
    }
  } catch {
    // Ignore storage errors
  }
  return createDefaultStore();
}

let store = loadStore();

function activeProfileObj() {
  let prof = store.profiles.find((p) => p.id === store.activeProfileId);
  if (!prof) {
    prof = store.profiles[0];
    store.activeProfileId = prof.id;
  }
  ensureTodayBucket(prof.data);
  return prof;
}

export function getActiveProfile() {
  const prof = activeProfileObj();
  return {
    id: prof.id,
    name: prof.name,
    avatar: prof.avatar,
    avatarSrc: PROFILE_AVATARS.find((a) => a.id === prof.avatar)?.src || PROFILE_AVATARS[0].src,
    data: prof.data
  };
}

export function getProfiles() {
  return store.profiles.map((p) => {
    ensureTodayBucket(p.data);
    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      avatarSrc: PROFILE_AVATARS.find((a) => a.id === p.avatar)?.src || PROFILE_AVATARS[0].src,
      totalStars: sumStars(p.data.stageStars),
      coins: Math.max(0, Math.floor(Number(p.data.coins) || 0)),
      streakDays: Math.max(0, Number(p.data.daily.streakDays) || 0),
      weeklyPoints: Math.max(0, Number(p.data.daily.weeklyPoints) || 0),
      isActive: p.id === store.activeProfileId
    };
  });
}

export function switchProfile(profileId) {
  const target = store.profiles.find((p) => p.id === profileId);
  if (!target) return null;
  const currentSettings = { ...activeProfileObj().data.settings };
  store.activeProfileId = target.id;
  target.data.settings = { ...target.data.settings, ...currentSettings };
  ensureTodayBucket(target.data);
  saveStore(store);
  return getActiveProfile();
}

export function createProfile(name, avatar = 'mascot') {
  const currentSettings = { ...activeProfileObj().data.settings };
  const id = `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
  const data = createDefaultData();
  data.settings = currentSettings;
  const prof = {
    id,
    name: sanitizeName(name),
    avatar: sanitizeAvatar(avatar),
    data
  };
  store.profiles.push(prof);
  store.activeProfileId = id;
  saveStore(store);
  return getActiveProfile();
}

export function updateActiveProfile(name, avatar) {
  const prof = activeProfileObj();
  if (name !== undefined) prof.name = sanitizeName(name);
  if (avatar !== undefined) prof.avatar = sanitizeAvatar(avatar);
  saveStore(store);
  return getActiveProfile();
}

export function deleteProfile(profileId) {
  if (store.profiles.length <= 1) return { ok: false, reason: 'last-profile' };
  const idx = store.profiles.findIndex((p) => p.id === profileId);
  if (idx < 0) return { ok: false, reason: 'not-found' };
  store.profiles.splice(idx, 1);
  if (store.activeProfileId === profileId) {
    store.activeProfileId = store.profiles[0].id;
  }
  saveStore(store);
  return { ok: true, active: getActiveProfile() };
}

export function getState() {
  return activeProfileObj().data;
}

export function getStageStars(stageId) {
  const val = Number(getState().stageStars[stageId] ?? 0);
  return Number.isFinite(val) ? Math.max(0, Math.min(3, val)) : 0;
}

export function getTotalStars() {
  return sumStars(getState().stageStars);
}

export function getCoins() {
  return Math.max(0, Math.floor(Number(getState().coins) || 0));
}

export function addCoins(amount) {
  const data = getState();
  const safe = Math.max(0, Math.round(amount));
  data.coins = getCoins() + safe;
  saveStore(store);
  return data.coins;
}

export function awardAnswer({ subject = 'math', isCorrect = false, streak = 0 } = {}) {
  const data = getState();
  const analytics = data.analytics;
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
    data.coins = getCoins() + earned;
    touchDailyActivity(data);
    data.daily.todayAnswered += 1;
    data.daily.weeklyPoints = (Number(data.daily.weeklyPoints) || 0) + 10;
  }

  saveStore(store);
  return { earned, coins: data.coins };
}

export function recordStageCompletion(stageId, stars) {
  const data = getState();
  const safeStars = Math.max(0, Math.min(3, Math.round(stars)));
  const prev = Number(data.stageStars[stageId] ?? 0);
  data.stageStars[stageId] = Math.max(prev, safeStars);
  data.analytics.sessions += 1;
  touchDailyActivity(data);
  data.daily.todayStagesWon += 1;
  data.daily.weeklyPoints = (Number(data.daily.weeklyPoints) || 0) + 30;
  const winBonus = 5;
  data.coins = getCoins() + winBonus;
  saveStore(store);
  return { bestStars: data.stageStars[stageId], winBonus, coins: data.coins };
}

export function recordBossVictory() {
  const data = getState();
  touchDailyActivity(data);
  data.daily.todayBossWins += 1;
  data.daily.bossWinsTotal = (Number(data.daily.bossWinsTotal) || 0) + 1;
  data.daily.weeklyPoints = (Number(data.daily.weeklyPoints) || 0) + 50;
  data.analytics.sessions += 1;
  const winBonus = 10;
  data.coins = getCoins() + winBonus;
  saveStore(store);
  return { winBonus, coins: data.coins, bossWinsTotal: data.daily.bossWinsTotal };
}

export function getWeeklyLeaderboardMeta() {
  const prof = activeProfileObj();
  ensureTodayBucket(prof.data);
  const avatarSrc = PROFILE_AVATARS.find((a) => a.id === prof.avatar)?.src || PROFILE_AVATARS[0].src;
  return {
    weekKey: prof.data.daily.weekKey,
    daysLeft: getDaysUntilWeekReset(),
    activePlayer: {
      id: prof.id,
      name: prof.name,
      avatar: prof.avatar,
      avatarSrc,
      points: Math.max(0, Number(prof.data.daily.weeklyPoints) || 0),
      totalStars: sumStars(prof.data.stageStars)
    }
  };
}

export function getDailyQuestStatus() {
  const data = getState();
  ensureTodayBucket(data);
  const questDef = DAILY_QUESTS[getLocalDayNumber() % DAILY_QUESTS.length];
  const rawProgress = Math.max(0, Number(data.daily[questDef.field]) || 0);
  const progress = Math.min(questDef.target, rawProgress);
  return {
    streakDays: Math.max(0, Number(data.daily.streakDays) || 0),
    bossWinsTotal: Math.max(0, Number(data.daily.bossWinsTotal) || 0),
    quest: {
      id: questDef.id,
      titleAr: questDef.titleAr,
      target: questDef.target,
      progress,
      reward: questDef.reward,
      completed: rawProgress >= questDef.target,
      claimed: Boolean(data.daily.questClaimed)
    }
  };
}

export function claimDailyQuestReward() {
  const data = getState();
  const status = getDailyQuestStatus();
  if (!status.quest.completed || status.quest.claimed) {
    return { ok: false, coins: getCoins() };
  }
  data.daily.questClaimed = true;
  data.coins = getCoins() + status.quest.reward;
  saveStore(store);
  return { ok: true, reward: status.quest.reward, coins: data.coins };
}

export function buyOrEquipItem(itemId) {
  const data = getState();
  const item = SHOP_CATALOG.find((x) => x.id === itemId);
  if (!item) return { ok: false, reason: 'not-found' };

  const alreadyUnlocked = data.unlockedItems.includes(item.id);
  if (!alreadyUnlocked) {
    if (getCoins() < item.price) {
      return { ok: false, reason: 'not-enough-coins', needed: item.price - getCoins() };
    }
    data.coins = getCoins() - item.price;
    data.unlockedItems.push(item.id);
    data.equipped[item.category] = item.id;
    saveStore(store);
    return { ok: true, action: 'bought', item, coins: data.coins };
  }

  data.equipped[item.category] = item.id;
  saveStore(store);
  return { ok: true, action: 'equipped', item, coins: data.coins };
}

export function updateSettings(partial) {
  const current = { ...getState().settings, ...partial };
  store.profiles.forEach((p) => {
    p.data.settings = { ...current };
  });
  saveStore(store);
  return current;
}

export function resetAllProgress() {
  const prof = activeProfileObj();
  const currentSettings = { ...prof.data.settings };
  prof.data = createDefaultData();
  prof.data.settings = currentSettings;
  saveStore(store);
  return prof.data;
}
