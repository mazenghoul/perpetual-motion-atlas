import * as THREE from 'three';
import { OrbitControls } from 'three/addons/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/RoomEnvironment.js';
import { EXHIBITS } from './catalog.js';
import {
  createMaterialLibrary,
  createPedestal,
  makeFloorGridTexture
} from './materials.js';
import { createFirstKindMachine } from './machines/firstKind.js';
import { createSecondKindMachine } from './machines/secondKind.js';
import { Soundscape } from './audio.js';

// =========================================================================
// STATE
// =========================================================================
const state = {
  activeIndex: 0,
  mode: 'dream', // 'dream' | 'reality'
  showVectors: true,
  paused: false,
  rotundaMode: false,
  filterKind: 'all', // 'all' | '1' | '2'
  params: Object.fromEntries(EXHIBITS.map((e) => [e.id, e.param.default]))
};

const sound = new Soundscape();

// =========================================================================
// SCENE, RENDERER & LIGHTING
// =========================================================================
function isMobileViewport() {
  return window.innerWidth <= 820;
}

const container = document.getElementById('canvas-container');
const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobileViewport() ? 1.75 : 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.18;
renderer.outputColorSpace = THREE.SRGBColorSpace;
container.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060912);
scene.fog = new THREE.FogExp2(0x060912, 0.0155);

// Realistic metallic & glass environment reflections
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const camera = new THREE.PerspectiveCamera(44, window.innerWidth / window.innerHeight, 0.1, 140);
camera.position.set(0, 6, 12);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.065;
controls.maxPolarAngle = Math.PI * 0.485;
controls.minDistance = 2.4;
controls.maxDistance = 76;

// Museum Lighting
const hemiLight = new THREE.HemisphereLight(0xd9e8ff, 0x1a1510, 0.72);
scene.add(hemiLight);

const keySpot = new THREE.SpotLight(0xffe6bd, 42, 26, Math.PI * 0.28, 0.55, 1.35);
keySpot.position.set(0, 9.5, 4);
scene.add(keySpot);
scene.add(keySpot.target);

const rimLight = new THREE.PointLight(0x46d6f5, 12, 16, 1.4);
scene.add(rimLight);

const rotundaOverhead = new THREE.PointLight(0xe0b56d, 55, 58, 1.2);
rotundaOverhead.position.set(0, 14, 0);
scene.add(rotundaOverhead);

// =========================================================================
// ARCHITECTURAL OBSERVATORY ENVIRONMENT
// =========================================================================
const mats = createMaterialLibrary();

// Engraved observatory floor (deep obsidian slate so brass & glass pop cleanly)
const floorTex = makeFloorGridTexture();
const floorMesh = new THREE.Mesh(
  new THREE.CircleGeometry(64, 72),
  new THREE.MeshStandardMaterial({
    map: floorTex,
    color: 0x6b7794,
    roughness: 0.78,
    metalness: 0.12,
    envMapIntensity: 0.22
  })
);
floorMesh.rotation.x = -Math.PI / 2;
floorMesh.position.y = -0.85;
scene.add(floorMesh);

// Grand Rotunda Architectural Brass Rings & Center Astrolabe Medallion
const ROTUNDA_RADIUS = 16.5;
[4.2, 11.8, ROTUNDA_RADIUS - 2.3, ROTUNDA_RADIUS + 2.3, 22.5].forEach((r, idx) => {
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(r, idx === 2 || idx === 3 ? 0.055 : 0.028, 10, 120),
    idx % 2 === 0 ? mats.brass : mats.agedBronze
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.83;
  scene.add(ring);
});

