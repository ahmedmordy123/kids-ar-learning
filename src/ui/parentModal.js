import { getState, getActiveProfile, getTotalStars, SUBJECT_LABELS_AR, updateSettings, resetAllProgress } from '../state/store.js';
import { playClick, playWrong, playCoin } from '../audio/sfx.js';

export function createParentModal(modalEl, { onSettingsChange, onReset, onOpenPrintCards } = {}) {
  let gateAnswer = 0;

  function renderGate() {
    const a = 11 + Math.floor(Math.random() * 9);
    const b = 6 + Math.floor(Math.random() * 8);
    gateAnswer = a + b;

    modalEl.innerHTML = `
      <div class="modal-card parent-card" role="dialog" aria-modal="true" aria-label="بوابة ولي الأمر">
        <div class="modal-header">
          <div class="modal-title-row">
            <span class="modal-icon">🔒</span>
            <h2>بوابة ولي الأمر</h2>
          </div>
          <button class="modal-close-btn" type="button" data-close="true" aria-label="إغلاق">✖️</button>
        </div>

        <div class="gate-body">
          <p>لفتح تقرير التقدم وإعدادات الأهل، حل المسألة البسيطة دي:</p>
          <div class="gate-math" dir="ltr">${a} + ${b} = ?</div>
          <input id="gate-input" class="gate-input" type="number" inputmode="numeric" placeholder="اكتب الناتج" />
          <p id="gate-err" class="gate-err hidden">الإجابة مش مظبوطة — حاول تاني!</p>
          <button id="gate-submit-btn" class="chunky-btn btn-mint" type="button">فتح التقرير 🔓</button>
        </div>
      </div>
    `;

    modalEl.querySelector('[data-close="true"]')?.addEventListener('click', () => {
      playClick();
      close();
    });

    const input = modalEl.querySelector('#gate-input');
    const err = modalEl.querySelector('#gate-err');
    const submit = () => {
      const val = Number(input.value);
      if (val === gateAnswer) {
        playCoin();
        renderReport();
      } else {
        playWrong();
        err.classList.remove('hidden');
      }
    };

    modalEl.querySelector('#gate-submit-btn')?.addEventListener('click', submit);
    input?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') submit();
    });
  }

  function renderReport() {
    const state = getState();
    const { analytics, settings } = state;
    const accuracy = analytics.totalAnswered > 0 ? Math.round((analytics.totalCorrect / analytics.totalAnswered) * 100) : 0;

    let weakest = null;
    let weakestAcc = 101;
    const barsHtml = Object.entries(SUBJECT_LABELS_AR)
      .map(([key, info]) => {
        const stat = analytics.bySubject[key] || { attempts: 0, correct: 0 };
        const pct = stat.attempts > 0 ? Math.round((stat.correct / stat.attempts) * 100) : 0;
        if (stat.attempts >= 2 && pct < weakestAcc) {
          weakestAcc = pct;
          weakest = info.labelAr;
        }
        return `
          <div class="subject-row">
            <div class="subject-row-head">
              <span>${info.icon} ${info.labelAr}</span>
              <span>${stat.attempts > 0 ? `${pct}% (${stat.correct}/${stat.attempts})` : 'لسه مفيش محاولات'}</span>
            </div>
            <div class="subject-bar-bg">
              <div class="subject-bar-fill" style="width: ${pct}%; background: ${info.color}"></div>
            </div>
          </div>
        `;
      })
      .join('');

    const adviceText =
      analytics.totalAnswered === 0
        ? 'لسه مفيش أسئلة اتحلّت — خلي البطل يجرّب أول مرحلة عشان يظهر التحليل هنا!'
        : weakest
          ? `نصيحة ذكية: الطفل ممتاز وبيتحسن! يُفضّل شوية تدريب زيادة في «${weakest}».`
          : 'أداء رائع جدًا في كل المواد لحد دلوقتي! استمروا على اللعب 10 دقايق يوميًا 🌟';

    modalEl.innerHTML = `
      <div class="modal-card parent-card" role="dialog" aria-modal="true" aria-label="تقرير ولي الأمر">
        <div class="modal-header">
          <div class="modal-title-row">
            <span class="modal-icon">👨‍👩‍👧</span>
            <h2>تقرير البطل: ${getActiveProfile().name}</h2>
          </div>
          <button class="modal-close-btn" type="button" data-close="true" aria-label="إغلاق">✖️</button>
        </div>

        <div class="stats-grid">
          <div class="stat-box"><strong>${analytics.totalAnswered}</strong><span>سؤال اتحل</span></div>
          <div class="stat-box"><strong>${accuracy}%</strong><span>نسبة الدقة</span></div>
          <div class="stat-box"><strong>🔥 ${analytics.bestStreak}</strong><span>أعلى كومبو</span></div>
          <div class="stat-box"><strong>⭐ ${getTotalStars()}</strong><span>النجوم</span></div>
        </div>

        <div class="advice-box">💡 ${adviceText}</div>

        <div class="subject-list">${barsHtml}</div>

        <div class="parent-controls">
          <label class="toggle-row">
            <span>⏱️ تحدي الوقت (20 ثانية للسؤال)</span>
            <input type="checkbox" id="parent-timer-toggle" ${settings.timerMode ? 'checked' : ''} />
          </label>
          <label class="toggle-row">
            <span>🎵 موسيقى الخلفية الهادية</span>
            <input type="checkbox" id="parent-music-toggle" ${settings.musicOn ? 'checked' : ''} />
          </label>
          <button class="chunky-btn btn-yellow" type="button" id="parent-print-btn">🖨️ طباعة الكروت السحرية (A4)</button>
          <div class="parent-social-box">
            <div class="parent-social-title">📺 دروس عمرو ومليكة</div>
            <div class="parent-social-row">
              <a class="social-btn social-fb" href="https://www.facebook.com/amr.and.malika" target="_blank" rel="noopener noreferrer">فيسبوك</a>
              <a class="social-btn social-yt" href="https://www.youtube.com/@%D8%B9%D9%85%D8%B1%D9%88%D9%88%D9%85%D9%84%D9%8A%D9%83%D8%A9" target="_blank" rel="noopener noreferrer">يوتيوب</a>
              <a class="social-btn social-tt" href="https://www.tiktok.com/@amr_malika" target="_blank" rel="noopener noreferrer">تيك توك</a>
            </div>
          </div>
          <button class="chunky-btn btn-danger-soft" type="button" id="parent-reset-btn">🔄 مسح التقدم والبدء من جديد</button>
        </div>
      </div>
    `;

    modalEl.querySelector('[data-close="true"]')?.addEventListener('click', () => {
      playClick();
      close();
    });

    modalEl.querySelector('#parent-timer-toggle')?.addEventListener('change', (e) => {
      playClick();
      const updated = updateSettings({ timerMode: e.target.checked });
      onSettingsChange?.(updated);
    });

    modalEl.querySelector('#parent-music-toggle')?.addEventListener('change', (e) => {
      playClick();
      const updated = updateSettings({ musicOn: e.target.checked });
      onSettingsChange?.(updated);
    });

    modalEl.querySelector('#parent-print-btn')?.addEventListener('click', () => {
      playClick();
      close();
      onOpenPrintCards?.();
    });

    modalEl.querySelector('#parent-reset-btn')?.addEventListener('click', () => {
      const ok = window.confirm('متأكد إنك عايز تمسح كل النجوم والعملات والتقرير؟');
      if (!ok) return;
      playClick();
      resetAllProgress();
      renderReport();
      onReset?.();
    });
  }

  function open() {
    renderGate();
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
