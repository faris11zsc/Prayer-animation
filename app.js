import { SCHOOLS, PRAYER_STEPS, FULL_COMPARISON_ROWS } from './data.js';
import { PrayerStage } from './scene.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

const PREFS_KEY = 'salah_3d_studio_prefs_v1';
const CAM_ORDER = ['threeQuarter', 'front', 'side', 'rear', 'feet', 'hands', 'top'];
const PLAY_MODES = [
  { id: 'seq', label: 'Seq 01–11', title: 'Walk sequentially through Steps 01–11' },
  { id: 'loop', label: 'Loop Step', title: 'Repeatedly replay the current posture movement' },
  { id: 'rakah', label: '1-Rakʿah', title: 'Flow continuously through standing, rukūʿ, prostrations, and back up' }
];
const RAKAH_FLOW = [0, 1, 2, 3, 4, 5, 6, 7, 2]; // 01 -> 02 -> 03 -> 04 -> 05 -> 06 -> 07 -> 08 -> 03

const STUDIO_PLATES = {
  feet: {
    id: 'feet',
    title: 'Sitting Feet Trio · Iftirāsh · Tawarruk · Iqʿāʾ (إقعاء)',
    src: './assets/sitting-feet-guide.jpg',
    caption: 'Rear-3/4 comparison of all three sitting postures: Iftirāsh (flat left foot, right upright), Tawarruk (seat on mat, left foot tucked right), and Sunnah Iqʿāʾ (both heels vertical side-by-side).'
  },
  hands: {
    id: 'hands',
    title: 'Lap Hands & Tashahhud Finger Grip (Ḥalqah)',
    src: './assets/lap-hands-guide.jpg',
    caption: 'Close-up of palms laid flat onto the thighs/knees in Jalsa & Taslīm versus the right ring grip (53 / ḥalqah) with pointing index finger in Tashahhud.'
  },
  takbirQiyam: {
    id: 'takbirQiyam',
    title: 'Opening Takbīr & Standing Qiyām (Qabḍ vs Sadl)',
    src: './assets/takbir-qiyam-guide.jpg',
    caption: 'Palms open facing the Qiblah during Takbīrat al-Iḥrām, transitioning into right palm grasping the left wrist in Qiyām (Qabḍ) versus hanging at sides (Mālikī Sadl).'
  },
  qiyamSujud: {
    id: 'qiyamSujud',
    title: 'Qiyām Hand Grip & Sujūd Elbow Alignment',
    src: './assets/qiyam-sujud-guide.jpg',
    caption: 'Side-by-side reference pairing right palm gripping the left wrist in Qiyām with flat palms, straight neck, and lifted elbows in Sujūd.'
  },
  rukuQawmah: {
    id: 'rukuQawmah',
    title: 'Rukūʿ (90° Level Spine) & Upright Qawmah',
    src: './assets/ruku-qawmah-guide.jpg',
    caption: 'Side-3/4 view showing flat horizontal back aligned with the head, straight legs, open palms grasping knees in Rukūʿ, and rising completely upright in Qawmah.'
  },
  sujudBarefoot: {
    id: 'sujudBarefoot',
    title: 'Sujūd · 7 Limbs & Curled Toes',
    src: './assets/sujud-barefoot-guide.jpg',
    caption: 'Complete 7-limb prostration contact: forehead + nose on mat, palms flat beside ears, elbows lifted clear, knees down, and heels upright with toes braced forward toward Qiblah.'
  },
  taslim: {
    id: 'taslim',
    title: 'Closing Taslīm · Two Salāms vs Mālikī Single Salām',
    src: './assets/taslim-guide.jpg',
    caption: 'Torso and both palms stay still resting flat on the thighs/knees while the head turns calmly to the right shoulder then smoothly to the left (Jumhūr) or once front-right (Mālikī).'
  }
};
const PLATE_ORDER = Object.keys(STUDIO_PLATES);

function preferredPlateForStep(stepId) {
  if (stepId === 'niyyah' || stepId === 'takbir' || stepId === 'qiyam') return 'takbirQiyam';
  if (stepId === 'ruku' || stepId === 'qawmah') return 'rukuQawmah';
  if (stepId === 'sujud1' || stepId === 'sujud2') return 'sujudBarefoot';
  if (stepId === 'jalsa' || stepId === 'tashahhud2') return 'feet';
  if (stepId === 'tashahhud1') return 'hands';
  if (stepId === 'salam') return 'taslim';
  return 'feet';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function loadPrefs() {
  try {
    return JSON.parse(localStorage.getItem(PREFS_KEY) || '{}') || {};
  } catch {
    return {};
  }
}

function savePrefs() {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify({
      schoolId: state.schoolId,
      speed: state.speed,
      autoCam: state.autoCam,
      showGuides: state.showGuides,
      theme: state.theme
    }));
  } catch {}
}

