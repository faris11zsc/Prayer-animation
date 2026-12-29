import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { PrayerRig, resolvePoseForStep, buildTransitionSequence } from './ik.js';

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeInOutSine(x) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

/* ---------- Procedural PBR Textures (Zero External Assets) ---------- */

function createFloorTextures() {
  const size = 512;
  const diffCanvas = document.createElement('canvas');
  diffCanvas.width = size;
  diffCanvas.height = size;
  const dctx = diffCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bctx = bumpCanvas.getContext('2d');

  // Base warm travertine stone
  dctx.fillStyle = '#e7dfd0';
  dctx.fillRect(0, 0, size, size);
  bctx.fillStyle = '#c8c8c8';
  bctx.fillRect(0, 0, size, size);

  // Subtle tile-to-tile tonal variation (2x2 stone slabs)
  const tile = size / 2;
  const tints = ['#ebe3d5', '#e4dbcb', '#e8e0d1', '#e2d9c8'];
  for (let gy = 0; gy < 2; gy++) {
    for (let gx = 0; gx < 2; gx++) {
      dctx.fillStyle = tints[gy * 2 + gx];
      dctx.fillRect(gx * tile + 3, gy * tile + 3, tile - 6, tile - 6);
    }
  }

  // Organic travertine veins & mineral specks (deterministic pseudo-random)
  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 42; i++) {
    const y = rand() * size;
    const h = 1 + rand() * 3.5;
    dctx.fillStyle = rand() > 0.5 ? 'rgba(205, 194, 174, 0.22)' : 'rgba(255, 252, 245, 0.22)';
    dctx.fillRect(0, y, size, h);
    bctx.fillStyle = rand() > 0.5 ? 'rgba(170,170,170,0.18)' : 'rgba(220,220,220,0.18)';
    bctx.fillRect(0, y, size, h);
  }
  for (let i = 0; i < 1600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const s = 1 + rand() * 2;
    dctx.fillStyle = rand() > 0.5 ? 'rgba(175,162,140,0.12)' : 'rgba(255,255,255,0.14)';
    dctx.fillRect(x, y, s, s);
  }

  // Soft mortar grout lines
  dctx.strokeStyle = 'rgba(182, 169, 148, 0.42)';
  dctx.lineWidth = 4;
  bctx.strokeStyle = '#686868';
  bctx.lineWidth = 5;
  for (const pos of [0, tile, size]) {
    dctx.beginPath(); dctx.moveTo(pos, 0); dctx.lineTo(pos, size); dctx.stroke();
    dctx.beginPath(); dctx.moveTo(0, pos); dctx.lineTo(size, pos); dctx.stroke();
    bctx.beginPath(); bctx.moveTo(pos, 0); bctx.lineTo(pos, size); bctx.stroke();
    bctx.beginPath(); bctx.moveTo(0, pos); bctx.lineTo(size, pos); bctx.stroke();
  }

  // Tiny corner inlaid emerald diamond accents where 4 tiles meet
  dctx.save();
  dctx.translate(tile, tile);
  dctx.rotate(Math.PI / 4);
  dctx.fillStyle = 'rgba(19, 77, 71, 0.12)';
  dctx.fillRect(-10, -10, 20, 20);
  dctx.strokeStyle = 'rgba(199, 148, 62, 0.25)';
  dctx.lineWidth = 2;
  dctx.strokeRect(-10, -10, 20, 20);
  dctx.restore();

  const map = new THREE.CanvasTexture(diffCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(7, 7);
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(7, 7);
  bumpMap.anisotropy = 4;

  return { map, bumpMap };
}

function drawEightPointStar(ctx, cx, cy, outerR, innerR, fill, stroke) {
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const x = cx + Math.cos(a) * r;
    const y = cy + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 3; ctx.stroke(); }
}

function createPrayerMatTextures() {
  const W = 1024;
  const H = 1792;
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Rich emerald velvet gradient (slightly brighter at arch apex)
  const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
  bgGrad.addColorStop(0, '#0c3934');
  bgGrad.addColorStop(0.55, '#125049');
  bgGrad.addColorStop(1, '#0d3f3a');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Outer frame border
  ctx.strokeStyle = '#d8ae5d';
  ctx.lineWidth = 20;
  ctx.strokeRect(42, 54, W - 84, H - 108);

  // Chain diamond border band
  ctx.fillStyle = '#092e2a';
  ctx.fillRect(68, 80, W - 136, H - 160);
  ctx.strokeStyle = 'rgba(216, 174, 93, 0.55)';
  ctx.lineWidth = 3;
  ctx.strokeRect(68, 80, W - 136, H - 160);
  ctx.strokeStyle = 'rgba(139, 194, 179, 0.65)';
  ctx.lineWidth = 4;
  ctx.strokeRect(112, 124, W - 224, H - 248);

  // Repeating geometric diamonds along outer border
  ctx.fillStyle = 'rgba(216, 174, 93, 0.72)';
  for (let x = 108; x <= W - 108; x += 56) {
    for (const y of [102, H - 102]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
    }
  }
  for (let y = 148; y <= H - 148; y += 56) {
    for (const x of [90, W - 90]) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-7, -7, 14, 14);
      ctx.restore();
    }
  }

  // Corner 8-point rosettes
  for (const [rx, ry] of [[150, 162], [W - 150, 162], [150, H - 162], [W - 150, H - 162]]) {
    drawEightPointStar(ctx, rx, ry, 28, 13, 'rgba(216, 174, 93, 0.24)', 'rgba(216, 174, 93, 0.85)');
  }

  // Inner sanctuary panel
  const innerGrad = ctx.createRadialGradient(W / 2, H * 0.62, 60, W / 2, H * 0.55, 760);
  innerGrad.addColorStop(0, '#134d47');
  innerGrad.addColorStop(1, '#0b322e');
  ctx.fillStyle = innerGrad;
  ctx.fillRect(124, 136, W - 248, H - 272);

  // Subtle woven geometric lattice inside panel
  ctx.strokeStyle = 'rgba(139, 194, 179, 0.065)';
  ctx.lineWidth = 2;
  for (let i = -H; i < W + H; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 136); ctx.lineTo(i + H * 0.5, H - 136); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(i, 136); ctx.lineTo(i - H * 0.5, H - 136); ctx.stroke();
  }

  // Pointed Mihrab arch pointing toward +Z (bottom of canvas -> UV v=0 -> +Z Qiblah)
  ctx.save();
  const drawArch = (inset, stroke, lw, fill) => {
    ctx.beginPath();
    ctx.moveTo(192 + inset, 250 + inset);
    ctx.lineTo(192 + inset, 1135);
    ctx.quadraticCurveTo(192 + inset, 1365 - inset * 0.4, W / 2, 1545 - inset);
    ctx.quadraticCurveTo(W - 192 - inset, 1365 - inset * 0.4, W - 192 - inset, 1135);
    ctx.lineTo(W - 192 - inset, 250 + inset);
    ctx.closePath();
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.stroke();
  };
  drawArch(0, '#d8ae5d', 14, 'rgba(9, 41, 37, 0.55)');
  drawArch(28, 'rgba(216, 174, 93, 0.48)', 5, null);
  drawArch(48, 'rgba(139, 194, 179, 0.25)', 2.5, null);

  // Delicate suspended golden lantern motif near Mihrab apex (Qiblah direction)
  ctx.strokeStyle = 'rgba(216, 174, 93, 0.65)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(W / 2, 1496);
  ctx.lineTo(W / 2, 1396);
  ctx.stroke();
  ctx.fillStyle = 'rgba(216, 174, 93, 0.22)';
  ctx.beginPath();
  ctx.ellipse(W / 2, 1344, 28, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(W / 2, 1344, 10, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(245, 212, 132, 0.6)';
  ctx.fill();

  // Central woven 8-point geometric medallion
  drawEightPointStar(ctx, W / 2, 820, 140, 88, 'rgba(216, 174, 93, 0.08)', 'rgba(216, 174, 93, 0.42)');
  drawEightPointStar(ctx, W / 2, 820, 84, 52, 'rgba(139, 194, 179, 0.08)', 'rgba(139, 194, 179, 0.34)');
  ctx.restore();

  // Fine horizontal & vertical wool weave grain
  const bump = document.createElement('canvas');
  bump.width = 256;
  bump.height = 256;
  const bctx = bump.getContext('2d');
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < H; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(0, y, W, 2);
  }
  for (let x = 0; x < W; x += 6) {
    ctx.fillStyle = 'rgba(255,255,255,0.015)';
    ctx.fillRect(x, 0, 2, H);
  }
  for (let y = 0; y < 256; y += 2) {
    for (let x = (y % 4 === 0 ? 0 : 2); x < 256; x += 4) {
      bctx.fillStyle = (x + y) % 8 === 0 ? '#a8a8a8' : '#646464';
      bctx.fillRect(x, y, 2, 1.5);
    }
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;

  const bumpMap = new THREE.CanvasTexture(bump);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(8, 14);

  return { map, bumpMap };
}

function createQiblahBadgeTexture() {
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);

  // Elegant brass-and-emerald sanctuary floor marker
  const grad = ctx.createLinearGradient(0, 0, c.width, 0);
  grad.addColorStop(0, 'rgba(13, 56, 52, 0.08)');
  grad.addColorStop(0.5, 'rgba(13, 56, 52, 0.22)');
  grad.addColorStop(1, 'rgba(13, 56, 52, 0.08)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(24, 18, 592, 92, 46);
  ctx.fill();

  ctx.strokeStyle = 'rgba(199, 148, 62, 0.72)';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = '#0f3f3a';
  ctx.font = '800 32px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲   QIBLAH · الْقِبْلَةُ   ▲', 320, 65);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createMashrabiyaTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');

  // Warm backlit parchment sky
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#fff9eb');
  bg.addColorStop(1, '#e8dcc4');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 512);

  // Delicate geometric wooden lattice
  ctx.strokeStyle = 'rgba(116, 94, 62, 0.45)';
  ctx.lineWidth = 7;
  const step = 48;
  for (let y = -step; y <= 512 + step; y += step) {
    for (let x = -step; x <= 256 + step; x += step) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-18, -18, 36, 36);
      ctx.restore();
      drawEightPointStar(ctx, x + step / 2, y + step / 2, 16, 7, 'rgba(116, 94, 62, 0.14)', 'rgba(116, 94, 62, 0.42)');
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createPointedArchShape(width, straightH, archH) {
  const hw = width / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-hw, 0);
  shape.lineTo(-hw, straightH);
  shape.quadraticCurveTo(-hw, straightH + archH * 0.72, 0, straightH + archH);
  shape.quadraticCurveTo(hw, straightH + archH * 0.72, hw, straightH);
  shape.lineTo(hw, 0);
  shape.closePath();
  return shape;
}

