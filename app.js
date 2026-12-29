import { SCHOOLS, PRAYER_STEPS, FULL_COMPARISON_ROWS, COMMON_MISTAKES } from './data.js';
import {
  AR_META,
  AR_UI_STATIC,
  AR_STRINGS,
  AR_CAM_NAMES,
  AR_PLAY_MODES,
  AR_DOCK_LABELS,
  AR_CALLOUTS,
  AR_SCHOOLS,
  AR_STEPS,
  AR_COMPARISON_ROWS,
  AR_PLATES,
  AR_MISTAKES
} from './i18n.js';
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
  const openMistakes = params.get('mistakes') === '1' || params.has('mistake');
  const mistakeParam = Number(params.get('mistake'));
  const startMistakeIdx = Number.isInteger(mistakeParam) && mistakeParam >= 1 && mistakeParam <= COMMON_MISTAKES.length
    ? mistakeParam - 1
    : 0;
  // English is ALWAYS the default unless ?lang=ar is explicitly specified
  const lang = params.get('lang') === 'ar' ? 'ar' : 'en';

  return { stepIndex, schoolId, autoCam, activeCam, sittingOverride, theme, speed, showGuides, openMistakes, startMistakeIdx, lang };
}

const init = readInitialState();

const state = {
  lang: init.lang,
  stepIndex: init.stepIndex,
  schoolId: init.schoolId,
  playing: false,
  playMode: 'seq',
  playTimer: null,
  speed: init.speed,
  autoCam: init.autoCam,
  activeCam: init.activeCam,
  showGuides: init.showGuides,
  sittingOverride: init.sittingOverride,
  theme: init.theme,
  activePlate: 'feet',
  plateZoomed: false,
  mistakeFilter: 'all',
  mistakeView: 'slide',
  activeMistakeId: COMMON_MISTAKES[init.startMistakeIdx]?.id || COMMON_MISTAKES[0].id,
  mistakeZoomed: false,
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
  mistakeChipCount: $('#mistakeChipCount'),
  mistakesOpenBtn: $('#mistakesOpenBtn'),
  mistakesModal: $('#mistakesModal'),
  mistakesCloseBtn: $('#mistakesCloseBtn'),
  mistakesSlideViewBtn: $('#mistakesSlideViewBtn'),
  mistakesGridViewBtn: $('#mistakesGridViewBtn'),
  mistakesFilterBar: $('#mistakesFilterBar'),
  mistakesSlideWrap: $('#mistakesSlideWrap'),
  mistakesGridWrap: $('#mistakesGridWrap'),
  mistakesTabs: $('#mistakesTabs'),
  mistakesStage: $('#mistakesStage'),
  mistakesPrevBtn: $('#mistakesPrevBtn'),
  mistakesNextBtn: $('#mistakesNextBtn'),
  mistakePlateImg: $('#mistakePlateImg'),
  mistakeComposedCard: $('#mistakeComposedCard'),
  mistakeZoomChip: $('#mistakeZoomChip'),
  mistakeStepPill: $('#mistakeStepPill'),
  mistakeSeverityPill: $('#mistakeSeverityPill'),
  mistakeCardTitle: $('#mistakeCardTitle'),
  mistakeJumpBtn: $('#mistakeJumpBtn'),
  mistakeAvoidText: $('#mistakeAvoidText'),
  mistakeCorrectText: $('#mistakeCorrectText'),
  mistakeProofText: $('#mistakeProofText'),
  mistakesGrid: $('#mistakesGrid'),
  themeBtn: $('#themeBtn'),
  themeIcon: $('#themeIcon'),
  snapshotBtn: $('#snapshotBtn'),
  stageFsBtn: $('#stageFsBtn'),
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
  langToggleBtn: $('#langToggleBtn'),
  langToggleLabel: $('#langToggleLabel'),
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

function isAr() {
  return state.lang === 'ar';
}

function getSchoolData(school) {
  if (!school || !isAr()) return school;
  const ar = AR_SCHOOLS[school.id];
  return ar ? { ...school, ...ar } : school;
}

function getStepData(step) {
  if (!step || !isAr()) return step;
  const ar = AR_STEPS[step.id];
  return ar ? { ...step, ...ar } : step;
}

function getComparisonRows() {
  return isAr() ? AR_COMPARISON_ROWS : FULL_COMPARISON_ROWS;
}

function getPlateData(plateId) {
  const base = STUDIO_PLATES[plateId] || STUDIO_PLATES.feet;
  if (!isAr()) return base;
  const ar = AR_PLATES[base.id];
  return ar ? { ...base, ...ar } : base;
}

function getMistakeData(m) {
  if (!m || !isAr()) return m;
  const ar = AR_MISTAKES[m.id];
  return ar ? { ...m, ...ar } : m;
}

function currentStep() {
  return PRAYER_STEPS[state.stepIndex];
}

function currentSchool() {
  return SCHOOLS[state.schoolId];
}

/* Capture exact original English DOM strings once so EN <-> AR toggling is lossless */
const metaDescEl = $('meta[name="description"]');
const enMetaSnapshot = {
  title: document.title,
  description: metaDescEl ? metaDescEl.getAttribute('content') : ''
};
const enSpaceKbdEl = $('.shortcut-grid .shortcut-row:nth-child(2) kbd');
const enSpaceKbdText = enSpaceKbdEl ? enSpaceKbdEl.textContent : 'Space';
const enStaticSnapshots = AR_UI_STATIC.map((entry) => {
  const node = entry.sel ? $(entry.sel) : null;
  const titleNode = entry.titleSel ? $(entry.titleSel) : node;
  return {
    entry,
    node,
    titleNode,
    origText: (entry.text !== undefined && node) ? node.textContent : undefined,
    origTitle: (entry.title !== undefined && titleNode) ? titleNode.getAttribute('title') : undefined,
    origAria: (entry.aria !== undefined && node) ? node.getAttribute('aria-label') : undefined
  };
});

function renderTransportLabels() {
  if (isAr()) {
    el.prevBtn.innerHTML = `<span aria-hidden="true">▶</span> ${AR_STRINGS.prevBtn}`;
    el.nextBtn.innerHTML = `${AR_STRINGS.nextBtn} <span aria-hidden="true">◀</span>`;
    el.replayBtn.innerHTML = `<span aria-hidden="true">↻</span> ${AR_STRINGS.replayBtn}`;
    el.resetBtn.innerHTML = `<span aria-hidden="true">↺</span> ${AR_STRINGS.resetBtn}`;
    el.detailPrevBtn.textContent = '›';
    el.detailNextBtn.textContent = '‹';
    el.mistakesPrevBtn.textContent = '›';
    el.mistakesNextBtn.textContent = '‹';
  } else {
    el.prevBtn.innerHTML = '<span aria-hidden="true">◀</span> Prev';
    el.nextBtn.innerHTML = 'Next <span aria-hidden="true">▶</span>';
    el.replayBtn.innerHTML = '<span aria-hidden="true">↻</span> Replay';
    el.resetBtn.innerHTML = '<span aria-hidden="true">↺</span> Reset';
    el.detailPrevBtn.textContent = '‹';
    el.detailNextBtn.textContent = '›';
    el.mistakesPrevBtn.textContent = '‹';
    el.mistakesNextBtn.textContent = '›';
  }
}

function renderLangToggleUI() {
  if (isAr()) {
    el.langToggleLabel.textContent = 'English';
    el.langToggleBtn.title = 'Switch to English';
    el.langToggleBtn.setAttribute('aria-label', 'Switch language to English');
  } else {
    el.langToggleLabel.textContent = 'عربي';
    el.langToggleBtn.title = 'Switch to Arabic (العربية)';
    el.langToggleBtn.setAttribute('aria-label', 'Switch language to Arabic');
  }
}

function syncFsLabels() {
  const on = Boolean(
    document.fullscreenElement ||
    document.webkitFullscreenElement ||
    document.body.classList.contains('is-presenting')
  );
  if (el.presentBtn) {
    el.presentBtn.lastElementChild.textContent = isAr()
      ? (on ? AR_STRINGS.presentExit : AR_STRINGS.presentEnter)
      : (on ? 'Exit Fullscreen' : 'Present Mode');
  }
  if (el.stageFsBtn) {
    el.stageFsBtn.classList.toggle('is-active', on);
    el.stageFsBtn.innerHTML = isAr()
      ? (on ? `<span aria-hidden="true">✕</span><span>${AR_STRINGS.fsExit}</span>` : `<span aria-hidden="true">⛶</span><span>${AR_STRINGS.fsEnter}</span>`)
      : (on ? '<span aria-hidden="true">✕</span><span>Exit (ESC)</span>' : '<span aria-hidden="true">⛶</span><span>Fullscreen</span>');
  }
}

function applyLanguage(lang, opts = {}) {
  const { updateUrl = false, toast = false } = opts;
  state.lang = lang === 'ar' ? 'ar' : 'en';
  const ar = isAr();

  document.documentElement.lang = state.lang;
  document.documentElement.dir = ar ? 'rtl' : 'ltr';
  document.title = ar ? AR_META.title : enMetaSnapshot.title;
  if (metaDescEl) metaDescEl.setAttribute('content', ar ? AR_META.description : enMetaSnapshot.description);
  if (enSpaceKbdEl) enSpaceKbdEl.textContent = ar ? AR_STRINGS.spaceWord : enSpaceKbdText;

  for (const snap of enStaticSnapshots) {
    const { entry, node, titleNode, origText, origTitle, origAria } = snap;
    if (entry.text !== undefined && node) {
      node.textContent = ar ? entry.text : origText;
    }
    if (entry.title !== undefined && titleNode) {
      if (ar) titleNode.setAttribute('title', entry.title);
      else if (origTitle !== null && origTitle !== undefined) titleNode.setAttribute('title', origTitle);
      else titleNode.removeAttribute('title');
    }
    if (entry.aria !== undefined && node) {
      if (ar) node.setAttribute('aria-label', entry.aria);
      else if (origAria !== null && origAria !== undefined) node.setAttribute('aria-label', origAria);
      else node.removeAttribute('aria-label');
    }
  }

  renderLangToggleUI();
  renderTransportLabels();
  syncFsLabels();

  stage?.setLanguage(ar, ar ? (lbl) => AR_CALLOUTS[lbl] || lbl : null);
  lastCalloutSig = '';

  renderPositionStrip();
  renderMatrix();
  renderUI();
  renderPlayState();
  selectPlate(state.activePlate);
  if (!el.mistakesModal.hidden) renderMistakesModal();

  if (updateUrl) {
    const url = new URL(window.location.href);
    if (ar) url.searchParams.set('lang', 'ar');
    else url.searchParams.delete('lang');
    window.history.replaceState({}, '', url.toString());
  }

  if (toast) {
    showToast(ar ? 'تم التبديل إلى اللغة العربية' : 'Switched to English');
  }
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
  el.positionStrip.innerHTML = PRAYER_STEPS.map((rawStep, i) => {
    const step = getStepData(rawStep);
    const dockLbl = isAr() ? (AR_DOCK_LABELS[rawStep.id] || step.short) : (DOCK_LABELS[rawStep.id] || step.short);
    return `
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
      <span class="strip-name">${escapeHtml(dockLbl)}</span>
    </button>
  `;
  }).join('');

  el.timelineSegments.innerHTML = PRAYER_STEPS.map((rawStep, i) => {
    const step = getStepData(rawStep);
    const aria = isAr() ? AR_STRINGS.goToStepAria(step.num, step.short) : `Go to step ${step.num}: ${step.short}`;
    return `
    <button
      class="timeline-seg"
      type="button"
      data-seg-index="${i}"
      title="${escapeHtml(`${step.num} · ${step.short}`)}"
      aria-label="${escapeHtml(aria)}"
    ></button>
  `;
  }).join('');
}

function renderMatrix() {
  el.matrixBody.innerHTML = getComparisonRows().map((row) => `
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
  el.themeBtn.title = isAr()
    ? (isLantern ? AR_STRINGS.themeTitleToDay : AR_STRINGS.themeTitleToLantern)
    : (isLantern
      ? 'Switch to bright Daylight studio (T)'
      : 'Switch to warm Lantern sanctuary mood (T)');
}

function renderPlayModeUI() {
  const mode = PLAY_MODES.find((m) => m.id === state.playMode) || PLAY_MODES[0];
  const arMode = AR_PLAY_MODES[mode.id];
  el.playModeLabel.textContent = isAr() ? arMode.label : mode.label;
  el.playModeBtn.title = isAr()
    ? `${arMode.title} (اضغط L للتبديل)`
    : `${mode.title} (press L to switch)`;
  el.playModeBtn.classList.toggle('is-mode-special', mode.id !== 'seq');
}

function renderUI() {
  const step = getStepData(currentStep());
  const school = getSchoolData(currentSchool());
  const total = PRAYER_STEPS.length;

  el.stepNumBadge.textContent = `${step.num} / ${String(total).padStart(2, '0')}`;
  el.stepKickerBadge.textContent = step.kicker;
  el.diffPill.dataset.state = step.differsAcrossSchools ? 'differ' : 'agree';
  el.diffPill.textContent = isAr()
    ? (step.differsAcrossSchools ? AR_STRINGS.schoolsDiffer : AR_STRINGS.agreeAll)
    : (step.differsAcrossSchools ? 'Schools Differ' : 'All 4 Agree');

  el.overlayArabic.textContent = step.arabic;
  el.overlayTranslit.textContent = isAr() ? step.meaning : step.translit;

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

  // Always-visible Common Mistakes count pill for this step
  const stepMistakes = COMMON_MISTAKES.filter((m) => m.stepId === step.id || (step.id === 'sujud2' && m.stepId === 'sujud1') || (step.id === 'tashahhud2' && m.stepId === 'tashahhud1'));
  el.mistakeChipCount.textContent = stepMistakes.length ? String(stepMistakes.length) : String(COMMON_MISTAKES.length);
  el.mistakeBtn.title = isAr()
    ? (stepMistakes.length ? AR_STRINGS.mistakeBtnTitleCount(stepMistakes.length, step.short) : AR_STRINGS.mistakeBtnTitleAll)
    : (stepMistakes.length
      ? `Open ${stepMistakes.length} mistake${stepMistakes.length > 1 ? 's' : ''} for ${step.short} (all 14 in gallery · M)`
      : 'Open all 14 common prayer mistakes ordered step by step (M)');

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
  el.poseStepLabel.textContent = isAr()
    ? AR_STRINGS.stepOf(step.num, total, step.kicker)
    : `Step ${step.num} of ${total} · ${step.kicker}`;
  el.poseTitle.textContent = step.title;
  el.poseSummary.textContent = step.summary;
  el.reciteArabic.textContent = step.arabic;
  el.reciteTranslit.textContent = step.translit;
  el.reciteTranslit.hidden = isAr();
  el.reciteMeaning.textContent = step.meaning;
  el.reciteCountPill.textContent = step.dhikrCount || (isAr() ? 'قراءة' : 'Recite');
  el.essentialsList.innerHTML = step.essentials.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
  el.teacherCueText.textContent = step.teacherCue;

  const recPlateId = preferredPlateForStep(step.id);
  if (recPlateId && STUDIO_PLATES[recPlateId]) {
    const p = getPlateData(recPlateId);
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
  el.playBtnLabel.textContent = isAr()
    ? (state.playing ? AR_STRINGS.playPause : AR_STRINGS.playStart)
    : (state.playing ? 'Pause' : 'Play Prayer');
}

function goToStep(nextIdx, options = {}) {
  const { fromUser = true, preserveFoot = false } = options;
  const prevStep = currentStep();
  const clamped = Math.max(0, Math.min(PRAYER_STEPS.length - 1, nextIdx));
  state.stepIndex = clamped;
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
      stage?.replayStep(step.id, currentSchool(), false);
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
  const label = isAr() ? AR_PLAY_MODES[next.id].label : next.label;
  const title = isAr() ? AR_PLAY_MODES[next.id].title : next.title;
  showToast(isAr() ? `الوضع: ${label} — ${title}` : `Mode: ${label} — ${title}`);
  if (state.playing) scheduleNextPlayStep();
}

function setPlateZoom(on, originEvent = null) {
  state.plateZoomed = Boolean(on);
  el.detailStage.classList.toggle('is-zoomed', state.plateZoomed);
  el.zoomHintChip.textContent = isAr()
    ? (state.plateZoomed ? AR_STRINGS.zoomReset : AR_STRINGS.zoomHint)
    : (state.plateZoomed ? 'Click to reset zoom' : 'Click to zoom');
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
  const plate = getPlateData(plateId);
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

function getFilteredMistakes() {
  if (state.mistakeFilter === 'all') return COMMON_MISTAKES;
  if (state.mistakeFilter === 'photos') return COMMON_MISTAKES.filter((m) => Boolean(m.plateSrc));
  return COMMON_MISTAKES.filter((m) => m.category === state.mistakeFilter);
}

function setMistakeZoom(on, originEvent = null) {
  const active = COMMON_MISTAKES.find((m) => m.id === state.activeMistakeId);
  if (!active || !active.plateSrc) {
    state.mistakeZoomed = false;
    el.mistakesStage.classList.remove('is-zoomed', 'has-zoom');
    el.mistakeZoomChip.hidden = true;
    return;
  }
  state.mistakeZoomed = Boolean(on);
  el.mistakesStage.classList.add('has-zoom');
  el.mistakesStage.classList.toggle('is-zoomed', state.mistakeZoomed);
  el.mistakeZoomChip.hidden = false;
  el.mistakeZoomChip.textContent = isAr()
    ? (state.mistakeZoomed ? AR_STRINGS.zoomReset : AR_STRINGS.zoomHint)
    : (state.mistakeZoomed ? 'Click to reset zoom' : 'Click to zoom');
  if (state.mistakeZoomed && originEvent) {
    const r = el.mistakesStage.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((originEvent.clientX - r.left) / r.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((originEvent.clientY - r.top) / r.height) * 100));
    el.mistakePlateImg.style.transformOrigin = `${xPct}% ${yPct}%`;
  } else {
    el.mistakePlateImg.style.transformOrigin = 'center center';
  }
}

function renderMistakesModal() {
  const list = getFilteredMistakes();
  if (!list.length) return;
  let activeIdx = list.findIndex((m) => m.id === state.activeMistakeId);
  if (activeIdx < 0) {
    activeIdx = 0;
    state.activeMistakeId = list[0].id;
  }
  const m = getMistakeData(list[activeIdx]);
  const ar = isAr();

  // Filter pills
  $$('.m-filter-btn', el.mistakesFilterBar).forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.filter === state.mistakeFilter);
  });

  // View mode toggle
  const isSlide = state.mistakeView === 'slide';
  el.mistakesSlideViewBtn.classList.toggle('is-active', isSlide);
  el.mistakesGridViewBtn.classList.toggle('is-active', !isSlide);
  el.mistakesSlideWrap.hidden = !isSlide;
  el.mistakesGridWrap.hidden = isSlide;

  if (isSlide) {
    el.mistakesTabs.innerHTML = list.map((raw) => {
      const item = getMistakeData(raw);
      return `
      <button class="mistake-tab${item.id === m.id ? ' is-active' : ''}" type="button" data-mistake-id="${escapeHtml(item.id)}" role="tab" aria-selected="${item.id === m.id}">
        <span class="mt-num">${escapeHtml(item.num)}</span>
        <span>${escapeHtml(item.short)}</span>
        ${item.plateSrc ? `<span class="mt-dot" title="${ar ? 'لوحة مقارنة مصوّرة' : 'Photorealistic comparison plate'}"></span>` : ''}
      </button>
    `;
    }).join('');

    setMistakeZoom(false);
    if (m.plateSrc) {
      el.mistakePlateImg.hidden = false;
      el.mistakeComposedCard.hidden = true;
      el.mistakePlateImg.src = m.plateSrc;
      el.mistakePlateImg.alt = `${m.mistakeSubtitle} vs ${m.correctSubtitle}`;
      el.mistakesStage.classList.add('has-zoom');
      el.mistakeZoomChip.hidden = false;
    } else {
      el.mistakePlateImg.hidden = true;
      el.mistakeComposedCard.hidden = false;
      el.mistakesStage.classList.remove('has-zoom');
      el.mistakeZoomChip.hidden = true;
      el.mistakeComposedCard.innerHTML = `
        <div class="mc-panel mc-panel-mistake">
          <div class="mc-head">
            <strong>${ar ? AR_STRINGS.mistakeLabel : 'MISTAKE'}</strong>
            <span>${escapeHtml(m.mistakeSubtitle)}</span>
          </div>
          <div class="mc-body">
            <div class="mc-badge-icon" aria-hidden="true">✕</div>
            <p>${escapeHtml(m.mistakeDesc)}</p>
            <span class="mc-pending-tag">${ar ? AR_STRINGS.comingSoon : 'Illustration Plate Coming Soon'}</span>
          </div>
        </div>
        <div class="mc-divider" aria-hidden="true"></div>
        <div class="mc-panel mc-panel-correct">
          <div class="mc-head">
            <strong>${ar ? AR_STRINGS.correctLabel : 'CORRECT'}</strong>
            <span>${escapeHtml(m.correctSubtitle)}</span>
          </div>
          <div class="mc-body${m.correctPhotoSrc ? ' has-photo' : ''}">
            ${m.correctPhotoSrc
              ? `<img src="${escapeHtml(m.correctPhotoSrc)}" alt="${ar ? 'الصواب:' : 'Correct posture:'} ${escapeHtml(m.correctSubtitle)}" />`
              : `<div class="mc-badge-icon" aria-hidden="true">✓</div><p>${escapeHtml(m.correctDesc)}</p>`}
          </div>
        </div>
      `;
    }

    el.mistakeStepPill.textContent = `#${m.num} · ${m.stepLabel}`;
    el.mistakeSeverityPill.textContent = m.severity;
    el.mistakeCardTitle.textContent = m.title;
    el.mistakeAvoidText.textContent = m.mistakeDesc;
    el.mistakeCorrectText.textContent = m.correctDesc;
    el.mistakeProofText.textContent = m.evidence;
    el.mistakeJumpBtn.dataset.jumpStep = m.stepId;

    const activeTab = $(`.mistake-tab[data-mistake-id="${m.id}"]`, el.mistakesTabs);
    activeTab?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  } else {
    el.mistakesGrid.innerHTML = list.map((raw) => {
      const item = getMistakeData(raw);
      return `
      <button class="mg-card" type="button" data-open-mistake="${escapeHtml(item.id)}">
        <div class="mg-media">
          ${item.plateSrc
            ? `<img src="${escapeHtml(item.plateSrc)}" alt="${escapeHtml(item.title)}" loading="lazy" />`
            : `<div class="mg-split-mini">
                <div class="mg-half mg-half-bad">
                  <strong>${ar ? AR_STRINGS.mistakeLabel : 'MISTAKE'}</strong>
                  <span>${escapeHtml(item.mistakeSubtitle)}</span>
                </div>
                <div class="mg-half mg-half-good">
                  ${item.correctPhotoSrc
                    ? `<img src="${escapeHtml(item.correctPhotoSrc)}" alt="${ar ? 'الصواب:' : 'Correct:'} ${escapeHtml(item.correctSubtitle)}" loading="lazy" />`
                    : `<strong>${ar ? AR_STRINGS.correctLabel : 'CORRECT'}</strong><span>${escapeHtml(item.correctSubtitle)}</span>`}
                </div>
              </div>`}
        </div>
        <div class="mg-body">
          <div class="mg-meta">
            <span>#${escapeHtml(item.num)} · ${escapeHtml(item.stepLabel)}</span>
            <span class="${item.plateSrc ? 'mg-photo-tag' : 'mg-pending-tag'}">${item.plateSrc ? (ar ? AR_STRINGS.photoPlateTag : 'Photo Plate') : (ar ? AR_STRINGS.guideCardTag : 'Guide Card')}</span>
          </div>
          <h4>${escapeHtml(item.title)}</h4>
          <p>${escapeHtml(item.correctDesc)}</p>
        </div>
      </button>
    `;
    }).join('');
  }
}

function stepMistake(delta) {
  const list = getFilteredMistakes();
  if (!list.length) return;
  const idx = list.findIndex((m) => m.id === state.activeMistakeId);
  const nextIdx = (idx + delta + list.length) % list.length;
  state.activeMistakeId = list[nextIdx].id;
  renderMistakesModal();
}

function openMistakesModal(options = {}) {
  const { forCurrentStep = false, mistakeId = null, view = 'slide' } = options;
  state.mistakeFilter = 'all';
  state.mistakeView = view;
  if (mistakeId) {
    state.activeMistakeId = mistakeId;
  } else if (forCurrentStep) {
    const sid = currentStep().id;
    const targetSid = sid === 'sujud2' ? 'sujud1' : sid === 'tashahhud2' ? 'tashahhud1' : sid;
    const match = COMMON_MISTAKES.find((m) => m.stepId === targetSid);
    state.activeMistakeId = match ? match.id : COMMON_MISTAKES[0].id;
  } else {
    state.activeMistakeId = COMMON_MISTAKES[0].id;
  }
  stopPlay();
  renderMistakesModal();
  el.mistakesModal.hidden = false;
}

function closeMistakesModal() {
  el.mistakesModal.hidden = true;
  setMistakeZoom(false);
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
    showMistake: false,
    autoCam: false,
    sittingOverride: 'auto'
  });
  savePrefs();
  const sData = getSchoolData(school);
  showToast(isAr() ? AR_STRINGS.schoolActiveToast(sData.name) : `${sData.name} active`);
}