function readInitialState() {
  const saved = loadPrefs();
  const params = new URLSearchParams(window.location.search);

  const stepParam = params.get('step');
  let stepIndex = 0;
  if (stepParam) {
    const idx = PRAYER_STEPS.findIndex((s) => s.id === stepParam || s.num === stepParam.padStart(2, '0'));
    if (idx >= 0) stepIndex = idx;
  }

  const schoolParam = params.get('school');
  const schoolId = (schoolParam && SCHOOLS[schoolParam]) ? schoolParam : (saved.schoolId && SCHOOLS[saved.schoolId] ? saved.schoolId : 'all');

  const camParam = params.get('cam');
  const autoCam = camParam ? false : (typeof saved.autoCam === 'boolean' ? saved.autoCam : true);
  const activeCam = (camParam && CAM_ORDER.includes(camParam)) ? camParam : PRAYER_STEPS[stepIndex].defaultCam;

  const footParam = params.get('foot');
  const sittingOverride = ['auto', 'iftirash', 'tawarruk', 'iqaa'].includes(footParam) ? footParam : 'auto';

  const themeParam = params.get('theme');
  const theme = (themeParam === 'lantern' || themeParam === 'day')
    ? themeParam
    : (saved.theme === 'lantern' ? 'lantern' : 'day');

  const speedVal = Number(saved.speed);
  const speed = [0.5, 1, 1.5].includes(speedVal) ? speedVal : 1;

  const showGuides = typeof saved.showGuides === 'boolean' ? saved.showGuides : true;
  const showMistake = params.get('mistake') === '1' && Boolean(PRAYER_STEPS[stepIndex].mistakeLabel);

  return { stepIndex, schoolId, autoCam, activeCam, sittingOverride, theme, speed, showGuides, showMistake };
}

const init = readInitialState();

const state = {
  stepIndex: init.stepIndex,
  schoolId: init.schoolId,
  playing: false,
  playMode: 'seq',
  playTimer: null,
  speed: init.speed,
  autoCam: init.autoCam,
  activeCam: init.activeCam,
  showMistake: init.showMistake,
  showGuides: init.showGuides,
  sittingOverride: init.sittingOverride,
  theme: init.theme,
  activePlate: 'feet',
  plateZoomed: false,
  toastTimer: null
};

const el = {
  studioStage: $('#studioStage'),
  viewportWrap: $('#viewportWrap'),
  canvasMount: $('#canvasMount'),
  loaderOverlay: $('#loaderOverlay'),
  loaderSpinner: $('#loaderSpinner'),
  loaderText: $('#loaderText'),
  calloutLayer: $('#calloutLayer'),
  calloutSvg: $('#calloutSvg'),
  calloutPaths: $('#calloutPaths'),
  calloutPins: $('#calloutPins'),
  dhikrOverlay: $('#dhikrOverlay'),
  cameraBar: $('#cameraBar'),
  stepNumBadge: $('#stepNumBadge'),
  stepKickerBadge: $('#stepKickerBadge'),
  diffPill: $('#diffPill'),
  guidesBtn: $('#guidesBtn'),
  mistakeBtn: $('#mistakeBtn'),
  themeBtn: $('#themeBtn'),
  themeIcon: $('#themeIcon'),
  snapshotBtn: $('#snapshotBtn'),
  stageFsBtn: $('#stageFsBtn'),
  mistakeBanner: $('#mistakeBanner'),
  mistakeBannerText: $('#mistakeBannerText'),
  mistakeFixRow: $('#mistakeFixRow'),
  mistakeFixText: $('#mistakeFixText'),
  overlayArabic: $('#overlayArabic'),
  overlayTranslit: $('#overlayTranslit'),
  timelineSegments: $('#timelineSegments'),
  prevBtn: $('#prevBtn'),
  playBtn: $('#playBtn'),
  playGlyph: $('#playGlyph'),
  playBtnLabel: $('#playBtnLabel'),
  nextBtn: $('#nextBtn'),
  replayBtn: $('#replayBtn'),
  playModeBtn: $('#playModeBtn'),
  playModeLabel: $('#playModeLabel'),
  resetBtn: $('#resetBtn'),
  positionStrip: $('#positionStrip'),
  schoolTitle: $('#schoolTitle'),
  schoolMark: $('#schoolMark'),
  schoolSummary: $('#schoolSummary'),
  schoolLiveLabel: $('#schoolLiveLabel'),
  schoolLiveText: $('#schoolLiveText'),
  demoRiseBtn: $('#demoRiseBtn'),
  poseStepLabel: $('#poseStepLabel'),
  poseTitle: $('#poseTitle'),
  poseSummary: $('#poseSummary'),
  reciteArabic: $('#reciteArabic'),
  reciteTranslit: $('#reciteTranslit'),
  reciteMeaning: $('#reciteMeaning'),
  reciteCountPill: $('#reciteCountPill'),
  essentialsList: $('#essentialsList'),
  teacherCueText: $('#teacherCueText'),
  autoCamToggle: $('#autoCamToggle'),
  shareBtn: $('#shareBtn'),
  shortcutsOpenBtn: $('#shortcutsOpenBtn'),
  shortcutsModal: $('#shortcutsModal'),
  shortcutsCloseBtn: $('#shortcutsCloseBtn'),
  presentBtn: $('#presentBtn'),
  matrixOpenBtn: $('#matrixOpenBtn'),
  matrixModal: $('#matrixModal'),
  matrixCloseBtn: $('#matrixCloseBtn'),
  matrixBody: $('#matrixBody'),
  fiqhTable: $('#fiqhTable'),
  detailOpenBtn: $('#detailOpenBtn'),
  detailModal: $('#detailModal'),
  detailCloseBtn: $('#detailCloseBtn'),
  detailStage: $('#detailStage'),
  detailPrevBtn: $('#detailPrevBtn'),
  detailNextBtn: $('#detailNextBtn'),
  detailPlateImg: $('#detailPlateImg'),
  detailPlateCaption: $('#detailPlateCaption'),
  zoomHintChip: $('#zoomHintChip'),
  inlinePlateCard: $('#inlinePlateCard'),
  inlinePlateImg: $('#inlinePlateImg'),
  inlinePlateTitle: $('#inlinePlateTitle'),
  footLensBar: $('#footLensBar'),
  quickFeetCamBtn: $('#quickFeetCamBtn'),
  toast: $('#toast')
};

