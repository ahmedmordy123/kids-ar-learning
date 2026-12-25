const WASM_CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/latest/hand_landmarker.task';

/**
 * Lazy-loaded MediaPipe Hand Tracking controller.
 * Only imports WASM + model when the child activates Hand Mode (🖐️).
 */
export function createHandTracker(videoEl, { onHandUpdate, onStatus, onError } = {}) {
  let handLandmarker = null;
  let active = false;
  let loading = false;
  let lastDetectMs = 0;
  let smoothX = 0.5;
  let smoothY = 0.5;
  let rafId = null;

  async function initModel() {
    if (handLandmarker) return true;
    loading = true;
    onStatus?.('جاري تجهيز تتبع اليد بالكاميرا... 🖐️');

    try {
      const visionModule = await import('@mediapipe/tasks-vision');
      const { FilesetResolver, HandLandmarker } = visionModule;
      const vision = await FilesetResolver.forVisionTasks(WASM_CDN);

      try {
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: 'GPU' },
          runningMode: 'VIDEO',
          numHands: 1
        });
      } catch {
        handLandmarker = await HandLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath: MODEL_URL, delegate: 'CPU' },
          runningMode: 'VIDEO',
          numHands: 1
        });
      }

      loading = false;
      onStatus?.('تتبع اليد جاهز! شاور بصباعك على الإجابة أو اقفل الإبهام والسبابة 🤏');
      return true;
    } catch (err) {
      loading = false;
      handLandmarker = null;
      onError?.('تعذّر تشغيل تتبع اليد هنا — تقدر تكمل باللمس بسهولة.');
      return false;
    }
  }

  function loop(now) {
    if (!active) return;

    if (
      handLandmarker &&
      videoEl &&
      videoEl.readyState >= 2 &&
      videoEl.videoWidth > 0 &&
      now - lastDetectMs >= 48 // ~20 fps throttling for smooth mobile battery/FPS
    ) {
      lastDetectMs = now;
      try {
        const result = handLandmarker.detectForVideo(videoEl, now);
        const hand = result?.landmarks?.[0];
        if (hand && hand.length >= 9) {
          const indexTip = hand[8];
          const thumbTip = hand[4];
          const mirrored = videoEl.classList.contains('mirrored');
          const rawX = mirrored ? 1 - indexTip.x : indexTip.x;
          const rawY = indexTip.y;

          smoothX += (rawX - smoothX) * 0.36;
          smoothY += (rawY - smoothY) * 0.36;

          const pinchDist = Math.hypot(thumbTip.x - indexTip.x, thumbTip.y - indexTip.y);
          const isPinching = pinchDist < 0.058;

          onHandUpdate?.({
            visible: true,
            clientX: smoothX * window.innerWidth,
            clientY: smoothY * window.innerHeight,
            isPinching
          });
        } else {
          onHandUpdate?.({ visible: false, clientX: 0, clientY: 0, isPinching: false });
        }
      } catch {
        // Ignore single-frame detection hiccups
      }
    }

    rafId = requestAnimationFrame(loop);
  }

  async function start() {
    if (active || loading) return active;
    const ok = await initModel();
    if (!ok) return false;
    active = true;
    lastDetectMs = 0;
    rafId = requestAnimationFrame(loop);
    return true;
  }

  function stop() {
    active = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    onHandUpdate?.({ visible: false, clientX: 0, clientY: 0, isPinching: false });
  }

  return {
    start,
    stop,
    isActive: () => active,
    isLoading: () => loading
  };
}
