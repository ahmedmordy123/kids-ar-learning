import { buildDuelDeck } from '../duel/duelDeck.js';
import {
  unlockAudio,
  playClick,
  playBlaster,
  playCorrect,
  playCombo,
  playWrong,
  playCoin,
  playVictory
} from '../audio/sfx.js';
import {
  speakArabic,
  speakSequence,
  stopSpeech,
  getRandomPraiseAr,
  getRandomRetryAr
} from '../audio/voice.js';
import { awardAnswer, recordBossVictory, addCoins } from '../state/store.js';
import { trackAnswer, trackSpecialEvent } from '../state/telemetry.js';
import { iconSvg } from '../ui/icons.js';

const MAX_HP = 3;

function heartSvg(alive) {
  const fill = alive ? '#ff4d6d' : '#cbd5e1';
  const shine = alive ? '<path d="M10 13c0-3 2-5 5-5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity="0.75"/>' : '<path d="M16 9l-3 7 4 3-2 7" fill="none" stroke="#64748b" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>';
  return `<svg viewBox="0 0 32 32" class="heart-svg ${alive ? 'heart-alive' : 'heart-lost'}" aria-hidden="true">
    <path d="M16 28s-11-6.9-11-15.4C5 8.1 8.4 5 12.2 5c2.2 0 3.3 1.2 3.8 2.1C16.5 6.2 17.6 5 19.8 5 23.6 5 27 8.1 27 12.6 27 21.1 16 28 16 28z" fill="${fill}" stroke="#26213D" stroke-width="2.6" stroke-linejoin="round"/>
    ${shine}
  </svg>`;
}