let stage = null;
let calloutPool = [];
let lastCalloutSig = '';
let lastReservedW = 0;
let lastReservedH = 0;

function currentStep() {
  return PRAYER_STEPS[state.stepIndex];
}

function currentSchool() {
  return SCHOOLS[state.schoolId];
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.add('is-visible');
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => el.toast.classList.remove('is-visible'), 2500);
}

const DOCK_LABELS = {
  niyyah: 'Qiyām',
  takbir: 'Takbīr',
  qiyam: 'Recite',
  ruku: 'Rukūʿ',
  qawmah: 'Qawmah',
  sujud1: 'Sujūd',
  jalsa: 'Jalsah',
  sujud2: 'Sujūd 2',
  tashahhud1: '1st Sit',
  tashahhud2: '2nd Sit',
  salam: 'Taslīm'
};

function renderPositionStrip() {
  el.positionStrip.innerHTML = PRAYER_STEPS.map((step, i) => `
    <button
      class="strip-item${i === state.stepIndex ? ' is-active' : ''}"
      type="button"
      data-index="${i}"
      title="${escapeHtml(`${step.num} · ${step.short}`)}"
      aria-current="${i === state.stepIndex ? 'step' : 'false'}"
    >
      <span class="strip-thumb-wrap">
        <img class="strip-thumb" src="./assets/step-${step.num}.jpg" alt="${escapeHtml(step.short)}" loading="eager" decoding="async" />
        <span class="strip-num">${step.num}</span>
      </span>
      <span class="strip-name">${escapeHtml(DOCK_LABELS[step.id] || step.short)}</span>
    </button>
  `).join('');

  el.timelineSegments.innerHTML = PRAYER_STEPS.map((step, i) => `
    <button
      class="timeline-seg"
      type="button"
      data-seg-index="${i}"
      title="${escapeHtml(`${step.num} · ${step.short}`)}"
      aria-label="Go to step ${step.num}: ${escapeHtml(step.short)}"
    ></button>
  `).join('');
}

function renderMatrix() {
  el.matrixBody.innerHTML = FULL_COMPARISON_ROWS.map((row) => `
    <tr>
      <td>${escapeHtml(row.topic)}</td>
      <td data-school="hanafi">${escapeHtml(row.hanafi)}</td>
      <td data-school="maliki">${escapeHtml(row.maliki)}</td>
      <td data-school="shafii">${escapeHtml(row.shafii)}</td>
      <td data-school="hanbali">${escapeHtml(row.hanbali)}</td>
    </tr>
  `).join('');
  syncMatrixHighlight();
}

function syncMatrixHighlight() {
  $$('[data-school]', el.fiqhTable).forEach((cell) => {
    cell.classList.toggle('is-active-col', cell.dataset.school === state.schoolId);
  });
}