// Subtle West (First Kind Amber) & East (Second Kind Cyan) floor arc guides
const westArc = new THREE.Mesh(
  new THREE.RingGeometry(ROTUNDA_RADIUS - 2.1, ROTUNDA_RADIUS - 1.98, 64, 1, Math.PI * 0.55, Math.PI * 0.9),
  new THREE.MeshBasicMaterial({ color: 0xf5a142, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
);
westArc.rotation.x = -Math.PI / 2;
westArc.position.y = -0.82;
scene.add(westArc);

const eastArc = new THREE.Mesh(
  new THREE.RingGeometry(ROTUNDA_RADIUS - 2.1, ROTUNDA_RADIUS - 1.98, 64, 1, -Math.PI * 0.45, Math.PI * 0.9),
  new THREE.MeshBasicMaterial({ color: 0x46d6f5, transparent: true, opacity: 0.35, side: THREE.DoubleSide })
);
eastArc.rotation.x = -Math.PI / 2;
eastArc.position.y = -0.82;
scene.add(eastArc);

// Central sculptural observatory armillary monument in the middle of the Rotunda
const centerMonument = new THREE.Group();
centerMonument.position.set(0, -0.85, 0);
const monPlinth = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.9, 0.55, 32), mats.obsidian);
monPlinth.position.y = 0.28;
const monRing1 = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.03, 12, 64), mats.brass);
monRing1.position.y = 2.1;
const monRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.025, 12, 48), mats.copper);
monRing2.position.y = 2.1;
monRing2.rotation.y = Math.PI / 3;
const monCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 1), mats.goldEmissive);
monCore.position.y = 2.1;
centerMonument.add(monPlinth, monRing1, monRing2, monCore);
scene.add(centerMonument);

