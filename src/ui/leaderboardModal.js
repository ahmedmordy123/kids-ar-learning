import { getProfiles, getWeeklyLeaderboardMeta } from '../state/store.js';
import { fetchWeeklyLeaderboard, syncWeeklyScore } from '../state/cloudLeaderboard.js';
import { playClick } from '../audio/sfx.js';

export function createLeaderboardModal(modalEl) {
  function podiumSlot(entry, medal, rankClass) {
    if (!entry) return '';
    return `
      <div class="lb-podium-slot ${rankClass}${entry.isActive ? ' is-me' : ''}">
        <span class="lb-medal" aria-hidden="true">${medal}</span>
        <img src="${entry.avatarSrc}" alt="${entry.name}" class="lb-podium-avatar" />
        <strong class="lb-podium-name">${entry.name}</strong>
        <span class="lb-podium-pts" dir="ltr">${entry.points} pts</span>
      </div>
    `;
  }

  async function render() {
    const meta = getWeeklyLeaderboardMeta();
    const localProfiles = getProfiles();

    modalEl.innerHTML = `
      <div class="modal-card lb-modal-card" role="dialog" aria-modal="true" aria-label="أبطال الأسبوع">
        <div class="modal-header">
          <div class="modal-title-row">
            <span class="modal-icon">🏆</span>
            <h2>أبطال الأسبوع</h2>
          </div>
          <button class="modal-close-btn" type="button" data-close="true" aria-label="إغلاق">✖️</button>
        </div>
        <p class="lb-loading">جاري تحميل الترتيب...</p>
      </div>
    `;

    modalEl.querySelector('[data-close="true"]')?.addEventListener('click', () => {
      playClick();
      close();
    });

    await syncWeeklyScore({ weekKey: meta.weekKey, player: meta.activePlayer });
    const { isCloud, entries } = await fetchWeeklyLeaderboard({
      weekKey: meta.weekKey,
      localProfiles
    });

    const top1 = entries[0];
    const top2 = entries[1];
    const top3 = entries[2];
    const myEntry = entries.find((e) => e.isActive);

    const rowsHtml = entries
      .slice(0, 10)
      .map(
        (e) => `
        <div class="lb-row${e.isActive ? ' is-me' : ''}">
          <span class="lb-rank" dir="ltr">#${e.rank}</span>
          <img src="${e.avatarSrc}" alt="${e.name}" class="lb-row-avatar" />
          <div class="lb-row-name">
            <strong>${e.name} ${e.isActive ? '<span class="profile-active-tag">أنت</span>' : ''}</strong>
            <span>⭐ <bdi dir="ltr">${e.totalStars}</bdi></span>
          </div>
          <span class="lb-row-pts" dir="ltr">${e.points}</span>
        </div>
      `
      )
      .join('');

    modalEl.innerHTML = `
      <div class="modal-card lb-modal-card" role="dialog" aria-modal="true" aria-label="أبطال الأسبوع">
        <div class="modal-header">
          <div class="modal-title-row">
            <span class="modal-icon">🏆</span>
            <h2>أبطال الأسبوع</h2>
          </div>
          <button class="modal-close-btn" type="button" data-close="true" aria-label="إغلاق">✖️</button>
        </div>

        <div class="lb-week-bar">
          <span>🔄 الترتيب بيتجدد كل أسبوع</span>
          <strong dir="ltr">باقي ${meta.daysLeft} يوم</strong>
        </div>

        <p class="lb-legend">إجابة صح <bdi dir="ltr">+10</bdi> • مرحلة <bdi dir="ltr">+30</bdi> • وحش الأرقام <bdi dir="ltr">+50</bdi></p>

        <div class="lb-podium">
          ${podiumSlot(top2, '🥈', 'rank-2')}
          ${podiumSlot(top1, '🥇', 'rank-1')}
          ${podiumSlot(top3, '🥉', 'rank-3')}
        </div>

        <div class="lb-list">${rowsHtml}</div>

        ${
          myEntry
            ? `<div class="lb-me-summary">ترتيبك الآن: <strong>#${myEntry.rank}</strong> • نقاط الأسبوع: <strong dir="ltr">${myEntry.points}</strong></div>`
            : ''
        }

        <div class="lb-cloud-note">
          ${
            isCloud
              ? '🌐 متصل أونلاين مع أبطال اللعبة!'
              : '📌 ترتيب تجريبي محلي — جاهز للربط بالسيرفر السحابي (Firebase)'
          }
        </div>
      </div>
    `;

    modalEl.querySelector('[data-close="true"]')?.addEventListener('click', () => {
      playClick();
      close();
    });
  }

  function open() {
    modalEl.classList.remove('hidden');
    render();
  }

  function close() {
    modalEl.classList.add('hidden');
  }

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  return { open, close };
}
