import * as THREE from 'three';

const ZEE = new THREE.Vector3(0, 0, 1);
const EULER = new THREE.Euler();
const Q0 = new THREE.Quaternion();
const Q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5)); // -PI/2 around X (rear camera)
const OFFSET_Q = new THREE.Quaternion();
const WORLD_Y = new THREE.Vector3(0, 1, 0);

function getScreenOrientationRad() {
  const angle = window.screen?.orientation?.angle ?? window.orientation ?? 0;
  return THREE.MathUtils.degToRad(Number(angle) || 0);
}

/**
 * Drives a Three.js camera from mobile gyroscope (when available)
 * or smooth touch/mouse drag fallback, while cleanly detecting taps.
 */
export function createOrientationController(camera, domElement, { onTap } = {}) {
  let active = false;
  let gyroListening = false;
  let hasGyroData = false;
  let yawOffset = null;
  let latestRawYaw = 0;

  // Manual look state (used when gyro is unavailable)
  let manualYaw = 0;
  let manualPitch = 0;
  const maxPitch = THREE.MathUtils.degToRad(50);

  // Pointer drag tracking
  let pointerDown = false;
  let pointerId = null;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let movedDist = 0;

  const targetQuat = new THREE.Quaternion();
  const deviceQuat = new THREE.Quaternion();
  const lastEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  function handleDeviceOrientation(event) {
    if (event.alpha === null || event.beta === null || event.gamma === null) return;

    const alpha = THREE.MathUtils.degToRad(event.alpha);
    const beta = THREE.MathUtils.degToRad(event.beta);
    const gamma = THREE.MathUtils.degToRad(event.gamma);
    const orient = getScreenOrientationRad();

    EULER.set(beta, alpha, -gamma, 'YXZ');
    deviceQuat.setFromEuler(EULER);
    deviceQuat.multiply(Q1); // Camera points out of back of phone
    deviceQuat.multiply(Q0.setFromAxisAngle(ZEE, -orient));

    // Extract current yaw so we can auto-center the first frame in front of the child
    lastEuler.setFromQuaternion(deviceQuat, 'YXZ');
    latestRawYaw = lastEuler.y;
    if (yawOffset === null) {
      yawOffset = -latestRawYaw;
    }

    hasGyroData = true;
  }

  async function requestGyroPermission() {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      return false;
    }

    try {
      if (typeof window.DeviceOrientationEvent.requestPermission === 'function') {
        const res = await window.DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') return false;
      }
      if (!gyroListening) {
        window.addEventListener('deviceorientation', handleDeviceOrientation, true);
        gyroListening = true;
      }
      return true;
    } catch {
      return false;
    }
  }

  function handlePointerDown(e) {
    if (!active) return;
    pointerDown = true;
    pointerId = e.pointerId;
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    movedDist = 0;
  }

  function handlePointerMove(e) {
    if (!active || !pointerDown || e.pointerId !== pointerId) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    movedDist += Math.hypot(dx, dy);

    if (!hasGyroData) {
      const sensitivity = 0.0046;
      manualYaw += dx * sensitivity;
      manualPitch = THREE.MathUtils.clamp(manualPitch + dy * sensitivity, -maxPitch, maxPitch);
    }
  }

  function handlePointerUp(e) {
    if (!active || !pointerDown || e.pointerId !== pointerId) return;
    const totalMoved = Math.max(movedDist, Math.hypot(e.clientX - startX, e.clientY - startY));
    pointerDown = false;
    pointerId = null;

    if (totalMoved <= 12 && typeof onTap === 'function') {
      onTap(e.clientX, e.clientY);
    }
  }

  function handlePointerCancel() {
    pointerDown = false;
    pointerId = null;
  }

  function start() {
    if (active) return;
    active = true;
    domElement.addEventListener('pointerdown', handlePointerDown);
    domElement.addEventListener('pointermove', handlePointerMove);
    domElement.addEventListener('pointerup', handlePointerUp);
    domElement.addEventListener('pointercancel', handlePointerCancel);
  }

  function stop() {
    active = false;
    pointerDown = false;
    domElement.removeEventListener('pointerdown', handlePointerDown);
    domElement.removeEventListener('pointermove', handlePointerMove);
    domElement.removeEventListener('pointerup', handlePointerUp);
    domElement.removeEventListener('pointercancel', handlePointerCancel);
    if (gyroListening) {
      window.removeEventListener('deviceorientation', handleDeviceOrientation, true);
      gyroListening = false;
    }
    hasGyroData = false;
    yawOffset = null;
  }

  function recenter() {
    if (hasGyroData) {
      yawOffset = -latestRawYaw;
    } else {
      manualYaw = 0;
      manualPitch = 0;
    }
  }

  function nudgeYaw(deltaRad) {
    if (!hasGyroData) {
      manualYaw += deltaRad;
    } else {
      yawOffset = (yawOffset ?? 0) + deltaRad;
    }
  }

  function update() {
    if (!active) return;
    if (hasGyroData) {
      OFFSET_Q.setFromAxisAngle(WORLD_Y, yawOffset ?? 0);
      targetQuat.copy(OFFSET_Q).multiply(deviceQuat);
    } else {
      EULER.set(manualPitch, manualYaw, 0, 'YXZ');
      targetQuat.setFromEuler(EULER);
    }
    camera.quaternion.slerp(targetQuat, 0.22);
  }

  function getForwardYaw() {
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    return Math.atan2(-forward.x, -forward.z);
  }

  return {
    requestGyroPermission,
    start,
    stop,
    recenter,
    nudgeYaw,
    update,
    getForwardYaw,
    isUsingGyro: () => hasGyroData
  };
}