// Celestial dust motes floating through the observatory
const dustCount = 420;
const dustPos = new Float32Array(dustCount * 3);
for (let i = 0; i < dustCount; i++) {
  const rad = 2 + Math.random() * 26;
  const ang = Math.random() * Math.PI * 2;
  dustPos[i * 3] = Math.cos(ang) * rad;
  dustPos[i * 3 + 1] = 0.2 + Math.random() * 11;
  dustPos[i * 3 + 2] = Math.sin(ang) * rad;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
const dustMat = new THREE.PointsMaterial({
  color: 0xf5d69b,
  size: 0.075,
  transparent: true,
  opacity: 0.45,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const dustPoints = new THREE.Points(dustGeo, dustMat);
scene.add(dustPoints);

// =========================================================================
// BUILD ALL 18 EXHIBITS ON ROTUNDA PEDESTALS
// =========================================================================
const exhibitInstances = [];
const clickTargets = []; // Invisible hit cylinders for smooth Rotunda raycasting

EXHIBITS.forEach((meta, idx) => {
  const isFirst = meta.kind === 1;
  const wingIdx = isFirst ? idx : idx - 9; // 0..8 within each wing
  // West Wing (1st Kind): angles around Left semicircle; East Wing (2nd Kind): Right semicircle
  const t = wingIdx / 8; // 0..1
  const angle = isFirst
    ? THREE.MathUtils.lerp(Math.PI * 0.62, Math.PI * 1.38, t)
    : THREE.MathUtils.lerp(Math.PI * 0.38, -Math.PI * 0.38, t);

  const px = Math.cos(angle) * ROTUNDA_RADIUS;
  const pz = Math.sin(angle) * ROTUNDA_RADIUS;

  const standRoot = new THREE.Group();
  standRoot.position.set(px, 0, pz);
  // Orient pedestal so local +Z faces inward toward Rotunda center!
  standRoot.lookAt(0, 0, 0);
  scene.add(standRoot);

  // Sculpted astrolabe pedestal
  const pedestal = createPedestal(mats, meta.kind, meta.numeral);
  standRoot.add(pedestal);

  // Machine assembly
  const machine = isFirst
    ? createFirstKindMachine(meta.id, mats)
    : createSecondKindMachine(meta.id, mats);
  standRoot.add(machine.group);

  // Invisible raycast hit volume for effortless clicking in Rotunda view
  const hitCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.9, 1.9, 4.1, 14),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitCyl.position.y = 1.6;
  hitCyl.userData.exhibitIndex = idx;
  standRoot.add(hitCyl);
  clickTargets.push(hitCyl);

  exhibitInstances.push({
    meta,
    index: idx,
    root: standRoot,
    machine,
    angle
  });
});

// =========================================================================
// CAMERA CHOREOGRAPHY (SMOOTH GLIDE BETWEEN PEDESTALS & GRAND ROTUNDA)
// =========================================================================
const camTransition = {
  active: false,
  t: 1,
  duration: 1.05,
  startPos: new THREE.Vector3(),
  endPos: new THREE.Vector3(),
  startTarget: new THREE.Vector3(),
  endTarget: new THREE.Vector3()
};

function updateCameraFov() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  camera.aspect = aspect;
  // Slightly wider vertical FOV on portrait phones so tall/wide mechanisms stay fully framed
  camera.fov = aspect < 1 ? THREE.MathUtils.clamp(44 + (1 - aspect) * 18, 44, 54) : 44;
  camera.updateProjectionMatrix();
}

function getRotundaPose() {
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  if (aspect < 0.85) {
    // Portrait phone: elevated high-angle vista so both West & East arcs fit completely
    return {
      pos: new THREE.Vector3(0, 34.0, 48.0),
      target: new THREE.Vector3(0, -0.5, 0)
    };
  }
  return {
    pos: new THREE.Vector3(0, 23.5, 36.0),
    target: new THREE.Vector3(0, 0.2, 0)
  };
}

function computeFocusPose(index) {
  const inst = exhibitInstances[index];
  const { pos, target } = inst.meta.camera;
  const aspect = window.innerWidth / Math.max(1, window.innerHeight);
  const mobile = isMobileViewport();
  const dossierOpenDesktop = !mobile && !document.getElementById('dossier-panel').classList.contains('collapsed');

  // Pull back smoothly on narrow portrait viewports so full machine sits cleanly between top plaque & bottom dock
  const distScale = aspect < 0.95 ? THREE.MathUtils.clamp(1.08 / Math.max(0.56, aspect), 1.15, 1.88) : 1.12;
  const xCamOffset = dossierOpenDesktop ? 0.35 : 0;
  const xTgtOffset = dossierOpenDesktop ? 0.28 : 0;
  const yTgtOffset = mobile ? -0.06 : -0.12;

  const localCam = new THREE.Vector3(pos[0] + xCamOffset, pos[1] + (mobile ? 0.28 : 0.15), pos[2] * distScale);
  const localTgt = new THREE.Vector3(target[0] + xTgtOffset, target[1] + yTgtOffset, target[2]);
  inst.root.updateMatrixWorld(true);
  return {
    pos: localCam.applyMatrix4(inst.root.matrixWorld),
    target: localTgt.applyMatrix4(inst.root.matrixWorld)
  };
}

function flyCameraTo(pos, target, immediate = false) {
  if (immediate) {
    camera.position.copy(pos);
    controls.target.copy(target);
    camTransition.active = false;
    controls.update();
    return;
  }
  camTransition.active = true;
  camTransition.t = 0;
  camTransition.startPos.copy(camera.position);
  camTransition.endPos.copy(pos);
  camTransition.startTarget.copy(controls.target);
  camTransition.endTarget.copy(target);
}

// Cancel camera transition gracefully if the user grabs OrbitControls
controls.addEventListener('start', () => {
  camTransition.active = false;
});

function positionLightsForExhibit(index) {
  const inst = exhibitInstances[index];
  inst.root.updateMatrixWorld(true);
  const worldCenter = new THREE.Vector3(0, 1.75, 0).applyMatrix4(inst.root.matrixWorld);
  const spotPos = new THREE.Vector3(1.8, 7.2, 4.2).applyMatrix4(inst.root.matrixWorld);
  const rimPos = new THREE.Vector3(-2.6, 3.2, -2.4).applyMatrix4(inst.root.matrixWorld);

  keySpot.position.copy(spotPos);
  keySpot.target.position.copy(worldCenter);
  keySpot.target.updateMatrixWorld();

  rimLight.position.copy(rimPos);
  rimLight.color.setHex(inst.meta.kind === 1 ? 0xf5a142 : 0x46d6f5);
}

// =========================================================================
// LIVE SPARKLINE TELEMETRY CHART
// =========================================================================
const chartCanvas = document.getElementById('telemetry-chart');
const chartCtx = chartCanvas.getContext('2d');
const HIST_LEN = 84;
const histA = new Array(HIST_LEN).fill(0);
const histB = new Array(HIST_LEN).fill(0);

function resetChart() {
  histA.fill(0);
  histB.fill(0);
}

function drawChart(valA, valB, kind, isReality, isValidEngine) {
  histA.shift(); histA.push(THREE.MathUtils.clamp(valA, 0, 1));
  histB.shift(); histB.push(THREE.MathUtils.clamp(valB, 0, 1));

  const w = chartCanvas.width;
  const h = chartCanvas.height;
  chartCtx.clearRect(0, 0, w, h);

  // Subtle horizontal reference grid
  chartCtx.strokeStyle = 'rgba(255,255,255,0.06)';
  chartCtx.lineWidth = 1;
  [0.25, 0.5, 0.75].forEach((f) => {
    chartCtx.beginPath();
    chartCtx.moveTo(0, h * f);
    chartCtx.lineTo(w, h * f);
    chartCtx.stroke();
  });

  const plotCurve = (arr, color, fillAlpha) => {
    chartCtx.beginPath();
    for (let i = 0; i < arr.length; i++) {
      const x = (i / (arr.length - 1)) * w;
      const y = h - 7 - arr[i] * (h - 14);
      if (i === 0) chartCtx.moveTo(x, y);
      else chartCtx.lineTo(x, y);
    }
    chartCtx.strokeStyle = color;
    chartCtx.lineWidth = 1.8;
    chartCtx.stroke();

    if (fillAlpha > 0) {
      chartCtx.lineTo(w, h);
      chartCtx.lineTo(0, h);
      chartCtx.closePath();
      chartCtx.fillStyle = color.replace('1)', `${fillAlpha})`);
      chartCtx.fill();
    }
  };

  const colB = isReality ? 'rgba(255, 105, 82, 1)' : 'rgba(166, 120, 245, 1)';
  const colA = isValidEngine
    ? 'rgba(106, 240, 176, 1)'
    : (kind === 1 ? 'rgba(245, 161, 66, 1)' : 'rgba(70, 214, 245, 1)');

  plotCurve(histB, colB, 0.08);
  plotCurve(histA, colA, 0.16);
}

// =========================================================================
// UI BINDING & EXHIBIT SWITCHING
// =========================================================================
const els = {
  badge: document.getElementById('exhibit-badge'),
  badgeNumeral: document.getElementById('badge-numeral'),
  badgeKind: document.getElementById('badge-kind'),
  badgeTitle: document.getElementById('badge-title'),
  badgeMeta: document.getElementById('badge-meta'),
  modeBanner: document.getElementById('mode-status-banner'),
  modeBannerText: document.getElementById('mode-status-text'),
  dossierPanel: document.getElementById('dossier-panel'),
  dossierBackdrop: document.getElementById('dossier-backdrop'),
  btnCloseDossier: document.getElementById('btn-close-dossier'),
  dossierCategory: document.getElementById('dossier-category'),
  dossierLaw: document.getElementById('dossier-law'),
  dossierEq: document.getElementById('dossier-equation'),
  dossierDream: document.getElementById('dossier-dream'),
  dossierReality: document.getElementById('dossier-reality'),
  dossierQuote: document.getElementById('dossier-quote'),
  telState: document.getElementById('telemetry-state'),
  m1Label: document.getElementById('metric-1-label'),
  m2Label: document.getElementById('metric-2-label'),
  m3Label: document.getElementById('metric-3-label'),
  m1Val: document.getElementById('metric-1-val'),
  m2Val: document.getElementById('metric-2-val'),
  m3Val: document.getElementById('metric-3-val'),
  paramLabel: document.getElementById('param-label'),
  paramValue: document.getElementById('param-value'),
  paramSlider: document.getElementById('param-slider'),
  paramHint: document.getElementById('param-hint'),
  btnDream: document.getElementById('btn-mode-dream'),
  btnReality: document.getElementById('btn-mode-reality'),
  btnKick: document.getElementById('btn-kick'),
  btnVectors: document.getElementById('btn-vectors'),
  btnPause: document.getElementById('btn-pause'),
  btnResetCam: document.getElementById('btn-reset-cam'),
  btnRotunda: document.getElementById('btn-rotunda'),
  btnAtlas: document.getElementById('btn-atlas'),
  btnAudio: document.getElementById('btn-audio'),
  btnTogglePanel: document.getElementById('btn-toggle-panel'),
  btnPrev: document.getElementById('btn-prev'),
  btnNext: document.getElementById('btn-next'),
  exhibitPills: document.getElementById('exhibit-pills'),
  rotundaBanner: document.getElementById('rotunda-banner'),
  rotundaTooltip: document.getElementById('rotunda-tooltip'),
  atlasModal: document.getElementById('atlas-modal'),
  btnCloseAtlas: document.getElementById('btn-close-atlas'),
  catalogGrid: document.getElementById('catalog-grid')
};

function renderExhibitPills() {
  els.exhibitPills.innerHTML = '';
  EXHIBITS.forEach((ex, idx) => {
    if (state.filterKind !== 'all' && String(ex.kind) !== state.filterKind) return;
    const btn = document.createElement('button');
    btn.className = `exhibit-pill kind-${ex.kind} ${idx === state.activeIndex ? 'active' : ''}`;
    btn.innerHTML = `<span class="pill-dot"></span><span>${ex.numeral}. ${ex.shortName}</span>`;
    btn.addEventListener('click', () => selectExhibit(idx));
    els.exhibitPills.appendChild(btn);
  });
  const activeBtn = els.exhibitPills.querySelector('.exhibit-pill.active');
  if (activeBtn) activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
}

function renderCatalogModal() {
  els.catalogGrid.innerHTML = '';
  EXHIBITS.forEach((ex, idx) => {
    const card = document.createElement('button');
    card.className = `catalog-item kind-${ex.kind} ${idx === state.activeIndex ? 'active' : ''}`;
    card.innerHTML = `
      <div class="catalog-item-top">
        <span>EXHIBIT ${ex.numeral}</span>
        <span class="catalog-kind-tag">${ex.kind === 1 ? 'FIRST KIND · 1ST LAW' : 'SECOND KIND · 2ND LAW'}</span>
      </div>
      <h4>${ex.name}</h4>
      <div class="catalog-meta">${ex.inventor} · ${ex.year}</div>
      <p>${ex.dreamClaim.slice(0, 128)}…</p>
    `;
    card.addEventListener('click', () => {
      els.atlasModal.classList.add('hidden');
      selectExhibit(idx);
    });
    els.catalogGrid.appendChild(card);
  });
}

function syncModeUI() {
  const isDream = state.mode === 'dream';
  els.btnDream.classList.toggle('active', isDream);
  els.btnReality.classList.toggle('active', !isDream);
  els.modeBanner.className = `mode-status ${isDream ? 'dream' : 'reality'}`;
  els.modeBannerText.textContent = isDream
    ? "INVENTOR'S DREAM · Idealized Perpetual Fantasy"
    : 'PHYSICAL REALITY · Laws of Thermodynamics Enforced';
}

function setDossierOpen(open) {
  els.dossierPanel.classList.toggle('collapsed', !open);
  els.btnTogglePanel.classList.toggle('active', open);
  els.btnTogglePanel.setAttribute('aria-pressed', String(open));
  els.dossierBackdrop.classList.toggle('hidden', !(open && isMobileViewport()));
}

function selectExhibit(index, immediate = false) {
  state.activeIndex = (index + EXHIBITS.length) % EXHIBITS.length;
  const ex = EXHIBITS[state.activeIndex];

  // Exit Rotunda mode smoothly when selecting an exhibit
  if (state.rotundaMode) {
    state.rotundaMode = false;
    els.btnRotunda.classList.remove('active');
    els.rotundaBanner.classList.add('hidden');
    els.badge.classList.remove('hidden');
    els.rotundaTooltip.classList.add('hidden');
    if (dossierWasOpenBeforeRotunda && !isMobileViewport()) {
      setDossierOpen(true);
    }
  }

  // Update Left Plaque
  els.badgeNumeral.textContent = ex.numeral;
  els.badgeKind.textContent = ex.kind === 1 ? 'FIRST KIND · ΔE > 0' : 'SECOND KIND · ΔS < 0';
  els.badgeKind.className = `badge-kind kind-${ex.kind}`;
  els.badgeTitle.textContent = ex.name;
  els.badgeMeta.textContent = `${ex.inventor} · ${ex.year} · ${ex.origin}`;

  // Update Dossier
  els.dossierCategory.textContent = ex.category;
  els.dossierLaw.textContent = ex.lawTag;
  els.dossierEq.innerHTML = ex.equationHTML;
  els.dossierDream.textContent = ex.dreamClaim;
  els.dossierReality.textContent = ex.realityRefutation;
  els.dossierQuote.textContent = ex.quote;

  // Metrics labels
  els.m1Label.textContent = ex.metrics[0];
  els.m2Label.textContent = ex.metrics[1];
  els.m3Label.textContent = ex.metrics[2];

  // Interactive Parameter Slider
  const pVal = state.params[ex.id];
  els.paramLabel.textContent = ex.param.label;
  els.paramSlider.min = ex.param.min;
  els.paramSlider.max = ex.param.max;
  els.paramSlider.step = (ex.param.max - ex.param.min) / 100;
  els.paramSlider.value = pVal;
  els.paramValue.textContent = ex.param.format(pVal);
  els.paramHint.textContent = ex.param.hint;

  resetChart();
  renderExhibitPills();
  positionLightsForExhibit(state.activeIndex);

  const pose = computeFocusPose(state.activeIndex);
  flyCameraTo(pose.pos, pose.target, immediate);
  sound.playChime(ex.kind === 1 ? 440 : 587.33, 0.28, 0.06);
}

let dossierWasOpenBeforeRotunda = true;

function toggleRotundaMode() {
  state.rotundaMode = !state.rotundaMode;
  els.btnRotunda.classList.toggle('active', state.rotundaMode);
  els.rotundaBanner.classList.toggle('hidden', !state.rotundaMode);
  els.badge.classList.toggle('hidden', state.rotundaMode);

  if (state.rotundaMode) {
    dossierWasOpenBeforeRotunda = !els.dossierPanel.classList.contains('collapsed');
    setDossierOpen(false);
    const rPose = getRotundaPose();
    flyCameraTo(rPose.pos, rPose.target);
    sound.playChime(392, 0.4, 0.07);
  } else {
    els.rotundaTooltip.classList.add('hidden');
    if (dossierWasOpenBeforeRotunda && !isMobileViewport()) {
      setDossierOpen(true);
    }
    const pose = computeFocusPose(state.activeIndex);
    flyCameraTo(pose.pos, pose.target);
  }
}

function stepExhibit(delta) {
  const filtered = EXHIBITS
    .map((ex, i) => ({ ex, i }))
    .filter(({ ex }) => state.filterKind === 'all' || String(ex.kind) === state.filterKind);
  const curPos = filtered.findIndex(({ i }) => i === state.activeIndex);
  const nextPos = curPos === -1 ? 0 : (curPos + delta + filtered.length) % filtered.length;
  selectExhibit(filtered[nextPos].i);
}

// Event Listeners
els.btnDream.addEventListener('click', () => {
  state.mode = 'dream';
  syncModeUI();
  sound.playChime(523.25, 0.25, 0.06);
});

els.btnReality.addEventListener('click', () => {
  state.mode = 'reality';
  syncModeUI();
  sound.playChime(311.13, 0.3, 0.06);
});

els.btnKick.addEventListener('click', () => {
  exhibitInstances[state.activeIndex].machine.kick();
  sound.playChime(659.25, 0.16, 0.07);
});

els.btnVectors.addEventListener('click', () => {
  state.showVectors = !state.showVectors;
  els.btnVectors.classList.toggle('active', state.showVectors);
});

els.btnPause.addEventListener('click', () => {
  state.paused = !state.paused;
  els.btnPause.textContent = state.paused ? '▶' : '❚❚';
  els.btnPause.classList.toggle('active', state.paused);
});

els.btnResetCam.addEventListener('click', () => {
  if (state.rotundaMode) {
    const rPose = getRotundaPose();
    flyCameraTo(rPose.pos, rPose.target);
  } else {
    const pose = computeFocusPose(state.activeIndex);
    flyCameraTo(pose.pos, pose.target);
  }
});

els.btnRotunda.addEventListener('click', toggleRotundaMode);

els.btnAtlas.addEventListener('click', () => {
  if (isMobileViewport()) setDossierOpen(false);
  renderCatalogModal();
  els.atlasModal.classList.remove('hidden');
});
els.btnCloseAtlas.addEventListener('click', () => els.atlasModal.classList.add('hidden'));
els.atlasModal.addEventListener('click', (e) => {
  if (e.target === els.atlasModal) els.atlasModal.classList.add('hidden');
});

els.btnTogglePanel.addEventListener('click', () => {
  const isCurrentlyClosed = els.dossierPanel.classList.contains('collapsed');
  setDossierOpen(isCurrentlyClosed);
});

els.btnCloseDossier.addEventListener('click', () => setDossierOpen(false));
els.dossierBackdrop.addEventListener('click', () => setDossierOpen(false));

els.btnAudio.addEventListener('click', () => {
  const on = sound.toggle();
  els.btnAudio.classList.toggle('active', on);
  els.btnAudio.setAttribute('aria-pressed', String(on));
  document.getElementById('audio-mute-line').style.display = on ? 'none' : 'block';
  document.getElementById('audio-wave-1').style.opacity = on ? '1' : '0.35';
  document.getElementById('audio-wave-2').style.opacity = on ? '0.8' : '0.2';
});

els.paramSlider.addEventListener('input', (e) => {
  const ex = EXHIBITS[state.activeIndex];
  const val = parseFloat(e.target.value);
  state.params[ex.id] = val;
  els.paramValue.textContent = ex.param.format(val);
});

els.btnPrev.addEventListener('click', () => stepExhibit(-1));
els.btnNext.addEventListener('click', () => stepExhibit(1));

document.querySelectorAll('.filter-pill').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.filter-pill').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    state.filterKind = btn.dataset.filter;
    renderExhibitPills();
    const cur = EXHIBITS[state.activeIndex];
    if (state.filterKind !== 'all' && String(cur.kind) !== state.filterKind) {
      const firstMatch = EXHIBITS.findIndex((e) => String(e.kind) === state.filterKind);
      if (firstMatch !== -1) selectExhibit(firstMatch);
    }
  });
});