function createContactRingTexture(colorHex) {
  const s = 128;
  const c = document.createElement('canvas');
  c.width = s;
  c.height = s;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, s, s);

  const grad = ctx.createRadialGradient(s / 2, s / 2, 10, s / 2, s / 2, 58);
  grad.addColorStop(0, `${colorHex}44`);
  grad.addColorStop(0.62, `${colorHex}26`);
  grad.addColorStop(0.76, `${colorHex}ee`);
  grad.addColorStop(0.86, `${colorHex}cc`);
  grad.addColorStop(1, `${colorHex}00`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(s / 2, s / 2, 58, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createDustTexture() {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = s; c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, 'rgba(255, 244, 214, 0.9)');
  g.addColorStop(0.5, 'rgba(255, 232, 178, 0.35)');
  g.addColorStop(1, 'rgba(255, 232, 178, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  return new THREE.CanvasTexture(c);
}

/* ---------- PrayerStage ---------- */

export class PrayerStage {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.callbacks = callbacks;
    this.rig = null;
    this.currentPose = 'stand';
    this.queue = [];
    this.segStartPose = 'stand';
    this.segElapsed = 0;
    this.speed = 1.0;
    this.elapsed = 0;
    this.fingerMode = 'static';
    this.camAnim = null;
    this.activeStepId = 'niyyah';
    this.activeSchool = null;
    this.showMistake = false;
    this.showGuides = true;
    this.sittingOverride = 'auto';
    this.activeCamPreset = 'threeQuarter';
    this.theme = 'day';
    this.disposed = false;
    this.rafId = 0;
    this.isContextLost = false;
    this.isRtl = false;
    this.labelTranslator = null;
    this.reducedMotion = Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    // Pre-allocated scratch vectors (zero per-frame GC churn)
    this._v1 = new THREE.Vector3();
    this._v2 = new THREE.Vector3();
    this._v3 = new THREE.Vector3();
    this._v4 = new THREE.Vector3();
    this._wallFadeMats = [];
    this._canvasTextures = [];

    this.initScene();
    this.loadModel();
    this.animate();
  }

  initScene() {
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 600;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf0e9dc);
    this.scene.fog = new THREE.Fog(0xf0e9dc, 6.2, 16.5);

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.05, 40);
    this.camera.position.set(1.65, 1.28, 2.95);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.03;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    // Procedural PMREM studio reflections (zero downloads)
    this.pmrem = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.45;

    // Context loss resilience
    this.domEl = this.renderer.domElement;
    this.onContextLost = (e) => {
      e.preventDefault();
      this.isContextLost = true;
      if (this.callbacks.onContextLost) this.callbacks.onContextLost();
    };
    this.onContextRestored = () => {
      this.isContextLost = false;
      // Rebuild PMREM environment and re-upload procedural CanvasTextures so floor/mat never stay black
      if (this.pmrem) {
        if (this.envRT) this.envRT.dispose();
        this.envRT = this.pmrem.fromScene(new RoomEnvironment(), 0.04);
        this.scene.environment = this.envRT.texture;
      }
      for (const tex of this._canvasTextures) tex.needsUpdate = true;
      if (this.floorMat) this.floorMat.needsUpdate = true;
      if (this.callbacks.onContextRestored) this.callbacks.onContextRestored();
    };
    this.domEl.addEventListener('webglcontextlost', this.onContextLost, false);
    this.domEl.addEventListener('webglcontextrestored', this.onContextRestored, false);

    this.controls = new OrbitControls(this.camera, this.domEl);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.minDistance = 0.52;
    this.controls.maxDistance = 5.4;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.target.set(0, 0.85, 0.05);
    this.controls.addEventListener('start', () => {
      this.camAnim = null;
    });

    // Studio & Sanctuary Lighting
    this.hemi = new THREE.HemisphereLight(0xfffaf0, 0xbab09f, 1.15);
    this.scene.add(this.hemi);

    this.keyLight = new THREE.DirectionalLight(0xfff7e8, 1.85);
    this.keyLight.position.set(2.4, 4.4, 2.7);
    this.keyLight.castShadow = true;
    // 1024 on tight 3.3m frustum (~3.2mm/texel): sharp soft shadows + 4x lighter VRAM for mobile & low-end GPUs
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 0.5;
    this.keyLight.shadow.camera.far = 12;
    const d = 1.65;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0004;
    this.keyLight.shadow.normalBias = 0.018;
    this.scene.add(this.keyLight);

    this.fillLight = new THREE.DirectionalLight(0xcfe9e4, 0.62);
    this.fillLight.position.set(-2.6, 2.1, -1.9);
    this.scene.add(this.fillLight);

    this.rimLight = new THREE.DirectionalLight(0xffe4bc, 0.5);
    this.rimLight.position.set(0.3, 2.3, -3.2);
    this.scene.add(this.rimLight);

    // Subtle warm point light inside Mihrab (shines softly in Lantern mood)
    this.mihrabLight = new THREE.PointLight(0xffcb7a, 0.0, 6.5, 1.6);
    this.mihrabLight.position.set(0, 2.1, 3.6);
    this.scene.add(this.mihrabLight);

    // Build Sanctuary Environment
    this.buildFloorAndMat();
    this.buildSanctuaryWall();
    this.buildAmbientDust();
    this.buildGuideMeshes();

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
    this.onVisChange = () => {
      this.lastTime = 0;
    };
    document.addEventListener('visibilitychange', this.onVisChange);
  }

  buildFloorAndMat() {
    // Travertine tiled floor
    const { map: floorMap, bumpMap: floorBump } = createFloorTextures();
    const maxAniso = Math.min(4, this.renderer.capabilities.getMaxAnisotropy() || 1);
    floorMap.anisotropy = maxAniso;
    floorBump.anisotropy = Math.min(2, maxAniso);
    this._canvasTextures.push(floorMap, floorBump);
    this.floorMat = new THREE.MeshStandardMaterial({
      map: floorMap,
      bumpMap: floorBump,
      bumpScale: 0.008,
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.35
    });
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 72), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.012;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Subtle brass inlaid sanctuary compass ring around mat
    const brassRingMat = new THREE.MeshStandardMaterial({
      color: 0xc99a44,
      roughness: 0.38,
      metalness: 0.72,
      transparent: true,
      opacity: 0.42
    });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(1.16, 1.182, 80), brassRingMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.set(0, -0.0095, 0.14);
    this.scene.add(outerRing);

    const innerRing = new THREE.Mesh(new THREE.RingGeometry(1.09, 1.098, 80), brassRingMat);
    innerRing.rotation.x = -Math.PI / 2;
    innerRing.position.set(0, -0.0095, 0.14);
    this.scene.add(innerRing);

    // Woven Emerald-and-Gold Prayer Mat (Sajjadah)
    const { map: matTex, bumpMap: matBump } = createPrayerMatTextures();
    matTex.anisotropy = maxAniso;
    this._canvasTextures.push(matTex, matBump);
    const matSide = new THREE.MeshStandardMaterial({ color: 0x0b3530, roughness: 0.92, envMapIntensity: 0.25 });
    const matTop = new THREE.MeshStandardMaterial({
      map: matTex,
      bumpMap: matBump,
      bumpScale: 0.006,
      roughness: 0.86,
      metalness: 0.04,
      envMapIntensity: 0.35
    });
    const matMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.013, 1.40),
      [matSide, matSide, matTop, matSide, matSide, matSide]
    );
    matMesh.position.set(0, -0.0065, 0.14);
    matMesh.receiveShadow = true;
    matMesh.castShadow = true;
    this.scene.add(matMesh);

    // Subtle antique-gold braided piping trim along mat left/right edges
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xc99c4a, roughness: 0.55, metalness: 0.35 });
    for (const xEdge of [-0.411, 0.411]) {
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.011, 1.402), trimMat);
      trim.position.set(xEdge, -0.0065, 0.14);
      this.scene.add(trim);
    }

    // Soft cotton woven fringes at front & back
    const fringeMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.95 });
    const fringeGeo = new THREE.CylinderGeometry(0.004, 0.003, 0.046, 5);
    fringeGeo.rotateX(Math.PI / 2);
    for (const zEnd of [-0.578, 0.858]) {
      for (let x = -0.38; x <= 0.381; x += 0.028) {
        const strand = new THREE.Mesh(fringeGeo, fringeMat);
        const slightTilt = Math.sin(x * 37) * 0.08;
        strand.position.set(x, -0.009, zEnd);
        strand.rotation.y = slightTilt;
        this.scene.add(strand);
      }
    }

    // Qiblah direction floor plaque ahead of mat
    const qiblahTex = createQiblahBadgeTexture();
    qiblahTex.anisotropy = maxAniso;
    this._canvasTextures.push(qiblahTex);
    this.qiblahSignMat = new THREE.MeshBasicMaterial({
      map: qiblahTex,
      transparent: true,
      opacity: 0.92
    });
    const qiblahSign = new THREE.Mesh(new THREE.PlaneGeometry(0.66, 0.132), this.qiblahSignMat);
    qiblahSign.rotation.x = -Math.PI / 2;
    qiblahSign.position.set(0, -0.0085, 1.02);
    this.scene.add(qiblahSign);
  }

  buildSanctuaryWall() {
    // Serene sunlit Qiblah Mihrab wall at z = +4.25m.
    // Smoothly fades out if camera moves near/behind it so 360° orbit is NEVER blocked.
    this.wallGroup = new THREE.Group();
    this.wallGroup.position.set(0, 0, 4.25);
    this.scene.add(this.wallGroup);

    const reg = (mat) => {
      mat.transparent = true;
      mat.userData.baseOpacity = mat.opacity;
      this._wallFadeMats.push(mat);
      return mat;
    };

    const wallMat = reg(new THREE.MeshStandardMaterial({
      color: 0xece5d8,
      roughness: 0.92,
      metalness: 0.0,
      opacity: 1,
      envMapIntensity: 0.28
    }));
    this.wallPlasterMat = wallMat;

    const wainscotMat = reg(new THREE.MeshStandardMaterial({
      color: 0xd9d0c0,
      roughness: 0.88,
      opacity: 1,
      envMapIntensity: 0.3
    }));
    this.wainscotMat = wainscotMat;

    const goldTrimMat = reg(new THREE.MeshStandardMaterial({
      color: 0xc89a46,
      roughness: 0.38,
      metalness: 0.65,
      opacity: 1
    }));

    const emeraldNicheMat = reg(new THREE.MeshStandardMaterial({
      color: 0x0f413c,
      roughness: 0.82,
      metalness: 0.05,
      opacity: 1
    }));

    // Main wall slab with soft height
    const wallMesh = new THREE.Mesh(new THREE.BoxGeometry(9.6, 4.2, 0.22), wallMat);
    wallMesh.position.set(0, 2.08, 0.11);
    wallMesh.receiveShadow = true;
    this.wallGroup.add(wallMesh);

    // Baseboard & lower wainscot molding
    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(9.62, 0.34, 0.26), wainscotMat);
    baseboard.position.set(0, 0.16, 0.09);
    this.wallGroup.add(baseboard);

    const goldBand = new THREE.Mesh(new THREE.BoxGeometry(9.62, 0.032, 0.27), goldTrimMat);
    goldBand.position.set(0, 0.34, 0.09);
    this.wallGroup.add(goldBand);

    // Centered Mihrab pointed arch niche facing the worshipper (-Z)
    const mihrabOuterShape = createPointedArchShape(1.56, 1.85, 0.92);
    const mihrabOuterGeo = new THREE.ExtrudeGeometry(mihrabOuterShape, { depth: 0.06, bevelEnabled: false });
    const mihrabOuter = new THREE.Mesh(mihrabOuterGeo, goldTrimMat);
    mihrabOuter.position.set(0, 0.0, -0.06);
    this.wallGroup.add(mihrabOuter);

    const mihrabInnerShape = createPointedArchShape(1.42, 1.80, 0.84);
    const mihrabInnerGeo = new THREE.ExtrudeGeometry(mihrabInnerShape, { depth: 0.065, bevelEnabled: false });
    const mihrabInner = new THREE.Mesh(mihrabInnerGeo, emeraldNicheMat);
    mihrabInner.position.set(0, 0.0, -0.065);
    this.wallGroup.add(mihrabInner);

    // Delicate inner cream arch outline inside Mihrab
    const mihrabTrimShape = createPointedArchShape(1.18, 1.66, 0.68);
    const mihrabPts = mihrabTrimShape.getPoints(48);
    const mihrabLineGeo = new THREE.BufferGeometry().setFromPoints(mihrabPts.map((p) => new THREE.Vector3(p.x, p.y, -0.072)));
    const mihrabLineMat = reg(new THREE.LineBasicMaterial({ color: 0xdeb25f, opacity: 0.8 }));
    this.wallGroup.add(new THREE.Line(mihrabLineGeo, mihrabLineMat));

    // Twin subtle pilasters flanking the Mihrab
    for (const x of [-0.88, 0.88]) {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.4, 0.14), wainscotMat);
      pilaster.position.set(x, 1.7, -0.02);
      this.wallGroup.add(pilaster);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.09, 0.20), goldTrimMat);
      cap.position.set(x, 3.42, -0.02);
      this.wallGroup.add(cap);
    }

    // Two tall serene mashrabiya arched windows flanking the Mihrab
    const mashTex = createMashrabiyaTexture();
    this._canvasTextures.push(mashTex);
    const winShape = createPointedArchShape(0.86, 1.48, 0.56);
    const winGeo = new THREE.ShapeGeometry(winShape);
    // Normalize UVs to [0,1]
    const uvAttr = winGeo.attributes.uv;
    for (let i = 0; i < uvAttr.count; i++) {
      uvAttr.setXY(i, (uvAttr.getX(i) + 0.43) / 0.86, uvAttr.getY(i) / 2.04);
    }
    this.windowMat = reg(new THREE.MeshBasicMaterial({
      map: mashTex,
      color: 0xffffff,
      opacity: 0.92
    }));
    const frameShape = createPointedArchShape(0.96, 1.52, 0.62);
    const frameGeo = new THREE.ExtrudeGeometry(frameShape, { depth: 0.045, bevelEnabled: false });

    for (const wx of [-2.35, 2.35]) {
      const frame = new THREE.Mesh(frameGeo, goldTrimMat);
      frame.position.set(wx, 0.72, -0.045);
      this.wallGroup.add(frame);

      const glass = new THREE.Mesh(winGeo, this.windowMat);
      glass.position.set(wx, 0.74, -0.048);
      glass.rotation.y = Math.PI;
      this.wallGroup.add(glass);

      // Soft warm daylight shaft on floor from window
      const shaftMat = reg(new THREE.MeshBasicMaterial({
        color: 0xfff3d4,
        transparent: true,
        opacity: 0.06,
        depthWrite: false,
        side: THREE.DoubleSide
      }));
      shaftMat.userData.isDayShaft = true;
      const shaft = new THREE.Mesh(new THREE.PlaneGeometry(0.82, 3.2), shaftMat);
      shaft.rotation.x = -Math.PI / 2;
      shaft.position.set(wx * 0.88, -0.008, -1.75);
      this.wallGroup.add(shaft);
    }

    // Two subtle hanging brass lanterns flanking Mihrab
    this.lanternGlowMat = reg(new THREE.MeshBasicMaterial({
      color: 0xffe09c,
      opacity: 0.55
    }));
    for (const lx of [-1.42, 1.42]) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 1.15, 6), goldTrimMat);
      chain.position.set(lx, 3.35, -0.45);
      this.wallGroup.add(chain);
      const body = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.045, 0.22, 6), this.lanternGlowMat);
      body.position.set(lx, 2.72, -0.45);
      this.wallGroup.add(body);
      const capTop = new THREE.Mesh(new THREE.ConeGeometry(0.088, 0.11, 6), goldTrimMat);
      capTop.position.set(lx, 2.88, -0.45);
      this.wallGroup.add(capTop);
      const capBot = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.08, 6), goldTrimMat);
      capBot.rotation.x = Math.PI;
      capBot.position.set(lx, 2.57, -0.45);
      this.wallGroup.add(capBot);
    }
  }

  buildAmbientDust() {
    if (this.reducedMotion) return;
    const count = 48;
    const pos = new Float32Array(count * 3);
    let s = 42;
    const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 4.8;
      pos[i * 3 + 1] = 0.25 + rand() * 2.4;
      pos[i * 3 + 2] = (rand() - 0.5) * 4.8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dustMat = new THREE.PointsMaterial({
      map: createDustTexture(),
      size: 0.045,
      transparent: true,
      opacity: 0.28,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    this.dustPoints = new THREE.Points(geo, this.dustMat);
    this.scene.add(this.dustPoints);
  }

  buildGuideMeshes() {
    // 3D Ground Contact Rings + Alignment Lines (toggled via Guides button)
    this.guideGroup = new THREE.Group();
    this.scene.add(this.guideGroup);

    this.ringTexTeal = createContactRingTexture('#136f63');
    this.ringTexGold = createContactRingTexture('#c7943e');
    this.ringTexAlert = createContactRingTexture('#c0392b');
    this._canvasTextures.push(this.ringTexTeal, this.ringTexGold, this.ringTexAlert);

    const ringGeo = new THREE.PlaneGeometry(1, 1);
    ringGeo.rotateX(-Math.PI / 2);

    this.contactRings = [];
    for (let i = 0; i < 8; i++) {
      const mat = new THREE.MeshBasicMaterial({
        map: this.ringTexTeal,
        transparent: true,
        opacity: 0.72,
        depthWrite: false
      });
      const m = new THREE.Mesh(ringGeo, mat);
      m.position.y = 0.004;
      m.visible = false;
      this.guideGroup.add(m);
      this.contactRings.push(m);
    }

    // 3D Spine / alignment guide bar (crisp thick CylinderGeometry — works identically on all browsers!)
    const barGeo = new THREE.CylinderGeometry(0.007, 0.007, 1, 10);
    barGeo.rotateX(Math.PI / 2); // align along +Z
    this.spineBarMat = new THREE.MeshBasicMaterial({
      color: 0x0d7a6c,
      transparent: true,
      opacity: 0.9
    });
    this.spineBar = new THREE.Mesh(barGeo, this.spineBarMat);
    this.spineBar.visible = false;
    this.guideGroup.add(this.spineBar);

    const refBarGeo = new THREE.CylinderGeometry(0.004, 0.004, 1, 8);
    refBarGeo.rotateX(Math.PI / 2);
    this.refBarMat = new THREE.MeshBasicMaterial({
      color: 0xc7943e,
      transparent: true,
      opacity: 0.7
    });
    this.refBar = new THREE.Mesh(refBarGeo, this.refBarMat);
    this.refBar.visible = false;
    this.guideGroup.add(this.refBar);

    const capGeo = new THREE.SphereGeometry(0.016, 12, 12);
    this.spineCapA = new THREE.Mesh(capGeo, this.spineBarMat);
    this.spineCapB = new THREE.Mesh(capGeo, this.spineBarMat);
    this.spineCapA.visible = false;
    this.spineCapB.visible = false;
    this.guideGroup.add(this.spineCapA, this.spineCapB);
  }

  setTheme(mode) {
    this.theme = mode === 'lantern' ? 'lantern' : 'day';
    const isLantern = this.theme === 'lantern';

    if (isLantern) {
      this.scene.background.setHex(0x0e2321);
      this.scene.fog.color.setHex(0x0e2321);
      this.scene.environmentIntensity = 0.28;
      this.hemi.color.setHex(0x88aca7);
      this.hemi.groundColor.setHex(0x2d2418);
      this.hemi.intensity = 0.65;
      this.keyLight.color.setHex(0xffd79d);
      this.keyLight.intensity = 1.65;
      this.fillLight.color.setHex(0x6ea09c);
      this.fillLight.intensity = 0.48;
      this.rimLight.color.setHex(0xffc978);
      this.rimLight.intensity = 0.72;
      this.mihrabLight.intensity = 4.2;
      this.floorMat.color.setHex(0x9a9182);
      this.wallPlasterMat.color.setHex(0x8f8778);
      this.wainscotMat.color.setHex(0x6f675b);
      this.windowMat.color.setHex(0xffcf88);
      this.lanternGlowMat.color.setHex(0xffe19c);
      this.qiblahSignMat.opacity = 0.78;
      if (this.dustMat) this.dustMat.opacity = 0.48;
      this.renderer.toneMappingExposure = 1.08;
    } else {
      this.scene.background.setHex(0xf0e9dc);
      this.scene.fog.color.setHex(0xf0e9dc);
      this.scene.environmentIntensity = 0.45;
      this.hemi.color.setHex(0xfffaf0);
      this.hemi.groundColor.setHex(0xbab09f);
      this.hemi.intensity = 1.15;
      this.keyLight.color.setHex(0xfff7e8);
      this.keyLight.intensity = 1.85;
      this.fillLight.color.setHex(0xcfe9e4);
      this.fillLight.intensity = 0.62;
      this.rimLight.color.setHex(0xffe4bc);
      this.rimLight.intensity = 0.5;
      this.mihrabLight.intensity = 0.0;
      this.floorMat.color.setHex(0xffffff);
      this.wallPlasterMat.color.setHex(0xece5d8);
      this.wainscotMat.color.setHex(0xd9d0c0);
      this.windowMat.color.setHex(0xffffff);
      this.lanternGlowMat.color.setHex(0xe6c37a);
      this.qiblahSignMat.opacity = 0.92;
      if (this.dustMat) this.dustMat.opacity = 0.28;
      this.renderer.toneMappingExposure = 1.03;
    }

    for (const m of this._wallFadeMats) {
      if (m.userData.isDayShaft) {
        m.userData.baseOpacity = isLantern ? 0.0 : 0.06;
      }
    }
  }

  getTheme() {
    return this.theme;
  }

  handleResize() {
    if (this.disposed) return;
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
  }

  loadModel() {
    const loader = new GLTFLoader();
    loader.load(
      './figure.glb',
      (gltf) => {
        if (this.disposed) return;
        const modelWrap = new THREE.Group();
        const sceneObj = gltf.scene;
        sceneObj.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              for (const m of mats) {
                if (m.map) m.map.anisotropy = Math.min(4, this.renderer.capabilities.getMaxAnisotropy() || 1);
                m.side = THREE.DoubleSide;
                // Keep cotton kameez matte & natural while head gets slightly warmer depth
                if (m.name === 'body') m.envMapIntensity = 0.26;
                else if (m.name === 'head') m.envMapIntensity = 0.42;
                else m.envMapIntensity = 0.3;
              }
            }
          }
        });
        modelWrap.add(sceneObj);
        modelWrap.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(modelWrap);
        const sz = new THREE.Vector3();
        box.getSize(sz);
        if (sz.y > 10) {
          sceneObj.scale.multiplyScalar(0.01);
          modelWrap.updateMatrixWorld(true);
        }
        this.scene.add(modelWrap);
        this.rig = new PrayerRig(modelWrap);
        this.rig.applyBlendedPose(this.currentPose, this.currentPose, 1, 0);
        if (this.callbacks.onReady) this.callbacks.onReady();
      },
      (evt) => {
        if (evt.total && this.callbacks.onProgress) {
          this.callbacks.onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      },
      (err) => {
        console.error('Failed to load figure.glb', err);
        if (this.callbacks.onError) this.callbacks.onError(err);
      }
    );
  }

  setState(fromStepId, toStepId, school, options = {}) {
    const {
      showMistake = false,
      immediate = false,
      autoCam = false,
      camPreset = null,
      sittingOverride = 'auto'
    } = options;

    this.activeStepId = toStepId;
    this.activeSchool = school;
    this.showMistake = showMistake;
    this.sittingOverride = sittingOverride;
    this.fingerMode = (toStepId === 'tashahhud1' || toStepId === 'tashahhud2') ? school.fingerMode : 'static';

    if (!this.rig) {
      this.currentPose = resolvePoseForStep(toStepId, school, showMistake, sittingOverride);
      return;
    }

    const endPose = resolvePoseForStep(toStepId, school, showMistake, sittingOverride);
    if (immediate) {
      this.queue = [];
      this.currentPose = endPose;
      this.segStartPose = endPose;
      this.segElapsed = 0;
      this.rig.applyBlendedPose(endPose, endPose, 1, this.elapsed, { fingerMode: this.fingerMode });
    } else if (toStepId === 'salam' && fromStepId === 'salam') {
      this.segStartPose = this.rig.captureSnapshot();
      this.queue = buildTransitionSequence('tashahhud2', 'salam', school, false, sittingOverride);
      this.segElapsed = 0;
    } else {
      this.segStartPose = this.rig.captureSnapshot();
      this.currentPose = endPose;
      this.queue = buildTransitionSequence(fromStepId, toStepId, school, showMistake, sittingOverride);
      this.segElapsed = 0;
    }

    if (autoCam && camPreset) {
      this.setCameraPreset(camPreset);
    }
  }

  isBusy() {
    return this.queue.length > 0;
  }

  replayStep(stepId, school, showMistake = false) {
    if (!this.rig) return;
    if (stepId === 'salam') {
      this.segStartPose = school.finalSittingPose;
      this.queue = buildTransitionSequence('tashahhud2', 'salam', school, false);
      this.segElapsed = 0;
    } else if (stepId === 'ruku') {
      this.segStartPose = school.qiyamPose;
      this.queue = buildTransitionSequence('qiyam', 'ruku', school, showMistake);
      this.segElapsed = 0;
    } else if (stepId === 'qawmah') {
      this.segStartPose = 'ruku';
      this.queue = buildTransitionSequence('ruku', 'qawmah', school, showMistake);
      this.segElapsed = 0;
    } else if (stepId === 'sujud1' || stepId === 'sujud2') {
      this.segStartPose = 'qawmah';
      this.queue = buildTransitionSequence('qawmah', stepId, school, showMistake);
      this.segElapsed = 0;
    } else if (stepId === 'jalsa') {
      this.segStartPose = 'sujud';
      this.queue = buildTransitionSequence('sujud1', 'jalsa', school, showMistake, this.sittingOverride);
      this.segElapsed = 0;
    } else if (stepId === 'takbir') {
      this.segStartPose = 'stand';
      this.queue = [{ pose: 'takbir', duration: 0.95 }];
      this.segElapsed = 0;
    } else if (stepId === 'tashahhud1' || stepId === 'tashahhud2') {
      this.segStartPose = 'sujud';
      this.queue = buildTransitionSequence('sujud2', stepId, school, false, this.sittingOverride);
      this.segElapsed = 0;
    } else {
      this.segStartPose = 'stand';
      this.queue = [{ pose: resolvePoseForStep(stepId, school, showMistake), duration: 0.85 }];
      this.segElapsed = 0;
    }
  }

  demoFirstTashahhudRise(school) {
    if (!this.rig) return;
    this.segStartPose = school.firstSittingPose;
    this.queue = [
      { pose: 'descend_knees', duration: 0.65 },
      ...(school.rafAfterTashahhud ? [{ pose: 'raf_mid', duration: 0.75 }] : []),
      { pose: school.qiyamPose, duration: 0.85 }
    ];
    this.segElapsed = 0;
  }

  setSpeed(s) {
    this.speed = s;
  }

  setGuides(on) {
    this.showGuides = on;
    if (this.guideGroup) this.guideGroup.visible = on;
  }

  setLanguage(isRtl, labelTranslator = null) {
    this.isRtl = Boolean(isRtl);
    this.labelTranslator = labelTranslator;
  }

  setCameraPreset(preset) {
    this.activeCamPreset = preset;
    const isSujud = this.activeStepId === 'sujud1' || this.activeStepId === 'sujud2';
    const isSitting = ['jalsa', 'tashahhud1', 'tashahhud2', 'salam'].includes(this.activeStepId);
    const isMedium = this.activeStepId === 'ruku';
    const centerY = isSujud ? 0.32 : isSitting ? 0.48 : isMedium ? 0.56 : 0.88;
    const centerZ = isSujud ? 0.14 : isSitting ? -0.02 : 0.04;

    // Gentle distance scale on narrow viewports so full posture/hands stay cleanly inside frame
    const aspect = this.camera.aspect || 1.5;
    const narrowScale = aspect < 1.2 ? Math.min(1.42, 1.2 / Math.max(aspect, 0.78)) : 1.0;

    let pos, target;
    switch (preset) {
      case 'front':
        pos = new THREE.Vector3(0.0, centerY + (isSitting ? 0.24 : 0.25), (isSujud ? 1.98 : isSitting ? 2.38 : 2.95) * narrowScale);
        target = new THREE.Vector3(0, centerY, centerZ);
        break;
      case 'side':
        pos = new THREE.Vector3((isSujud ? 2.08 : isSitting ? 2.18 : 2.70) * narrowScale, centerY + 0.16, centerZ + 0.08);
        target = new THREE.Vector3(0, centerY, centerZ);
        break;
      case 'rear':
        pos = new THREE.Vector3(-0.98 * narrowScale, isSitting ? 0.56 : isSujud ? 0.60 : 1.15, (isSitting ? -1.62 : -1.72) * narrowScale);
        target = new THREE.Vector3(isSitting ? -0.06 : 0, isSitting ? 0.22 : isSujud ? 0.24 : 0.72, -0.06);
        break;
      case 'feet':
        if (isSujud) {
          pos = new THREE.Vector3(-0.68 * narrowScale, 0.36, -1.10 * narrowScale);
          target = new THREE.Vector3(0, 0.14, -0.34);
        } else if (isSitting) {
          pos = new THREE.Vector3(-0.74 * narrowScale, 0.36, -1.06 * narrowScale);
          target = new THREE.Vector3(-0.06, 0.14, -0.15);
        } else {
          pos = new THREE.Vector3(0.55 * narrowScale, 0.34, 0.96 * narrowScale);
          target = new THREE.Vector3(0, 0.08, 0.02);
        }
        break;
      case 'hands': {
        // Compute target from the exact baked endPose hand height so Hanafi/Shafii/Maliki/Takbir always frame cleanly!
        let handY = 1.02;
        let handZ = 0.18;
        if (this.activeStepId === 'tashahhud1' || this.activeStepId === 'tashahhud2' || this.activeStepId === 'jalsa' || this.activeStepId === 'salam') {
          pos = new THREE.Vector3(-0.44 * narrowScale, 0.56, 0.98 * narrowScale);
          target = new THREE.Vector3(-0.02, 0.23, 0.14);
        } else if (isSujud) {
          pos = new THREE.Vector3(0.84 * narrowScale, 0.42, 0.94 * narrowScale);
          target = new THREE.Vector3(0, 0.12, 0.36);
        } else if (this.activeStepId === 'ruku') {
          pos = new THREE.Vector3(0.95 * narrowScale, 0.65, 0.85 * narrowScale);
          target = new THREE.Vector3(0, 0.52, 0.05);
        } else {
          // Standing / Takbir / Qiyam (use live pose clue so Hanafi low, Shafii high, Maliki sadl are centered!)
          const sid = this.activeStepId;
          const qPose = this.activeSchool ? this.activeSchool.qiyamPose : 'qiyam_low';
          if (sid === 'takbir') {
            handY = 1.46; handZ = 0.12;
          } else if (qPose === 'qiyam_high') {
            handY = 1.15; handZ = 0.18;
          } else if (qPose === 'qiyam_sadl') {
            handY = 0.92; handZ = 0.04;
          } else {
            handY = 0.96; handZ = 0.17;
          }
          const dist = 1.24 * narrowScale;
          pos = new THREE.Vector3(0.58 * narrowScale, handY + 0.08, handZ + dist);
          target = new THREE.Vector3(0, handY, handZ);
        }
        break;
      }
      case 'top':
        pos = new THREE.Vector3(0.05, 2.55 * narrowScale, 0.55);
        target = new THREE.Vector3(0, 0.25, 0.12);
        break;
      case 'threeQuarter':
      default:
        pos = new THREE.Vector3(
          (isSujud ? 1.38 : isSitting ? 1.36 : 1.65) * narrowScale,
          isSujud ? 0.78 : isSitting ? 0.92 : 1.26,
          (isSujud ? 1.94 : isSitting ? 2.18 : 2.95) * narrowScale
        );
        target = new THREE.Vector3(0, centerY, centerZ);
        break;
    }

    this.camAnim = {
      startPos: this.camera.position.clone(),
      startTarget: this.controls.target.clone(),
      endPos: pos,
      endTarget: target,
      t: 0,
      duration: this.reducedMotion ? 0.01 : 0.62
    };
  }

  captureSnapshot(filename) {
    if (this.disposed || this.isContextLost) return false;
    this.renderer.render(this.scene, this.camera);
    this.domEl.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename || 'Salah 3D Studio Snapshot.png';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    }, 'image/png');
    return true;
  }

  updateGuides() {
    if (!this.rig || !this.showGuides) {
      this.guideGroup.visible = false;
      return;
    }
    this.guideGroup.visible = true;

    for (const r of this.contactRings) r.visible = false;
    this.spineBar.visible = false;
    this.refBar.visible = false;
    this.spineCapA.visible = false;
    this.spineCapB.visible = false;

    const placeBar = (mesh, pA, pB) => {
      const len = pA.distanceTo(pB);
      if (len < 0.01) return;
      mesh.position.copy(pA).add(pB).multiplyScalar(0.5);
      mesh.scale.set(1, 1, len);
      mesh.lookAt(pB);
      mesh.visible = true;
    };

    const placeRing = (idx, boneName, size, tex, yOff = 0.004, zShift = 0, xShift = 0) => {
      const m = this.contactRings[idx];
      if (!m || !this.rig.getBoneWorldPos(boneName, this._v1)) return;
      m.position.set(this._v1.x + xShift, yOff, this._v1.z + zShift);
      m.scale.set(size, 1, size);
      m.material.map = tex;
      m.material.opacity = 0.78;
      m.visible = true;
    };

    const sid = this.activeStepId;
    if (sid === 'sujud1' || sid === 'sujud2') {
      // 7-Limb contact pads directly on the prayer rug!
      const badTex = this.showMistake ? this.ringTexAlert : this.ringTexTeal;
      placeRing(0, 'Bip01_MNose', 0.20, this.ringTexGold, 0.004, 0.02);
      placeRing(1, 'Bip01_L_Hand', 0.17, this.ringTexTeal, 0.004, 0.04);
      placeRing(2, 'Bip01_R_Hand', 0.17, this.ringTexTeal, 0.004, 0.04);
      placeRing(3, 'Bip01_L_Calf', 0.18, this.ringTexTeal, 0.004);
      placeRing(4, 'Bip01_R_Calf', 0.18, this.ringTexTeal, 0.004);
      placeRing(5, 'Bip01_L_Toe0', 0.16, badTex, 0.004);
      placeRing(6, 'Bip01_R_Toe0', 0.16, badTex, 0.004);
      if (this.showMistake) {
        // Highlight collapsed elbow spot
        placeRing(7, 'Bip01_L_Forearm', 0.22, this.ringTexAlert, 0.004);
      }
    } else if (sid === 'jalsa' || sid === 'tashahhud1' || sid === 'tashahhud2') {
      placeRing(0, 'Bip01_L_Foot', 0.18, this.ringTexTeal, 0.004);
      placeRing(1, 'Bip01_R_Toe0', 0.15, this.ringTexGold, 0.004);
      placeRing(2, 'Bip01_L_Calf', 0.16, this.ringTexTeal, 0.004);
      placeRing(3, 'Bip01_R_Calf', 0.16, this.ringTexTeal, 0.004);
    } else if (sid === 'ruku') {
      placeRing(0, 'Bip01_L_Foot', 0.22, this.ringTexTeal, 0.004, 0.04);
      placeRing(1, 'Bip01_R_Foot', 0.22, this.ringTexTeal, 0.004, 0.04);

      const pPel = this.rig.getBoneWorldPos('Bip01_Pelvis', this._v1);
      const pHd = this.rig.getBoneWorldPos('Bip01_Head', this._v2);
      if (pPel && pHd) {
        const yOff = 0.24;
        const a = this._v3.set(pPel.x, pPel.y + yOff, pPel.z);
        const b = this._v4.set(pHd.x, pHd.y + yOff, pHd.z);
        this.spineBarMat.color.setHex(this.showMistake ? 0xc0392b : 0x0d7a6c);
        placeBar(this.spineBar, a, b);
        this.spineCapA.position.copy(a);
        this.spineCapB.position.copy(b);
        this.spineCapA.visible = true;
        this.spineCapB.visible = true;

        // Horizontal ideal level ruler extending from pelvis height along Qiblah (+Z)
        const idealY = pPel.y + yOff;
        this.refBarMat.color.setHex(0xc7943e);
        this.refBar.position.set(pPel.x, idealY, (pPel.z + pHd.z) * 0.5);
        const span = Math.max(0.75, Math.abs(pHd.z - pPel.z) + 0.16);
        this.refBar.scale.set(1, 1, span);
        this.refBar.rotation.set(0, 0, 0);
        this.refBar.visible = true;
      }
    } else if (sid === 'qawmah') {
      placeRing(0, 'Bip01_L_Foot', 0.22, this.ringTexTeal, 0.004, 0.04);
      placeRing(1, 'Bip01_R_Foot', 0.22, this.ringTexTeal, 0.004, 0.04);

      const pPel = this.rig.getBoneWorldPos('Bip01_Pelvis', this._v1);
      if (pPel) {
        this.refBarMat.color.setHex(this.showMistake ? 0xc0392b : 0x0d7a6c);
        const bot = this._v3.set(pPel.x, 0.02, pPel.z - 0.22);
        const top = this._v4.set(pPel.x, 1.72, pPel.z - 0.22);
        placeBar(this.refBar, bot, top);
      }
    } else if (sid === 'niyyah' || sid === 'takbir' || sid === 'qiyam') {
      placeRing(0, 'Bip01_L_Foot', 0.22, this.ringTexTeal, 0.004, 0.04);
      placeRing(1, 'Bip01_R_Foot', 0.22, this.ringTexTeal, 0.004, 0.04);
      // Soft target spot where forehead will touch in Sujud
      const spot = this.contactRings[2];
      spot.position.set(0, 0.004, 0.62);
      spot.scale.set(0.18, 1, 0.18);
      spot.material.map = this.ringTexGold;
      spot.material.opacity = 0.44;
      spot.visible = true;
    }
  }

  getProjectedCallouts(reservedZones = {}) {
    if (!this.rig || !this.showGuides) return [];
    const w = this.domEl.clientWidth;
    const h = this.domEl.clientHeight;
    if (!w || !h) return [];

    const v = this._v3;
    let minX = w, maxX = 0;
    const bodyPts = [];
    const boundBones = [
      'Bip01_Head', 'Bip01_Spine', 'Bip01_Spine2', 'Bip01_Pelvis',
      'Bip01_L_UpperArm', 'Bip01_R_UpperArm', 'Bip01_L_Forearm', 'Bip01_R_Forearm',
      'Bip01_L_Hand', 'Bip01_R_Hand',
      'Bip01_L_Thigh', 'Bip01_R_Thigh', 'Bip01_L_Calf', 'Bip01_R_Calf',
      'Bip01_L_Foot', 'Bip01_R_Foot', 'Bip01_L_Toe0', 'Bip01_R_Toe0'
    ];
    for (const bn of boundBones) {
      const b = this.rig.bones[bn];
      if (!b) continue;
      b.getWorldPosition(v);
      v.project(this.camera);
      if (v.z > 1 || v.z < -1) continue;
      const sx = (v.x * 0.5 + 0.5) * w;
      const sy = (-v.y * 0.5 + 0.5) * h;
      bodyPts.push({ sx, sy });
      if (sy >= -25 && sy <= h + 25) {
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
      }
    }
    if (minX > maxX) {
      minX = w * 0.35;
      maxX = w * 0.65;
    }

    const specs = [];
    const sid = this.activeStepId;
    if (sid === 'takbir') {
      specs.push({ bone: 'Bip01_L_Hand', label: 'Palms face Qiblah', tone: 'gold', prefY: -18 });
    } else if (sid === 'qiyam' && this.activeSchool) {
      const lbl = this.activeSchool.qiyamPose === 'qiyam_sadl'
        ? 'Sadl · Arms at sides'
        : this.activeSchool.qiyamPose === 'qiyam_high'
          ? 'Qabḍ · Above navel'
          : 'Qabḍ · Below navel';
      specs.push({ bone: 'Bip01_R_Hand', label: lbl, tone: 'teal', prefSide: 'right', prefY: -8 });
    } else if (sid === 'ruku') {
      if (this.showMistake) {
        specs.push({ bone: 'Bip01_Spine2', label: 'Avoid hunched spine', tone: 'alert', prefSide: 'right', prefY: -50, forceSide: true });
        specs.push({ bone: 'Bip01_Head', label: 'Head dropped too low', tone: 'alert', prefSide: 'left', prefY: 42, forceSide: true });
      } else {
        specs.push({ bone: 'Bip01_Spine1', label: 'Level horizontal back', tone: 'teal', prefSide: 'right', prefY: -54 });
        specs.push({ bone: 'Bip01_L_Hand', label: 'Palms on knees', tone: 'gold', prefSide: 'left', prefY: 14 });
      }
    } else if (sid === 'sujud1' || sid === 'sujud2') {
      if (this.showMistake) {
        specs.push({ bone: 'Bip01_L_Forearm', label: 'Elbows resting (avoid)', tone: 'alert', prefSide: 'left', prefY: -66, forceSide: true });
        specs.push({ bone: 'Bip01_L_Toe0', label: 'Feet flat / lifted (avoid)', tone: 'alert', prefSide: 'right', prefY: -50, forceSide: true });
      } else if (this.activeCamPreset === 'feet') {
        specs.push({ bone: 'Bip01_L_Foot', label: 'Heels upright', tone: 'gold', prefSide: 'left', prefY: -40 });
        specs.push({ bone: 'Bip01_R_Toe0', label: 'Toes braced to Qiblah', tone: 'teal', prefSide: 'right', prefY: -18 });
      } else {
        specs.push({ bone: 'Bip01_L_Forearm', label: 'Elbows lifted clear', tone: 'teal', prefSide: 'left', prefY: -54 });
        specs.push({ bone: 'Bip01_MNose', label: 'Forehead & nose on mat', tone: 'gold', prefSide: 'left', prefY: -10 });
        specs.push({ bone: 'Bip01_L_Toe0', label: 'Toes braced to Qiblah', tone: 'teal', prefSide: 'right', prefY: -36 });
      }
    } else if (sid === 'jalsa') {
      const pose = resolvePoseForStep(sid, this.activeSchool, this.showMistake, this.sittingOverride);
      if (pose.includes('iqaa')) {
        specs.push({ bone: 'Bip01_L_Foot', label: 'Iqʿāʾ · Both heels upright', tone: 'teal', prefSide: 'left', prefY: -32 });
        specs.push({ bone: 'Bip01_R_Toe0', label: 'Toes forward to Qiblah', tone: 'gold', prefSide: 'right', prefY: -16 });
      } else if (pose.includes('tawarruk')) {
        specs.push({ bone: 'Bip01_L_Toe0', label: 'Tawarruk · Foot tucked', tone: 'teal', prefSide: 'right', prefY: -46 });
        specs.push({ bone: 'Bip01_R_Toe0', label: 'Right toes to Qiblah', tone: 'gold', prefSide: 'left', prefY: -22 });
      } else {
        specs.push({ bone: 'Bip01_L_Foot', label: 'Iftirāsh · Left foot flat', tone: 'teal', prefSide: 'left', prefY: -34 });
        specs.push({ bone: 'Bip01_R_Toe0', label: 'Right toes to Qiblah', tone: 'gold', prefSide: 'right', prefY: -16 });
      }
    } else if (sid === 'tashahhud1' || sid === 'tashahhud2') {
      const pose = resolvePoseForStep(sid, this.activeSchool, false, this.sittingOverride);
      const footLbl = pose.includes('iqaa')
        ? 'Iqʿāʾ · Both heels upright'
        : pose.includes('tawarruk')
          ? 'Tawarruk · Foot tucked'
          : 'Iftirāsh · Left foot flat';
      specs.push({ bone: 'Bip01_L_Foot', label: footLbl, tone: 'teal', prefSide: 'left', prefY: -28 });
      specs.push({ bone: 'Bip01_R_Finger12', label: 'Right index finger', tone: 'gold', prefSide: 'right', prefY: -38 });
    }

    const compact = w < 560;
    const dhikrTopSafe = compact ? (h - 92) : (h - (reservedZones.dhikrH || 84) - 28);
    const camTopSafe = h - (reservedZones.camBarH || 54) - 26;

    const items = [];
    for (const s of specs) {
      const bone = this.rig.bones[s.bone];
      if (!bone) continue;
      bone.getWorldPosition(v);
      v.project(this.camera);
      // Skip off-screen anchors so phantom leader lines never shoot past viewport edges!
      if (v.z > 1 || v.z < -1) continue;
      const ax = (v.x * 0.5 + 0.5) * w;
      const ay = (-v.y * 0.5 + 0.5) * h;
      if (ax < -6 || ax > w + 6 || ay < -6 || ay > h + 6) continue;

      const labelText = this.labelTranslator ? this.labelTranslator(s.label) : s.label;
      const estW = Math.min(compact ? 156 : 216, Math.max(compact ? 96 : 114, labelText.length * (compact ? 5.6 : 6.4) + (compact ? 22 : 28)));
      const padEdge = compact ? 8 : 14;
      const bodyPad = compact ? 14 : 22;

      let bandMinX = ax;
      let bandMaxX = ax;
      for (const p of bodyPts) {
        if (Math.abs(p.sy - ay) < 95) {
          bandMinX = Math.min(bandMinX, p.sx);
          bandMaxX = Math.max(bandMaxX, p.sx);
        }
      }
      bandMinX = Math.min(bandMinX, minX * 0.35 + bandMinX * 0.65);
      bandMaxX = Math.max(bandMaxX, maxX * 0.35 + bandMaxX * 0.65);

      const spaceLeft = bandMinX - bodyPad - padEdge;
      const spaceRight = (w - padEdge) - (bandMaxX + bodyPad);

      let side = s.prefSide || (spaceRight >= spaceLeft ? 'right' : 'left');
      if (!s.forceSide) {
        if (side === 'right' && spaceRight < estW && spaceLeft >= estW) side = 'left';
        else if (side === 'left' && spaceLeft < estW && spaceRight >= estW) side = 'right';
        else if (spaceRight < estW && spaceLeft < estW) {
          side = ax < w * 0.5 ? 'left' : 'right';
        }
      }

      let lx;
      if (side === 'right') {
        const maxValidLx = Math.max(padEdge, w - estW - padEdge);
        const clearX = spaceRight >= estW ? Math.max(ax + 38, bandMaxX + bodyPad) : Math.max(ax + 34, w - estW - padEdge);
        lx = Math.min(maxValidLx, Math.max(padEdge, clearX));
      } else {
        const minValidLx = Math.min(w - padEdge, estW + padEdge);
        const clearX = spaceLeft >= estW ? Math.min(ax - 38, bandMinX - bodyPad) : Math.min(ax - 34, estW + padEdge);
        lx = Math.max(minValidLx, Math.min(w - padEdge, clearX));
      }

      const leftZoneMax = this.isRtl ? camTopSafe : dhikrTopSafe;
      const rightZoneMax = this.isRtl ? dhikrTopSafe : camTopSafe;
      const maxLy = side === 'left' ? leftZoneMax : rightZoneMax;
      const liftY = (spaceRight < estW && spaceLeft < estW) ? Math.min(ay - 58, 62) : (ay + (s.prefY || -24));
      const ly = Math.max(40, Math.min(maxLy, liftY));
      items.push({ ax, ay, lx, ly, side, label: labelText, tone: s.tone, w, h });
    }

    // De-collide vertically per side
    for (const sideName of ['left', 'right']) {
      const sideMaxLy = sideName === 'left'
        ? (this.isRtl ? camTopSafe : dhikrTopSafe)
        : (this.isRtl ? dhikrTopSafe : camTopSafe);
      const group = items.filter((it) => it.side === sideName).sort((a, b) => a.ly - b.ly);
      for (let i = group.length - 2; i >= 0; i--) {
        if (group[i + 1].ly - group[i].ly < 40) {
          group[i].ly = Math.max(36, group[i + 1].ly - 40);
        }
      }
      for (let i = 1; i < group.length; i++) {
        if (group[i].ly - group[i - 1].ly < 40) {
          group[i].ly = Math.min(sideMaxLy, group[i - 1].ly + 40);
        }
      }
    }
    return items;
  }

  animate = () => {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(this.animate);
    if (document.hidden || this.isContextLost) return;

    const now = performance.now() * 0.001;
    const dt = Math.min(0.05, this.lastTime ? now - this.lastTime : 0.016);
    this.lastTime = now;
    this.elapsed += dt;

    if (this.rig) {
      if (this.queue.length > 0) {
        const seg = this.queue[0];
        this.segElapsed += dt * this.speed;
        const rawT = Math.min(1, this.segElapsed / Math.max(0.05, seg.duration));
        const eased = seg.viaPose ? easeInOutSine(rawT) : easeInOutCubic(rawT);
        this.rig.applyBlendedPose(this.segStartPose, seg.pose, eased, this.elapsed, {
          viaPose: seg.viaPose || null,
          fingerMode: this.queue.length === 1 ? this.fingerMode : 'static'
        });
        if (rawT >= 1) {
          this.segStartPose = seg.pose;
          this.currentPose = seg.pose;
          this.queue.shift();
          this.segElapsed = 0;
        }
      } else {
        this.rig.applyBlendedPose(this.currentPose, this.currentPose, 1, this.elapsed, {
          fingerMode: this.fingerMode
        });
      }
      this.updateGuides();
    }

    if (this.camAnim) {
      this.camAnim.t += dt;
      const u = Math.min(1, this.camAnim.t / this.camAnim.duration);
      const e = easeInOutCubic(u);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, e);
      this.controls.target.lerpVectors(this.camAnim.startTarget, this.camAnim.endTarget, e);
      if (u >= 1) this.camAnim = null;
    }

    // Smoothly fade Qiblah Mihrab wall when orbiting behind/close to +Z so Front & 360° never clip
    if (this._wallFadeMats.length) {
      const fade = THREE.MathUtils.clamp((3.72 - this.camera.position.z) / 0.85, 0, 1);
      const vis = fade > 0.02;
      if (this.wallGroup) this.wallGroup.visible = vis;
      if (vis) {
        for (const m of this._wallFadeMats) {
          m.opacity = (m.userData.baseOpacity ?? 1) * fade;
        }
      }
    }

    // Gentle ambient dust drift
    if (this.dustPoints && !this.reducedMotion) {
      this.dustPoints.rotation.y = this.elapsed * 0.012;
      this.dustPoints.position.y = Math.sin(this.elapsed * 0.35) * 0.06;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.callbacks.onFrame) {
      this.callbacks.onFrame();
    }
  };

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.rafId);
    if (this.resizeObserver) this.resizeObserver.disconnect();
    document.removeEventListener('visibilitychange', this.onVisChange);
    if (this.domEl) {
      this.domEl.removeEventListener('webglcontextlost', this.onContextLost);
      this.domEl.removeEventListener('webglcontextrestored', this.onContextRestored);
    }
    if (this.envRT) this.envRT.dispose();
    if (this.pmrem) this.pmrem.dispose();
    this.controls?.dispose();
    this.renderer?.dispose();
  }
}