function selectFootLens(lens) {
  state.sittingOverride = lens || 'auto';
  const step = currentStep();
  const school = currentSchool();
  const sData = getSchoolData(school);
  renderUI();
  stage?.setState(step.id, step.id, school, {
    showMistake: false,
    autoCam: false,
    sittingOverride: state.sittingOverride
  });
  if (isAr()) {
    const msg = state.sittingOverride === 'auto'
      ? AR_STRINGS.footToast.auto(sData.short)
      : (AR_STRINGS.footToast[state.sittingOverride] || AR_STRINGS.footToast.auto(sData.short));
    showToast(msg);
  } else {
    const names = {
      auto: `${sData.short} default sitting posture`,
      iftirash: 'Iftirāsh · Sitting on flat left foot',
      tawarruk: 'Tawarruk · Seat on mat, left foot tucked right',
      iqaa: 'Iqʿāʾ · Sitting upright on both heels'
    };
    showToast(names[state.sittingOverride] || names.auto);
  }
}

function toggleTheme() {
  state.theme = state.theme === 'day' ? 'lantern' : 'day';
  stage?.setTheme(state.theme);
  renderThemeUI();
  lastCalloutSig = '';
  savePrefs();
  showToast(isAr()
    ? (state.theme === 'lantern' ? AR_STRINGS.themeToastLantern : AR_STRINGS.themeToastDay)
    : (state.theme === 'lantern' ? 'Lantern sanctuary lighting' : 'Daylight studio lighting'));
}