function stripEmoji(text) {
  return String(text || '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .trim();
}

export function createBossBattle(screenEl, { onExit, onOpenCertificate, onStatsChanged } = {}) {
  let active = false;
  let gradeId = 'grade-1';
  let gradeLabelAr = 'أولى ابتدائي';
  let deck = [];
  let qIdx = 0;
  let bossHp = MAX_HP;
  let locked = false;
  let chestOpened = false;
  let advanceTimer = null;

  function clearTimer() {
    clearTimeout(advanceTimer);
    advanceTimer = null;
  }

  function renderHearts() {
    const row = screenEl.querySelector('#boss-hearts-row');
    if (!row) return;
    let html = '';
    for (let i = 0; i < MAX_HP; i += 1) {
      html += heartSvg(i < bossHp);
    }
    row.innerHTML = html;
  }

  function ensureQuestion() {
    if (qIdx >= deck.length) {
      deck = buildDuelDeck({ gradeId, topic: 'mixed', count: 8 });
      qIdx = 0;
    }
    return deck[qIdx];
  }

  function fireBeamFrom(btnEl) {
    const fxLayer = screenEl.querySelector('#boss-fx-layer');
    const bossImg = screenEl.querySelector('#boss-monster-img');
    if (!fxLayer || !bossImg || !btnEl) return;

    const layerRect = fxLayer.getBoundingClientRect();
    const bRect = btnEl.getBoundingClientRect();
    const tRect = bossImg.getBoundingClientRect();
    const x1 = bRect.left + bRect.width / 2 - layerRect.left;
    const y1 = bRect.top + bRect.height / 2 - layerRect.top;
    const x2 = tRect.left + tRect.width / 2 - layerRect.left;
    const y2 = tRect.top + tRect.height / 2 - layerRect.top;
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.max(20, Math.hypot(dx, dy));
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    const beam = document.createElement('div');
    beam.className = 'boss-beam';
    beam.style.left = `${x1}px`;
    beam.style.top = `${y1}px`;
    beam.style.width = `${len}px`;
    beam.style.transform = `translateY(-50%) rotate(${angleDeg}deg)`;
    fxLayer.appendChild(beam);

    const dmg = document.createElement('div');
    dmg.className = 'boss-dmg-pop';
    dmg.style.left = `${x2}px`;
    dmg.style.top = `${Math.max(40, y2 - 30)}px`;
    dmg.textContent = '-1 💥';
    fxLayer.appendChild(dmg);

    setTimeout(() => {
      beam.remove();
      dmg.remove();
    }, 680);
  }

  function renderBattle({ speakIntro = false } = {}) {
    const q = ensureQuestion();
    const opts = Array.isArray(q.options) ? q.options : [];

    screenEl.innerHTML = `
      <div class="boss-shell">
        <div id="boss-fx-layer" class="boss-fx-layer" aria-hidden="true"></div>

        <div class="hud-top-bar boss-top-bar">
          <button id="boss-exit-btn" class="hud-btn" type="button" aria-label="رجوع للرئيسية">
            ${iconSvg('home')}
          </button>
          <div class="hud-progress-pill boss-title-pill">
            <span>وحش الأرقام • ${gradeLabelAr}</span>
          </div>
          <button id="boss-speak-btn" class="hud-btn" type="button" aria-label="اسمع السؤال">
            ${iconSvg('soundOn')}
          </button>
        </div>

        <div class="boss-arena">
          <div id="boss-hearts-row" class="boss-hearts-row" aria-label="قلوب الوحش"></div>
          <div id="boss-speech" class="boss-speech">تقدر تهزمني وتفتح صندوق الكنز؟ 😈</div>
          <div class="boss-stage-wrap">
            <img id="boss-monster-img" src="./assets/img/boss-monster.png" class="boss-monster-hero" alt="وحش الأرقام" />
          </div>
        </div>

        <div class="boss-qa-panel">
          ${q.visual ? `<div class="boss-visual" dir="ltr">${q.visual}</div>` : ''}
          <p class="boss-prompt">${q.promptAr}</p>
          <div id="boss-hint-box" class="visual-hint-box hidden"></div>
          <div class="boss-opt-grid" id="boss-opt-grid">
            ${opts
              .map(
                (o, idx) => `
                <button type="button" class="boss-opt-btn" data-opt-idx="${idx}">${o.label}</button>
              `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    renderHearts();

    screenEl.querySelector('#boss-exit-btn')?.addEventListener('click', () => {
      playClick();
      close();
      onExit?.();
    });

    screenEl.querySelector('#boss-speak-btn')?.addEventListener('click', () => {
      unlockAudio();
      playClick();
      if (q.spokenAr) speakArabic(q.spokenAr);
    });

    const bossImg = screenEl.querySelector('#boss-monster-img');
    const speechEl = screenEl.querySelector('#boss-speech');
    const hintEl = screenEl.querySelector('#boss-hint-box');

    screenEl.querySelectorAll('.boss-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        unlockAudio();
        const opt = opts[Number(btn.getAttribute('data-opt-idx'))];
        if (!opt) return;

        if (opt.isCorrect) {
          locked = true;
          btn.classList.add('is-right');
          awardAnswer({ subject: q.subject || 'math', isCorrect: true, streak: 2 });
          trackAnswer(true);
          onStatsChanged?.();

          fireBeamFrom(btn);
          playBlaster();
          bossHp = Math.max(0, bossHp - 1);
          renderHearts();

          bossImg?.classList.remove('is-hit', 'boss-giggle');
          void bossImg?.offsetWidth;
          bossImg?.classList.add('is-hit');

          setTimeout(() => {
            playCorrect();
            playCombo(MAX_HP - bossHp + 1);
          }, 120);

          if (bossHp <= 0) {
            if (speechEl) speechEl.textContent = 'آآآخ! برافو عليك.. هزمتني! 🎉';
            bossImg?.classList.add('boss-defeated');
            const { winBonus } = recordBossVictory();
            trackSpecialEvent('boss_win');
            onStatsChanged?.();
            speakArabic('ضربة جامدة! كسرت درع المنافس!');
            clearTimer();
            advanceTimer = setTimeout(() => {
              renderVictory(winBonus);
            }, 1150);
          } else {
            const hitLine = bossHp === 2 ? 'ضربة جامدة! كسرت درع المنافس!' : stripEmoji(getRandomPraiseAr());
            if (speechEl) speechEl.textContent = bossHp === 2 ? 'آآآخ! قلبي الأول طار! 🔥' : 'إلحقوني.. فاضل قلب واحد! 😵';
            speakArabic(hitLine);
            qIdx += 1;
            clearTimer();
            advanceTimer = setTimeout(() => {
              locked = false;
              renderBattle({ speakIntro: false });
            }, 1200);
          }
        } else {
          btn.classList.add('is-wrong');
          btn.disabled = true;
          awardAnswer({ subject: q.subject || 'math', isCorrect: false, streak: 0 });
          trackAnswer(false);
          onStatsChanged?.();
          playWrong();

          bossImg?.classList.remove('is-hit', 'boss-giggle');
          void bossImg?.offsetWidth;
          bossImg?.classList.add('boss-giggle');
          if (speechEl) speechEl.textContent = 'هههه لسه معايا قلوب! حاول تاني! 😜';
          if (q.visualHint && hintEl) {
            hintEl.textContent = `💡 ${q.visualHint}`;
            hintEl.classList.remove('hidden');
          }
          speakArabic(stripEmoji(getRandomRetryAr()));
        }
      });
    });

    if (speakIntro && q.spokenAr) {
      speakSequence([
        { lang: 'ar', text: 'يا خبر! وحش الأرقام ظهر! اضربه بالإجابة الصح!' },
        { lang: 'ar', text: q.spokenAr }
      ]);
    } else if (q.spokenAr) {
      speakArabic(q.spokenAr);
    }
  }

  function renderVictory(winBonus) {
    chestOpened = false;
    playVictory();
    screenEl.innerHTML = `
      <div class="boss-victory-wrap">
        <div class="victory-card">
          <button id="boss-chest-btn" class="victory-chest-btn" type="button" aria-label="افتح صندوق الكنز">
            <img id="boss-chest-img" src="./assets/img/treasure-closed.png" alt="صندوق الكنز" />
            <span id="boss-chest-hint" class="victory-chest-hint">اضغط لفتح كنز الوحش! ✨</span>
          </button>
          <h2 class="victory-title">هزمت وحش الأرقام! 🏆</h2>
          <p class="victory-stage-name">${gradeLabelAr} • دمّرت الـ 3 قلوب بالكامل!</p>
          <div class="victory-coins-badge"><bdi dir="ltr">+${winBonus} 🪙</bdi> مكافأة المعركة!</div>
          <div class="victory-actions">
            <button id="boss-cert-btn" class="chunky-btn btn-yellow" type="button">🏅 شهادة البطل</button>
            <button id="boss-replay-btn" class="chunky-btn btn-mint" type="button">🔄 العب معركة تانية</button>
            <button id="boss-home-btn" class="chunky-btn btn-purple" type="button">🏠 القائمة الرئيسية</button>
          </div>
        </div>
      </div>
    `;

    screenEl.querySelector('#boss-chest-btn')?.addEventListener('click', () => {
      unlockAudio();
      if (chestOpened) {
        playCoin();
        return;
      }
      chestOpened = true;
      const img = screenEl.querySelector('#boss-chest-img');
      const hint = screenEl.querySelector('#boss-chest-hint');
      const btn = screenEl.querySelector('#boss-chest-btn');
      if (img) img.src = './assets/img/treasure-open.png';
      btn?.classList.add('opened');
      if (hint) hint.textContent = '+5 🪙 فتحت كنز الوحش! 🎉';
      addCoins(5);
      onStatsChanged?.();
      playCoin();
      speakArabic('برافو! فتحت صندوق الكنز وكسبت عملات دهبية!');
    });

    screenEl.querySelector('#boss-cert-btn')?.addEventListener('click', () => {
      playClick();
      onOpenCertificate?.({
        stageTitleAr: `هزيمة وحش الأرقام (${gradeLabelAr})`,
        stars: 3,
        isBoss: true
      });
    });

    screenEl.querySelector('#boss-replay-btn')?.addEventListener('click', () => {
      playClick();
      open({ gradeId, gradeLabelAr });
    });

    screenEl.querySelector('#boss-home-btn')?.addEventListener('click', () => {
      playClick();
      close();
      onExit?.();
    });
  }

  function open({ gradeId: nextGradeId = 'grade-1', gradeLabelAr: nextLabel = 'أولى ابتدائي' } = {}) {
    clearTimer();
    stopSpeech();
    active = true;
    gradeId = nextGradeId;
    gradeLabelAr = nextLabel;
    deck = buildDuelDeck({ gradeId, topic: 'mixed', count: 8 });
    qIdx = 0;
    bossHp = MAX_HP;
    locked = false;
    chestOpened = false;
    renderBattle({ speakIntro: true });
  }

  function close() {
    clearTimer();
    stopSpeech();
    active = false;
  }

  function isActive() {
    return active;
  }

  return { open, close, isActive };
}
