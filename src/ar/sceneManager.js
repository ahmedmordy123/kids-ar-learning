import * as THREE from 'three';
import { addCuteEyes, buildProceduralModel, buildShapeGeometrySpec } from './models3d.js';

const BALLOON_COLORS = ['#ff6b6b', '#ffd43b', '#339af0', '#51cf66', '#cc5de8', '#ff922b'];
const ROYAL_COLORS = ['#fcc419', '#9775fa', '#ff6b6b', '#22b8cf'];
const WORD_CARD_COLORS = ['#ff6b6b', '#22b8cf', '#845ef7', '#51cf66'];
const CONFETTI_COLORS = [0xff6b6b, 0xffd43b, 0x51cf66, 0x22b8cf, 0x845ef7, 0xffffff];

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createBadgeTexture(text, { bg = '#fffdf5', fg = '#26213d', border = '#ffd23f', width = 512, height = 256, fontSize = 112 } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, width, height);

  const pad = 18;
  drawRoundedRect(ctx, pad, pad, width - pad * 2, height - pad * 2, 54);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#26213d';
  ctx.stroke();
  drawRoundedRect(ctx, pad + 14, pad + 14, width - (pad + 14) * 2, height - (pad + 14) * 2, 42);
  ctx.lineWidth = 10;
  ctx.strokeStyle = border;
  ctx.stroke();

  const str = String(text);
  ctx.direction = /[\u0600-\u06FF]/.test(str) ? 'rtl' : 'ltr';
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `800 ${fontSize}px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif`;

  const maxTextW = width - 96;
  const measured = ctx.measureText(str).width;
  if (measured > maxTextW) {
    const scaled = Math.max(40, Math.floor((fontSize * maxTextW) / measured));
    ctx.font = `800 ${scaled}px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif`;
  }
  ctx.fillText(str, width / 2, height / 2 + 4);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function createCircleBadgeTexture(text, { bg = '#fffdf5', fg = '#26213d', border = '#2ec4b6' } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);
  ctx.beginPath();
  ctx.arc(256, 256, 212, 0, Math.PI * 2);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 28;
  ctx.strokeStyle = '#26213d';
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 256, 192, 0, Math.PI * 2);
  ctx.lineWidth = 14;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const str = String(text);
  ctx.direction = /[\u0600-\u06FF]/.test(str) ? 'rtl' : 'ltr';
  let fontSize = str.length >= 6 ? 72 : str.length >= 4 ? 102 : str.length >= 2 ? 168 : 230;
  ctx.font = `800 ${fontSize}px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif`;
  const measured = ctx.measureText(str).width;
  if (measured > 350) {
    fontSize = Math.max(48, Math.floor((fontSize * 350) / measured));
    ctx.font = `800 ${fontSize}px "Baloo Bhaijaan 2", "Segoe UI", Tahoma, sans-serif`;
  }
  ctx.fillText(str, 256, 266);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}

function addColliderSphere(group, radius, targetRecord) {
  const colliderGeo = new THREE.SphereGeometry(radius, 12, 12);
  const colliderMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const collider = new THREE.Mesh(colliderGeo, colliderMat);
  collider.userData.target = targetRecord;
  group.add(collider);
  return collider;
}