async function copyShareLink() {
  const step = currentStep();
  const url = new URL(window.location.href);
  url.search = '';
  url.searchParams.set('step', step.id);
  url.searchParams.set('school', state.schoolId);
  if (isAr()) url.searchParams.set('lang', 'ar');
  if (!state.autoCam) url.searchParams.set('cam', state.activeCam);
  if (state.sittingOverride !== 'auto') url.searchParams.set('foot', state.sittingOverride);
  if (state.theme === 'lantern') url.searchParams.set('theme', 'lantern');
  const link = url.toString();

  try {
    await navigator.clipboard.writeText(link);
    showToast(isAr() ? AR_STRINGS.shareCopied : 'Direct lesson link copied!');
  } catch {
    window.prompt(isAr() ? AR_STRINGS.sharePrompt : 'Copy this lesson link:', link);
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
    const sData = getStepData(step);
    stage?.replayStep(step.id, currentSchool(), false);
    showToast(isAr() ? AR_STRINGS.replayToast(sData.short) : `Replaying ${sData.short}`);
  });
  el.resetBtn.addEventListener('click', () => {
    stopPlay();
    goToStep(0);
    showToast(isAr() ? AR_STRINGS.resetToast : 'Reset to Step 01');
  });

  el.demoRiseBtn.addEventListener('click', () => {
    const school = currentSchool();
    const sData = getSchoolData(school);
    stage?.demoFirstTashahhudRise(school);
    showToast(isAr()
      ? (school.rafAfterTashahhud ? AR_STRINGS.riseDemoShafii : AR_STRINGS.riseDemoOther(sData.short))
      : (school.rafAfterTashahhud
        ? 'Shāfiʿī: rising with Rafʿ al-Yadayn after 1st Tashahhud'
        : `${sData.short}: rising directly without extra hand lift`));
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

  el.mistakeBtn.addEventListener('click', () => openMistakesModal({ forCurrentStep: true, view: 'slide' }));
  el.mistakesOpenBtn.addEventListener('click', () => openMistakesModal({ forCurrentStep: false, view: 'slide' }));
  el.mistakesCloseBtn.addEventListener('click', closeMistakesModal);
  el.mistakesModal.addEventListener('click', (e) => {
    if (e.target === el.mistakesModal) closeMistakesModal();
  });
  el.mistakesSlideViewBtn.addEventListener('click', () => { state.mistakeView = 'slide'; renderMistakesModal(); });
  el.mistakesGridViewBtn.addEventListener('click', () => { state.mistakeView = 'grid'; renderMistakesModal(); });
  el.mistakesFilterBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-filter]');
    if (!btn) return;
    state.mistakeFilter = btn.dataset.filter;
    renderMistakesModal();
  });
  el.mistakesTabs.addEventListener('click', (e) => {
    const tab = e.target.closest('[data-mistake-id]');
    if (!tab) return;
    state.activeMistakeId = tab.dataset.mistakeId;
    renderMistakesModal();
  });
  el.mistakesGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-open-mistake]');
    if (!card) return;
    state.activeMistakeId = card.dataset.openMistake;
    state.mistakeView = 'slide';
    renderMistakesModal();
  });
  el.mistakesPrevBtn.addEventListener('click', (e) => { e.stopPropagation(); stepMistake(-1); });
  el.mistakesNextBtn.addEventListener('click', (e) => { e.stopPropagation(); stepMistake(1); });
  el.mistakesStage.addEventListener('click', (e) => {
    if (e.target.closest('.detail-nav')) return;
    const active = COMMON_MISTAKES.find((m) => m.id === state.activeMistakeId);
    if (!active?.plateSrc) return;
    setMistakeZoom(!state.mistakeZoomed, e);
  });
  el.mistakesStage.addEventListener('mousemove', (e) => {
    if (!state.mistakeZoomed) return;
    const r = el.mistakesStage.getBoundingClientRect();
    const xPct = Math.max(0, Math.min(100, ((e.clientX - r.left) / r.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((e.clientY - r.top) / r.height) * 100));
    el.mistakePlateImg.style.transformOrigin = `${xPct}% ${yPct}%`;
  });
  el.mistakeJumpBtn.addEventListener('click', () => {
    const targetSid = el.mistakeJumpBtn.dataset.jumpStep;
    const idx = PRAYER_STEPS.findIndex((s) => s.id === targetSid);
    closeMistakesModal();
    if (idx >= 0) goToStep(idx);
  });

  el.themeBtn.addEventListener('click', toggleTheme);
  el.shareBtn.addEventListener('click', copyShareLink);

  el.langToggleBtn.addEventListener('click', () => {
    applyLanguage(isAr() ? 'en' : 'ar', { updateUrl: true, toast: true });
  });

  el.snapshotBtn.addEventListener('click', () => {
    const step = currentStep();
    const school = currentSchool();
    const label = school.id === 'all' ? 'All Schools' : school.short;
    const ok = stage?.captureSnapshot(`Salah Studio Step ${step.num} ${step.short} (${label}).png`);
    if (ok) showToast(isAr() ? AR_STRINGS.snapshotOk : 'HD snapshot saved as PNG');
    else showToast(isAr() ? AR_STRINGS.snapshotBusy : 'Stage still loading — try again in a moment');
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
      showToast(isAr() ? AR_STRINGS.speedToast(state.speed) : `Animation speed: ${state.speed}×`);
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
    showToast(isAr()
      ? (state.autoCam ? AR_STRINGS.autoCamOn : AR_STRINGS.autoCamOff)
      : (state.autoCam ? 'Auto-frame camera enabled' : 'Manual camera locked'));
  });

  function syncFullscreenUI() {
    syncFsLabels();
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
      if (!el.mistakesModal.hidden) { closeMistakesModal(); return; }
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

    // Direction-aware Arrow keys (in RTL, ArrowLeft moves forward & ArrowRight moves back)
    const stepDelta = (key) => {
      if (key === 'ArrowRight') return isAr() ? -1 : 1;
      if (key === 'ArrowLeft') return isAr() ? 1 : -1;
      return 0;
    };

    // Arrow keys browse mistakes gallery when open
    if (!el.mistakesModal.hidden) {
      if (state.mistakeView === 'slide') {
        const d = stepDelta(e.key);
        if (d) { e.preventDefault(); stepMistake(d); return; }
      }
      if (e.key.toLowerCase() === 'm') { closeMistakesModal(); return; }
    }

    // Arrow keys browse HD plates when detail modal is open
    if (!el.detailModal.hidden) {
      const d = stepDelta(e.key);
      if (d) { e.preventDefault(); stepPlate(d); return; }
    }

    const k = e.key.toLowerCase();
    const navDelta = stepDelta(e.key);
    if (navDelta) {
      e.preventDefault();
      stopPlay();
      goToStep(state.stepIndex + navDelta);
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
      if (el.mistakesModal.hidden) openMistakesModal({ forCurrentStep: true, view: 'slide' });
      else closeMistakesModal();
    } else if (k === 'g') {
      el.guidesBtn.click();
    } else if (k === 't') {
      toggleTheme();
    } else if (k === 'c') {
      const idx = CAM_ORDER.indexOf(state.activeCam);
      state.activeCam = CAM_ORDER[(idx + 1) % CAM_ORDER.length];
      renderUI();
      stage?.setCameraPreset(state.activeCam);
      showToast(isAr()
        ? AR_STRINGS.camToast(AR_CAM_NAMES[state.activeCam] || state.activeCam)
        : `Camera: ${state.activeCam === 'threeQuarter' ? '3/4 View' : state.activeCam}`);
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

applyLanguage(state.lang, { updateUrl: false, toast: false });
bindEvents();

// Release WebGL GPU context cleanly on navigation or reload
window.addEventListener('pagehide', () => {
  stage?.dispose();
  stage = null;
});

try {
  stage = new PrayerStage(el.canvasMount, {
    onProgress: (pct) => {
      el.loaderText.textContent = isAr() ? AR_STRINGS.loadingProgress(pct) : `Loading 3D prayer figure (${pct}%)…`;
    },
    onReady: () => {
      el.loaderOverlay.hidden = true;
      stage.setLanguage(isAr(), isAr() ? (lbl) => AR_CALLOUTS[lbl] || lbl : null);
      stage.setTheme(state.theme);
      stage.setSpeed(state.speed);
      stage.setGuides(state.showGuides);
      stage.setState(currentStep().id, currentStep().id, currentSchool(), {
        showMistake: false,
        immediate: true,
        autoCam: true,
        camPreset: state.activeCam,
        sittingOverride: state.sittingOverride
      });
      // Quietly cache Studio HD & Mistakes plates in background so switching tabs is instant
      Object.values(STUDIO_PLATES).forEach((plate) => {
        const preload = new Image();
        preload.src = plate.src;
      });
      COMMON_MISTAKES.forEach((m) => {
        if (m.plateSrc) { const img = new Image(); img.src = m.plateSrc; }
        if (m.correctPhotoSrc) { const img = new Image(); img.src = m.correctPhotoSrc; }
      });
      if (init.openMistakes) {
        openMistakesModal({ mistakeId: COMMON_MISTAKES[init.startMistakeIdx]?.id });
      }
    },
    onError: () => {
      el.loaderSpinner.hidden = true;
      el.loaderText.textContent = isAr() ? AR_STRINGS.loadingError : 'Could not load 3D figure. Please serve over HTTP/HTTPS and reload.';
    },
    onContextLost: () => {
      el.loaderOverlay.hidden = false;
      el.loaderSpinner.hidden = false;
      el.loaderText.textContent = isAr() ? AR_STRINGS.contextLost : 'Graphics context paused — restoring 3D view…';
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
  el.loaderText.textContent = isAr()
    ? AR_STRINGS.webglError
    : 'WebGL is unavailable in this browser. You can still browse all 7 HD reference plates and the 4-school comparison table.';
}