/* Cached SVG & DOM callout renderer (zero innerHTML teardown at 60fps) */
function renderCallouts() {
  if (!stage || !state.showGuides) {
    if (lastCalloutSig !== '') {
      el.calloutLayer.style.visibility = 'hidden';
      lastCalloutSig = '';
    }
    return;
  }

  const dhikrRect = el.dhikrOverlay.offsetParent ? el.dhikrOverlay.offsetHeight : 0;
  const camRect = el.cameraBar.offsetHeight || 52;
  const pins = stage.getProjectedCallouts({ dhikrH: dhikrRect, camBarH: camRect });

  if (!pins.length) {
    if (lastCalloutSig !== '') {
      el.calloutLayer.style.visibility = 'hidden';
      lastCalloutSig = '';
    }
    return;
  }

  const sig = pins
    .map((p) => `${Math.round(p.ax * 2)},${Math.round(p.ay * 2)},${Math.round(p.lx * 2)},${Math.round(p.ly * 2)},${p.side},${p.tone},${p.label}`)
    .join('|');
  if (sig === lastCalloutSig) return;
  lastCalloutSig = sig;
  el.calloutLayer.style.visibility = 'visible';

  const w = pins[0].w || el.calloutLayer.clientWidth || 800;
  const h = pins[0].h || el.calloutLayer.clientHeight || 480;
  if (w !== lastReservedW || h !== lastReservedH) {
    el.calloutSvg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    lastReservedW = w;
    lastReservedH = h;
  }

  const SVG_NS = 'http://www.w3.org/2000/svg';
  while (calloutPool.length < pins.length) {
    const pathEl = document.createElementNS(SVG_NS, 'path');
    const dotEl = document.createElementNS(SVG_NS, 'circle');
    dotEl.setAttribute('r', '4.2');
    el.calloutPaths.appendChild(pathEl);
    el.calloutPaths.appendChild(dotEl);

    const pillEl = document.createElement('div');
    el.calloutPins.appendChild(pillEl);
    calloutPool.push({ pathEl, dotEl, pillEl });
  }

  for (let i = 0; i < calloutPool.length; i++) {
    const slot = calloutPool[i];
    if (i >= pins.length) {
      slot.pathEl.style.display = 'none';
      slot.dotEl.style.display = 'none';
      slot.pillEl.style.display = 'none';
      continue;
    }
    const pin = pins[i];
    const dx = pin.ax - pin.lx;
    const cx1 = pin.lx + dx * 0.48;
    const cx2 = pin.ax - dx * 0.22;
    const d = `M ${pin.lx.toFixed(1)} ${pin.ly.toFixed(1)} C ${cx1.toFixed(1)} ${pin.ly.toFixed(1)}, ${cx2.toFixed(1)} ${pin.ay.toFixed(1)}, ${pin.ax.toFixed(1)} ${pin.ay.toFixed(1)}`;

    slot.pathEl.style.display = '';
    slot.pathEl.setAttribute('class', `callout-arrow-path tone-${pin.tone}`);
    slot.pathEl.setAttribute('d', d);
    slot.pathEl.setAttribute('marker-end', `url(#callout-arrow-${pin.tone})`);

    slot.dotEl.style.display = '';
    slot.dotEl.setAttribute('class', `callout-anchor-dot tone-${pin.tone}`);
    slot.dotEl.setAttribute('cx', pin.ax.toFixed(1));
    slot.dotEl.setAttribute('cy', pin.ay.toFixed(1));

    slot.pillEl.style.display = '';
    slot.pillEl.className = `callout-pin tone-${pin.tone} side-${pin.side}`;
    slot.pillEl.style.left = `${pin.lx.toFixed(1)}px`;
    slot.pillEl.style.top = `${pin.ly.toFixed(1)}px`;
    if (slot.pillEl.textContent !== pin.label) {
      slot.pillEl.textContent = pin.label;
    }
  }
}

function renderThemeUI() {
  const isLantern = state.theme === 'lantern';
  document.body.dataset.theme = state.theme;
  el.themeBtn.setAttribute('aria-pressed', String(isLantern));
  el.themeBtn.classList.toggle('is-active', isLantern);
  el.themeIcon.textContent = isLantern ? '☀' : '☾';
  el.themeBtn.title = isLantern
    ? 'Switch to bright Daylight studio (T)'
    : 'Switch to warm Lantern sanctuary mood (T)';
}

function renderPlayModeUI() {
  const mode = PLAY_MODES.find((m) => m.id === state.playMode) || PLAY_MODES[0];
  el.playModeLabel.textContent = mode.label;
  el.playModeBtn.title = `${mode.title} (press L to switch)`;
  el.playModeBtn.classList.toggle('is-mode-special', mode.id !== 'seq');
}

function renderUI() {
  const step = currentStep();
  const school = currentSchool();
  const total = PRAYER_STEPS.length;

  el.stepNumBadge.textContent = `${step.num} / ${String(total).padStart(2, '0')}`;
  el.stepKickerBadge.textContent = step.kicker;
  el.diffPill.dataset.state = step.differsAcrossSchools ? 'differ' : 'agree';
  el.diffPill.textContent = step.differsAcrossSchools ? 'Schools Differ' : 'All 4 Agree';

  el.overlayArabic.textContent = step.arabic;
  el.overlayTranslit.textContent = step.translit;

  // Segmented progress track
  $$('.timeline-seg').forEach((seg, idx) => {
    seg.classList.toggle('is-done', idx < state.stepIndex);
    seg.classList.toggle('is-current', idx === state.stepIndex);
  });

  el.prevBtn.disabled = state.stepIndex === 0;
  el.nextBtn.disabled = state.stepIndex === total - 1;

  // Guides button
  el.guidesBtn.classList.toggle('is-active', state.showGuides);
  el.guidesBtn.setAttribute('aria-pressed', String(state.showGuides));

  // Auto-frame button
  el.autoCamToggle.setAttribute('aria-pressed', String(state.autoCam));

  // Speed buttons
  $$('.speed-btn').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.speed) === state.speed));

  // Common Mistake availability
  if (step.mistakeLabel) {
    el.mistakeBtn.hidden = false;
    el.mistakeBtn.classList.toggle('is-active', state.showMistake);
    el.mistakeBtn.setAttribute('aria-pressed', String(state.showMistake));
  } else {
    el.mistakeBtn.hidden = true;
    state.showMistake = false;
  }

  if (state.showMistake && step.mistakeLabel) {
    el.mistakeBanner.hidden = false;
    el.mistakeBannerText.textContent = step.mistakeSummary;
    if (step.mistakeFix) {
      el.mistakeFixRow.hidden = false;
      el.mistakeFixText.textContent = step.mistakeFix;
    } else {
      el.mistakeFixRow.hidden = true;
    }
  } else {
    el.mistakeBanner.hidden = true;
  }

  // School Panel
  el.schoolTitle.textContent = school.name;
  el.schoolMark.textContent = school.arabicMark;
  el.schoolSummary.textContent = school.summary;
  const row = step.schoolRow(school);
  el.schoolLiveLabel.textContent = `${school.short} · ${row.label}`;
  el.schoolLiveText.textContent = row.text;
  syncMatrixHighlight();

  el.demoRiseBtn.hidden = step.id !== 'tashahhud1';

  $$('.school-tab').forEach((tab) => {
    const active = tab.dataset.school === state.schoolId;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  // Briefing Card
  el.poseStepLabel.textContent = `Step ${step.num} of ${total} · ${step.kicker}`;
  el.poseTitle.textContent = step.title;
  el.poseSummary.textContent = step.summary;
  el.reciteArabic.textContent = step.arabic;
  el.reciteTranslit.textContent = step.translit;
  el.reciteMeaning.textContent = step.meaning;
  el.reciteCountPill.textContent = step.dhikrCount || 'Recite';
  el.essentialsList.innerHTML = step.essentials.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  el.teacherCueText.textContent = step.teacherCue;

  const recPlateId = preferredPlateForStep(step.id);
  if (recPlateId && STUDIO_PLATES[recPlateId]) {
    const p = STUDIO_PLATES[recPlateId];
    el.inlinePlateCard.hidden = false;
    el.inlinePlateImg.src = p.src;
    el.inlinePlateImg.alt = p.title;
    el.inlinePlateTitle.textContent = p.title;
  } else {
    el.inlinePlateCard.hidden = true;
  }

  $$('.strip-item').forEach((item, idx) => {
    const active = idx === state.stepIndex;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-current', active ? 'step' : 'false');
  });

  $$('.cam-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.cam === state.activeCam);
  });

  const hasFootLens = ['jalsa', 'tashahhud1', 'tashahhud2'].includes(step.id);
  el.footLensBar.hidden = !hasFootLens;
  if (hasFootLens) {
    $$('.foot-lens-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.footLens === state.sittingOverride);
    });
  }

  renderThemeUI();
  renderPlayModeUI();
}

