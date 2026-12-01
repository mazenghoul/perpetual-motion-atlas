import * as THREE from 'three';

function makeWoodTexture(baseHex = '#593720', grainHex = '#3a2111') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    ctx.strokeStyle = i % 3 === 0 ? grainHex : 'rgba(255,215,170,0.06)';
    ctx.lineWidth = 1 + Math.random() * 2.5;
    ctx.beginPath();
    const y = Math.random() * 256;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + (Math.random() - 0.5) * 14, 170, y + (Math.random() - 0.5) * 14, 256, y);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeBrushedMetalTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 2) {
    const v = 115 + Math.floor(Math.random() * 35);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.fillRect(0, y, 256, 1 + Math.random());
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeAstrolabeTexture(accentColor = '#dfa954', numeral = '') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const cx = 256, cy = 256;

  // Deep obsidian stone base
  const grad = ctx.createRadialGradient(cx, cy, 20, cx, cy, 256);
  grad.addColorStop(0, '#171c2b');
  grad.addColorStop(0.75, '#0d111c');
  grad.addColorStop(1, '#080b13');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  // Concentric engraved brass rings
  ctx.strokeStyle = accentColor;
  [242, 224, 188, 126, 58].forEach((r, idx) => {
    ctx.globalAlpha = idx === 0 ? 0.85 : 0.32;
    ctx.lineWidth = idx === 0 ? 3 : 1.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // Degree ticks
  ctx.globalAlpha = 0.65;
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const major = i % 6 === 0;
    const r0 = major ? 210 : 224;
    const r1 = 238;
    ctx.lineWidth = major ? 2 : 1;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    ctx.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    ctx.stroke();
  }

  // Compass crosshairs
  ctx.globalAlpha = 0.2;
  ctx.lineWidth = 1;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 58, cy + Math.sin(a) * 58);
    ctx.lineTo(cx + Math.cos(a) * 210, cy + Math.sin(a) * 210);
    ctx.stroke();
  }

  // Subtle Roman numeral watermark on front edge
  if (numeral) {
    ctx.globalAlpha = 0.82;
    ctx.fillStyle = accentColor;
    ctx.font = 'bold 28px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numeral, cx, cy + 160);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeGlowSpriteTexture(innerColor = '#ffffff', outerColor = 'rgba(70,214,245,0)') {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, innerColor);
  g.addColorStop(0.35, innerColor);
  g.addColorStop(1, outerColor);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function makeFloorGridTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#070a12';
  ctx.fillRect(0, 0, 512, 512);

  // Fine observatory blueprint grid
  ctx.strokeStyle = 'rgba(222, 174, 96, 0.08)';
  ctx.lineWidth = 1;
  const step = 64;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(72, 214, 245, 0.14)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(0, 0, 512, 512);

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(18, 18);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMaterialLibrary() {
  const woodTex = makeWoodTexture('#6b4125', '#3e2311');
  const darkWoodTex = makeWoodTexture('#3f2617', '#21120a');
  const brushed = makeBrushedMetalTexture();

  const mats = {
    brass: new THREE.MeshStandardMaterial({
      color: 0xdca74f,
      metalness: 0.88,
      roughness: 0.24,
      roughnessMap: brushed
    }),
    agedBronze: new THREE.MeshStandardMaterial({
      color: 0x8f6737,
      metalness: 0.8,
      roughness: 0.38,
      roughnessMap: brushed
    }),
    copper: new THREE.MeshStandardMaterial({
      color: 0xd17947,
      metalness: 0.88,
      roughness: 0.25,
      roughnessMap: brushed
    }),
    bluedSteel: new THREE.MeshStandardMaterial({
      color: 0x3b4d6b,
      metalness: 0.85,
      roughness: 0.28
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xdce5f2,
      metalness: 0.96,
      roughness: 0.1
    }),
    mercury: new THREE.MeshStandardMaterial({
      color: 0xeaf2ff,
      metalness: 1.0,
      roughness: 0.04,
      emissive: 0x1c2c44,
      emissiveIntensity: 0.35
    }),
    iron: new THREE.MeshStandardMaterial({
      color: 0x464e5c,
      metalness: 0.82,
      roughness: 0.35
    }),
    walnut: new THREE.MeshStandardMaterial({
      map: woodTex,
      roughness: 0.58,
      metalness: 0.05
    }),
    darkOak: new THREE.MeshStandardMaterial({
      map: darkWoodTex,
      roughness: 0.65,
      metalness: 0.04
    }),
    obsidian: new THREE.MeshStandardMaterial({
      color: 0x121725,
      roughness: 0.22,
      metalness: 0.25
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xc8ebff,
      transparent: true,
      opacity: 0.24,
      roughness: 0.06,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    glassStrong: new THREE.MeshPhysicalMaterial({
      color: 0xdff5ff,
      transparent: true,
      opacity: 0.34,
      roughness: 0.05,
      metalness: 0.08,
      clearcoat: 1.0,
      depthWrite: false
    }),
    water: new THREE.MeshPhysicalMaterial({
      color: 0x2299e6,
      emissive: 0x0b3a66,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.68,
      roughness: 0.08,
      metalness: 0.05,
      clearcoat: 1.0
    }),
    brine: new THREE.MeshPhysicalMaterial({
      color: 0x3ecfb2,
      emissive: 0x104c45,
      emissiveIntensity: 0.35,
      transparent: true,
      opacity: 0.72,
      roughness: 0.1,
      clearcoat: 0.9
    }),
    ammonia: new THREE.MeshPhysicalMaterial({
      color: 0x45d8ff,
      emissive: 0x136285,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.66,
      roughness: 0.08
    }),
    magnetNorth: new THREE.MeshStandardMaterial({
      color: 0xd93b3b,
      emissive: 0x5c1111,
      emissiveIntensity: 0.45,
      metalness: 0.55,
      roughness: 0.32
    }),
    magnetSouth: new THREE.MeshStandardMaterial({
      color: 0x2d68d6,
      emissive: 0x0e235c,
      emissiveIntensity: 0.45,
      metalness: 0.55,
      roughness: 0.32
    }),
    hotEmissive: new THREE.MeshStandardMaterial({
      color: 0xff6e3b,
      emissive: 0xff4b1f,
      emissiveIntensity: 1.25,
      roughness: 0.25
    }),
    coldEmissive: new THREE.MeshStandardMaterial({
      color: 0x46d6f5,
      emissive: 0x1ea7e8,
      emissiveIntensity: 1.1,
      roughness: 0.25
    }),
    goldEmissive: new THREE.MeshStandardMaterial({
      color: 0xffd56b,
      emissive: 0xf0a629,
      emissiveIntensity: 1.1,
      roughness: 0.2
    }),
    violetEmissive: new THREE.MeshStandardMaterial({
      color: 0xb682ff,
      emissive: 0x7b3ef0,
      emissiveIntensity: 1.1,
      transparent: true,
      opacity: 0.78,
      roughness: 0.2
    }),
    spongeDry: new THREE.MeshStandardMaterial({
      color: 0xd4a44a,
      roughness: 0.92,
      metalness: 0.02
    }),
    spongeWet: new THREE.MeshStandardMaterial({
      color: 0x2c6ca8,
      roughness: 0.65,
      metalness: 0.08
    }),
    mirrorSilver: new THREE.MeshStandardMaterial({
      color: 0xf4f0e4,
      metalness: 0.98,
      roughness: 0.06,
      side: THREE.DoubleSide
    }),
    glowGoldTex: makeGlowSpriteTexture('rgba(255,218,125,0.95)', 'rgba(255,170,40,0)'),
    glowCyanTex: makeGlowSpriteTexture('rgba(120,235,255,0.95)', 'rgba(30,170,255,0)'),
    glowHotTex: makeGlowSpriteTexture('rgba(255,120,75,0.95)', 'rgba(255,50,20,0)')
  };

  return mats;
}

// Reusable sculptural helpers
export function createAFrameStand(mats, width = 1.9, height = 1.95, spreadZ = 0.72) {
  const g = new THREE.Group();
  const legMat = mats.darkOak;
  const footMat = mats.brass;

  // Base plinth bars
  const baseL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, spreadZ * 2.15), legMat);
  baseL.position.set(-width * 0.5, 0.05, 0);
  const baseR = baseL.clone();
  baseR.position.x = width * 0.5;
  g.add(baseL, baseR);

  // Connecting floor rail
  const rail = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.08, 0.14), footMat);
  rail.position.set(0, 0.05, 0);
  g.add(rail);

  // Two A-frames on left/right of axle (z-offset)
  [-width * 0.5, width * 0.5].forEach((xPos) => {
    [-1, 1].forEach((dir) => {
      const len = Math.hypot(height, spreadZ * 0.85);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.055, len, 12), legMat);
      leg.position.set(xPos, height * 0.5, dir * spreadZ * 0.42);
      leg.rotation.x = -dir * Math.atan2(spreadZ * 0.85, height);
      g.add(leg);
    });
    // Bearing pillow block
    const pillow = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.16, 16), footMat);
    pillow.rotation.z = Math.PI / 2;
    pillow.position.set(xPos, height, 0);
    g.add(pillow);
  });

  // Main horizontal axle
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, width + 0.36, 16), mats.chrome);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, height, 0);
  g.add(axle);

  return g;
}

