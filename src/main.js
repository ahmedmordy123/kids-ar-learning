import { CURRICULUM_GRADES, MAGIC_FLASHCARDS, pickStageQuestions } from './curriculum/index.js';
import {
  getState,
  getActiveProfile,
  getStageStars,
  getTotalStars,
  getCoins,
  addCoins,
  awardAnswer,
  recordStageCompletion,
  getDailyQuestStatus,
  claimDailyQuestReward,
  getWeeklyLeaderboardMeta,
  updateSettings
} from './state/store.js';
import { syncWeeklyScore } from './state/cloudLeaderboard.js';
import {
  initTelemetry,
  trackPlayerMeta,
  trackStagePlay,
  trackAnswer,
  trackSpecialEvent,
  stopTelemetry
} from './state/telemetry.js';
import {
  unlockAudio,
  playClick,
  playBlaster,
  playCorrect,
  playCombo,
  playWrong,
  playCoin,
  playMagicCard,
  playVictory,
  setMuted,
  isMuted
} from './audio/sfx.js';
import { startBgm, stopBgm, setBgmEnabled, isBgmEnabled } from './audio/bgm.js';
import { speakArabic, speakEnglish, speakSequence, stopSpeech, getRandomPraiseAr, getRandomRetryAr } from './audio/voice.js';
import { startCamera, flipCamera, stopCamera } from './ar/cameraFeed.js';
import { createOrientationController } from './ar/orientationController.js';
import { createSceneManager } from './ar/sceneManager.js';
import { createHandTracker } from './ar/handTracker.js';
import { createFlashcardScanner } from './ar/flashcardScanner.js';
import { createMascotWidget } from './ui/mascot.js';
import { createShopModal } from './ui/shopModal.js';
import { createFlashcardsModal } from './ui/flashcardsModal.js';
import { createParentModal } from './ui/parentModal.js';
import { createProfileModal } from './ui/profileModal.js';
import { createCertificateModal } from './ui/certificateModal.js';
import { createLeaderboardModal } from './ui/leaderboardModal.js';
import { createDuelArena } from './duel/duelArena.js';
import { createBossBattle } from './boss/bossBattle.js';
import { iconSvg, hydrateIcons, stageIconSvg, renderStarsSvg } from './ui/icons.js';

const DOM = {
  cameraVideo: document.getElementById('ar-camera'),
  demoBackdrop: document.getElementById('demo-backdrop'),
  threeContainer: document.getElementById('three-container'),

  handCursor: document.getElementById('hand-cursor'),
  handRingFill: document.getElementById('hand-ring-fill'),

  homeScreen: document.getElementById('home-screen'),
  hudScreen: document.getElementById('hud-screen'),
  flashcardScreen: document.getElementById('flashcard-screen'),
  victoryScreen: document.getElementById('victory-screen'),
  duelScreen: document.getElementById('duel-screen'),
  bossScreen: document.getElementById('boss-screen'),

  totalCoinsCount: document.getElementById('total-coins-count'),
  totalStarsCount: document.getElementById('total-stars-count'),
  openProfileBtn: document.getElementById('open-profile-btn'),
  activeProfileAvatar: document.getElementById('active-profile-avatar'),
  activeProfileName: document.getElementById('active-profile-name'),
  homeStreakCount: document.getElementById('home-streak-count'),
  homeMascot: document.getElementById('home-mascot'),
  openShopBtn: document.getElementById('open-shop-btn'),
  openLeaderboardBtn: document.getElementById('open-leaderboard-btn'),
  openParentBtn: document.getElementById('open-parent-btn'),
  openBossBtn: document.getElementById('open-boss-btn'),
  openDuelBtn: document.getElementById('open-duel-btn'),
  dailyQuestTitle: document.getElementById('daily-quest-title'),
  dailyQuestFill: document.getElementById('daily-quest-fill'),
  dailyQuestProgress: document.getElementById('daily-quest-progress'),
  dailyQuestClaimBtn: document.getElementById('daily-quest-claim-btn'),
  heroQuickPlayBtn: document.getElementById('hero-quick-play-btn'),
  heroQuickPlaySub: document.getElementById('hero-quick-play-sub'),
  homeMusicBtn: document.getElementById('home-music-btn'),
  homeMuteBtn: document.getElementById('home-mute-btn'),

  modeArBtn: document.getElementById('mode-ar-btn'),
  modeDemoBtn: document.getElementById('mode-demo-btn'),
  openFlashcardScannerBtn: document.getElementById('open-flashcard-scanner-btn'),
  openPrintCardsBtn: document.getElementById('open-print-cards-btn'),
  gradeTabs: document.getElementById('grade-tabs'),
  activeGradeTitle: document.getElementById('active-grade-title'),
  stagesGrid: document.getElementById('stages-grid'),

  hudHomeBtn: document.getElementById('hud-home-btn'),
  hudProgressText: document.getElementById('hud-progress-text'),
  hudComboBadge: document.getElementById('hud-combo-badge'),
  hudTimerPill: document.getElementById('hud-timer-pill'),
  hudHandBtn: document.getElementById('hud-hand-btn'),
  hudFlipBtn: document.getElementById('hud-flip-btn'),
  hudRecenterBtn: document.getElementById('hud-recenter-btn'),
  hudCameraBtn: document.getElementById('hud-camera-btn'),
  hudMusicBtn: document.getElementById('hud-music-btn'),
  hudMuteBtn: document.getElementById('hud-mute-btn'),
  cameraNotice: document.getElementById('camera-notice'),

  questionStageBadge: document.getElementById('question-stage-badge'),
  questionStepBadge: document.getElementById('question-step-badge'),
  bossFinaleStrip: document.getElementById('boss-finale-strip'),
  questionVisual: document.getElementById('question-visual'),
  questionPrompt: document.getElementById('question-prompt'),
  visualHintBox: document.getElementById('visual-hint-box'),
  listenBtn: document.getElementById('listen-btn'),

  reticle: document.getElementById('reticle'),
  guideLeft: document.getElementById('guide-left'),
  guideRight: document.getElementById('guide-right'),
  feedbackToast: document.getElementById('feedback-toast'),
  hudMascot: document.getElementById('hud-mascot'),

  fcHomeBtn: document.getElementById('fc-home-btn'),
  fcPrintBtn: document.getElementById('fc-print-btn'),
  fcDemoCycleBtn: document.getElementById('fc-demo-cycle-btn'),
  fcStatusPill: document.getElementById('fc-status-pill'),
  fcInfoCard: document.getElementById('fc-info-card'),
  fcCardEmoji: document.getElementById('fc-card-emoji'),
  fcCardAr: document.getElementById('fc-card-ar'),
  fcCardEn: document.getElementById('fc-card-en'),
  fcSpeakBtn: document.getElementById('fc-speak-btn'),
  fcCardFact: document.getElementById('fc-card-fact'),
  fcQuizBtn: document.getElementById('fc-quiz-btn'),
  fcQuizBox: document.getElementById('fc-quiz-box'),
  fcQuizPrompt: document.getElementById('fc-quiz-prompt'),
  fcQuizOptions: document.getElementById('fc-quiz-options'),

  victoryStageName: document.getElementById('victory-stage-name'),
  victoryChestBtn: document.getElementById('victory-chest-btn'),
  victoryChestImg: document.getElementById('victory-chest-img'),
  victoryChestHint: document.getElementById('victory-chest-hint'),
  victoryStars: document.getElementById('victory-stars'),
  victoryCoinsBadge: document.getElementById('victory-coins-badge'),
  victorySummary: document.getElementById('victory-summary'),
  victoryNextBtn: document.getElementById('victory-next-btn'),
  victoryCertBtn: document.getElementById('victory-cert-btn'),
  victoryBossBtn: document.getElementById('victory-boss-btn'),
  victoryReplayBtn: document.getElementById('victory-replay-btn'),
  victoryShopBtn: document.getElementById('victory-shop-btn'),
  victoryHomeBtn: document.getElementById('victory-home-btn'),

  shopModal: document.getElementById('shop-modal'),
  flashcardsModal: document.getElementById('flashcards-modal'),
  parentModal: document.getElementById('parent-modal'),
  profileModal: document.getElementById('profile-modal'),
  certModal: document.getElementById('cert-modal'),
  leaderboardModal: document.getElementById('leaderboard-modal')
};