function renderPlayState() {
  el.playBtn.classList.toggle('is-playing', state.playing);
  el.playBtn.setAttribute('aria-pressed', String(state.playing));
  el.playGlyph.textContent = state.playing ? '⏸' : '▶';
  el.playBtnLabel.textContent = state.playing ? 'Pause' : 'Play Prayer';
}

function goToStep(nextIdx, options = {}) {
  const { fromUser = true, preserveFoot = false } = options;
  const prevStep = currentStep();
  const clamped = Math.max(0, Math.min(PRAYER_STEPS.length - 1, nextIdx));
  state.stepIndex = clamped;
  state.showMistake = false;
  const nextStep = currentStep();
  if (!preserveFoot || !['jalsa', 'tashahhud1', 'tashahhud2'].includes(nextStep.id)) {
    state.sittingOverride = 'auto';
  }

  if (state.autoCam) {
    state.activeCam = nextStep.defaultCam;
  }

  renderUI();
  stage?.setState(prevStep.id, nextStep.id, currentSchool(), {
    showMistake: false,
    autoCam: state.autoCam,
    camPreset: state.activeCam,
    sittingOverride: state.sittingOverride
  });

  if (fromUser && el.positionStrip.scrollWidth > el.positionStrip.clientWidth + 4) {
    const item = $(`.strip-item[data-index="${state.stepIndex}"]`);
    item?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}

function stopPlay() {
  state.playing = false;
  clearTimeout(state.playTimer);
  state.playTimer = null;
  renderPlayState();
}

function scheduleNextPlayStep() {
  clearTimeout(state.playTimer);
  if (!state.playing) return;
  if (stage?.isBusy()) {
    state.playTimer = setTimeout(scheduleNextPlayStep, 140);
    return;
  }
  const dwellMs = Math.round(1450 / state.speed);
  state.playTimer = setTimeout(() => {
    if (!state.playing) return;
    if (state.playMode === 'loop') {
      const step = currentStep();
      stage?.replayStep(step.id, currentSchool(), state.showMistake);
    } else if (state.playMode === 'rakah') {
      const posInFlow = RAKAH_FLOW.indexOf(state.stepIndex);
      const nextIdx = posInFlow >= 0 ? RAKAH_FLOW[(posInFlow + 1) % RAKAH_FLOW.length] : RAKAH_FLOW[0];
      goToStep(nextIdx, { fromUser: true });
    } else {
      const next = state.stepIndex >= PRAYER_STEPS.length - 1 ? 0 : state.stepIndex + 1;
      goToStep(next, { fromUser: true });
    }
    scheduleNextPlayStep();
  }, dwellMs);
}

function startPlay() {
  state.playing = true;
  renderPlayState();
  scheduleNextPlayStep();
}

function togglePlay() {
  if (state.playing) stopPlay();
  else startPlay();
}

function cyclePlayMode() {
  const idx = PLAY_MODES.findIndex((m) => m.id === state.playMode);
  const next = PLAY_MODES[(idx + 1) % PLAY_MODES.length];
  state.playMode = next.id;
  renderPlayModeUI();
  showToast(`Mode: ${next.label} — ${next.title}`);
  if (state.playing) scheduleNextPlayStep();
}

function setPlateZoom(on, originEvent = null) {
  state.plateZoomed = Boolean(on);
  el.detailStage.classList.toggle('is-zoomed', state.plateZoomed);
  el.zoomHintChip.textContent = state.plateZoomed ? 'Click to reset zoom' : 'Click to zoom';
  if (state.plateZoomed && originEvent) {
    const r = el.detailStage.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((originEvent.clientX - r.left) / r.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((originEvent.clientY - r.top) / r.height) * 100));
    el.detailPlateImg.style.transformOrigin = `${xPct}% ${yPct}%`;
  } else {
    el.detailPlateImg.style.transformOrigin = 'center center';
  }
}