function disposeObjectTree(obj) {
  obj.traverse((child) => {
    if (child.geometry) child.geometry.dispose();
    if (child.material) {
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
}

export function createSceneManager(container) {
  const scene = new THREE.Scene();

  const width = Math.max(container.clientWidth, window.innerWidth, 1);
  const height = Math.max(container.clientHeight, window.innerHeight, 1);
  const initialAspect = width / height;

  const camera = new THREE.PerspectiveCamera(initialAspect < 0.78 ? 72 : 65, initialAspect, 0.1, 100);
  camera.position.set(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: 'high-performance'
  });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(width, height);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.innerHTML = '';
  container.appendChild(renderer.domElement);

  const hemiLight = new THREE.HemisphereLight(0xffffff, 0xffe8cc, 1.38);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.2);
  keyLight.position.set(3, 5, 4);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xa5f3fc, 0.65);
  rimLight.position.set(-4, 2, -3);
  scene.add(rimLight);

  const raycaster = new THREE.Raycaster();
  const pointerNdc = new THREE.Vector2();
  const centerNdc = new THREE.Vector2(0, -0.04);
  const tempVec = new THREE.Vector3();

  let targets = [];
  let confettiParticles = [];
  let shockwaves = [];
  let projectiles = [];
  let flashcardAnchor = null;
  let flashcardTargetPos = new THREE.Vector3(0, 0, -2.2);
  let flashcardTargetScale = 1;
  let currentFlashcardKey = null;
  let elapsed = 0;

  function clearTargets() {
    targets.forEach((t) => {
      scene.remove(t.group);
      disposeObjectTree(t.group);
    });
    targets = [];
  }

  function clearEffects() {
    confettiParticles.forEach((p) => {
      scene.remove(p.mesh);
      disposeObjectTree(p.mesh);
    });
    confettiParticles = [];

    shockwaves.forEach((s) => {
      scene.remove(s.mesh);
      disposeObjectTree(s.mesh);
    });
    shockwaves = [];

    projectiles.forEach((pr) => {
      scene.remove(pr.mesh);
      disposeObjectTree(pr.mesh);
    });
    projectiles = [];
  }

  function buildBalloonTarget(option, idx, record, balloonSkin = 'balloon-classic') {
    const group = new THREE.Group();
    const palette = balloonSkin === 'balloon-royal' ? ROYAL_COLORS : BALLOON_COLORS;
    const colorHex = palette[idx % palette.length];

    const matOpts = {
      color: colorHex,
      roughness: balloonSkin === 'balloon-glow' ? 0.16 : 0.25,
      metalness: balloonSkin === 'balloon-royal' ? 0.32 : 0.08
    };
    if (balloonSkin === 'balloon-glow') {
      matOpts.emissive = new THREE.Color(colorHex);
      matOpts.emissiveIntensity = 0.38;
    }

    const body = new THREE.Mesh(
      new THREE.SphereGeometry(0.42, 26, 26),
      new THREE.MeshStandardMaterial(matOpts)
    );
    body.scale.set(0.95, 1.18, 0.95);
    group.add(body);

    if (balloonSkin === 'balloon-glow') {
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(0.52, 0.03, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.72 })
      );
      halo.rotation.x = Math.PI / 2.6;
      group.add(halo);
    }

    if (balloonSkin === 'balloon-royal') {
      const crownMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.2, metalness: 0.65 });
      const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.11, 8), crownMat);
      crownBase.position.set(0, 0.54, 0);
      group.add(crownBase);
      for (let i = 0; i < 4; i += 1) {
        const a = (i * Math.PI) / 2;
        const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.14, 6), crownMat);
        tip.position.set(Math.cos(a) * 0.13, 0.64, Math.sin(a) * 0.13);
        group.add(tip);
      }
    }

    const knot = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.14, 14),
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35 })
    );
    knot.position.set(0, -0.52, 0);
    group.add(knot);

    const string = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.55, 8),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    string.position.set(0, -0.82, 0);
    group.add(string);

    const badgeTex = createCircleBadgeTexture(option.label, {
      bg: '#ffffff',
      fg: '#1e293b',
      border: balloonSkin === 'balloon-royal' ? '#ffd43b' : colorHex
    });
    const badge = new THREE.Mesh(
      new THREE.PlaneGeometry(0.54, 0.54),
      new THREE.MeshBasicMaterial({ map: badgeTex, transparent: true, depthWrite: false, side: THREE.FrontSide })
    );
    badge.position.set(0, 0.02, 0.44);
    group.add(badge);

    record.faceCameraBadge = badge;
    record.collider = addColliderSphere(group, 0.72, record);
    return group;
  }

  function buildShapeTarget(option, record) {
    const group = new THREE.Group();
    const shapeType = option.meta?.shape || 'sphere';
    const colorHex = option.meta?.color || '#339af0';
    const spec = buildShapeGeometrySpec(shapeType);

    const mesh = new THREE.Mesh(
      spec.geo,
      new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.28, metalness: 0.12 })
    );
    group.add(mesh);

    addCuteEyes(group, spec.zEye, spec.eyeY, spec.eyeSpread);
    record.faceCameraAll = true;
    record.collider = addColliderSphere(group, 0.72, record);
    return group;
  }

  function buildModel3DTarget(option, idx, record) {
    const group = new THREE.Group();
    const modelKey = option.meta?.modelKey || option.value;
    const model = buildProceduralModel(modelKey);
    model.scale.setScalar(1.12);
    group.add(model);

    // Subtle soft glowing pedestal ring underneath
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.46, 0.032, 10, 28),
      new THREE.MeshBasicMaterial({
        color: WORD_CARD_COLORS[idx % WORD_CARD_COLORS.length],
        transparent: true,
        opacity: 0.78
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, -0.44, 0);
    group.add(ring);

    record.spinModel = model;
    record.faceCameraAll = false;
    record.collider = addColliderSphere(group, 0.75, record);
    return group;
  }

  function buildWordTarget(option, idx, record) {
    const group = new THREE.Group();
    const borderColor = WORD_CARD_COLORS[idx % WORD_CARD_COLORS.length];

    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.54, 0.09),
      new THREE.MeshStandardMaterial({ color: borderColor, roughness: 0.35, metalness: 0.06 })
    );
    group.add(plate);

    const tex = createBadgeTexture(option.label, {
      bg: '#ffffff',
      fg: '#1e293b',
      border: borderColor,
      width: 512,
      height: 256,
      fontSize: 122
    });
    const labelGeo = new THREE.PlaneGeometry(0.92, 0.5);
    const labelMat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: THREE.FrontSide });
    const frontLabel = new THREE.Mesh(labelGeo, labelMat);
    frontLabel.position.set(0, 0, 0.052);
    group.add(frontLabel);

    const pinGeo = new THREE.SphereGeometry(0.05, 12, 12);
    const pinMat = new THREE.MeshStandardMaterial({ color: 0xffd43b, roughness: 0.25, metalness: 0.4 });
    [
      [-0.45, 0.24],
      [0.45, 0.24]
    ].forEach(([px, py]) => {
      const pin = new THREE.Mesh(pinGeo, pinMat);
      pin.position.set(px, py, 0.05);
      group.add(pin);
    });

    record.faceCameraAll = false;
    record.collider = addColliderSphere(group, 0.74, record);
    return group;
  }

  function spawnTargets(mode, options, baseYawRad = 0, { balloonSkin = 'balloon-classic' } = {}) {
    clearTargets();
    const isPortrait = camera.aspect < 0.78;
    const slotAnglesDeg = isPortrait ? [-40, -14, 14, 40] : [-48, -16, 16, 48];

    options.forEach((option, idx) => {
      const jitterDeg = (Math.random() - 0.5) * (isPortrait ? 4 : 6);
      const yaw = baseYawRad + THREE.MathUtils.degToRad((slotAnglesDeg[idx] ?? 0) + jitterDeg);
      const elevDeg = isPortrait ? -12 + Math.random() * 9 : -6 + Math.random() * 14;
      const elev = THREE.MathUtils.degToRad(elevDeg);
      const distance = isPortrait ? 3.7 + Math.random() * 0.35 : 2.75 + Math.random() * 0.45;

      const x = -Math.sin(yaw) * Math.cos(elev) * distance;
      const y = Math.sin(elev) * distance + (isPortrait ? -0.14 : 0.05);
      const z = -Math.cos(yaw) * Math.cos(elev) * distance;

      const record = {
        option,
        group: null,
        collider: null,
        basePos: new THREE.Vector3(x, y, z),
        phase: Math.random() * Math.PI * 2,
        wobbleTime: 0,
        popped: false,
        faceCameraBadge: null,
        faceCameraAll: false,
        spinModel: null,
        spawnAge: 0
      };

      let group;
      if (mode === 'shapes') {
        group = buildShapeTarget(option, record);
      } else if (mode === 'models-3d') {
        group = buildModel3DTarget(option, idx, record);
      } else if (mode === 'words') {
        group = buildWordTarget(option, idx, record);
      } else {
        group = buildBalloonTarget(option, idx, record, balloonSkin);
      }

      group.position.copy(record.basePos);
      group.lookAt(0, record.basePos.y, 0);
      group.scale.setScalar(0.01);

      record.group = group;
      scene.add(group);
      targets.push(record);
    });
  }

  function spawnConfettiBurst(origin) {
    const geo = new THREE.BoxGeometry(0.08, 0.08, 0.02);
    for (let i = 0; i < 40; i += 1) {
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      const mat = new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide });
      const mesh = new THREE.Mesh(geo.clone(), mat);
      mesh.position.copy(origin);

      const speed = 1.7 + Math.random() * 2.9;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI * 0.78;
      const velocity = new THREE.Vector3(
        Math.cos(theta) * Math.sin(phi) * speed,
        Math.abs(Math.cos(phi)) * speed + 1.15,
        Math.sin(theta) * Math.sin(phi) * speed
      );

      scene.add(mesh);
      confettiParticles.push({
        mesh,
        velocity,
        rotSpeed: new THREE.Vector3(
          (Math.random() - 0.5) * 11,
          (Math.random() - 0.5) * 11,
          (Math.random() - 0.5) * 11
        ),
        life: 0,
        maxLife: 1.1 + Math.random() * 0.45
      });
    }
    geo.dispose();

    // Expanding shockwave ring
    const ringGeo = new THREE.RingGeometry(0.18, 0.28, 32);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xffd43b,
      transparent: true,
      opacity: 0.95,
      side: THREE.DoubleSide
    });
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.copy(origin);
    ring.lookAt(camera.position);
    scene.add(ring);
    shockwaves.push({ mesh: ring, life: 0, maxLife: 0.42 });
  }

  function makeProjectileMesh(blasterSkin) {
    switch (blasterSkin) {
      case 'blaster-bubble':
        return new THREE.Mesh(
          new THREE.SphereGeometry(0.13, 18, 18),
          new THREE.MeshStandardMaterial({
            color: 0x74c0fc,
            transparent: true,
            opacity: 0.85,
            roughness: 0.08,
            metalness: 0.2,
            emissive: 0x22b8cf,
            emissiveIntensity: 0.4
          })
        );
      case 'blaster-rainbow':
        return new THREE.Mesh(
          new THREE.TorusKnotGeometry(0.08, 0.028, 28, 8),
          new THREE.MeshStandardMaterial({
            color: 0xf06595,
            emissive: 0x845ef7,
            emissiveIntensity: 0.55,
            roughness: 0.2
          })
        );
      case 'blaster-rocket': {
        const g = new THREE.Group();
        const body = new THREE.Mesh(
          new THREE.ConeGeometry(0.085, 0.34, 12),
          new THREE.MeshStandardMaterial({ color: 0xff6b6b, emissive: 0xff922b, emissiveIntensity: 0.3 })
        );
        body.rotation.x = Math.PI / 2;
        g.add(body);
        const flame = new THREE.Mesh(
          new THREE.SphereGeometry(0.06, 10, 10),
          new THREE.MeshBasicMaterial({ color: 0xffd43b })
        );
        flame.position.set(0, 0, -0.18);
        g.add(flame);
        return g;
      }
      case 'blaster-star':
      default:
        return new THREE.Mesh(
          new THREE.OctahedronGeometry(0.13, 0),
          new THREE.MeshStandardMaterial({
            color: 0xffd43b,
            emissive: 0xfcc419,
            emissiveIntensity: 0.65,
            roughness: 0.15
          })
        );
    }
  }

  function fireBlasterAt(targetRecord, blasterSkin = 'blaster-star', onImpact = null) {
    if (!targetRecord || !targetRecord.group) {
      onImpact?.();
      return;
    }

    const start = new THREE.Vector3(0, -0.52, -0.6).applyQuaternion(camera.quaternion).add(camera.position);
    const end = targetRecord.group.position.clone();
    const mesh = makeProjectileMesh(blasterSkin);
    mesh.position.copy(start);
    mesh.lookAt(end);
    scene.add(mesh);

    projectiles.push({
      mesh,
      start,
      end,
      life: 0,
      duration: 0.16,
      blasterSkin,
      onImpact
    });
  }

  function popTarget(record) {
    if (!record || record.popped) return;
    record.popped = true;
    spawnConfettiBurst(record.group.position.clone());
    scene.remove(record.group);
    disposeObjectTree(record.group);
  }

  function wobbleTarget(record) {
    if (!record || record.popped) return;
    record.wobbleTime = 0.52;
  }

  // ===== FLASHCARD 3D ANCHOR MODE =====
  function showFlashcardModel(modelKey, nx = 0.5, ny = 0.48, sizeRatio = 0.36) {
    if (currentFlashcardKey !== modelKey || !flashcardAnchor) {
      hideFlashcardModel();
      const model = buildProceduralModel(modelKey);
      const wrap = new THREE.Group();
      wrap.add(model);

      // Soft magical floating halo ring beneath the card model
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.5, 0.03, 10, 32),
        new THREE.MeshBasicMaterial({ color: 0xffd43b, transparent: true, opacity: 0.8 })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.set(0, -0.42, 0);
      wrap.add(ring);

      wrap.scale.setScalar(0.01);
      scene.add(wrap);
      flashcardAnchor = wrap;
      currentFlashcardKey = modelKey;
    }

    const ndcX = (nx - 0.5) * 2;
    const ndcY = -(ny - 0.5) * 2;
    const worldPt = new THREE.Vector3(ndcX, ndcY, 0.5).unproject(camera);
    const dir = worldPt.sub(camera.position).normalize();
    flashcardTargetPos.copy(camera.position).addScaledVector(dir, 2.2);
    const isPortrait = camera.aspect < 0.78;
    const maxScale = isPortrait ? 0.92 : 1.35;
    const minScale = isPortrait ? 0.62 : 0.85;
    flashcardTargetScale = THREE.MathUtils.clamp(sizeRatio * 2.2, minScale, maxScale);
  }

  function hideFlashcardModel() {
    if (flashcardAnchor) {
      scene.remove(flashcardAnchor);
      disposeObjectTree(flashcardAnchor);
      flashcardAnchor = null;
      currentFlashcardKey = null;
    }
  }

  function raycastFromNdc(ndc) {
    const activeColliders = targets.filter((t) => !t.popped && t.collider).map((t) => t.collider);
    if (activeColliders.length === 0) return null;
    raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(activeColliders, false);
    if (hits.length === 0) return null;
    return hits[0].object.userData.target || null;
  }

  function raycastPoint(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    return raycastFromNdc(pointerNdc);
  }

  function getCorrectTargetDirection() {
    const correct = targets.find((t) => !t.popped && t.option.isCorrect);
    if (!correct) return null;

    tempVec.copy(correct.group.position);
    tempVec.project(camera);

    const camForward = new THREE.Vector3(0, 0, -1).applyQuaternion(camera.quaternion);
    const toTarget = correct.group.position.clone().sub(camera.position).normalize();
    const isBehind = camForward.dot(toTarget) < 0;

    if (isBehind) {
      const camRight = new THREE.Vector3(1, 0, 0).applyQuaternion(camera.quaternion);
      return camRight.dot(toTarget) < 0 ? 'left' : 'right';
    }
    if (tempVec.x < -0.78) return 'left';
    if (tempVec.x > 0.78) return 'right';
    return 'visible';
  }

  function update(dt) {
    const safeDt = Math.min(dt, 0.05);
    elapsed += safeDt;

    for (const t of targets) {
      if (t.popped) continue;

      t.spawnAge += safeDt;
      const scaleProgress = Math.min(1, t.spawnAge / 0.35);
      const overshoot = 1 - Math.pow(1 - scaleProgress, 3) + Math.sin(scaleProgress * Math.PI) * 0.12;
      t.group.scale.setScalar(scaleProgress < 1 ? Math.max(0.01, overshoot) : 1);

      const bobY = Math.sin(elapsed * 2.1 + t.phase) * 0.075;
      let wobbleX = 0;
      let wobbleZRot = Math.sin(elapsed * 1.4 + t.phase) * 0.045;

      if (t.wobbleTime > 0) {
        t.wobbleTime = Math.max(0, t.wobbleTime - safeDt);
        wobbleX = Math.sin(t.wobbleTime * 42) * 0.16 * (t.wobbleTime / 0.52);
        wobbleZRot += Math.sin(t.wobbleTime * 36) * 0.22;
      }

      t.group.position.set(t.basePos.x + wobbleX, t.basePos.y + bobY, t.basePos.z);

      if (t.spinModel) {
        t.spinModel.rotation.y += safeDt * 1.05;
      } else if (t.faceCameraAll) {
        t.group.lookAt(camera.position);
        t.group.rotation.z += wobbleZRot;
      } else {
        t.group.lookAt(camera.position.x, t.group.position.y, camera.position.z);
        t.group.rotation.z = wobbleZRot;
      }
    }

    // Update blaster projectiles
    for (let i = projectiles.length - 1; i >= 0; i -= 1) {
      const pr = projectiles[i];
      pr.life += safeDt;
      const t = Math.min(1, pr.life / pr.duration);
      pr.mesh.position.lerpVectors(pr.start, pr.end, t);
      if (pr.blasterSkin === 'blaster-star' || pr.blasterSkin === 'blaster-rainbow') {
        pr.mesh.rotation.z += safeDt * 18;
        pr.mesh.rotation.x += safeDt * 10;
      }
      if (t >= 1) {
        scene.remove(pr.mesh);
        disposeObjectTree(pr.mesh);
        const cb = pr.onImpact;
        projectiles.splice(i, 1);
        cb?.();
      }
    }

    // Update shockwave rings
    for (let i = shockwaves.length - 1; i >= 0; i -= 1) {
      const s = shockwaves[i];
      s.life += safeDt;
      const t = s.life / s.maxLife;
      if (t >= 1) {
        scene.remove(s.mesh);
        disposeObjectTree(s.mesh);
        shockwaves.splice(i, 1);
        continue;
      }
      s.mesh.scale.setScalar(1 + t * 3.8);
      s.mesh.material.opacity = (1 - t) * 0.9;
      s.mesh.lookAt(camera.position);
    }

    // Update confetti
    for (let i = confettiParticles.length - 1; i >= 0; i -= 1) {
      const p = confettiParticles[i];
      p.life += safeDt;
      if (p.life >= p.maxLife) {
        scene.remove(p.mesh);
        disposeObjectTree(p.mesh);
        confettiParticles.splice(i, 1);
        continue;
      }
      p.velocity.y -= 5.8 * safeDt;
      p.mesh.position.addScaledVector(p.velocity, safeDt);
      p.mesh.rotation.x += p.rotSpeed.x * safeDt;
      p.mesh.rotation.y += p.rotSpeed.y * safeDt;
      p.mesh.rotation.z += p.rotSpeed.z * safeDt;
      p.mesh.scale.setScalar(Math.max(0.01, 1 - p.life / p.maxLife));
    }

    // Smoothly animate flashcard anchored 3D model
    if (flashcardAnchor) {
      flashcardAnchor.position.lerp(flashcardTargetPos, 0.22);
      const bob = Math.sin(elapsed * 2.8) * 0.06;
      flashcardAnchor.position.y += bob * 0.1;
      const s = THREE.MathUtils.lerp(flashcardAnchor.scale.x, flashcardTargetScale, 0.2);
      flashcardAnchor.scale.setScalar(s);
      flashcardAnchor.rotation.y += safeDt * 1.1;
    }

    renderer.render(scene, camera);

    return {
      hoveringTarget: raycastFromNdc(centerNdc),
      correctDirection: getCorrectTargetDirection()
    };
  }

  function resize() {
    const w = Math.max(container.clientWidth, window.innerWidth, 1);
    const h = Math.max(container.clientHeight, window.innerHeight, 1);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 0.78 ? 72 : 65;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  }

  function dispose() {
    clearTargets();
    clearEffects();
    hideFlashcardModel();
    renderer.dispose();
    container.innerHTML = '';
  }

  return {
    scene,
    camera,
    renderer,
    spawnTargets,
    clearTargets,
    fireBlasterAt,
    popTarget,
    wobbleTarget,
    showFlashcardModel,
    hideFlashcardModel,
    raycastPoint,
    update,
    resize,
    dispose
  };
}