const state = {
  screen: 'home', // 'home' | 'playing' | 'celebrating' | 'victory' | 'flashcards'
  selectedGradeId: CURRICULUM_GRADES[0].id,
  activeStage: null,
  useCameraMode: true,
  handModeOn: false,
  questions: [],
  questionIndex: 0,
  score: 0,
  mistakes: 0,
  streak: 0,
  timerSeconds: 20,
  chestOpened: false,
  lastVictoryStars: 3,
  activeFlashcard: null,
  demoCardIndex: -1
};

let sceneManager = null;
let orientationController = null;
let handTracker = null;
let flashcardScanner = null;
let rafId = null;
let lastFrameTime = 0;
let advanceTimer = null;
let toastTimer = null;
let noticeTimer = null;
let questionTimerId = null;

// Hand dwell tracking
let dwellTargetId = null;
let dwellStartMs = 0;
let lastPinchFireMs = 0;
const DWELL_MS = 850;
const RING_CIRCUMFERENCE = 157;

const homeMascot = createMascotWidget(DOM.homeMascot);
const hudMascot = createMascotWidget(DOM.hudMascot);

const shopModal = createShopModal(DOM.shopModal, {
  onChange: () => {
    syncMascotHats();
    syncHeaderStats();
  }
});

const flashcardsModal = createFlashcardsModal(DOM.flashcardsModal, {
  onOpenScanner: () => openFlashcardScanner()
});

const parentModal = createParentModal(DOM.parentModal, {
  onSettingsChange: (settings) => {
    setBgmEnabled(settings.musicOn);
    syncAudioButtons();
  },
  onReset: () => {
    syncMascotHats();
    renderHome();
  },
  onOpenPrintCards: () => flashcardsModal.open()
});

const profileModal = createProfileModal(DOM.profileModal, {
  onChange: () => {
    const prof = getActiveProfile();
    trackPlayerMeta({ playerName: prof.name });
    syncMascotHats();
    syncHeaderStats();
    renderHome();
  }
});

const certificateModal = createCertificateModal(DOM.certModal, {
  onProfileUpdated: () => {
    renderHome();
  }
});

const leaderboardModal = createLeaderboardModal(DOM.leaderboardModal);

const bossBattle = createBossBattle(DOM.bossScreen, {
  onExit: () => goHome(),
  onOpenCertificate: (meta) => certificateModal.open(meta),
  onStatsChanged: () => {
    syncHeaderStats();
    const meta = getWeeklyLeaderboardMeta();
    syncWeeklyScore({ weekKey: meta.weekKey, player: meta.activePlayer });
  }
});

const duelArena = createDuelArena(DOM.duelScreen, {
  onExit: () => {
    goHome();
  },
  onStartArDuel: () => {
    ensureEngine();
    orientationController.start();
    orientationController.recenter();
    startRenderLoop();
    applyCameraMode('environment');
  },
  onSpawnArTargets: (options) => {
    if (!sceneManager) return;
    const baseYaw = orientationController ? orientationController.getForwardYaw() : 0;
    sceneManager.spawnTargets('balloons', options, baseYaw, {
      balloonSkin: getState().equipped.balloon
    });
  },
  onFireArAt: (target, cb) => {
    sceneManager?.fireBlasterAt(target, getState().equipped.blaster, cb);
  },
  onPopArTarget: (target) => sceneManager?.popTarget(target),
  onWobbleArTarget: (target) => sceneManager?.wobbleTarget(target),
  onStopArDuel: () => {
    stopEngineAndTimers();
  },
  onRecenterAr: () => {
    orientationController?.recenter();
  },
  onCoinsChanged: () => {
    syncHeaderStats();
  }
});

function openDuelScreen({ joinCode = '' } = {}) {
  unlockAudio();
  playClick();
  trackSpecialEvent('duel_start');
  stopEngineAndTimers();
  state.screen = 'duel';
  showScreen('duel');
  duelArena.open({ joinCode });
}