function selectPlate(plateId) {
  const plate = STUDIO_PLATES[plateId] || STUDIO_PLATES.feet;
  state.activePlate = plate.id;
  setPlateZoom(false);
  el.detailPlateImg.src = plate.src;
  el.detailPlateImg.alt = plate.title;
  el.detailPlateCaption.textContent = plate.caption;
  $$('.detail-tab').forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.plate === plate.id);
  });
}

function stepPlate(delta) {
  const idx = PLATE_ORDER.indexOf(state.activePlate);
  const nextIdx = (idx + delta + PLATE_ORDER.length) % PLATE_ORDER.length;
  selectPlate(PLATE_ORDER[nextIdx]);
}

function openDetailModal(plateId) {
  selectPlate(plateId || preferredPlateForStep(currentStep().id) || state.activePlate);
  el.detailModal.hidden = false;
}

function selectSchool(schoolId) {
  if (!SCHOOLS[schoolId]) return;
  state.schoolId = schoolId;
  state.sittingOverride = 'auto';
  const step = currentStep();
  const school = currentSchool();
  renderUI();
  stage?.setState(step.id, step.id, school, {
    showMistake: state.showMistake,
    autoCam: false,
    sittingOverride: 'auto'
  });
  savePrefs();
  showToast(`${school.name} active`);
}

function selectFootLens(lens) {
  state.sittingOverride = lens || 'auto';
  state.showMistake = false;
  const step = currentStep();
  const school = currentSchool();
  renderUI();
  stage?.setState(step.id, step.id, school, {
    showMistake: false,
    autoCam: false,
    sittingOverride: state.sittingOverride
  });
  const names = {
    auto: `${school.short} default sitting posture`,
    iftirash: 'Iftirāsh · Sitting on flat left foot',
    tawarruk: 'Tawarruk · Seat on mat, left foot tucked right',
    iqaa: 'Iqʿāʾ · Sitting upright on both heels'
  };
  showToast(names[state.sittingOverride] || names.auto);
}

function toggleTheme() {
  state.theme = state.theme === 'day' ? 'lantern' : 'day';
  stage?.setTheme(state.theme);
  renderThemeUI();
  lastCalloutSig = '';
  savePrefs();
  showToast(state.theme === 'lantern' ? 'Lantern sanctuary lighting' : 'Daylight studio lighting');
}

async function copyShareLink() {
  const step = currentStep();
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('step', step.id);
  url.searchParams.set('school', state.schoolId);
  if (!state.autoCam) url.searchParams.set('cam', state.activeCam);
  if (state.sittingOverride !== 'auto') url.searchParams.set('foot', state.sittingOverride);
  if (state.showMistake) url.searchParams.set('mistake', '1');
  if (state.theme === 'lantern') url.searchParams.set('theme', 'lantern');
  const link = url.toString();

  try {
    await navigator.clipboard.writeText(link);
    showToast('Direct lesson link copied!');
  } catch {
    window.prompt('Copy this lesson link:', link);
  }
}

