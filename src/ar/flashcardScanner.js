import jsQR from 'jsqr';
import { findFlashcardByCode } from '../curriculum/flashcards.js';

/**
 * Lightweight live QR flashcard detector running on a small offscreen canvas.
 * Emits normalized screen center (nx, ny in 0..1) and apparent width ratio.
 */
export function createFlashcardScanner(videoEl, { onCardDetected, onCardLost, intervalMs = 120 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 240;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  let timer = null;
  let running = false;
  let lastCode = null;
  let missCount = 0;

  function scanOnce() {
    if (!running || !videoEl || videoEl.readyState < 2 || !videoEl.videoWidth) return;

    const vw = videoEl.videoWidth;
    const vh = videoEl.videoHeight;
    const targetW = 320;
    const targetH = Math.max(180, Math.round((targetW * vh) / vw));
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    ctx.drawImage(videoEl, 0, 0, targetW, targetH);
    const img = ctx.getImageData(0, 0, targetW, targetH);
    const decoded = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' });

    if (decoded && decoded.data) {
      const card = findFlashcardByCode(decoded.data);
      if (card) {
        missCount = 0;
        const loc = decoded.location;
        const cx = (loc.topLeftCorner.x + loc.topRightCorner.x + loc.bottomLeftCorner.x + loc.bottomRightCorner.x) / 4;
        const cy = (loc.topLeftCorner.y + loc.topRightCorner.y + loc.bottomLeftCorner.y + loc.bottomRightCorner.y) / 4;
        const topWidth = Math.hypot(
          loc.topRightCorner.x - loc.topLeftCorner.x,
          loc.topRightCorner.y - loc.topLeftCorner.y
        );
        const mirrored = videoEl.classList.contains('mirrored');
        const nx = mirrored ? 1 - cx / targetW : cx / targetW;
        const ny = cy / targetH;
        const sizeRatio = Math.max(0.18, Math.min(0.85, topWidth / targetW));
        const isNew = lastCode !== card.code;
        lastCode = card.code;
        onCardDetected?.({ card, nx, ny, sizeRatio, isNew });
        return;
      }
    }

    missCount += 1;
    if (missCount >= 6 && lastCode !== null) {
      lastCode = null;
      onCardLost?.();
    }
  }

  return {
    start() {
      if (running) return;
      running = true;
      missCount = 0;
      timer = setInterval(scanOnce, intervalMs);
    },
    stop() {
      running = false;
      clearInterval(timer);
      timer = null;
      lastCode = null;
      missCount = 0;
    },
    isRunning: () => running
  };
}