function stripEmoji(text) {
  return String(text || '')
    .replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '')
    .trim();
}

function getActiveGrade() {
  return CURRICULUM_GRADES.find((g) => g.id === state.selectedGradeId) || CURRICULUM_GRADES[0];
}

function syncMascotHats() {
  const hat = getState().equipped.hat;
  homeMascot.setHat(hat);
  hudMascot.setHat(hat);
}

function syncHeaderStats() {
  DOM.totalStarsCount.textContent = String(getTotalStars());
  DOM.totalCoinsCount.textContent = String(getCoins());
}

function openBossBattle() {
  unlockAudio();
  playClick();
  if (getState().settings.musicOn && !isMuted()) startBgm();
  stopEngineAndTimers();
  state.screen = 'boss';
  showScreen('boss');
  const grade = getActiveGrade();
  bossBattle.open({
    gradeId: grade.id,
    gradeLabelAr: grade.shortTitleAr || grade.titleAr
  });
}

function showScreen(screenName) {
  DOM.homeScreen.classList.toggle('active', screenName === 'home');
  DOM.hudScreen.classList.toggle('active', screenName === 'hud');
  DOM.flashcardScreen.classList.toggle('active', screenName === 'flashcards');
  DOM.victoryScreen.classList.toggle('active', screenName === 'victory');
  DOM.duelScreen.classList.toggle('active', screenName === 'duel');
  DOM.bossScreen?.classList.toggle('active', screenName === 'boss');
}

function syncAudioButtons() {
  const muted = isMuted();
  const musicOn = isBgmEnabled();
  DOM.homeMuteBtn.innerHTML = iconSvg(muted ? 'soundOff' : 'soundOn');
  DOM.hudMuteBtn.innerHTML = iconSvg(muted ? 'soundOff' : 'soundOn');
  DOM.homeMusicBtn.innerHTML = iconSvg(musicOn ? 'musicOn' : 'musicOff');
  DOM.hudMusicBtn.innerHTML = iconSvg(musicOn ? 'musicOn' : 'musicOff');
  DOM.homeMusicBtn.classList.toggle('off', !musicOn);
  DOM.hudMusicBtn.classList.toggle('off', !musicOn);
  DOM.homeMuteBtn.classList.toggle('off', muted);
  DOM.hudMuteBtn.classList.toggle('off', muted);
  if (muted) stopSpeech();
}

function syncModeButtons() {
  DOM.modeArBtn.classList.toggle('active', state.useCameraMode);
  DOM.modeArBtn.setAttribute('aria-pressed', String(state.useCameraMode));
  DOM.modeDemoBtn.classList.toggle('active', !state.useCameraMode);
  DOM.modeDemoBtn.setAttribute('aria-pressed', String(!state.useCameraMode));
  DOM.hudCameraBtn.innerHTML = iconSvg(state.useCameraMode ? 'camera' : 'screen');
  DOM.hudHandBtn.classList.toggle('active-toggle', state.handModeOn);
}

function showCameraNotice(message, autoHideMs = 4000) {
  clearTimeout(noticeTimer);
  if (!message) {
    DOM.cameraNotice.classList.add('hidden');
    DOM.cameraNotice.textContent = '';
    return;
  }
  DOM.cameraNotice.textContent = message;
  DOM.cameraNotice.classList.remove('hidden');
  if (autoHideMs > 0) {
    noticeTimer = setTimeout(() => {
      DOM.cameraNotice.classList.add('hidden');
    }, autoHideMs);
  }
}

function showToast(message, kind = 'success', durationMs = 1350) {
  clearTimeout(toastTimer);
  DOM.feedbackToast.textContent = message;
  DOM.feedbackToast.className = `feedback-toast ${kind}`;
  toastTimer = setTimeout(() => {
    DOM.feedbackToast.classList.add('hidden');
  }, durationMs);
}

function renderStarsString(stars) {
  return renderStarsSvg(stars, 3, 'star-svg');
}

function getRecommendedStage(grade) {
  return grade.stages.find((s) => getStageStars(s.id) < 3) || grade.stages[0];
}