function bindEvents() {
  el.prevBtn.addEventListener('click', () => {
    stopPlay();
    goToStep(state.stepIndex - 1);
  });
  el.nextBtn.addEventListener('click', () => {
    stopPlay();
    goToStep(state.stepIndex + 1);
  });
  el.playBtn.addEventListener('click', togglePlay);
  el.playModeBtn.addEventListener('click', cyclePlayMode);
  el.replayBtn.addEventListener('click', () => {
    const step = currentStep();
    stage?.replayStep(step.id, currentSchool(), state.showMistake);
    showToast(`Replaying ${step.short}`);
  });
  el.resetBtn.addEventListener('click', () => {
    stopPlay();
    goToStep(0);
    showToast('Reset to Step 01');
  });

  el.demoRiseBtn.addEventListener('click', () => {
    const school = currentSchool();
    stage?.demoFirstTashahhudRise(school);
    showToast(
      school.rafAfterTashahhud
        ? 'Shāfiʿī: rising with Rafʿ al-Yadayn after 1st Tashahhud'
        : `${school.short}: rising directly without extra hand lift`
    );
  });

  el.guidesBtn.addEventListener('click', () => {
    state.showGuides = !state.showGuides;
    el.guidesBtn.classList.toggle('is-active', state.showGuides);
    el.guidesBtn.setAttribute('aria-pressed', String(state.showGuides));
    stage?.setGuides(state.showGuides);
    if (!state.showGuides) {
      el.calloutLayer.style.visibility = 'hidden';
      lastCalloutSig = '';
    }
    savePrefs();
  });

  el.mistakeBtn.addEventListener('click', () => {
    const step = currentStep();
    if (!step.mistakeLabel) return;
    state.showMistake = !state.showMistake;
    renderUI();
    stage?.setState(step.id, step.id, currentSchool(), {
      showMistake: state.showMistake,
      sittingOverride: state.sittingOverride
    });
  });

  el.themeBtn.addEventListener('click', toggleTheme);
  el.shareBtn.addEventListener('click', copyShareLink);

  el.snapshotBtn.addEventListener('click', () => {
    const step = currentStep();
    const school = currentSchool();
    const label = school.id === 'all' ? 'All Schools' : school.short;
    const ok = stage?.captureSnapshot(`Salah Studio Step ${step.num} ${step.short} (${label}).png`);
    if (ok) showToast('HD snapshot saved as PNG');
    else showToast('Stage still loading — try again in a moment');
  });

  $$('.school-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectSchool(tab.dataset.school));
  });

  // Clicking a school header in the comparison table switches live 3D model!
  $$('.school-col-head', el.fiqhTable).forEach((th) => {
    th.addEventListener('click', () => {
      selectSchool(th.dataset.school);
    });
  });

  $$('.cam-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.activeCam = btn.dataset.cam;
      renderUI();
      stage?.setCameraPreset(state.activeCam);
    });
  });

  $$('.foot-lens-btn').forEach((btn) => {
    btn.addEventListener('click', () => selectFootLens(btn.dataset.footLens));
  });

  el.quickFeetCamBtn.addEventListener('click', () => {
    state.activeCam = 'feet';
    renderUI();
    stage?.setCameraPreset('feet');
  });

  $$('.speed-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.speed = Number(btn.dataset.speed) || 1;
      $$('.speed-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
      stage?.setSpeed(state.speed);
      if (state.playing) startPlay();
      savePrefs();
      showToast(`Animation speed: ${state.speed}×`);
    });
  });

  el.positionStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-index]');
    if (!btn) return;
    stopPlay();
    goToStep(Number(btn.dataset.index));
  });

  el.timelineSegments.addEventListener('click', (e) => {
    const seg = e.target.closest('[data-seg-index]');
    if (!seg) return;
    stopPlay();
    goToStep(Number(seg.dataset.segIndex));
  });

  el.autoCamToggle.addEventListener('click', () => {
    state.autoCam = !state.autoCam;
    el.autoCamToggle.setAttribute('aria-pressed', String(state.autoCam));
    savePrefs();
    showToast(state.autoCam ? 'Auto-frame camera enabled' : 'Manual camera locked');
  });

  function isFullscreenActive() {
    return Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.body.classList.contains('is-presenting')
    );
  }

  function syncFullscreenUI() {
    const on = isFullscreenActive();
    if (el.presentBtn) {
      el.presentBtn.lastElementChild.textContent = on ? 'Exit Fullscreen' : 'Present Mode';
    }
    if (el.stageFsBtn) {
      el.stageFsBtn.classList.toggle('is-active', on);
      el.stageFsBtn.innerHTML = on
        ? '<span aria-hidden="true">✕</span><span>Exit (ESC)</span>'
        : '<span aria-hidden="true">⛶</span><span>Fullscreen</span>';
    }
    setTimeout(() => stage?.handleResize(), 60);
  }

  async function toggleFullscreen() {
    const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (nativeFs) {
      try {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } catch {}
      document.body.classList.remove('is-presenting');
      syncFullscreenUI();
      return;
    }
    if (document.body.classList.contains('is-presenting')) {
      document.body.classList.remove('is-presenting');
      syncFullscreenUI();
      return;
    }
    const target = el.studioStage;
    const reqFs = target && (target.requestFullscreen || target.webkitRequestFullscreen);
    if (reqFs) {
      try {
        await reqFs.call(target);
        syncFullscreenUI();
        return;
      } catch {}
    }
    document.body.classList.add('is-presenting');
    syncFullscreenUI();
  }

  el.presentBtn.addEventListener('click', toggleFullscreen);
  el.stageFsBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', syncFullscreenUI);
  document.addEventListener('webkitfullscreenchange', syncFullscreenUI);

  el.matrixOpenBtn.addEventListener('click', () => {
    syncMatrixHighlight();
    el.matrixModal.hidden = false;
  });
  el.matrixCloseBtn.addEventListener('click', () => { el.matrixModal.hidden = true; });
  el.matrixModal.addEventListener('click', (e) => {
    if (e.target === el.matrixModal) el.matrixModal.hidden = true;
  });

  el.shortcutsOpenBtn.addEventListener('click', () => { el.shortcutsModal.hidden = false; });
  el.shortcutsCloseBtn.addEventListener('click', () => { el.shortcutsModal.hidden = true; });
  el.shortcutsModal.addEventListener('click', (e) => {
    if (e.target === el.shortcutsModal) el.shortcutsModal.hidden = true;
  });

  el.detailOpenBtn.addEventListener('click', () => openDetailModal());
  el.inlinePlateCard.addEventListener('click', () => openDetailModal());
  el.detailCloseBtn.addEventListener('click', () => { el.detailModal.hidden = true; setPlateZoom(false); });
  el.detailModal.addEventListener('click', (e) => {
    if (e.target === el.detailModal) { el.detailModal.hidden = true; setPlateZoom(false); }
  });
  el.detailPrevBtn.addEventListener('click', (e) => { e.stopPropagation(); stepPlate(-1); });
  el.detailNextBtn.addEventListener('click', (e) => { e.stopPropagation(); stepPlate(1); });
  el.detailStage.addEventListener('click', (e) => {
    if (e.target.closest('.detail-nav')) return;
    setPlateZoom(!state.plateZoomed, e);
  });
  el.detailStage.addEventListener('mousemove', (e) => {
    if (!state.plateZoomed) return;
    const r = el.detailStage.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
    el.detailPlateImg.style.transformOrigin = `${xPct}% ${yPct}%`;
  });
  $$('.detail-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectPlate(tab.dataset.plate));
  });

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.ctrlKey || e.metaKey || e.altKey) return; // Never intercept Ctrl+R, Ctrl+F, Cmd+C, etc.

    if (e.key === 'Escape') {
      if (!el.shortcutsModal.hidden) { el.shortcutsModal.hidden = true; return; }
      if (!el.detailModal.hidden) { el.detailModal.hidden = true; setPlateZoom(false); return; }
      if (!el.matrixModal.hidden) { el.matrixModal.hidden = true; return; }
      const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
      if (nativeFs) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document).catch(() => {});
        document.body.classList.remove('is-presenting');
        return;
      }
      if (document.body.classList.contains('is-presenting')) {
        document.body.classList.remove('is-presenting');
        syncFullscreenUI();
      }
      return;
    }

    // Arrow keys browse HD plates when detail modal is open
    if (!el.detailModal.hidden) {
      if (e.key === 'ArrowRight') { e.preventDefault(); stepPlate(1); return; }
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepPlate(-1); return; }
    }

    const k = e.key.toLowerCase();
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      stopPlay();
      goToStep(state.stepIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      stopPlay();
      goToStep(state.stepIndex - 1);
    } else if (e.key === ' ') {
      e.preventDefault();
      togglePlay();
    } else if (e.key === '?') {
      el.shortcutsModal.hidden = !el.shortcutsModal.hidden;
    } else if (k === 'r') {
      el.replayBtn.click();
    } else if (k === 'l') {
      cyclePlayMode();
    } else if (k === 'm') {
      if (!el.mistakeBtn.hidden) el.mistakeBtn.click();
    } else if (k === 'g') {
      el.guidesBtn.click();
    } else if (k === 't') {
      toggleTheme();
    } else if (k === 'c') {
      const idx = CAM_ORDER.indexOf(state.activeCam);
      state.activeCam = CAM_ORDER[(idx + 1) % CAM_ORDER.length];
      renderUI();
      stage?.setCameraPreset(state.activeCam);
      showToast(`Camera: ${state.activeCam === 'threeQuarter' ? '3/4 View' : state.activeCam}`);
    } else if (k === 'v') {
      if (el.detailModal.hidden) openDetailModal();
      else { el.detailModal.hidden = true; setPlateZoom(false); }
    } else if (k === 'f') {
      el.presentBtn.click();
    } else if (['1', '2', '3', '4', '5'].includes(e.key)) {
      const map = ['all', 'hanafi', 'maliki', 'shafii', 'hanbali'];
      selectSchool(map[Number(e.key) - 1]);
    }
  });
}

