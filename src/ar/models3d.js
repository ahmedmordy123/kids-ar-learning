import * as THREE from 'three';

function makeStd(color, roughness = 0.28, metalness = 0.08, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra });
}

export function createStarGeometry(outerR = 0.48, innerR = 0.22, depth = 0.16) {
  const shape = new THREE.Shape();
  const points = 5;
  for (let i = 0; i < points * 2; i += 1) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = -Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.04,
    bevelSegments: 2
  });
  geo.center();
  return geo;
}

export function addCuteEyes(parent, zOffset = 0.36, yOffset = 0.06, spread = 0.14, scale = 1) {
  const eyeGeo = new THREE.SphereGeometry(0.072 * scale, 14, 14);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilGeo = new THREE.SphereGeometry(0.036 * scale, 10, 10);
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });

  [-spread, spread].forEach((x) => {
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(x, yOffset, zOffset);
    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(0, -0.004 * scale, 0.05 * scale);
    eye.add(pupil);
    parent.add(eye);
  });
}

function buildApple() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.38, 24, 24), makeStd(0xff4d4f, 0.22));
  body.scale.set(1.06, 0.96, 1.0);
  g.add(body);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.042, 0.22, 10), makeStd(0x6b4423, 0.7));
  stem.position.set(0, 0.42, 0);
  stem.rotation.z = -0.18;
  g.add(stem);

  const leaf = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 14), makeStd(0x40c057, 0.35));
  leaf.scale.set(1.3, 0.45, 0.6);
  leaf.position.set(0.14, 0.42, 0.02);
  leaf.rotation.z = 0.45;
  g.add(leaf);
  return g;
}

function buildCat() {
  const g = new THREE.Group();
  const fur = makeStd(0xff922b, 0.45);
  const innerEar = makeStd(0xffb8d1, 0.5);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 24), fur);
  head.scale.set(1.08, 0.94, 0.95);
  g.add(head);

  [-0.24, 0.24].forEach((x, idx) => {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.28, 4), fur);
    ear.position.set(x, 0.33, 0.02);
    ear.rotation.z = idx === 0 ? 0.32 : -0.32;
    ear.rotation.y = Math.PI / 4;
    g.add(ear);

    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 4), innerEar);
    inner.position.set(x, 0.31, 0.09);
    inner.rotation.z = idx === 0 ? 0.32 : -0.32;
    inner.rotation.y = Math.PI / 4;
    g.add(inner);
  });

  addCuteEyes(g, 0.31, 0.05, 0.14, 0.95);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), makeStd(0xff6b8b, 0.3));
  nose.position.set(0, -0.05, 0.34);
  g.add(nose);
  return g;
}

function buildSun() {
  const g = new THREE.Group();
  const core = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 24, 24),
    makeStd(0xffd43b, 0.25, 0.1, { emissive: 0xffa94d, emissiveIntensity: 0.45 })
  );
  g.add(core);

  const rayMat = makeStd(0xffa94d, 0.3, 0.05, { emissive: 0xff922b, emissiveIntensity: 0.3 });
  for (let i = 0; i < 8; i += 1) {
    const angle = (i * Math.PI * 2) / 8;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.22, 10), rayMat);
    ray.position.set(Math.cos(angle) * 0.46, Math.sin(angle) * 0.46, 0);
    ray.rotation.z = angle - Math.PI / 2;
    g.add(ray);
  }
  addCuteEyes(g, 0.29, 0.04, 0.11, 0.85);
  return g;
}

function buildDog() {
  const g = new THREE.Group();
  const brown = makeStd(0xb07d4f, 0.5);
  const dark = makeStd(0x6b4423, 0.55);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.34, 24, 24), brown);
  g.add(head);

  [-0.31, 0.31].forEach((x, idx) => {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), dark);
    ear.scale.set(0.65, 1.45, 0.5);
    ear.position.set(x, -0.02, 0.02);
    ear.rotation.z = idx === 0 ? 0.25 : -0.25;
    g.add(ear);
  });

  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 14), makeStd(0xf3d9b1, 0.5));
  snout.scale.set(1.25, 0.78, 0.9);
  snout.position.set(0, -0.1, 0.27);
  g.add(snout);

  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), makeStd(0x1e293b, 0.2));
  nose.position.set(0, -0.05, 0.39);
  g.add(nose);

  addCuteEyes(g, 0.29, 0.08, 0.13, 0.9);
  return g;
}

function buildFish() {
  const g = new THREE.Group();
  const bodyMat = makeStd(0x22b8cf, 0.26, 0.1);
  const finMat = makeStd(0xff922b, 0.35);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.32, 22, 22), bodyMat);
  body.scale.set(1.3, 0.85, 0.65);
  g.add(body);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.32, 4), finMat);
  tail.position.set(-0.46, 0, 0);
  tail.rotation.z = -Math.PI / 2;
  tail.scale.set(1, 1, 0.35);
  g.add(tail);

  const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.22, 4), finMat);
  dorsal.position.set(-0.02, 0.31, 0);
  dorsal.scale.set(1.2, 1, 0.35);
  g.add(dorsal);

  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  eye.position.set(0.24, 0.06, 0.17);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.038, 10, 10), new THREE.MeshBasicMaterial({ color: 0x1e293b }));
  pupil.position.set(0.02, 0, 0.05);
  eye.add(pupil);
  g.add(eye);
  return g;
}