function renderHome() {
  const grade = getActiveGrade();
  const recommended = getRecommendedStage(grade);
  const profile = getActiveProfile();
  const dailyStatus = getDailyQuestStatus();
  syncHeaderStats();
  syncMascotHats();
  if (DOM.activeProfileAvatar) DOM.activeProfileAvatar.src = profile.avatarSrc;
  if (DOM.activeProfileName) DOM.activeProfileName.textContent = profile.name;
  if (DOM.homeStreakCount) DOM.homeStreakCount.textContent = String(dailyStatus.streakDays);

  if (DOM.dailyQuestTitle) DOM.dailyQuestTitle.textContent = dailyStatus.quest.titleAr;
  const qPct = Math.min(100, Math.round((dailyStatus.quest.progress / Math.max(1, dailyStatus.quest.target)) * 100));
  if (DOM.dailyQuestFill) DOM.dailyQuestFill.style.width = `${qPct}%`;
  if (DOM.dailyQuestProgress) DOM.dailyQuestProgress.textContent = `${dailyStatus.quest.progress} / ${dailyStatus.quest.target}`;
  if (DOM.dailyQuestClaimBtn) {
    if (dailyStatus.quest.claimed) {
      DOM.dailyQuestClaimBtn.disabled = true;
      DOM.dailyQuestClaimBtn.className = 'daily-claim-btn claimed';
      DOM.dailyQuestClaimBtn.textContent = 'تم الاستلام ✅';
    } else if (dailyStatus.quest.completed) {
      DOM.dailyQuestClaimBtn.disabled = false;
      DOM.dailyQuestClaimBtn.className = 'daily-claim-btn ready';
      DOM.dailyQuestClaimBtn.innerHTML = `استلم <bdi dir="ltr">+${dailyStatus.quest.reward} 🪙</bdi>`;
    } else {
      DOM.dailyQuestClaimBtn.disabled = true;
      DOM.dailyQuestClaimBtn.className = 'daily-claim-btn';
      DOM.dailyQuestClaimBtn.innerHTML = `<bdi dir="ltr">+${dailyStatus.quest.reward} 🪙</bdi>`;
    }
  }

  homeMascot.setMood('happy', `أهلًا يا ${profile.name}! اختار صفك واضغط ابدأ`);
  DOM.activeGradeTitle.textContent = `أو اختار مرحلة من ${grade.shortTitleAr || grade.titleAr}`;
  if (DOM.heroQuickPlaySub && recommended) {
    DOM.heroQuickPlaySub.textContent = `هتبدأ بـ: ${recommended.titleAr}`;
  }

  DOM.gradeTabs.innerHTML = '';
  CURRICULUM_GRADES.forEach((g) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `grade-tab${g.id === grade.id ? ' selected' : ''}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', String(g.id === grade.id));
    btn.innerHTML = `<span>${g.shortTitleAr || g.titleAr}</span><span class="grade-tab-sub">${g.badgeAr || ''}</span>`;
    btn.addEventListener('click', () => {
      unlockAudio();
      playClick();
      state.selectedGradeId = g.id;
      renderHome();
    });
    DOM.gradeTabs.appendChild(btn);
  });

  DOM.stagesGrid.innerHTML = '';
  grade.stages.forEach((stage, idx) => {
    const earned = getStageStars(stage.id);
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'stage-card';
    card.style.setProperty('--accent', stage.accentColor);
    card.style.setProperty('--card-shadow', stage.shadowColor || 'rgba(0,0,0,0.18)');
    card.innerHTML = `
      <span class="stage-step-num">${idx + 1}</span>
      <div class="stage-icon-bubble" aria-hidden="true">${stageIconSvg(stage.id)}</div>
      <div class="stage-title">${stage.titleAr}</div>
      <div class="stage-subtitle">${stage.subtitleAr}</div>
      <div class="stage-stars" aria-label="النجوم ${earned} من 3">${renderStarsSvg(earned, 3, 'star-svg')}</div>
      <div class="stage-play-pill">ابدأ</div>
    `;
    card.addEventListener('click', () => startStage(stage));
    DOM.stagesGrid.appendChild(card);
  });
}

function getCameraFallbackMessage(reason) {
  switch (reason) {
    case 'insecure-context':
      return 'الكاميرا محتاجة رابط HTTPS على الموبايل — اشتغلنا بوضع التجربة 🖥️';
    case 'denied':
      return 'تم رفض إذن الكاميرا — تقدر تكمل بوضع التجربة أو تسمح بالكاميرا';
    case 'no-camera':
      return 'مفيش كاميرا متاحة هنا — اشتغلنا بوضع التجربة 🖥️';
    default:
      return 'المتصفح مش بيدعم الكاميرا هنا — اشتغلنا بوضع التجربة 🖥️';
  }
}

async function applyCameraMode(facingModeOverride = null) {
  if (!state.useCameraMode) {
    stopCamera(DOM.cameraVideo);
    DOM.demoBackdrop.classList.remove('hidden-bg');
    showCameraNotice('');
    return false;
  }

  const opts = facingModeOverride ? { facingMode: facingModeOverride } : {};
  const res = await startCamera(DOM.cameraVideo, opts);
  if (res.ok) {
    DOM.demoBackdrop.classList.add('hidden-bg');
    showCameraNotice('');
    return true;
  }
  DOM.demoBackdrop.classList.remove('hidden-bg');
  showCameraNotice(getCameraFallbackMessage(res.reason));
  return false;
}

function ensureEngine() {
  if (!sceneManager) {
    sceneManager = createSceneManager(DOM.threeContainer);
  }
  if (!orientationController) {
    orientationController = createOrientationController(sceneManager.camera, DOM.threeContainer, {
      onTap: (clientX, clientY) => {
        if (!sceneManager) return;
        if (duelArena.isInArDuel()) {
          const hit = sceneManager.raycastPoint(clientX, clientY);
          if (hit) duelArena.handleArTargetTap(hit);
          return;
        }
        if (state.screen !== 'playing') return;
        const hit = sceneManager.raycastPoint(clientX, clientY);
        if (hit) handleTargetHit(hit);
      }
    });
  }
  if (!handTracker) {
    handTracker = createHandTracker(DOM.cameraVideo, {
      onStatus: (msg) => showCameraNotice(msg),
      onError: (msg) => {
        state.handModeOn = false;
        syncModeButtons();
        showCameraNotice(msg);
      },
      onHandUpdate: ({ visible, clientX, clientY, isPinching }) => {
        if (!visible || state.screen !== 'playing' || !sceneManager) {
          DOM.handCursor.classList.add('hidden');
          dwellTargetId = null;
          return;
        }

        DOM.handCursor.classList.remove('hidden');
        DOM.handCursor.style.transform = `translate3d(${clientX}px, ${clientY}px, 0)`;

        const hit = sceneManager.raycastPoint(clientX, clientY);
        const now = performance.now();
        if (hit && !hit.popped) {
          if (isPinching && now - lastPinchFireMs > 550) {
            lastPinchFireMs = now;
            dwellTargetId = null;
            DOM.handRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
            handleTargetHit(hit);
            return;
          }

          if (dwellTargetId !== hit.option.id) {
            dwellTargetId = hit.option.id;
            dwellStartMs = now;
          }
          const pct = Math.min(1, (now - dwellStartMs) / DWELL_MS);
          DOM.handRingFill.style.strokeDashoffset = String(Math.round(RING_CIRCUMFERENCE * (1 - pct)));
          if (pct >= 1) {
            dwellTargetId = null;
            DOM.handRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
            handleTargetHit(hit);
          }
        } else {
          dwellTargetId = null;
          DOM.handRingFill.style.strokeDashoffset = String(RING_CIRCUMFERENCE);
        }
      }
    });
  }
  if (!flashcardScanner) {
    flashcardScanner = createFlashcardScanner(DOM.cameraVideo, {
      onCardDetected: ({ card, nx, ny, sizeRatio, isNew }) => {
        if (state.screen !== 'flashcards' || !sceneManager) return;
        sceneManager.showFlashcardModel(card.modelKey, nx, ny, sizeRatio);
        if (isNew) {
          showFlashcardInfo(card);
        }
      },
      onCardLost: () => {
        if (state.screen === 'flashcards' && state.demoCardIndex === -1) {
          sceneManager?.hideFlashcardModel();
        }
      }
    });
  }
}

function startRenderLoop() {
  cancelAnimationFrame(rafId);
  lastFrameTime = performance.now();

  const tick = (now) => {
    const dt = (now - lastFrameTime) / 1000;
    lastFrameTime = now;

    if (orientationController && state.screen !== 'flashcards') {
      orientationController.update();
    }
    if (sceneManager) {
      const { hoveringTarget, correctDirection } = sceneManager.update(dt);
      const showReticle = state.screen === 'playing' && Boolean(hoveringTarget && !hoveringTarget.popped);
      DOM.reticle.classList.toggle('locked', showReticle);

      if (state.screen === 'playing') {
        DOM.guideLeft.classList.toggle('hidden', correctDirection !== 'left');
        DOM.guideRight.classList.toggle('hidden', correctDirection !== 'right');
      } else {
        DOM.guideLeft.classList.add('hidden');
        DOM.guideRight.classList.add('hidden');
      }
    }

    rafId = requestAnimationFrame(tick);
  };

  rafId = requestAnimationFrame(tick);
}

function stopQuestionTimer() {
  clearInterval(questionTimerId);
  questionTimerId = null;
  DOM.hudTimerPill.classList.add('hidden');
  DOM.hudTimerPill.classList.remove('urgent');
}

function startQuestionTimer() {
  stopQuestionTimer();
  if (!getState().settings.timerMode || state.screen !== 'playing') return;

  state.timerSeconds = 20;
  DOM.hudTimerPill.textContent = `⏱️ ${state.timerSeconds}`;
  DOM.hudTimerPill.classList.remove('hidden');

  questionTimerId = setInterval(() => {
    if (state.screen !== 'playing') {
      stopQuestionTimer();
      return;
    }
    state.timerSeconds -= 1;
    DOM.hudTimerPill.textContent = `⏱️ ${Math.max(0, state.timerSeconds)}`;
    DOM.hudTimerPill.classList.toggle('urgent', state.timerSeconds <= 5);
    if (state.timerSeconds <= 0) {
      stopQuestionTimer();
      const q = state.questions[state.questionIndex];
      if (q?.visualHint) {
        DOM.visualHintBox.textContent = `💡 ${q.visualHint}`;
        DOM.visualHintBox.classList.remove('hidden');
      }
      hudMascot.setMood('thinking', 'الوقت خلص! شوف التلميح وجرّب! ⏱️');
      playWrong();
      speakArabic('الوقت خلص، بص على التلميح وجرب تجاوب!');
    }
  }, 1000);
}

function stopEngineAndTimers() {
  clearTimeout(advanceTimer);
  clearTimeout(toastTimer);
  clearTimeout(noticeTimer);
  stopQuestionTimer();
  cancelAnimationFrame(rafId);
  rafId = null;
  stopSpeech();
  DOM.feedbackToast.classList.add('hidden');
  DOM.guideLeft.classList.add('hidden');
  DOM.guideRight.classList.add('hidden');
  DOM.reticle.classList.remove('locked');
  DOM.handCursor.classList.add('hidden');
  DOM.visualHintBox.classList.add('hidden');

  if (handTracker) {
    handTracker.stop();
    state.handModeOn = false;
  }
  if (flashcardScanner) {
    flashcardScanner.stop();
  }
  if (orientationController) {
    orientationController.stop();
  }
  if (sceneManager) {
    sceneManager.clearTargets();
    sceneManager.hideFlashcardModel();
  }
  stopCamera(DOM.cameraVideo);
  DOM.demoBackdrop.classList.remove('hidden-bg');
  syncModeButtons();
}

function syncComboBadge() {
  if (state.streak >= 2) {
    DOM.hudComboBadge.textContent = `🔥 ×${state.streak}`;
    DOM.hudComboBadge.classList.remove('hidden');
  } else {
    DOM.hudComboBadge.classList.add('hidden');
  }
}

function renderCurrentQuestion({ speak = true } = {}) {
  const q = state.questions[state.questionIndex];
  if (!q || !state.activeStage || !sceneManager) return;

  DOM.hudProgressText.textContent = `${state.score} / ${state.questions.length}`;
  DOM.questionStageBadge.textContent = `${state.activeStage.icon} ${state.activeStage.titleAr}`;
  DOM.questionStepBadge.textContent = `سؤال ${state.questionIndex + 1} من ${state.questions.length}`;
  const isBoss = state.questions.length >= 3 && state.questionIndex === state.questions.length - 1;
  DOM.bossFinaleStrip?.classList.toggle('hidden', !isBoss);
  DOM.questionVisual.textContent = q.spawnMode === 'models-3d' ? '👀 اصطاد المجسم الصح!' : q.visual || '';
  DOM.questionPrompt.textContent = q.promptAr;
  DOM.visualHintBox.classList.add('hidden');
  DOM.visualHintBox.textContent = '';

  const baseYaw = orientationController ? orientationController.getForwardYaw() : 0;
  sceneManager.spawnTargets(q.spawnMode || state.activeStage.mode, q.options, baseYaw, {
    balloonSkin: getState().equipped.balloon
  });

  hudMascot.setMood('idle', isBoss ? 'اضرب وحش الأرقام! 🔥' : q.spawnMode === 'models-3d' ? 'دَوَّر على المجسم 3D! ✨' : '');
  syncComboBadge();
  startQuestionTimer();

  if (speak) {
    if (isBoss) {
      speakSequence([
        { lang: 'ar', text: 'يا خبر! وحش الأرقام ظهر! اضربه بالإجابة الصح!' },
        { lang: 'ar', text: q.spokenAr }
      ]);
    } else {
      speakArabic(q.spokenAr);
    }
  }
}

function handleTargetHit(target) {
  if (state.screen !== 'playing' || !target || target.popped) return;
  const q = state.questions[state.questionIndex];
  if (!q) return;

  const blasterSkin = getState().equipped.blaster;

  if (target.option.isCorrect) {
    state.screen = 'celebrating';
    stopQuestionTimer();
    state.score += 1;
    state.streak += 1;
    const { earned } = awardAnswer({
      subject: state.activeStage.subject,
      isCorrect: true,
      streak: state.streak
    });
    trackAnswer(true);
    syncComboBadge();
    DOM.hudProgressText.textContent = `${state.score} / ${state.questions.length}`;

    playBlaster();
    sceneManager.fireBlasterAt(target, blasterSkin, () => {
      sceneManager.popTarget(target);
      playCorrect();
      if (state.streak >= 2) playCombo(state.streak);
    });

    const praise = getRandomPraiseAr();
    const coinNote = earned > 0 ? ` (+${earned} 🪙)` : '';
    showToast(`${praise}${coinNote}`, 'success', 1450);
    hudMascot.setMood('celebrate', state.streak >= 2 ? `كومبو ×${state.streak}! 🔥` : 'يا سلام! 🏆');

    const praiseClean = stripEmoji(praise);
    if (q.speakAnswerEn) {
      speakSequence([
        { lang: 'ar', text: praiseClean },
        { lang: 'en', text: q.speakAnswerEn }
      ]);
    } else {
      speakArabic(praiseClean);
    }

    const delayMs = q.speakAnswerEn ? 1800 : 1350;
    clearTimeout(advanceTimer);
    advanceTimer = setTimeout(() => {
      state.questionIndex += 1;
      if (state.questionIndex >= state.questions.length) {
        openVictoryScreen();
      } else {
        state.screen = 'playing';
        renderCurrentQuestion({ speak: true });
      }
    }, delayMs);
  } else {
    state.mistakes += 1;
    state.streak = 0;
    awardAnswer({
      subject: state.activeStage.subject,
      isCorrect: false,
      streak: 0
    });
    trackAnswer(false);
    syncComboBadge();

    playBlaster();
    sceneManager.fireBlasterAt(target, blasterSkin, () => {
      sceneManager.wobbleTarget(target);
      playWrong();
    });

    const retryMsg = getRandomRetryAr();
    showToast(retryMsg, 'retry', 1200);
    if (q.visualHint) {
      DOM.visualHintBox.textContent = `💡 ${q.visualHint}`;
      DOM.visualHintBox.classList.remove('hidden');
      hudMascot.setMood('thinking', 'بص على التلميح! 💡');
    } else {
      hudMascot.setMood('thinking', 'حاول تاني! 💪');
    }
    speakArabic(stripEmoji(retryMsg));
  }
}

function openVictoryScreen() {
  state.screen = 'victory';
  stopQuestionTimer();
  DOM.guideLeft.classList.add('hidden');
  DOM.guideRight.classList.add('hidden');
  DOM.reticle.classList.remove('locked');
  DOM.handCursor.classList.add('hidden');
  if (sceneManager) sceneManager.clearTargets();

  const stars = state.mistakes <= 1 ? 3 : state.mistakes <= 3 ? 2 : 1;
  state.lastVictoryStars = stars;
  const { winBonus } = recordStageCompletion(state.activeStage.id, stars);
  const lbMeta = getWeeklyLeaderboardMeta();
  syncWeeklyScore({ weekKey: lbMeta.weekKey, player: lbMeta.activePlayer });

  state.chestOpened = false;
  if (DOM.victoryChestImg) DOM.victoryChestImg.src = './assets/img/treasure-closed.png';
  DOM.victoryChestBtn?.classList.remove('opened');
  if (DOM.victoryChestHint) DOM.victoryChestHint.textContent = 'اضغط لفتح صندوق الكنز! ✨';

  DOM.victoryStageName.textContent = state.activeStage.titleAr;
  DOM.victoryStars.innerHTML = renderStarsSvg(stars, 3, 'star-svg-lg');
  DOM.victoryCoinsBadge.innerHTML = `<bdi dir="ltr">+${winBonus} 🪙</bdi> مكافأة الفوز!`;
  DOM.victorySummary.textContent = `حلّيت ${state.score} من ${state.questions.length} صح • أخطاء: ${state.mistakes}`;

  const grade = getActiveGrade();
  const idx = grade.stages.findIndex((s) => s.id === state.activeStage.id);
  const nextStage = idx >= 0 ? grade.stages[idx + 1] : null;
  DOM.victoryNextBtn.classList.toggle('hidden', !nextStage);

  showScreen('victory');
  playVictory();
  const starWord = stars === 3 ? 'تلات نجوم' : stars === 2 ? 'نجمتين' : 'نجمة';
  speakArabic(`برافو يا بطل! خلصت المرحلة وكسبت ${starWord}!`);
}

function startStage(stage) {
  unlockAudio();
  playClick();
  if (getState().settings.musicOn && !isMuted()) startBgm();

  clearTimeout(advanceTimer);
  clearTimeout(toastTimer);
  stopQuestionTimer();
  stopSpeech();

  ensureEngine();
  if (flashcardScanner) flashcardScanner.stop();
  sceneManager.hideFlashcardModel();

  const gyroPromise = orientationController.requestGyroPermission();

  state.activeStage = stage;
  trackStagePlay(stage.titleAr);
  state.questions = pickStageQuestions(stage, stage.questionsPerRound ?? 5);
  state.questionIndex = 0;
  state.score = 0;
  state.mistakes = 0;
  state.streak = 0;
  state.screen = 'playing';

  showCameraNotice('');
  showScreen('hud');
  DOM.feedbackToast.classList.add('hidden');
  DOM.reticle.classList.remove('hidden');

  orientationController.start();
  orientationController.recenter();
  startRenderLoop();
  renderCurrentQuestion({ speak: true });

  gyroPromise.catch(() => {});
  applyCameraMode('environment');
}

// ===== MAGIC FLASHCARDS AR MODE =====
function showFlashcardInfo(card) {
  state.activeFlashcard = card;
  trackSpecialEvent('flashcard');
  DOM.fcCardEmoji.innerHTML = card.image
    ? `<img class="fc-card-art" src="${card.image}" alt="${card.nameAr}" />`
    : card.emoji;
  DOM.fcCardAr.textContent = card.nameAr;
  DOM.fcCardEn.textContent = card.nameEn;
  DOM.fcCardFact.textContent = card.factAr;
  DOM.fcQuizBox.classList.add('hidden');
  DOM.fcQuizBtn.classList.remove('hidden');
  DOM.fcInfoCard.classList.remove('hidden');
  DOM.fcStatusPill.textContent = `✨ تم اكتشاف كارت «${card.nameAr}» (${card.nameEn})!`;
  playMagicCard();
  speakSequence([
    { lang: 'ar', text: `${card.nameAr}! ${card.factAr}` },
    { lang: 'en', text: card.nameEn }
  ]);
}

async function openFlashcardScanner() {
  unlockAudio();
  playClick();
  if (getState().settings.musicOn && !isMuted()) startBgm();

  stopEngineAndTimers();
  ensureEngine();

  state.screen = 'flashcards';
  state.demoCardIndex = -1;
  state.activeFlashcard = null;
  DOM.fcInfoCard.classList.add('hidden');
  DOM.reticle.classList.add('hidden');
  DOM.fcStatusPill.textContent = 'وجّه الكاميرا على كارت مطبوع أو اضغط «✨ جرّب كارت»!';
  sceneManager.camera.quaternion.identity();

  showScreen('flashcards');
  startRenderLoop();

  if (state.useCameraMode) {
    const ok = await applyCameraMode('environment');
    if (ok) {
      flashcardScanner.start();
    } else {
      DOM.fcStatusPill.textContent = 'مفيش كاميرا متاحة — اضغط «✨ جرّب كارت» لمشاهدة المجسمات 3D!';
    }
  } else {
    DOM.demoBackdrop.classList.remove('hidden-bg');
    DOM.fcStatusPill.textContent = 'وضع التجربة: اضغط «✨ جرّب كارت» لمشاهدة المجسمات 3D!';
  }
}

function goHome() {
  unlockAudio();
  playClick();
  bossBattle.close();
  state.screen = 'home';
  state.activeStage = null;
  state.demoCardIndex = -1;
  stopEngineAndTimers();
  renderHome();
  showScreen('home');
}

// ===== EVENT LISTENERS =====
DOM.openShopBtn.addEventListener('click', () => {
  unlockAudio();
  playClick();
  shopModal.open();
});

DOM.openLeaderboardBtn?.addEventListener('click', () => {
  unlockAudio();
  playClick();
  leaderboardModal.open();
});

DOM.openParentBtn.addEventListener('click', () => {
  unlockAudio();
  playClick();
  parentModal.open();
});

DOM.openFlashcardScannerBtn.addEventListener('click', openFlashcardScanner);
DOM.openPrintCardsBtn.addEventListener('click', () => {
  unlockAudio();
  playClick();
  flashcardsModal.open();
});

DOM.modeArBtn.addEventListener('click', () => {
  unlockAudio();
  playClick();
  state.useCameraMode = true;
  trackPlayerMeta({ useCameraMode: true });
  syncModeButtons();
});

DOM.modeDemoBtn.addEventListener('click', () => {
  unlockAudio();
  playClick();
  state.useCameraMode = false;
  trackPlayerMeta({ useCameraMode: false });
  syncModeButtons();
});

function toggleMute() {
  unlockAudio();
  const nextMuted = !isMuted();
  setMuted(nextMuted);
  updateSettings({ muted: nextMuted });
  syncAudioButtons();
  if (!nextMuted) playClick();
}

function toggleMusic() {
  unlockAudio();
  playClick();
  const next = !isBgmEnabled();
  setBgmEnabled(next);
  updateSettings({ musicOn: next });
  syncAudioButtons();
}

DOM.homeMuteBtn.addEventListener('click', toggleMute);
DOM.hudMuteBtn.addEventListener('click', toggleMute);
DOM.homeMusicBtn.addEventListener('click', toggleMusic);
DOM.hudMusicBtn.addEventListener('click', toggleMusic);

DOM.hudHomeBtn.addEventListener('click', goHome);
DOM.fcHomeBtn.addEventListener('click', goHome);
DOM.fcPrintBtn.addEventListener('click', () => {
  playClick();
  flashcardsModal.open();
});

DOM.fcDemoCycleBtn.addEventListener('click', () => {
  unlockAudio();
  playClick();
  state.demoCardIndex = (state.demoCardIndex + 1) % MAGIC_FLASHCARDS.length;
  const card = MAGIC_FLASHCARDS[state.demoCardIndex];
  sceneManager?.showFlashcardModel(card.modelKey, 0.5, 0.36, 0.34);
  showFlashcardInfo(card);
});

DOM.fcSpeakBtn.addEventListener('click', () => {
  unlockAudio();
  const c = state.activeFlashcard;
  if (c) speakSequence([{ lang: 'ar', text: c.nameAr }, { lang: 'en', text: c.nameEn }]);
});

DOM.fcQuizBtn.addEventListener('click', () => {
  const c = state.activeFlashcard;
  if (!c) return;
  playClick();
  DOM.fcQuizBtn.classList.add('hidden');
  DOM.fcQuizBox.classList.remove('hidden');
  DOM.fcQuizPrompt.textContent = c.quizPromptAr;
  DOM.fcQuizOptions.innerHTML = '';

  const opts = [c.quizAnswer, ...c.quizDistractors].sort(() => Math.random() - 0.5);
  opts.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'fc-opt-btn';
    btn.textContent = opt;
    btn.addEventListener('click', () => {
      const correct = String(opt) === String(c.quizAnswer);
      awardAnswer({ subject: 'flashcards', isCorrect: correct, streak: correct ? 1 : 0 });
      if (correct) {
        addCoins(1);
        btn.classList.add('right');
        playCoin();
        speakArabic('برافو يا بطل! كسبت 3 عملات!');
        DOM.fcQuizBox.querySelectorAll('button').forEach((b) => (b.disabled = true));
      } else {
        btn.classList.add('wrong');
        playWrong();
        speakArabic('حاول تاني!');
      }
    });
    DOM.fcQuizOptions.appendChild(btn);
  });
});

DOM.hudRecenterBtn.addEventListener('click', () => {
  unlockAudio();
  playClick();
  if (orientationController) orientationController.recenter();
  if (state.screen === 'playing') {
    renderCurrentQuestion({ speak: false });
    showToast('تم توسيط الأهداف قدامك! 🎯', 'success', 900);
  }
});

DOM.hudCameraBtn.addEventListener('click', async () => {
  unlockAudio();
  playClick();
  state.useCameraMode = !state.useCameraMode;
  syncModeButtons();
  await applyCameraMode();
});

DOM.hudFlipBtn.addEventListener('click', async () => {
  unlockAudio();
  playClick();
  if (!state.useCameraMode) {
    state.useCameraMode = true;
    syncModeButtons();
  }
  const res = await flipCamera(DOM.cameraVideo);
  if (res.ok) {
    DOM.demoBackdrop.classList.add('hidden-bg');
    showCameraNotice(res.facingMode === 'user' ? 'الكاميرا الأمامية شغالة 🤳' : 'الكاميرا الخلفية شغالة 📷');
  } else {
    showCameraNotice(getCameraFallbackMessage(res.reason));
  }
});

DOM.hudHandBtn.addEventListener('click', async () => {
  unlockAudio();
  playClick();
  ensureEngine();

  if (state.handModeOn) {
    state.handModeOn = false;
    handTracker.stop();
    DOM.handCursor.classList.add('hidden');
    syncModeButtons();
    showCameraNotice('تم إيقاف تتبع اليد.');
    return;
  }

  state.useCameraMode = true;
  syncModeButtons();
  const camOk = await applyCameraMode('user');
  if (!camOk) {
    showCameraNotice('تتبع اليد يحتاج كاميرا (HTTPS على الموبايل). تقدر تكمل باللمس!');
    return;
  }

  const started = await handTracker.start();
  state.handModeOn = started;
  syncModeButtons();
});

DOM.listenBtn.addEventListener('click', () => {
  unlockAudio();
  playClick();
  const q = state.questions[state.questionIndex];
  if (q) speakArabic(q.spokenAr);
});

DOM.guideLeft.addEventListener('click', () => {
  if (orientationController) orientationController.nudgeYaw(0.45);
});

DOM.guideRight.addEventListener('click', () => {
  if (orientationController) orientationController.nudgeYaw(-0.45);
});

DOM.victoryReplayBtn.addEventListener('click', () => {
  if (state.activeStage) startStage(state.activeStage);
});

DOM.victoryNextBtn.addEventListener('click', () => {
  const grade = getActiveGrade();
  const idx = grade.stages.findIndex((s) => s.id === state.activeStage?.id);
  const nextStage = idx >= 0 ? grade.stages[idx + 1] : null;
  if (nextStage) startStage(nextStage);
  else goHome();
});

DOM.victoryShopBtn.addEventListener('click', () => {
  playClick();
  shopModal.open();
});

DOM.openDuelBtn?.addEventListener('click', () => openDuelScreen());
DOM.openBossBtn?.addEventListener('click', openBossBattle);
DOM.victoryBossBtn?.addEventListener('click', openBossBattle);
DOM.victoryCertBtn?.addEventListener('click', () => {
  playClick();
  certificateModal.open({
    stageTitleAr: state.activeStage?.titleAr || 'مغامرة الكاميرا الذكية',
    stars: state.lastVictoryStars || 3,
    isBoss: false
  });
});

DOM.openProfileBtn?.addEventListener('click', () => {
  unlockAudio();
  playClick();
  profileModal.open();
});

DOM.dailyQuestClaimBtn?.addEventListener('click', () => {
  unlockAudio();
  const res = claimDailyQuestReward();
  if (res.ok) {
    trackSpecialEvent('quest_claim');
    playCoin();
    speakArabic('برافو! فتحت صندوق الكنز وكسبت عملات دهبية!');
    renderHome();
  }
});

DOM.heroQuickPlayBtn?.addEventListener('click', () => {
  const rec = getRecommendedStage(getActiveGrade());
  if (rec) startStage(rec);
});

DOM.victoryHomeBtn.addEventListener('click', goHome);

DOM.victoryChestBtn?.addEventListener('click', () => {
  unlockAudio();
  if (state.chestOpened) {
    playCoin();
    return;
  }
  state.chestOpened = true;
  if (DOM.victoryChestImg) DOM.victoryChestImg.src = './assets/img/treasure-open.png';
  DOM.victoryChestBtn.classList.add('opened');
  addCoins(3);
  syncHeaderStats();
  if (DOM.victoryChestHint) DOM.victoryChestHint.textContent = '+3 🪙 فتحت الكنز! 🎉';
  playCoin();
  speakArabic('برافو! فتحت صندوق الكنز وكسبت عملات دهبية!');
});

DOM.homeMascot?.addEventListener('click', () => {
  unlockAudio();
  playClick();
  homeMascot.setMood('happy', 'أهلًا يا بطل! اختار صفك ويلا نلعب!');
  speakArabic('أهلًا يا بطل في مغامرة الكاميرا الذكية! اختار صفك ويلا نلعب!');
});

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

window.addEventListener('resize', () => {
  if (sceneManager) sceneManager.resize();
});

window.addEventListener('beforeunload', () => {
  stopTelemetry();
  duelArena.close();
  stopEngineAndTimers();
  stopBgm();
  if (sceneManager) {
    sceneManager.dispose();
    sceneManager = null;
  }
});

// Boot
hydrateIcons(document);
const savedSettings = getState().settings;
setMuted(Boolean(savedSettings.muted));
setBgmEnabled(Boolean(savedSettings.musicOn));
syncAudioButtons();
syncModeButtons();
renderHome();
initTelemetry({
  playerName: getActiveProfile().name,
  gradeId: state.selectedGradeId,
  useCameraMode: state.useCameraMode
});

const urlDuelCode = new URLSearchParams(window.location.search).get('duel');
if (urlDuelCode && /^\d{4}$/.test(urlDuelCode)) {
  state.screen = 'duel';
  showScreen('duel');
  duelArena.open({ joinCode: urlDuelCode });
} else {
  showScreen('home');
}