// Keyboard Shortcuts
window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT') return;
  if (e.key === 'ArrowRight') stepExhibit(1);
  else if (e.key === 'ArrowLeft') stepExhibit(-1);
  else if (e.key === 'r' || e.key === 'R') {
    state.mode = state.mode === 'dream' ? 'reality' : 'dream';
    syncModeUI();
  } else if (e.key === 'k' || e.key === 'K') {
    exhibitInstances[state.activeIndex].machine.kick();
  } else if (e.key === 'v' || e.key === 'V') {
    state.showVectors = !state.showVectors;
    els.btnVectors.classList.toggle('active', state.showVectors);
  } else if (e.key === 'g' || e.key === 'G') {
    toggleRotundaMode();
  } else if (e.key === 'a' || e.key === 'A') {
    if (els.atlasModal.classList.contains('hidden')) {
      renderCatalogModal();
      els.atlasModal.classList.remove('hidden');
    } else {
      els.atlasModal.classList.add('hidden');
    }
  } else if (e.key === 'i' || e.key === 'I') {
    els.btnTogglePanel.click();
  } else if (e.key === 'm' || e.key === 'M') {
    els.btnAudio.click();
  } else if (e.key === ' ') {
    e.preventDefault();
    els.btnPause.click();
  } else if (e.key === 'Escape') {
    els.atlasModal.classList.add('hidden');
  }
});