function buildCar() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 0.42), makeStd(0xff4d4f, 0.26, 0.2));
  body.position.set(0, -0.06, 0);
  g.add(body);

  const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.36), makeStd(0x74c0fc, 0.18, 0.2));
  cabin.position.set(-0.04, 0.15, 0);
  g.add(cabin);

  const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16);
  const wheelMat = makeStd(0x212529, 0.65);
  [
    [-0.22, -0.18, 0.21],
    [0.22, -0.18, 0.21],
    [-0.22, -0.18, -0.21],
    [0.22, -0.18, -0.21]
  ].forEach(([x, y, z]) => {
    const w = new THREE.Mesh(wheelGeo, wheelMat);
    w.rotation.x = Math.PI / 2;
    w.position.set(x, y, z);
    g.add(w);
  });

  const lightMat = new THREE.MeshBasicMaterial({ color: 0xffec99 });
  [-0.12, 0.12].forEach((z) => {
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 10), lightMat);
    lamp.position.set(0.39, -0.04, z);
    g.add(lamp);
  });
  return g;
}

function buildBook() {
  const g = new THREE.Group();
  const cover = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.68, 0.16), makeStd(0x339af0, 0.38));
  g.add(cover);

  const pages = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.6, 0.12), makeStd(0xffffff, 0.65));
  pages.position.set(0.03, 0, 0.028);
  g.add(pages);

  const spine = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.68, 0.18), makeStd(0x1864ab, 0.4));
  spine.position.set(-0.24, 0, 0);
  g.add(spine);

  const ribbon = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.26, 0.04), makeStd(0xffd43b, 0.35));
  ribbon.position.set(0.08, -0.34, 0.09);
  g.add(ribbon);
  return g;
}

function buildBanana() {
  const g = new THREE.Group();
  const yellow = makeStd(0xffd43b, 0.3);
  const tipMat = makeStd(0x5c3d2e, 0.7);
  const segCount = 6;
  for (let i = 0; i < segCount; i += 1) {
    const t = i / (segCount - 1);
    const angle = (t - 0.5) * 1.45;
    const x = Math.sin(angle) * 0.42;
    const y = Math.cos(angle) * 0.34 - 0.18;
    const r = 0.085 + Math.sin(t * Math.PI) * 0.035;
    const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 14), yellow);
    seg.scale.set(1.25, 0.95, 0.95);
    seg.position.set(x, -y, 0);
    g.add(seg);
  }
  const tipL = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.1, 8), tipMat);
  tipL.position.set(-0.31, -0.02, 0);
  tipL.rotation.z = 0.65;
  g.add(tipL);
  const tipR = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.1, 8), tipMat);
  tipR.position.set(0.31, -0.02, 0);
  tipR.rotation.z = -0.65;
  g.add(tipR);
  return g;
}

function buildHouse() {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.46, 0.52), makeStd(0xfff3bf, 0.55));
  wall.position.set(0, -0.1, 0);
  g.add(wall);

  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.49, 0.38, 4), makeStd(0xff6b6b, 0.4));
  roof.position.set(0, 0.31, 0);
  roof.rotation.y = Math.PI / 4;
  g.add(roof);

  const door = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.25, 0.05), makeStd(0x8d5524, 0.6));
  door.position.set(0, -0.2, 0.26);
  g.add(door);

  const winMat = makeStd(0x74c0fc, 0.2, 0.1, { emissive: 0x339af0, emissiveIntensity: 0.25 });
  [-0.17, 0.17].forEach((x) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 0.04), winMat);
    win.position.set(x, -0.01, 0.26);
    g.add(win);
  });
  return g;
}

function buildStarModel() {
  const g = new THREE.Group();
  const mesh = new THREE.Mesh(
    createStarGeometry(0.46, 0.21, 0.16),
    makeStd(0xffd43b, 0.22, 0.25, { emissive: 0xfcc419, emissiveIntensity: 0.28 })
  );
  g.add(mesh);
  addCuteEyes(g, 0.12, 0.02, 0.1, 0.85);
  return g;
}

/**
 * Builds one of the 10 detailed procedural toy 3D models.
 */
export function buildProceduralModel(key) {
  switch (String(key || '').toLowerCase()) {
    case 'apple':
      return buildApple();
    case 'cat':
      return buildCat();
    case 'sun':
      return buildSun();
    case 'dog':
      return buildDog();
    case 'fish':
      return buildFish();
    case 'car':
      return buildCar();
    case 'star':
      return buildStarModel();
    case 'book':
      return buildBook();
    case 'banana':
      return buildBanana();
    case 'house':
      return buildHouse();
    default:
      return buildStarModel();
  }
}

export function buildShapeGeometrySpec(shapeType) {
  switch (shapeType) {
    case 'cube':
      return { geo: new THREE.BoxGeometry(0.66, 0.66, 0.66), zEye: 0.33, eyeSpread: 0.14, eyeY: 0.06 };
    case 'pyramid':
      return { geo: new THREE.ConeGeometry(0.48, 0.82, 4), zEye: 0.25, eyeSpread: 0.1, eyeY: -0.02 };
    case 'cylinder':
      return { geo: new THREE.CylinderGeometry(0.34, 0.34, 0.74, 24), zEye: 0.33, eyeSpread: 0.12, eyeY: 0.06 };
    case 'star':
      return { geo: createStarGeometry(0.48, 0.22, 0.16), zEye: 0.12, eyeSpread: 0.11, eyeY: 0.02 };
    case 'cone':
      return { geo: new THREE.ConeGeometry(0.4, 0.84, 24), zEye: 0.24, eyeSpread: 0.095, eyeY: -0.04 };
    case 'sphere':
    default:
      return { geo: new THREE.SphereGeometry(0.42, 28, 28), zEye: 0.39, eyeSpread: 0.14, eyeY: 0.06 };
  }
}
