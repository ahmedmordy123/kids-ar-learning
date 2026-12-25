import QRCode from 'qrcode';
import { buildDuelDeck } from './duelDeck.js';
import { createDuelRoom, joinDuelRoom } from './peerSync.js';
import { unlockAudio, playClick, playBlaster, playCorrect, playCombo, playWrong, playVictory, playCoin } from '../audio/sfx.js';
import { speakArabic, stopSpeech } from '../audio/voice.js';
import { addCoins } from '../state/store.js';

const MAX_SHIELDS = 5;
const TOTAL_ROUNDS = 10;

const POWER_UPS = [
  { id: 'freeze', icon: '❄️', label: 'تجميد 3ث' },
  { id: 'double', icon: '🔥', label: 'ضربة ×2' },
  { id: 'heal', icon: '💚', label: '+درع' }
];

function renderShields(n) {
  const safe = Math.max(0, Math.min(MAX_SHIELDS, n));
  return '🛡️'.repeat(safe) + '♡'.repeat(MAX_SHIELDS - safe);
}

/**
 * Standalone 2-Player Battle Arena ("ساحة التحدي ⚔️"):
 * - Mode A: Same-Phone Split Screen (instant offline battle for siblings)
 * - Mode B: Two-Phone Real-Time AR Balloon Duel via PeerJS (4-digit code + QR)
 */