renderPositionStrip();
renderMatrix();
renderUI();
renderPlayState();
bindEvents();

// Release WebGL GPU context cleanly on navigation or reload
window.addEventListener('pagehide', () => {
  stage?.dispose();
  stage = null;
});

try {
  stage = new PrayerStage(el.canvasMount, {
    onProgress: (pct) => {
      el.loaderText.textContent = `Loading 3D prayer figure (${pct}%)…`;
    },
    onReady: () => {
      el.loaderOverlay.hidden = true;
      stage.setTheme(state.theme);
      stage.setSpeed(state.speed);
      stage.setGuides(state.showGuides);
      stage.setState(currentStep().id, currentStep().id, currentSchool(), {
        showMistake: state.showMistake,
        immediate: true,
        autoCam: true,
        camPreset: state.activeCam,
        sittingOverride: state.sittingOverride
      });
      // Quietly cache Studio HD plates in background so switching tabs is instant
      Object.values(STUDIO_PLATES).forEach((plate) => {
        const preload = new Image();
        preload.src = plate.src;
      });
    },
    onError: () => {
      el.loaderSpinner.hidden = true;
      el.loaderText.textContent = 'Could not load 3D figure. Please serve over HTTP/HTTPS and reload.';
    },
    onContextLost: () => {
      el.loaderOverlay.hidden = false;
      el.loaderSpinner.hidden = false;
      el.loaderText.textContent = 'Graphics context paused — restoring 3D view…';
    },
    onContextRestored: () => {
      el.loaderOverlay.hidden = true;
    },
    onFrame: () => {
      renderCallouts();
      if (!stage) return;
      document.body.dataset.stageBusy = (stage.isBusy() || Boolean(stage.camAnim)) ? '1' : '0';
      document.body.dataset.stagePose = stage.currentPose || '';
      document.body.dataset.stageRem = String(stage.queue ? stage.queue.length : 0);
    }
  });
} catch (err) {
  console.error('WebGL initialization failed', err);
  el.loaderSpinner.hidden = true;
  el.loaderText.textContent = 'WebGL is unavailable in this browser. You can still browse all 7 HD reference plates and the 4-school comparison table.';
}
