import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PrayerRig, resolvePoseForStep, buildTransitionSequence } from './ik.js';

function easeInOutCubic(x) {
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

function easeInOutSine(x) {
  return -(Math.cos(Math.PI * x) - 1) / 2;
}

function createPrayerMatTexture() {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1792;
  const ctx = c.getContext('2d');

  // Rich emerald woven background
  ctx.fillStyle = '#124b45';
  ctx.fillRect(0, 0, c.width, c.height);

  // Subtle woven fabric grain
  for (let y = 0; y < c.height; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.035)';
    ctx.fillRect(0, y, c.width, 2);
  }
  for (let x = 0; x < c.width; x += 6) {
    ctx.fillStyle = 'rgba(255,255,255,0.015)';
    ctx.fillRect(x, 0, 2, c.height);
  }

  // Outer antique gold frame
  ctx.strokeStyle = '#d3a958';
  ctx.lineWidth = 18;
  ctx.strokeRect(48, 64, c.width - 96, c.height - 128);

  ctx.strokeStyle = '#8bc2b3';
  ctx.lineWidth = 5;
  ctx.strokeRect(78, 94, c.width - 156, c.height - 188);

  // Inner darker sanctuary panel
  ctx.fillStyle = '#0e3c37';
  ctx.fillRect(108, 124, c.width - 216, c.height - 248);

  // Mihrab pointed arch pointing toward +Z (bottom of texture maps to +Z if UV rotated, let's check!)
  // Wait: BoxGeometry top face (+Y) has v=1 at -Z and v=0 at +Z -> so top of canvas (y=0) is -Z (back), bottom (y=height) is +Z (Qiblah)!
  // Let's draw the Mihrab arch pointing toward y=0 OR y=height?
  // Wait: in Three.js CanvasTexture, flipY = true by default, so y=0 in canvas is UV v=1 (-Z back), wait:
  // On BoxGeometry +Y face: u=0 is -X, u=1 is +X, v=1 is -Z (back), v=0 is +Z (front/Qiblah)!
  // Wait: canvas y=0 is v=1 (-Z), canvas y=height is v=0 (+Z)!
  // So let's draw the Mihrab arch tip pointing toward the FRONT/QIBLAH (canvas bottom y=height -> +Z) OR check in screenshot!
  ctx.save();
  ctx.strokeStyle = '#d3a958';
  ctx.lineWidth = 12;
  ctx.beginPath();
  // Arch apex near +Z (y = 1480), shoulders at y = 1140, pillars down to y = 260
  ctx.moveTo(190, 260);
  ctx.lineTo(190, 1140);
  ctx.quadraticCurveTo(190, 1340, 512, 1510);
  ctx.quadraticCurveTo(834, 1340, 834, 1140);
  ctx.lineTo(834, 260);
  ctx.closePath();
  ctx.stroke();

  // Inner delicate gold arch line
  ctx.strokeStyle = 'rgba(211, 169, 88, 0.45)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(222, 290);
  ctx.lineTo(222, 1125);
  ctx.quadraticCurveTo(222, 1300, 512, 1460);
  ctx.quadraticCurveTo(802, 1300, 802, 1125);
  ctx.lineTo(802, 290);
  ctx.closePath();
  ctx.stroke();

  // Subtle geometric diamond medallion in center
  ctx.translate(512, 820);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = 'rgba(211, 169, 88, 0.35)';
  ctx.lineWidth = 6;
  ctx.strokeRect(-95, -95, 190, 190);
  ctx.strokeRect(-65, -65, 130, 130);
  ctx.restore();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createQiblahBadgeTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = 'rgba(18, 75, 69, 0.14)';
  ctx.beginPath();
  ctx.roundRect(24, 20, 464, 88, 44);
  ctx.fill();
  ctx.strokeStyle = 'rgba(18, 75, 69, 0.32)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#124b45';
  ctx.font = '700 34px system-ui, -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('▲   QIBLAH DIRECTION   ▲', 256, 65);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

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

    this.initScene();
    this.loadModel();
    this.animate();
  }

  initScene() {
    const w = this.container.clientWidth || 800;
    const h = this.container.clientHeight || 600;

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf2ece1);
    this.scene.fog = new THREE.Fog(0xf2ece1, 6.5, 16);

    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.05, 40);
    this.camera.position.set(1.65, 1.28, 2.95);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.04;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.minDistance = 0.55;
    this.controls.maxDistance = 5.5;
    this.controls.maxPolarAngle = Math.PI * 0.495;
    this.controls.target.set(0, 0.85, 0.05);
    this.controls.addEventListener('start', () => {
      this.camAnim = null;
    });

    // Studio Lighting
    const hemi = new THREE.HemisphereLight(0xfffaf2, 0xb8af9f, 1.35);
    this.scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff8ed, 1.75);
    key.position.set(2.2, 4.2, 2.8);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 12;
    const d = 1.6;
    key.shadow.camera.left = -d;
    key.shadow.camera.right = d;
    key.shadow.camera.top = d;
    key.shadow.camera.bottom = -d;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const fill = new THREE.DirectionalLight(0xd9efea, 0.65);
    fill.position.set(-2.5, 2.0, -1.8);
    this.scene.add(fill);

    const rim = new THREE.DirectionalLight(0xffe7c2, 0.45);
    rim.position.set(0.4, 2.2, -3.0);
    this.scene.add(rim);

    // Limestone floor
    const floorGeo = new THREE.CircleGeometry(12, 64);
    const floorMat = new THREE.MeshStandardMaterial({ color: 0xeae2d3, roughness: 0.94, metalness: 0.0 });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.012;
    floor.receiveShadow = true;
    this.scene.add(floor);

    // Subtle stone grid rings
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xd9cfbe, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.15, 1.165, 64), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.01;
    this.scene.add(ring);

    // Prayer Mat (Sajjadah)
    const matTex = createPrayerMatTexture();
    const matSide = new THREE.MeshStandardMaterial({ color: 0x0e3c37, roughness: 0.92 });
    const matTop = new THREE.MeshStandardMaterial({ map: matTex, roughness: 0.88, metalness: 0.02 });
    const matGeo = new THREE.BoxGeometry(0.80, 0.012, 1.38);
    const matMesh = new THREE.Mesh(matGeo, [matSide, matSide, matTop, matSide, matSide, matSide]);
    matMesh.position.set(0, -0.006, 0.14);
    matMesh.receiveShadow = true;
    this.scene.add(matMesh);

    // Woven fringes at front & back of prayer rug
    const fringeMat = new THREE.MeshStandardMaterial({ color: 0xe6dcc8, roughness: 0.9 });
    for (const zEnd of [-0.555, 0.835]) {
      for (let x = -0.37; x <= 0.371; x += 0.032) {
        const strand = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.004, 0.035), fringeMat);
        strand.position.set(x, -0.008, zEnd);
        this.scene.add(strand);
      }
    }

    // Qiblah direction plaque ahead of the mat
    const qiblahGeo = new THREE.PlaneGeometry(0.58, 0.145);
    const qiblahMat = new THREE.MeshBasicMaterial({ map: createQiblahBadgeTexture(), transparent: true });
    const qiblahSign = new THREE.Mesh(qiblahGeo, qiblahMat);
    qiblahSign.rotation.x = -Math.PI / 2;
    qiblahSign.position.set(0, -0.009, 1.00);
    this.scene.add(qiblahSign);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  handleResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  loadModel() {
    const loader = new GLTFLoader();
    loader.load(
      './figure.glb',
      (gltf) => {
        const modelWrap = new THREE.Group();
        const sceneObj = gltf.scene;
        sceneObj.traverse((obj) => {
          if (obj.isMesh) {
            obj.castShadow = true;
            obj.receiveShadow = true;
            if (obj.material) {
              const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
              for (const m of mats) {
                if (m.map) m.map.anisotropy = 4;
                m.side = THREE.DoubleSide;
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
      // Switching schools on Salām cleanly demonstrates 1-salām (Mālikī) vs 2-salām (Jumhūr)
      this.segStartPose = this.rig.captureSnapshot();
      this.queue = buildTransitionSequence('tashahhud2', 'salam', school, false, sittingOverride);
      this.segElapsed = 0;
    } else {
      // Capture exact current live bone state so rapid clicks or reversals never snap/jerk!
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
  }

  setCameraPreset(preset) {
    this.activeCamPreset = preset;
    const isSujud = this.activeStepId === 'sujud1' || this.activeStepId === 'sujud2';
    const isSitting = ['jalsa', 'tashahhud1', 'tashahhud2', 'salam'].includes(this.activeStepId);
    const isMedium = this.activeStepId === 'ruku';
    const centerY = isSujud ? 0.32 : isSitting ? 0.48 : isMedium ? 0.56 : 0.88;
    const centerZ = isSujud ? 0.14 : isSitting ? -0.02 : 0.04;

    let pos, target;
    switch (preset) {
      case 'front':
        pos = new THREE.Vector3(0.0, centerY + (isSitting ? 0.24 : 0.25), isSujud ? 1.98 : isSitting ? 2.38 : 2.95);
        target = new THREE.Vector3(0, centerY, centerZ);
        break;
      case 'side':
        pos = new THREE.Vector3(isSujud ? 2.02 : isSitting ? 2.15 : 2.65, centerY + 0.16, centerZ + 0.08);
        target = new THREE.Vector3(0, centerY, centerZ);
        break;
      case 'rear':
        pos = new THREE.Vector3(-0.98, isSitting ? 0.56 : isSujud ? 0.60 : 1.15, isSitting ? -1.62 : -1.72);
        target = new THREE.Vector3(isSitting ? -0.08 : 0, isSitting ? 0.22 : isSujud ? 0.24 : 0.72, -0.06);
        break;
      case 'feet':
        if (isSujud) {
          pos = new THREE.Vector3(-0.68, 0.36, -1.10);
          target = new THREE.Vector3(0, 0.14, -0.34);
        } else if (isSitting) {
          pos = new THREE.Vector3(-0.74, 0.36, -1.06);
          target = new THREE.Vector3(-0.06, 0.14, -0.15);
        } else {
          pos = new THREE.Vector3(0.55, 0.34, 0.96);
          target = new THREE.Vector3(0, 0.08, 0.02);
        }
        break;
      case 'hands':
        if (this.activeStepId === 'tashahhud1' || this.activeStepId === 'tashahhud2' || this.activeStepId === 'jalsa' || this.activeStepId === 'salam') {
          pos = new THREE.Vector3(-0.42, 0.56, 0.96);
          target = new THREE.Vector3(-0.02, 0.22, 0.14);
        } else if (isSujud) {
          pos = new THREE.Vector3(0.82, 0.42, 0.92);
          target = new THREE.Vector3(0, 0.12, 0.36);
        } else if (this.activeStepId === 'ruku') {
          pos = new THREE.Vector3(0.95, 0.65, 0.85);
          target = new THREE.Vector3(0, 0.52, 0.05);
        } else {
          pos = new THREE.Vector3(0.68, 1.15, 1.32);
          target = new THREE.Vector3(0, 1.08, 0.14);
        }
        break;
      case 'top':
        pos = new THREE.Vector3(0.05, 2.45, 0.55);
        target = new THREE.Vector3(0, 0.25, 0.12);
        break;
      case 'threeQuarter':
      default:
        pos = new THREE.Vector3(isSujud ? 1.38 : isSitting ? 1.36 : 1.65, isSujud ? 0.76 : isSitting ? 0.92 : 1.26, isSujud ? 1.92 : isSitting ? 2.15 : 2.95);
        target = new THREE.Vector3(0, centerY, centerZ);
        break;
    }

    this.camAnim = {
      startPos: this.camera.position.clone(),
      startTarget: this.controls.target.clone(),
      endPos: pos,
      endTarget: target,
      t: 0,
      duration: 0.65
    };
  }

  getProjectedCallouts() {
    if (!this.rig || !this.showGuides) return [];
    const w = this.renderer.domElement.clientWidth;
    const h = this.renderer.domElement.clientHeight;
    if (!w || !h) return [];

    // 1. Project key skeleton bounds (overall & local Y-band) so labels ALWAYS sit cleanly outside the silhouette!
    const v = new THREE.Vector3();
    let minX = w, maxX = 0, minY = h, maxY = 0;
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
      if (v.z > 1) continue;
      const sx = (v.x * 0.5 + 0.5) * w;
      const sy = (-v.y * 0.5 + 0.5) * h;
      bodyPts.push({ sx, sy });
      if (sy >= -25 && sy <= h + 25) {
        minX = Math.min(minX, sx);
        maxX = Math.max(maxX, sx);
        minY = Math.min(minY, sy);
        maxY = Math.max(maxY, sy);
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
        specs.push({ bone: 'Bip01_Spine2', label: 'Avoid hunched spine', tone: 'alert', prefSide: 'right', prefY: -44 });
        specs.push({ bone: 'Bip01_Head', label: 'Head dropped too low', tone: 'alert', prefSide: 'left', prefY: 22 });
      } else {
        specs.push({ bone: 'Bip01_Spine1', label: 'Level horizontal back', tone: 'teal', prefSide: 'right', prefY: -48 });
        specs.push({ bone: 'Bip01_L_Hand', label: 'Palms on knees', tone: 'gold', prefSide: 'left', prefY: 14 });
      }
    } else if (sid === 'sujud1' || sid === 'sujud2') {
      if (this.showMistake) {
        specs.push({ bone: 'Bip01_L_Forearm', label: 'Elbows resting (avoid)', tone: 'alert', prefSide: 'left', prefY: -42 });
        specs.push({ bone: 'Bip01_L_Toe0', label: 'Feet flat / lifted (avoid)', tone: 'alert', prefSide: 'right', prefY: -36 });
      } else if (this.activeCamPreset === 'feet') {
        specs.push({ bone: 'Bip01_L_Foot', label: 'Heels upright', tone: 'gold', prefSide: 'left', prefY: -40 });
        specs.push({ bone: 'Bip01_R_Toe0', label: 'Toes braced to Qiblah', tone: 'teal', prefSide: 'right', prefY: -18 });
      } else {
        specs.push({ bone: 'Bip01_L_Forearm', label: 'Elbows lifted clear', tone: 'teal', prefSide: 'left', prefY: -46 });
        specs.push({ bone: 'Bip01_MNose', label: 'Forehead & nose on mat', tone: 'gold', prefSide: 'left', prefY: 16 });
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
    const items = [];
    for (const s of specs) {
      const bone = this.rig.bones[s.bone];
      if (!bone) continue;
      bone.getWorldPosition(v);
      v.project(this.camera);
      if (v.z > 1) continue;
      const ax = (v.x * 0.5 + 0.5) * w;
      const ay = (-v.y * 0.5 + 0.5) * h;

      // Keep label pills safely outside the figure's vertical band AND inside viewport edges
      const estW = Math.min(compact ? 158 : 216, Math.max(compact ? 96 : 114, s.label.length * (compact ? 5.6 : 6.5) + (compact ? 22 : 28)));
      const padEdge = compact ? 8 : 12;
      const bodyPad = compact ? 16 : 22;

      // Measure horizontal extents of body joints near this callout's vertical band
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
      if (side === 'right' && spaceRight < estW && spaceLeft >= estW) side = 'left';
      else if (side === 'left' && spaceLeft < estW && spaceRight >= estW) side = 'right';
      else if (spaceRight < estW && spaceLeft < estW) {
        // When close-zoomed on tight widths, keep preferred anchor side toward outer edge so left/right pins split cleanly
        side = ax < w * 0.5 ? 'left' : 'right';
      }

      let lx;
      if (side === 'right') {
        const minValidLx = padEdge;
        const maxValidLx = Math.max(minValidLx, w - estW - padEdge);
        const clearX = spaceRight >= estW ? Math.max(ax + 38, bandMaxX + bodyPad) : Math.max(ax + 34, w - estW - padEdge);
        lx = Math.min(maxValidLx, Math.max(minValidLx, clearX));
      } else {
        const minValidLx = Math.min(w - padEdge, estW + padEdge);
        const maxValidLx = w - padEdge;
        const clearX = spaceLeft >= estW ? Math.min(ax - 38, bandMinX - bodyPad) : Math.min(ax - 34, estW + padEdge);
        lx = Math.max(minValidLx, Math.min(maxValidLx, clearX));
      }

      // If tight horizontally on close-up zoom, lift pill up into open sky margin above the limbs
      const liftY = (spaceRight < estW && spaceLeft < estW) ? Math.min(ay - 64, 58) : (ay + (s.prefY || -24));
      const ly = Math.max(30, Math.min(h - 86, liftY));
      items.push({ ax, ay, lx, ly, side, label: s.label, tone: s.tone, w, h });
    }

    // De-collide vertically per side so multiple leader pills never overlap each other
    for (const sideName of ['left', 'right']) {
      const group = items.filter((it) => it.side === sideName).sort((a, b) => a.ly - b.ly);
      for (let i = 1; i < group.length; i++) {
        if (group[i].ly - group[i - 1].ly < 40) {
          group[i].ly = Math.min(h - 82, group[i - 1].ly + 40);
        }
      }
      for (let i = group.length - 2; i >= 0; i--) {
        if (group[i + 1].ly - group[i].ly < 40) {
          group[i].ly = Math.max(36, group[i + 1].ly - 40);
        }
      }
    }
    return items;
  }

  animate = () => {
    requestAnimationFrame(this.animate);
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
    }

    if (this.camAnim) {
      this.camAnim.t += dt;
      const u = Math.min(1, this.camAnim.t / this.camAnim.duration);
      const e = easeInOutCubic(u);
      this.camera.position.lerpVectors(this.camAnim.startPos, this.camAnim.endPos, e);
      this.controls.target.lerpVectors(this.camAnim.startTarget, this.camAnim.endTarget, e);
      if (u >= 1) this.camAnim = null;
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);

    if (this.callbacks.onFrame) {
      this.callbacks.onFrame(this.getProjectedCallouts());
    }
  };
}