export function createDuelArena(screenEl, { onExit, onStartArDuel, onSpawnArTargets, onFireArAt, onPopArTarget, onWobbleArTarget, onStopArDuel, onRecenterAr, onCoinsChanged } = {}) {
  let mode = 'split'; // 'split' | 'online'
  let onlineSubTab = 'host'; // 'host' | 'join'
  let selectedGrade = 'grade-1';
  let selectedTopic = 'mixed';
  let rotateP2 = true;

  let activeRoom = null;
  let role = null; // 'host' | 'guest'
  let roomCode = '';
  let roomQrUrl = '';
  let connectionStatus = '';

  let phase = 'lobby'; // 'lobby' | 'split' | 'ar' | 'winner'
  let deck = [];
  let roundIdx = 0;
  let roundLocked = false;
  let roundAdvanceTimer = null;

  // Player states (split uses p1 & p2; online uses local=me, remote=rival)
  const p = {
    1: { shields: MAX_SHIELDS, score: 0, streak: 0, lockedUntil: 0, frozenUntil: 0, doubleNext: false },
    2: { shields: MAX_SHIELDS, score: 0, streak: 0, lockedUntil: 0, frozenUntil: 0, doubleNext: false }
  };

  let freezeTimer = null;
  let localOnlineFreezeUntil = 0;
  let onlinePendingJoinCode = '';
  let lastArQuestion = null;

  function clearTimers() {
    clearTimeout(roundAdvanceTimer);
    clearTimeout(freezeTimer);
    roundAdvanceTimer = null;
    freezeTimer = null;
  }

  function destroyRoom() {
    if (activeRoom) {
      activeRoom.destroy();
      activeRoom = null;
    }
    role = null;
    roomCode = '';
    roomQrUrl = '';
    connectionStatus = '';
  }

  function resetPlayers() {
    [1, 2].forEach((id) => {
      p[id].shields = MAX_SHIELDS;
      p[id].score = 0;
      p[id].streak = 0;
      p[id].lockedUntil = 0;
      p[id].frozenUntil = 0;
      p[id].doubleNext = false;
    });
    localOnlineFreezeUntil = 0;
  }

  function renderLobby() {
    phase = 'lobby';
    clearTimers();
    onStopArDuel?.();

    screenEl.innerHTML = `
      <div class="duel-lobby">
        <div class="duel-lobby-top">
          <button type="button" class="hud-btn" id="duel-exit-btn" aria-label="رجوع للرئيسية">🏠</button>
          <div class="duel-lobby-title">⚔️ ساحة التحدي</div>
          <span class="duel-lobby-spacer"></span>
        </div>

        <p class="duel-lobby-sub">حرب النجوم بالمذاكرة — دمر دروع منافسك بالإجابات الصح والأسرع!</p>

        <div class="duel-mode-tabs" role="tablist">
          <button type="button" class="duel-tab${mode === 'split' ? ' active' : ''}" id="duel-tab-split">
            📱 موبايل واحد (إخوات)
          </button>
          <button type="button" class="duel-tab${mode === 'online' ? ' active' : ''}" id="duel-tab-online">
            📲📲 موبايلين (AR)
          </button>
        </div>

        <div class="duel-config-card">
          <div class="duel-config-row">
            <label for="duel-grade-select">الصف الدراسي:</label>
            <select id="duel-grade-select" class="duel-select">
              <option value="grade-1"${selectedGrade === 'grade-1' ? ' selected' : ''}>الصف الأول الابتدائي</option>
              <option value="grade-2"${selectedGrade === 'grade-2' ? ' selected' : ''}>الصف الثاني الابتدائي</option>
              <option value="grade-3"${selectedGrade === 'grade-3' ? ' selected' : ''}>الصف الثالث الابتدائي</option>
            </select>
          </div>
          <div class="duel-config-row">
            <label for="duel-topic-select">المادة:</label>
            <select id="duel-topic-select" class="duel-select">
              <option value="mixed"${selectedTopic === 'mixed' ? ' selected' : ''}>كوكتيل (كل المواد) 🎲</option>
              <option value="math"${selectedTopic === 'math' ? ' selected' : ''}>حساب وأرقام 🔢</option>
              <option value="arabic"${selectedTopic === 'arabic' ? ' selected' : ''}>عربي وحروف 🔤</option>
              <option value="english"${selectedTopic === 'english' ? ' selected' : ''}>إنجليزي 🍎</option>
              <option value="science"${selectedTopic === 'science' ? ' selected' : ''}>علوم وفضاء 🪐</option>
            </select>
          </div>
        </div>

        ${
          mode === 'split'
            ? `
          <div class="duel-action-card">
            <div class="duel-split-preview">
              <span>👧 اللاعب 2 (فوق)</span>
              <strong>VS</strong>
              <span>👦 اللاعب 1 (تحت)</span>
            </div>
            <label class="toggle-row duel-rotate-row">
              <span>🔄 لف شاشة اللاعب 2 (وش لوش)</span>
              <input type="checkbox" id="duel-rotate-toggle" ${rotateP2 ? 'checked' : ''} />
            </label>
            <button type="button" class="chunky-btn btn-mint" id="duel-start-split-btn">
              ابدأ المعركة الآن ⚔️
            </button>
          </div>
        `
            : `
          <div class="duel-action-card">
            <div class="duel-online-tabs">
              <button type="button" class="duel-subtab${onlineSubTab === 'host' ? ' active' : ''}" id="duel-sub-host">إنشاء غرفة</button>
              <button type="button" class="duel-subtab${onlineSubTab === 'join' ? ' active' : ''}" id="duel-sub-join">انضمام بكود</button>
            </div>

            ${
              onlineSubTab === 'host'
                ? `
              <button type="button" class="chunky-btn btn-yellow" id="duel-host-btn">
                ${roomCode ? '🔄 غرفة جديدة' : 'إنشاء غرفة ⚔️'}
              </button>
              ${
                roomCode
                  ? `
                <div class="duel-room-box">
                  <div class="duel-code-label">كود الغرفة (اديه لصاحبك):</div>
                  <div class="duel-room-code" dir="ltr">${roomCode}</div>
                  ${roomQrUrl ? `<img class="duel-qr-img" src="${roomQrUrl}" alt="QR Code" />` : ''}
                  <button type="button" class="mini-chunky btn-purple" id="duel-copy-link-btn">📋 نسخ لينك الدعوة</button>
                  <p class="duel-conn-status">${connectionStatus || 'في انتظار انضمام اللاعب التاني...'}</p>
                </div>
              `
                  : `<p class="duel-conn-status">${connectionStatus || 'أنشئ غرفة وشارك الكود أو الـ QR مع الموبايل التاني!'}</p>`
              }
            `
                : `
              <div class="duel-join-box">
                <input
                  type="text"
                  inputmode="numeric"
                  maxlength="4"
                  id="duel-join-code"
                  class="duel-code-input"
                  dir="ltr"
                  placeholder="1234"
                  value="${onlinePendingJoinCode}"
                />
                <button type="button" class="chunky-btn btn-mint" id="duel-join-btn">انضم للتحدي ⚡</button>
                <p class="duel-conn-status">${connectionStatus || 'اكتب الكود المكون من 4 أرقام للانضمام.'}</p>
              </div>
            `
            }
          </div>
        `
        }
      </div>
    `;

    screenEl.querySelector('#duel-exit-btn')?.addEventListener('click', () => {
      playClick();
      destroyRoom();
      onExit?.();
    });

    screenEl.querySelector('#duel-tab-split')?.addEventListener('click', () => {
      playClick();
      destroyRoom();
      mode = 'split';
      renderLobby();
    });

    screenEl.querySelector('#duel-tab-online')?.addEventListener('click', () => {
      playClick();
      mode = 'online';
      renderLobby();
    });

    screenEl.querySelector('#duel-grade-select')?.addEventListener('change', (e) => {
      selectedGrade = e.target.value;
    });

    screenEl.querySelector('#duel-topic-select')?.addEventListener('change', (e) => {
      selectedTopic = e.target.value;
    });

    screenEl.querySelector('#duel-rotate-toggle')?.addEventListener('change', (e) => {
      rotateP2 = e.target.checked;
    });

    screenEl.querySelector('#duel-start-split-btn')?.addEventListener('click', () => {
      unlockAudio();
      playClick();
      startSplitDuel();
    });

    screenEl.querySelector('#duel-sub-host')?.addEventListener('click', () => {
      playClick();
      onlineSubTab = 'host';
      renderLobby();
    });

    screenEl.querySelector('#duel-sub-join')?.addEventListener('click', () => {
      playClick();
      onlineSubTab = 'join';
      renderLobby();
    });

    screenEl.querySelector('#duel-host-btn')?.addEventListener('click', handleHostRoom);
    screenEl.querySelector('#duel-join-btn')?.addEventListener('click', handleJoinRoom);
    screenEl.querySelector('#duel-copy-link-btn')?.addEventListener('click', async () => {
      const link = `${location.origin}${location.pathname}?duel=${roomCode}`;
      try {
        await navigator.clipboard.writeText(link);
        connectionStatus = 'تم نسخ لينك الدعوة! ابعته على واتساب ✅';
      } catch {
        connectionStatus = link;
      }
      renderLobby();
    });
  }

  // ===== MODE A: SAME-PHONE SPLIT SCREEN =====
  function startSplitDuel() {
    phase = 'split';
    resetPlayers();
    deck = buildDuelDeck({ gradeId: selectedGrade, topic: selectedTopic, count: TOTAL_ROUNDS });
    roundIdx = 0;
    roundLocked = false;
    speakArabic('أهلًا بيكم في ساحة التحدي! مين أسرع بطل؟');
    renderSplitArena();
  }

  function buildPlayerHalfHtml(playerId, q) {
    const me = p[playerId];
    const rival = p[playerId === 1 ? 2 : 1];
    const isP2 = playerId === 2;
    const now = Date.now();
    const isFrozen = now < me.frozenUntil;
    const isLocked = now < me.lockedUntil;
    const powerReady = me.streak >= 3;

    return `
      <div class="player-half player-${playerId}${isP2 && rotateP2 ? ' rotated' : ''}${isFrozen ? ' is-frozen' : ''}" data-player="${playerId}">
        <div class="split-status-row">
          <div class="split-player-tag">${isP2 ? '👧 لاعب 2' : '👦 لاعب 1'}</div>
          <div class="split-shields" id="shields-p${playerId}" dir="ltr">${renderShields(me.shields)}</div>
          <div class="split-score" dir="ltr">⭐ ${me.score}${me.streak >= 2 ? ` 🔥×${me.streak}` : ''}</div>
        </div>

        <div class="split-question-box">
          ${q.visual ? `<div class="split-visual" dir="ltr">${q.visual}</div>` : ''}
          <div class="split-prompt">${q.promptAr}</div>
        </div>

        ${
          powerReady
            ? `
          <div class="split-power-row">
            ${POWER_UPS.map(
              (pw) => `<button type="button" class="power-chip" data-power="${pw.id}" data-player="${playerId}">${pw.icon} ${pw.label}</button>`
            ).join('')}
          </div>
        `
            : me.doubleNext
              ? `<div class="power-active-pill">🔥 ضربة مضاعفة جاهزة!</div>`
              : ''
        }

        <div class="split-options-grid">
          ${q.options
            .map(
              (opt) => `
            <button
              type="button"
              class="duel-opt-btn${isLocked || isFrozen ? ' disabled-btn' : ''}"
              data-player="${playerId}"
              data-correct="${opt.isCorrect}"
            >
              ${opt.label}
            </button>
          `
            )
            .join('')}
        </div>

        ${isFrozen ? `<div class="split-freeze-banner">❄️ متجمّد!</div>` : ''}
        ${isLocked && !isFrozen ? `<div class="split-lock-banner">استنى ثانية...</div>` : ''}
        <div class="split-hit-flash" id="hit-flash-p${playerId}"></div>
        <span class="hidden" data-rival-shields="${rival.shields}"></span>
      </div>
    `;
  }

  function renderSplitArena() {
    const q = deck[roundIdx];
    if (!q) {
      finishDuel(p[1].shields >= p[2].shields ? 1 : 2, 'split');
      return;
    }

    screenEl.innerHTML = `
      <div class="split-arena">
        ${buildPlayerHalfHtml(2, q)}
        <div class="split-center-bar">
          <button type="button" class="split-mini-btn" id="split-exit-btn">🏠</button>
          <span class="split-round-pill" dir="ltr">جولة ${roundIdx + 1} / ${deck.length}</span>
          <button type="button" class="split-mini-btn" id="split-flip-btn" title="قلب اتجاه لاعب 2">🔄</button>
        </div>
        ${buildPlayerHalfHtml(1, q)}
      </div>
    `;

    screenEl.querySelector('#split-exit-btn')?.addEventListener('click', () => {
      playClick();
      clearTimers();
      renderLobby();
    });

    screenEl.querySelector('#split-flip-btn')?.addEventListener('click', () => {
      playClick();
      rotateP2 = !rotateP2;
      renderSplitArena();
    });

    screenEl.querySelectorAll('.power-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = Number(btn.dataset.player);
        const rivalId = pid === 1 ? 2 : 1;
        const power = btn.dataset.power;
        activateSplitPower(pid, rivalId, power);
      });
    });

    screenEl.querySelectorAll('.duel-opt-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (roundLocked) return;
        const pid = Number(btn.dataset.player);
        const isCorrect = btn.dataset.correct === 'true';
        handleSplitAnswer(pid, isCorrect, btn);
      });
    });
  }

  function activateSplitPower(pid, rivalId, power) {
    if (p[pid].streak < 3) return;
    p[pid].streak = 0;

    if (power === 'freeze') {
      p[rivalId].frozenUntil = Date.now() + 3000;
      playCombo(3);
      speakArabic('تجميد! جمّدت المنافس تلات ثواني!');
      setTimeout(() => {
        if (phase === 'split') renderSplitArena();
      }, 3050);
    } else if (power === 'double') {
      p[pid].doubleNext = true;
      playCombo(3);
    } else if (power === 'heal') {
      p[pid].shields = Math.min(MAX_SHIELDS, p[pid].shields + 1);
      playCoin();
    }
    renderSplitArena();
  }

  function handleSplitAnswer(pid, isCorrect, btnEl) {
    const me = p[pid];
    const rivalId = pid === 1 ? 2 : 1;
    const rival = p[rivalId];
    const now = Date.now();
    if (now < me.lockedUntil || now < me.frozenUntil) return;

    unlockAudio();
    if (isCorrect) {
      roundLocked = true;
      const dmg = me.doubleNext ? 2 : 1;
      me.doubleNext = false;
      me.score += dmg * 10;
      me.streak += 1;
      rival.streak = 0;
      rival.shields = Math.max(0, rival.shields - dmg);

      btnEl.classList.add('is-right');
      const flash = screenEl.querySelector(`#hit-flash-p${rivalId}`);
      flash?.classList.add('active');
      const rivalShieldEl = screenEl.querySelector(`#shields-p${rivalId}`);
      if (rivalShieldEl) rivalShieldEl.textContent = renderShields(rival.shields);

      playBlaster();
      playCorrect();
      speakArabic('ضربة جامدة! كسرت درع المنافس!');

      clearTimeout(roundAdvanceTimer);
      roundAdvanceTimer = setTimeout(() => {
        if (rival.shields <= 0) {
          finishDuel(pid, 'split');
          return;
        }
        roundIdx += 1;
        roundLocked = false;
        if (roundIdx >= deck.length) {
          const winnerId = p[1].shields > p[2].shields ? 1 : p[2].shields > p[1].shields ? 2 : p[1].score >= p[2].score ? 1 : 2;
          finishDuel(winnerId, 'split');
        } else {
          renderSplitArena();
        }
      }, 850);
    } else {
      me.streak = 0;
      me.lockedUntil = now + 1100;
      btnEl.classList.add('is-wrong');
      playWrong();
      setTimeout(() => {
        if (phase === 'split' && !roundLocked) renderSplitArena();
      }, 1150);
    }
  }

  // ===== MODE B: TWO-PHONE ONLINE AR DUEL =====
  async function handleHostRoom() {
    unlockAudio();
    playClick();
    destroyRoom();
    role = 'host';
    connectionStatus = 'جاري إنشاء غرفة...';
    renderLobby();

    activeRoom = await createDuelRoom({
      onReady: async (code) => {
        roomCode = code;
        const inviteUrl = `${location.origin}${location.pathname}?duel=${code}`;
        try {
          roomQrUrl = await QRCode.toDataURL(inviteUrl, { width: 180, margin: 1 });
        } catch {
          roomQrUrl = '';
        }
        connectionStatus = 'في انتظار انضمام اللاعب التاني...';
        renderLobby();
      },
      onConnected: () => {
        connectionStatus = 'تم الاتصال! بدء المعركة... ⚡';
        startOnlineDuelAsHost();
      },
      onMessage: handleOnlineMessage,
      onDisconnected: () => {
        if (phase === 'ar') {
          connectionStatus = 'المنافس خرج من الغرفة.';
          renderLobby();
        }
      },
      onError: (msg) => {
        connectionStatus = msg;
        renderLobby();
      }
    });
  }

  async function handleJoinRoom() {
    unlockAudio();
    playClick();
    const input = screenEl.querySelector('#duel-join-code');
    const code = (input?.value || onlinePendingJoinCode).replace(/\D/g, '').slice(0, 4);
    onlinePendingJoinCode = code;
    if (code.length !== 4) {
      connectionStatus = 'اكتب كود مكوّن من 4 أرقام الأول!';
      renderLobby();
      return;
    }

    destroyRoom();
    role = 'guest';
    connectionStatus = `جاري الاتصال بالغرفة ${code}...`;
    renderLobby();

    activeRoom = await joinDuelRoom(code, {
      onConnected: () => {
        connectionStatus = 'اتصلنا! في انتظار بدء السؤال...';
        renderLobby();
      },
      onMessage: handleOnlineMessage,
      onDisconnected: () => {
        if (phase === 'ar') {
          connectionStatus = 'انقطع الاتصال بالمضيف.';
          renderLobby();
        }
      },
      onError: (msg) => {
        connectionStatus = msg;
        renderLobby();
      }
    });
  }

  function startOnlineDuelAsHost() {
    resetPlayers();
    deck = buildDuelDeck({ gradeId: selectedGrade, topic: selectedTopic, count: TOTAL_ROUNDS });
    roundIdx = 0;
    roundLocked = false;
    phase = 'ar';
    onStartArDuel?.();
    activeRoom?.send({ type: 'start', total: deck.length });
    sendCurrentRound();
  }

  function sendCurrentRound() {
    const q = deck[roundIdx];
    if (!q) {
      const winnerId = p[1].shields >= p[2].shields ? 1 : 2;
      activeRoom?.send({ type: 'end', winner: winnerId, p1Shields: p[1].shields, p2Shields: p[2].shields });
      finishDuel(winnerId, 'online');
      return;
    }
    roundLocked = false;
    activeRoom?.send({
      type: 'round',
      roundIdx,
      total: deck.length,
      question: q,
      p1Shields: p[1].shields,
      p2Shields: p[2].shields
    });
    showOnlineRound(q, roundIdx, deck.length);
  }

  function handleOnlineMessage(msg) {
    if (!msg || typeof msg !== 'object') return;

    if (msg.type === 'start' && role === 'guest') {
      resetPlayers();
      phase = 'ar';
      onStartArDuel?.();
      speakArabic('أهلًا بيكم في ساحة التحدي! مين أسرع بطل؟');
    } else if (msg.type === 'round' && role === 'guest') {
      p[1].shields = msg.p1Shields;
      p[2].shields = msg.p2Shields;
      roundIdx = msg.roundIdx;
      roundLocked = false;
      showOnlineRound(msg.question, msg.roundIdx, msg.total);
    } else if (msg.type === 'hit' && role === 'host') {
      if (roundLocked) return;
      resolveOnlineHit(2, msg.dmg || 1);
    } else if (msg.type === 'state') {
      const myId = role === 'host' ? 1 : 2;
      p[1].shields = msg.p1Shields;
      p[2].shields = msg.p2Shields;
      if (msg.attacker === myId) {
        playCorrect();
        speakArabic('ضربة جامدة! كسرت درع المنافس!');
      } else {
        playWrong();
        speakArabic('خلي بالك! المنافس ضرب درعك!');
      }
      renderOnlineHud(lastArQuestion, roundIdx, deck.length || TOTAL_ROUNDS);
    } else if (msg.type === 'power') {
      if (msg.power === 'freeze') {
        localOnlineFreezeUntil = Date.now() + 3000;
        triggerFreezeOverlay();
      } else if (msg.power === 'heal') {
        const attacker = msg.from;
        p[attacker].shields = Math.min(MAX_SHIELDS, p[attacker].shields + 1);
        renderOnlineHud(lastArQuestion, roundIdx, deck.length || TOTAL_ROUNDS);
      }
    } else if (msg.type === 'end') {
      p[1].shields = msg.p1Shields;
      p[2].shields = msg.p2Shields;
      finishDuel(msg.winner, 'online');
    }
  }

  function resolveOnlineHit(attackerId, dmg) {
    roundLocked = true;
    const victimId = attackerId === 1 ? 2 : 1;
    p[victimId].shields = Math.max(0, p[victimId].shields - dmg);
    activeRoom?.send({
      type: 'state',
      attacker: attackerId,
      p1Shields: p[1].shields,
      p2Shields: p[2].shields
    });
    if (attackerId === 1) {
      playCorrect();
      speakArabic('ضربة جامدة! كسرت درع المنافس!');
    } else {
      playWrong();
      speakArabic('خلي بالك! المنافس ضرب درعك!');
    }
    renderOnlineHud(lastArQuestion, roundIdx, deck.length);

    clearTimeout(roundAdvanceTimer);
    roundAdvanceTimer = setTimeout(() => {
      if (p[victimId].shields <= 0) {
        activeRoom?.send({ type: 'end', winner: attackerId, p1Shields: p[1].shields, p2Shields: p[2].shields });
        finishDuel(attackerId, 'online');
        return;
      }
      roundIdx += 1;
      if (roundIdx >= deck.length) {
        const winnerId = p[1].shields >= p[2].shields ? 1 : 2;
        activeRoom?.send({ type: 'end', winner: winnerId, p1Shields: p[1].shields, p2Shields: p[2].shields });
        finishDuel(winnerId, 'online');
      } else {
        sendCurrentRound();
      }
    }, 950);
  }

  function triggerFreezeOverlay() {
    playWrong();
    const overlay = screenEl.querySelector('#freeze-overlay');
    overlay?.classList.remove('hidden');
    clearTimeout(freezeTimer);
    freezeTimer = setTimeout(() => {
      overlay?.classList.add('hidden');
    }, 3000);
  }

  function showOnlineRound(q, idx, total) {
    lastArQuestion = q;
    renderOnlineHud(q, idx, total);
    onSpawnArTargets?.(q.options);
    speakArabic(q.spokenAr);
  }

  function renderOnlineHud(q, idx, total) {
    if (!q) return;
    const myId = role === 'host' ? 1 : 2;
    const rivalId = myId === 1 ? 2 : 1;
    const me = p[myId];
    const rival = p[rivalId];

    screenEl.innerHTML = `
      <div class="duel-ar-hud">
        <div class="duel-vs-bar">
          <button type="button" class="hud-btn" id="ar-duel-exit-btn">🏠</button>
          <div class="vs-shields-group">
            <span class="vs-label">أنت</span>
            <span dir="ltr">${renderShields(me.shields)}</span>
          </div>
          <div class="vs-round-chip" dir="ltr">${idx + 1}/${total}</div>
          <div class="vs-shields-group rival">
            <span class="vs-label">المنافس</span>
            <span dir="ltr">${renderShields(rival.shields)}</span>
          </div>
          <button type="button" class="hud-btn" id="ar-duel-recenter-btn">🎯</button>
        </div>

        <div class="question-banner duel-ar-banner">
          <div class="question-visual" dir="ltr">${q.visual || ''}</div>
          <p class="question-prompt">${q.promptAr}</p>
          ${
            me.streak >= 3
              ? `<div class="split-power-row">
                  <button type="button" class="power-chip" data-ar-power="freeze">❄️ تجميد المنافس</button>
                  <button type="button" class="power-chip" data-ar-power="heal">💚 +درع</button>
                </div>`
              : ''
          }
        </div>

        <div id="freeze-overlay" class="freeze-overlay${Date.now() < localOnlineFreezeUntil ? '' : ' hidden'}">
          <span>❄️ متجمّد! انتظر ثواني...</span>
        </div>
      </div>
    `;

    screenEl.querySelector('#ar-duel-exit-btn')?.addEventListener('click', () => {
      playClick();
      destroyRoom();
      onStopArDuel?.();
      renderLobby();
    });

    screenEl.querySelector('#ar-duel-recenter-btn')?.addEventListener('click', () => {
      playClick();
      onRecenterAr?.();
      if (lastArQuestion) onSpawnArTargets?.(lastArQuestion.options);
    });

    screenEl.querySelectorAll('[data-ar-power]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const power = btn.dataset.arPower;
        me.streak = 0;
        if (power === 'freeze') {
          activeRoom?.send({ type: 'power', power: 'freeze', from: myId });
          speakArabic('تجميد! جمّدت المنافس تلات ثواني!');
        } else if (power === 'heal') {
          me.shields = Math.min(MAX_SHIELDS, me.shields + 1);
          activeRoom?.send({ type: 'power', power: 'heal', from: myId });
          playCoin();
        }
        renderOnlineHud(lastArQuestion, roundIdx, total);
      });
    });
  }

  function handleArTargetTap(target) {
    if (phase !== 'ar' || roundLocked || !target || target.popped) return;
    if (Date.now() < localOnlineFreezeUntil) return;

    const myId = role === 'host' ? 1 : 2;
    if (target.option.isCorrect) {
      p[myId].streak += 1;
      playBlaster();
      onFireArAt?.(target, () => onPopArTarget?.(target));
      if (role === 'host') {
        resolveOnlineHit(1, 1);
      } else {
        roundLocked = true;
        activeRoom?.send({ type: 'hit', dmg: 1 });
      }
    } else {
      p[myId].streak = 0;
      playBlaster();
      onFireArAt?.(target, () => {
        onWobbleArTarget?.(target);
        playWrong();
      });
    }
  }

  function finishDuel(winnerId, finishedMode) {
    phase = 'winner';
    clearTimers();
    onStopArDuel?.();
    const reward = 15;
    addCoins(reward);
    onCoinsChanged?.();
    playVictory();

    const winnerLabel =
      finishedMode === 'split'
        ? winnerId === 1
          ? '👦 اللاعب الأول هو البطل!'
          : '👧 اللاعب التاني هو البطل!'
        : winnerId === (role === 'host' ? 1 : 2)
          ? '🏆 إنت البطل! كسبت المعركة!'
          : '💪 جولة جامدة! المنافس كسب المرة دي!';

    speakArabic(winnerId === 1 ? 'اللاعب الأول هو البطل! ألف مبروك!' : 'اللاعب التاني هو البطل! ألف مبروك!');

    screenEl.innerHTML = `
      <div class="duel-winner-wrap">
        <div class="victory-card">
          <div class="trophy-wrap">🏆</div>
          <h2 class="victory-title">${winnerLabel}</h2>
          <div class="victory-coins-badge"><bdi dir="ltr">+${reward} 🪙</bdi> مكافأة التحدي!</div>
          <p class="victory-summary" dir="ltr">
            P1: ${renderShields(p[1].shields)} &nbsp; • &nbsp; P2: ${renderShields(p[2].shields)}
          </p>
          <div class="victory-actions">
            ${
              finishedMode === 'split'
                ? `<button type="button" class="chunky-btn btn-mint" id="duel-rematch-btn">جولة تانية 🔄</button>`
                : ''
            }
            <button type="button" class="chunky-btn btn-yellow" id="duel-back-lobby-btn">ساحة التحدي ⚔️</button>
            <button type="button" class="chunky-btn btn-purple" id="duel-winner-home-btn">القائمة الرئيسية 🏠</button>
          </div>
        </div>
      </div>
    `;

    screenEl.querySelector('#duel-rematch-btn')?.addEventListener('click', () => {
      playClick();
      startSplitDuel();
    });
    screenEl.querySelector('#duel-back-lobby-btn')?.addEventListener('click', () => {
      playClick();
      destroyRoom();
      renderLobby();
    });
    screenEl.querySelector('#duel-winner-home-btn')?.addEventListener('click', () => {
      playClick();
      destroyRoom();
      onExit?.();
    });
  }

  return {
    open({ joinCode = '' } = {}) {
      if (joinCode && /^\d{4}$/.test(joinCode)) {
        mode = 'online';
        onlineSubTab = 'join';
        onlinePendingJoinCode = joinCode;
      }
      renderLobby();
    },
    close() {
      clearTimers();
      destroyRoom();
      onStopArDuel?.();
      stopSpeech();
      phase = 'lobby';
    },
    handleArTargetTap,
    isInArDuel: () => phase === 'ar'
  };
}