export function createSpokedWheel(mats, radius = 1.25, thickness = 0.12, spokes = 8, rimMat = null, spokeMat = null) {
  const g = new THREE.Group();
  const rMat = rimMat || mats.brass;
  const sMat = spokeMat || mats.walnut;

  const outerRim = new THREE.Mesh(new THREE.TorusGeometry(radius, thickness * 0.55, 16, 64), rMat);
  g.add(outerRim);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.86, thickness * 0.24, 12, 48), mats.agedBronze);
  g.add(innerRing);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, thickness * 1.6, 20), mats.brass);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);

  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.036, radius * 1.9, 10), sMat);
    sp.rotation.z = a;
    g.add(sp);
  }
  return g;
}

export function createGear(mats, radius = 0.42, teeth = 14, width = 0.08, mat = null) {
  const g = new THREE.Group();
  const m = mat || mats.brass;
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), m);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.09, width * 0.92), m);
    tooth.position.set(Math.cos(a) * (radius + 0.03), Math.sin(a) * (radius + 0.03), 0);
    tooth.rotation.z = a - Math.PI / 2;
    g.add(tooth);
  }
  return g;
}

export function createVectorArrow(color = 0x46d6f5, length = 0.7) {
  const g = new THREE.Group();
  const mat = new THREE.MeshBasicMaterial({ color });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, Math.max(0.05, length - 0.16), 8), mat);
  shaft.position.y = (length - 0.16) * 0.5;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.18, 10), mat);
  head.position.y = length - 0.08;
  g.add(shaft, head);
  g.userData.setLength = (newLen) => {
    const clamped = Math.max(0.18, Math.min(2.2, newLen));
    shaft.scale.y = Math.max(0.1, (clamped - 0.16) / Math.max(0.05, length - 0.16));
    shaft.position.y = (clamped - 0.16) * 0.5;
    head.position.y = clamped - 0.08;
  };
  return g;
}

