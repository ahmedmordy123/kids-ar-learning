import { PROFILE_AVATARS } from './store.js';

// Live Firebase Realtime Database for Weekly Leaderboard ("أبطال الأسبوع")
const FIREBASE_DB_URL = 'https://amr-malika-default-rtdb.europe-west1.firebasedatabase.app';

const PRACTICE_CHALLENGERS = [
  { id: 'bot-yassin', name: 'ياسين', avatar: 'star', points: 180, totalStars: 18 },
  { id: 'bot-salma', name: 'سلمى', avatar: 'cat', points: 140, totalStars: 14 },
  { id: 'bot-adam', name: 'آدم', avatar: 'mascot', points: 110, totalStars: 11 },
  { id: 'bot-lina', name: 'لينا', avatar: 'apple', points: 75, totalStars: 8 },
  { id: 'bot-hamza', name: 'حمزة', avatar: 'star', points: 40, totalStars: 5 }
];

function avatarSrcFor(avatarId) {
  return PROFILE_AVATARS.find((a) => a.id === avatarId)?.src || PROFILE_AVATARS[0].src;
}

export function isCloudLeaderboardEnabled() {
  return Boolean(FIREBASE_DB_URL);
}

export async function syncWeeklyScore({ weekKey, player }) {
  if (!FIREBASE_DB_URL || !weekKey || !player?.id) return false;
  if (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
    return false;
  }
  try {
    const cleanBase = FIREBASE_DB_URL.replace(/\/+$/, '');
    const res = await fetch(`${cleanBase}/leaderboard/${encodeURIComponent(weekKey)}/${encodeURIComponent(player.id)}.json`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: String(player.name || 'بطل').slice(0, 24),
        avatar: String(player.avatar || 'mascot'),
        points: Math.max(0, Number(player.points) || 0),
        totalStars: Math.max(0, Number(player.totalStars) || 0),
        updatedAt: Date.now()
      })
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchWeeklyLeaderboard({ weekKey, localProfiles = [] }) {
  const byId = new Map();
  let fetchedCloud = false;

  if (FIREBASE_DB_URL && weekKey) {
    try {
      const cleanBase = FIREBASE_DB_URL.replace(/\/+$/, '');
      const res = await fetch(`${cleanBase}/leaderboard/${encodeURIComponent(weekKey)}.json`);
      if (res.ok) {
        fetchedCloud = true;
        const remote = await res.json();
        if (remote && typeof remote === 'object') {
          Object.entries(remote).forEach(([id, row]) => {
            if (!row || typeof row !== 'object') return;
            byId.set(id, {
              id,
              name: String(row.name || 'بطل').slice(0, 24),
              avatar: row.avatar || 'mascot',
              avatarSrc: avatarSrcFor(row.avatar),
              points: Math.max(0, Number(row.points) || 0),
              totalStars: Math.max(0, Number(row.totalStars) || 0),
              isPractice: false,
              isActive: false
            });
          });
        }
      }
    } catch {
      // Fall back gracefully to local entries
    }
  }

  // Only show practice challengers if offline / no cloud DB configured
  if (!FIREBASE_DB_URL) {
    PRACTICE_CHALLENGERS.forEach((c) => {
      byId.set(c.id, {
        ...c,
        avatarSrc: avatarSrcFor(c.avatar),
        isPractice: true,
        isActive: false
      });
    });
  }

  localProfiles.forEach((p) => {
    const existing = byId.get(p.id);
    const localPts = Math.max(0, Number(p.weeklyPoints) || 0);
    byId.set(p.id, {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      avatarSrc: p.avatarSrc || avatarSrcFor(p.avatar),
      points: existing ? Math.max(existing.points, localPts) : localPts,
      totalStars: Math.max(existing?.totalStars || 0, p.totalStars || 0),
      isPractice: false,
      isActive: Boolean(p.isActive)
    });
  });

  const entries = Array.from(byId.values())
    .sort((a, b) => b.points - a.points || b.totalStars - a.totalStars)
    .map((entry, idx) => ({ ...entry, rank: idx + 1 }));

  return {
    isCloud: fetchedCloud,
    entries
  };
}