// =========================================================================
// RAYCASTING FOR INTERACTIVE ROTUNDA CLICK & HOVER
// =========================================================================
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let hoveredIdx = -1;
let pointerDownPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  pointerDownPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointermove', (e) => {
  if (!state.rotundaMode) return;
  pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
  pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(clickTargets, false);
  if (hits.length > 0) {
    const idx = hits[0].object.userData.exhibitIndex;
    hoveredIdx = idx;
    const ex = EXHIBITS[idx];
    renderer.domElement.style.cursor = 'pointer';
    els.rotundaTooltip.classList.remove('hidden');
    els.rotundaTooltip.style.left = `${e.clientX}px`;
    els.rotundaTooltip.style.top = `${e.clientY}px`;
    const kEl = els.rotundaTooltip.querySelector('.tooltip-kind');
    kEl.textContent = `${ex.numeral} · ${ex.kind === 1 ? 'FIRST KIND (1ST LAW)' : 'SECOND KIND (2ND LAW)'}`;
    kEl.style.color = ex.kind === 1 ? '#f5a142' : '#46d6f5';
    els.rotundaTooltip.querySelector('.tooltip-title').textContent = ex.name;
    els.rotundaTooltip.querySelector('.tooltip-meta').textContent = `${ex.inventor} · ${ex.year}`;
  } else {
    hoveredIdx = -1;
    renderer.domElement.style.cursor = 'grab';
    els.rotundaTooltip.classList.add('hidden');
  }
});