export function createPedestal(mats, kind = 1, numeral = '') {
  const g = new THREE.Group();
  const accent = kind === 1 ? '#f5a142' : '#46d6f5';
  const astrolabeTex = makeAstrolabeTexture(accent, numeral);

  // Main obsidian cylindrical drum
  const topCap = new THREE.Mesh(
    new THREE.CylinderGeometry(1.75, 1.82, 0.18, 48),
    [
      mats.obsidian,
      new THREE.MeshStandardMaterial({ map: astrolabeTex, roughness: 0.28, metalness: 0.35 }),
      mats.obsidian
    ]
  );
  topCap.position.y = -0.09;
  g.add(topCap);

  // Brass astrolabe bezel ring
  const bezel = new THREE.Mesh(new THREE.TorusGeometry(1.79, 0.035, 14, 64), mats.brass);
  bezel.rotation.x = Math.PI / 2;
  bezel.position.y = -0.01;
  g.add(bezel);

  // Glowing thermodynamic kind ring
  const glowMat = new THREE.MeshBasicMaterial({
    color: kind === 1 ? 0xf5a142 : 0x46d6f5,
    transparent: true,
    opacity: 0.72
  });
  const glowRing = new THREE.Mesh(new THREE.TorusGeometry(1.86, 0.014, 8, 64), glowMat);
  glowRing.rotation.x = Math.PI / 2;
  glowRing.position.y = -0.17;
  g.add(glowRing);

  // Stepped architectural base
  const column = new THREE.Mesh(new THREE.CylinderGeometry(1.52, 1.68, 0.65, 32), mats.obsidian);
  column.position.y = -0.5;
  g.add(column);

  const footRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.04, 12, 48), mats.agedBronze);
  footRing.rotation.x = Math.PI / 2;
  footRing.position.y = -0.82;
  g.add(footRing);

  return g;
}

export function createGlowSprite(texture, colorHex, scale = 0.6) {
  const mat = new THREE.SpriteMaterial({
    map: texture,
    color: colorHex,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const s = new THREE.Sprite(mat);
  s.scale.set(scale, scale, 1);
  return s;
}
