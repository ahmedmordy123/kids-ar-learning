let activeStream = null;
let currentFacingMode = 'environment';

/**
 * Starts the mobile camera ('environment' rear AR or 'user' front selfie for Hand Tracking).
 * Returns { ok, reason, facingMode }.
 */
export async function startCamera(videoEl, { facingMode = currentFacingMode } = {}) {
  if (!videoEl) return { ok: false, reason: 'unsupported', facingMode };

  stopCamera(videoEl);
  currentFacingMode = facingMode === 'user' ? 'user' : 'environment';

  if (!window.isSecureContext) {
    return { ok: false, reason: 'insecure-context', facingMode: currentFacingMode };
  }

  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
    return { ok: false, reason: 'unsupported', facingMode: currentFacingMode };
  }

  const preferredConstraints = {
    video: {
      facingMode: { ideal: currentFacingMode },
      width: { ideal: 1280 },
      height: { ideal: 720 }
    },
    audio: false
  };

  let stream = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia(preferredConstraints);
  } catch (err) {
    if (err?.name === 'NotAllowedError' || err?.name === 'PermissionDeniedError') {
      return { ok: false, reason: 'denied', facingMode: currentFacingMode };
    }
    try {
      stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    } catch (fallbackErr) {
      if (fallbackErr?.name === 'NotAllowedError' || fallbackErr?.name === 'PermissionDeniedError') {
        return { ok: false, reason: 'denied', facingMode: currentFacingMode };
      }
      return { ok: false, reason: 'no-camera', facingMode: currentFacingMode };
    }
  }

  activeStream = stream;
  videoEl.srcObject = stream;
  videoEl.muted = true;
  videoEl.playsInline = true;
  videoEl.setAttribute('playsinline', '');
  videoEl.setAttribute('webkit-playsinline', '');
  videoEl.classList.toggle('mirrored', currentFacingMode === 'user');

  try {
    await videoEl.play();
  } catch {
    // Wait for next user gesture if autoplay blocked
  }

  videoEl.classList.add('visible');
  return { ok: true, reason: 'ok', facingMode: currentFacingMode };
}

export async function flipCamera(videoEl) {
  const next = currentFacingMode === 'environment' ? 'user' : 'environment';
  return startCamera(videoEl, { facingMode: next });
}

export function getFacingMode() {
  return currentFacingMode;
}

export function stopCamera(videoEl) {
  if (activeStream) {
    activeStream.getTracks().forEach((track) => track.stop());
    activeStream = null;
  }
  if (videoEl) {
    videoEl.srcObject = null;
    videoEl.classList.remove('visible');
    videoEl.classList.remove('mirrored');
  }
}

export function isCameraActive() {
  return Boolean(activeStream && activeStream.active);
}