renderer.domElement.addEventListener('pointerup', (e) => {
  if (!state.rotundaMode) return;
  const moved = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
  if (moved < 12) {
    // Perform fresh raycast on tap so touch screens without hover work seamlessly
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickTargets, false);
    if (hits.length > 0) {
      selectExhibit(hits[0].object.userData.exhibitIndex);
    }
  }
});

// =========================================================================
// RESIZE & ORIENTATION HANDLER
// =========================================================================
let wasMobile = isMobileViewport();

function handleViewportChange() {
  const nowMobile = isMobileViewport();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, nowMobile ? 1.75 : 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  updateCameraFov();

  if (nowMobile !== wasMobile) {
    wasMobile = nowMobile;
    setDossierOpen(!nowMobile && !state.rotundaMode);
  } else if (!nowMobile) {
    els.dossierBackdrop.classList.add('hidden');
  }

  // Gently re-frame the current view for the new aspect ratio
  if (state.rotundaMode) {
    const rPose = getRotundaPose();
    flyCameraTo(rPose.pos, rPose.target, true);
  } else {
    const pose = computeFocusPose(state.activeIndex);
    flyCameraTo(pose.pos, pose.target, true);
  }
}

window.addEventListener('resize', handleViewportChange);
window.addEventListener('orientationchange', () => setTimeout(handleViewportChange, 150));

