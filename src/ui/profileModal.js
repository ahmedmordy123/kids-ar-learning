import {
  PROFILE_AVATARS,
  getProfiles,
  getActiveProfile,
  switchProfile,
  createProfile,
  updateActiveProfile,
  deleteProfile
} from '../state/store.js';
import { playClick, playCoin } from '../audio/sfx.js';

export function createProfileModal(modalEl, { onChange } = {}) {
  let selectedAvatar = 'mascot';

  function render() {
    const active = getActiveProfile();
    selectedAvatar = active.avatar;
    const profiles = getProfiles();

    const cardsHtml = profiles
      .map(
        (p) => `
        <div class="profile-item${p.isActive ? ' active' : ''}" data-profile-id="${p.id}">
          <button type="button" class="profile-select-btn" data-select="${p.id}">
            <img src="${p.avatarSrc}" alt="${p.name}" class="profile-item-avatar" />
            <div class="profile-item-meta">
              <strong>${p.name} ${p.isActive ? '<span class="profile-active-tag">نشط</span>' : ''}</strong>
              <span>⭐ <bdi dir="ltr">${p.totalStars}</bdi> • 🪙 <bdi dir="ltr">${p.coins}</bdi>${p.streakDays > 0 ? ` • 🔥 <bdi dir="ltr">${p.streakDays}</bdi>` : ''}</span>
            </div>
          </button>
          ${
            profiles.length > 1
              ? `<button type="button" class="profile-del-btn" data-delete="${p.id}" aria-label="حذف ${p.name}" title="حذف">🗑️</button>`
              : ''
          }
        </div>
      `
      )
      .join('');

    const avatarsHtml = PROFILE_AVATARS.map(
      (a) => `
        <button type="button" class="avatar-pick-btn${a.id === selectedAvatar ? ' selected' : ''}" data-avatar="${a.id}" aria-label="${a.labelAr}">
          <img src="${a.src}" alt="${a.labelAr}" />
          <span>${a.labelAr}</span>
        </button>
      `
    ).join('');

    modalEl.innerHTML = `
      <div class="modal-card profile-modal-card" role="dialog" aria-modal="true" aria-label="ملفات الأبطال">
        <div class="modal-header">
          <div class="modal-title-row">
            <span class="modal-icon">👧🧒</span>
            <h2>ملفات الأبطال</h2>
          </div>
          <button class="modal-close-btn" type="button" data-close="true" aria-label="إغلاق">✖️</button>
        </div>

        <p class="profile-sub">كل أخ وأخت ليه اسمه ونجومه وعملاته لوحده على نفس الموبايل!</p>

        <div class="profile-list">${cardsHtml}</div>

        <div class="profile-editor">
          <label for="profile-name-input" class="profile-label">اسم البطل (الحالي أو الجديد):</label>
          <input
            id="profile-name-input"
            class="profile-input"
            type="text"
            maxlength="16"
            placeholder="مثلاً: عمرو أو مليكة"
            value="${active.name}"
          />
          <div class="avatar-picker" role="radiogroup" aria-label="اختر الشخصية">${avatarsHtml}</div>
          <div class="profile-editor-actions">
            <button id="profile-save-btn" class="chunky-btn btn-yellow" type="button">حفظ الملف الحالي</button>
            <button id="profile-add-btn" class="chunky-btn btn-mint" type="button">+ إضافة بطل جديد</button>
          </div>
        </div>
      </div>
    `;

    modalEl.querySelector('[data-close="true"]')?.addEventListener('click', () => {
      playClick();
      close();
    });

    modalEl.querySelectorAll('[data-select]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-select');
        playClick();
        switchProfile(id);
        onChange?.();
        render();
      });
    });

    modalEl.querySelectorAll('[data-delete]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-delete');
        const prof = profiles.find((x) => x.id === id);
        if (!prof) return;
        const ok = window.confirm(`متأكد إنك عايز تمسح ملف «${prof.name}»؟`);
        if (!ok) return;
        playClick();
        deleteProfile(id);
        onChange?.();
        render();
      });
    });

    modalEl.querySelectorAll('[data-avatar]').forEach((btn) => {
      btn.addEventListener('click', () => {
        playClick();
        selectedAvatar = btn.getAttribute('data-avatar') || 'mascot';
        modalEl.querySelectorAll('[data-avatar]').forEach((b) => {
          b.classList.toggle('selected', b.getAttribute('data-avatar') === selectedAvatar);
        });
      });
    });

    const inputEl = modalEl.querySelector('#profile-name-input');
    modalEl.querySelector('#profile-save-btn')?.addEventListener('click', () => {
      playCoin();
      updateActiveProfile(inputEl?.value, selectedAvatar);
      onChange?.();
      close();
    });

    modalEl.querySelector('#profile-add-btn')?.addEventListener('click', () => {
      const rawName = (inputEl?.value || '').trim();
      const nextName =
        rawName && rawName !== active.name ? rawName : `بطل ${profiles.length + 1}`;
      playCoin();
      createProfile(nextName, selectedAvatar);
      onChange?.();
      close();
    });
  }

  function open() {
    render();
    modalEl.classList.remove('hidden');
  }

  function close() {
    modalEl.classList.add('hidden');
  }

  modalEl.addEventListener('click', (e) => {
    if (e.target === modalEl) close();
  });

  return { open, close };
}