// =========================================================================
// ANIMATION LOOP
// =========================================================================
let lastTime = performance.now();
let uiThrottle = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = Math.max(0, (now - lastTime) / 1000);
  lastTime = now;
  const dt = state.paused ? 0 : Math.min(0.05, rawDt);

  // Smooth camera transition
  if (camTransition.active) {
    camTransition.t = Math.min(1, camTransition.t + rawDt / camTransition.duration);
    const ease = 1 - Math.pow(1 - camTransition.t, 3);
    camera.position.lerpVectors(camTransition.startPos, camTransition.endPos, ease);
    controls.target.lerpVectors(camTransition.startTarget, camTransition.endTarget, ease);
    if (camTransition.t >= 1) camTransition.active = false;
  }
  controls.update();

  // Gentle observatory monument & dust motion
  monRing1.rotation.y += rawDt * 0.16;
  monRing1.rotation.x = Math.sin(now * 0.0004) * 0.35;
  monRing2.rotation.z -= rawDt * 0.22;
  monCore.rotation.y -= rawDt * 0.4;
  dustPoints.rotation.y += rawDt * 0.012;

  // Update active machine (and all other machines at lightweight pace so Rotunda feels alive!)
  let activeTelemetry = null;
  for (let i = 0; i < exhibitInstances.length; i++) {
    const inst = exhibitInstances[i];
    const isActive = i === state.activeIndex;
    const p = state.params[inst.meta.id];
    const showVec = isActive ? state.showVectors : false;
    const tel = inst.machine.update(dt, state.mode, p, showVec, isActive);
    if (isActive) activeTelemetry = tel;
  }

  // Update telemetry UI & sparkline at ~15 Hz
  uiThrottle += rawDt;
  if (activeTelemetry && uiThrottle > 0.065) {
    uiThrottle = 0;
    const ex = EXHIBITS[state.activeIndex];
    els.m1Val.textContent = activeTelemetry.m1;
    els.m2Val.textContent = activeTelemetry.m2;
    els.m3Val.textContent = activeTelemetry.m3;

    const isValidEngine = activeTelemetry.statusOverride === 'valid';
    if (isValidEngine) {
      els.telState.textContent = 'VALID HEAT ENGINE';
      els.telState.className = 'telemetry-pill valid';
    } else if (state.mode === 'dream') {
      els.telState.textContent = 'DREAMING (IMPOSSIBLE)';
      els.telState.className = 'telemetry-pill';
    } else {
      els.telState.textContent = 'LAW ENFORCED';
      els.telState.className = 'telemetry-pill reality';
    }

    drawChart(
      activeTelemetry.seriesA,
      activeTelemetry.seriesB,
      ex.kind,
      state.mode === 'reality',
      isValidEngine
    );

    sound.update(0.065, ex.kind, state.mode, activeTelemetry.energy || 0.3);
  }

  renderer.render(scene, camera);
}

// =========================================================================
// INITIALIZATION
// =========================================================================
updateCameraFov();
setDossierOpen(!isMobileViewport());
syncModeUI();
selectExhibit(0, true);
requestAnimationFrame(animate);

// Fade out loading veil once first frame renders
setTimeout(() => {
  const veil = document.getElementById('loading-veil');
  veil.classList.add('fade-out');
  setTimeout(() => veil.remove(), 650);
}, 260);
