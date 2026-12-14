import { SCHOOLS, PRAYER_STEPS, FULL_COMPARISON_ROWS } from './data.js';
import { PrayerStage } from './scene.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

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

function preferredPlateForStep(stepId) {
  if (stepId === 'niyyah' || stepId === 'takbir' || stepId === 'qiyam') return 'takbirQiyam';
  if (stepId === 'ruku' || stepId === 'qawmah') return 'rukuQawmah';
  if (stepId === 'sujud1' || stepId === 'sujud2') return 'sujudBarefoot';
  if (stepId === 'jalsa' || stepId === 'tashahhud2') return 'feet';
  if (stepId === 'tashahhud1') return 'hands';
  if (stepId === 'salam') return 'taslim';
  return 'feet';
}

const state = {
  stepIndex: 0,
  schoolId: 'all',
  playing: false,
  playTimer: null,
  speed: 1,
  autoCam: true,
  activeCam: 'threeQuarter',
  showMistake: false,
  showGuides: true,
  sittingOverride: 'auto',
  activePlate: 'feet',
  toastTimer: null
};

const el = {
  studioStage: $('#studioStage'),
  canvasMount: $('#canvasMount'),
  loaderOverlay: $('#loaderOverlay'),
  loaderText: $('#loaderText'),
  calloutLayer: $('#calloutLayer'),
  stepNumBadge: $('#stepNumBadge'),
  stepKickerBadge: $('#stepKickerBadge'),
  guidesBtn: $('#guidesBtn'),
  mistakeBtn: $('#mistakeBtn'),
  stageFsBtn: $('#stageFsBtn'),
  mistakeBanner: $('#mistakeBanner'),
  mistakeBannerText: $('#mistakeBannerText'),
  overlayArabic: $('#overlayArabic'),
  overlayTranslit: $('#overlayTranslit'),
  progressFill: $('#progressFill'),
  prevBtn: $('#prevBtn'),
  playBtn: $('#playBtn'),
  playGlyph: $('#playGlyph'),
  playBtnLabel: $('#playBtnLabel'),
  nextBtn: $('#nextBtn'),
  replayBtn: $('#replayBtn'),
  speakBtn: $('#speakBtn'),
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
  essentialsList: $('#essentialsList'),
  teacherCueText: $('#teacherCueText'),
  autoCamToggle: $('#autoCamToggle'),
  presentBtn: $('#presentBtn'),
  matrixOpenBtn: $('#matrixOpenBtn'),
  matrixModal: $('#matrixModal'),
  matrixCloseBtn: $('#matrixCloseBtn'),
  matrixBody: $('#matrixBody'),
  detailOpenBtn: $('#detailOpenBtn'),
  detailModal: $('#detailModal'),
  detailCloseBtn: $('#detailCloseBtn'),
  detailPlateImg: $('#detailPlateImg'),
  detailPlateCaption: $('#detailPlateCaption'),
  inlinePlateCard: $('#inlinePlateCard'),
  inlinePlateImg: $('#inlinePlateImg'),
  inlinePlateTitle: $('#inlinePlateTitle'),
  footLensBar: $('#footLensBar'),
  quickFeetCamBtn: $('#quickFeetCamBtn'),
  toast: $('#toast')
};

let stage = null;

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

let lastCalloutSig = '';

function renderPositionStrip() {
  el.positionStrip.innerHTML = PRAYER_STEPS.map((step, i) => `
    <button
      class="strip-item${i === state.stepIndex ? ' is-active' : ''}"
      type="button"
      data-index="${i}"
      title="${step.num} · ${step.short}"
      aria-current="${i === state.stepIndex ? 'step' : 'false'}"
    >
      <span class="strip-thumb-wrap">
        <img class="strip-thumb" src="./assets/step-${step.num}.jpg" alt="${step.short}" loading="eager" decoding="async" />
        <span class="strip-num">${step.num}</span>
      </span>
      <span class="strip-name">${DOCK_LABELS[step.id] || step.short}</span>
    </button>
  `).join('');
}

function renderMatrix() {
  el.matrixBody.innerHTML = FULL_COMPARISON_ROWS.map((row) => `
    <tr>
      <td>${row.topic}</td>
      <td>${row.hanafi}</td>
      <td>${row.maliki}</td>
      <td>${row.shafii}</td>
      <td>${row.hanbali}</td>
    </tr>
  `).join('');
}

function renderCallouts(pins) {
  if (!state.showGuides || !pins.length) {
    if (lastCalloutSig !== '' || el.calloutLayer.childElementCount) {
      el.calloutLayer.innerHTML = '';
      lastCalloutSig = '';
    }
    return;
  }
  const sig = pins
    .map((p) => `${Math.round(p.ax * 2)},${Math.round(p.ay * 2)},${Math.round(p.lx * 2)},${Math.round(p.ly * 2)},${p.side},${p.label}`)
    .join('|');
  if (sig === lastCalloutSig) return;
  lastCalloutSig = sig;

  const w = pins[0].w || el.calloutLayer.clientWidth || 800;
  const h = pins[0].h || el.calloutLayer.clientHeight || 480;

  const pathsAndDots = pins.map((pin) => {
    const dx = pin.ax - pin.lx;
    const cx1 = pin.lx + dx * 0.48;
    const cx2 = pin.ax - dx * 0.22;
    const pathD = `M ${pin.lx.toFixed(1)} ${pin.ly.toFixed(1)} C ${cx1.toFixed(1)} ${pin.ly.toFixed(1)}, ${cx2.toFixed(1)} ${pin.ay.toFixed(1)}, ${pin.ax.toFixed(1)} ${pin.ay.toFixed(1)}`;
    return `
      <path class="callout-arrow-path tone-${pin.tone}" d="${pathD}" marker-end="url(#callout-arrow-${pin.tone})" />
      <circle class="callout-anchor-dot tone-${pin.tone}" cx="${pin.ax.toFixed(1)}" cy="${pin.ay.toFixed(1)}" r="4.2" />
    `;
  }).join('');

  const pills = pins.map((pin) => `
    <div
      class="callout-pin tone-${pin.tone} side-${pin.side}"
      style="left:${pin.lx.toFixed(1)}px;top:${pin.ly.toFixed(1)}px"
    >${pin.label}</div>
  `).join('');

  el.calloutLayer.innerHTML = `
    <svg class="callout-svg" viewBox="0 0 ${w} ${h}" aria-hidden="true">
      <defs>
        <marker id="callout-arrow-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#0d4a44" />
        </marker>
        <marker id="callout-arrow-gold" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#b87e1b" />
        </marker>
        <marker id="callout-arrow-alert" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto">
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a12c1f" />
        </marker>
      </defs>
      ${pathsAndDots}
    </svg>
    ${pills}
  `;
}

function renderUI() {
  const step = currentStep();
  const school = currentSchool();
  const total = PRAYER_STEPS.length;

  el.stepNumBadge.textContent = `${step.num} / ${String(total).padStart(2, '0')}`;
  el.stepKickerBadge.textContent = step.kicker;
  el.overlayArabic.textContent = step.arabic;
  el.overlayTranslit.textContent = step.translit;
  el.progressFill.style.width = `${((state.stepIndex + 1) / total) * 100}%`;

  el.prevBtn.disabled = state.stepIndex === 0;
  el.nextBtn.disabled = state.stepIndex === total - 1;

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

  // Show special rise demo button on First Tashahhud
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
  el.essentialsList.innerHTML = step.essentials.map((item) => `<li>${item}</li>`).join('');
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
}

function renderPlayState() {
  el.playBtn.classList.toggle('is-playing', state.playing);
  el.playBtn.setAttribute('aria-pressed', String(state.playing));
  el.playGlyph.textContent = state.playing ? '⏸' : '▶';
  el.playBtnLabel.textContent = state.playing ? 'Pause Prayer' : 'Play Prayer';
}

function goToStep(nextIdx, options = {}) {
  const { fromUser = true } = options;
  const prevStep = currentStep();
  const clamped = Math.max(0, Math.min(PRAYER_STEPS.length - 1, nextIdx));
  state.stepIndex = clamped;
  state.showMistake = false;
  state.sittingOverride = 'auto';
  const nextStep = currentStep();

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
    const next = state.stepIndex >= PRAYER_STEPS.length - 1 ? 0 : state.stepIndex + 1;
    goToStep(next, { fromUser: true });
    scheduleNextPlayStep();
  }, dwellMs);
}

function startPlay() {
  state.playing = true;
  renderPlayState();
  scheduleNextPlayStep();
}

function selectPlate(plateId) {
  const plate = STUDIO_PLATES[plateId] || STUDIO_PLATES.feet;
  state.activePlate = plate.id;
  el.detailPlateImg.src = plate.src;
  el.detailPlateImg.alt = plate.title;
  el.detailPlateCaption.textContent = plate.caption;
  $$('.detail-tab').forEach((tab) => {
    tab.classList.toggle('is-active', tab.dataset.plate === plate.id);
  });
}

function openDetailModal(plateId) {
  selectPlate(plateId || preferredPlateForStep(currentStep().id) || state.activePlate);
  el.detailModal.hidden = false;
}

function togglePlay() {
  if (state.playing) stopPlay();
  else startPlay();
}

function selectSchool(schoolId) {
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

function speakStep() {
  if (!('speechSynthesis' in window)) {
    showToast('Speech synthesis is unavailable in this browser');
    return;
  }
  const step = currentStep();
  const school = currentSchool();
  const text = `${step.title}. ${step.translit}. ${step.summary} ${school.id === 'all' ? '' : `${school.name}: ${step.schoolRow(school).text}`}`;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.92;
  window.speechSynthesis.speak(u);
  showToast('Reading step explanation aloud');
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
  el.speakBtn.addEventListener('click', speakStep);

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
      el.calloutLayer.innerHTML = '';
      lastCalloutSig = '';
    }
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

  $$('.school-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectSchool(tab.dataset.school));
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
      showToast(`Animation speed: ${state.speed}×`);
    });
  });

  el.positionStrip.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-index]');
    if (!btn) return;
    stopPlay();
    goToStep(Number(btn.dataset.index));
  });

  el.autoCamToggle.addEventListener('click', () => {
    state.autoCam = !state.autoCam;
    el.autoCamToggle.setAttribute('aria-pressed', String(state.autoCam));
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
      el.presentBtn.textContent = on ? '✕ Exit Fullscreen' : '⛶ Present Mode';
    }
    if (el.stageFsBtn) {
      el.stageFsBtn.classList.toggle('is-active', on);
      el.stageFsBtn.innerHTML = on
        ? '<span aria-hidden="true">✕</span> Exit Fullscreen (ESC)'
        : '<span aria-hidden="true">⛶</span> Fullscreen';
    }
    setTimeout(() => stage?.handleResize(), 60);
  }

  async function toggleFullscreen() {
    const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
    if (nativeFs) {
      try {
        await (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      } catch (_) {}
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
      } catch (_) {
        // Fallback to full-viewport CSS mode if browser/headless denies requestFullscreen()
      }
    }
    document.body.classList.add('is-presenting');
    syncFullscreenUI();
  }

  el.presentBtn.addEventListener('click', toggleFullscreen);
  if (el.stageFsBtn) el.stageFsBtn.addEventListener('click', toggleFullscreen);
  document.addEventListener('fullscreenchange', syncFullscreenUI);
  document.addEventListener('webkitfullscreenchange', syncFullscreenUI);

  el.matrixOpenBtn.addEventListener('click', () => {
    el.matrixModal.hidden = false;
  });
  el.matrixCloseBtn.addEventListener('click', () => {
    el.matrixModal.hidden = true;
  });
  el.matrixModal.addEventListener('click', (e) => {
    if (e.target === el.matrixModal) el.matrixModal.hidden = true;
  });

  el.detailOpenBtn.addEventListener('click', () => openDetailModal());
  el.inlinePlateCard.addEventListener('click', () => openDetailModal());
  el.detailCloseBtn.addEventListener('click', () => {
    el.detailModal.hidden = true;
  });
  el.detailModal.addEventListener('click', (e) => {
    if (e.target === el.detailModal) el.detailModal.hidden = true;
  });
  $$('.detail-tab').forEach((tab) => {
    tab.addEventListener('click', () => selectPlate(tab.dataset.plate));
  });

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'Escape') {
      if (!el.detailModal.hidden) {
        el.detailModal.hidden = true;
        return;
      }
      if (!el.matrixModal.hidden) {
        el.matrixModal.hidden = true;
        return;
      }
      const nativeFs = document.fullscreenElement || document.webkitFullscreenElement;
      if (nativeFs) {
        (document.exitFullscreen || document.webkitExitFullscreen).call(document).catch(() => {});
        document.body.classList.remove('is-presenting');
        return;
      }
      if (document.body.classList.contains('is-presenting')) {
        document.body.classList.remove('is-presenting');
        syncFullscreenUI();
        return;
      }
    }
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
    } else if (e.key.toLowerCase() === 'r') {
      el.replayBtn.click();
    } else if (e.key.toLowerCase() === 'm') {
      if (!el.mistakeBtn.hidden) el.mistakeBtn.click();
    } else if (e.key.toLowerCase() === 'g') {
      el.guidesBtn.click();
    } else if (e.key.toLowerCase() === 'v') {
      if (el.detailModal.hidden) openDetailModal();
      else el.detailModal.hidden = true;
    } else if (e.key.toLowerCase() === 'f') {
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

stage = new PrayerStage(el.canvasMount, {
  onProgress: (pct) => {
    el.loaderText.textContent = `Loading 3D prayer figure (${pct}%)…`;
  },
  onReady: () => {
    el.loaderOverlay.hidden = true;
    stage.setState('niyyah', currentStep().id, currentSchool(), {
      immediate: true,
      autoCam: true,
      camPreset: currentStep().defaultCam
    });
    // Quietly cache remaining Studio HD Close-Up plates in background so switching tabs is instant
    Object.values(STUDIO_PLATES).forEach((plate) => {
      const preload = new Image();
      preload.src = plate.src;
    });
  },
  onError: () => {
    el.loaderText.textContent = 'Could not load 3D figure. Please serve over HTTP/HTTPS.';
  },
  onFrame: (pins) => {
    renderCallouts(pins);
    if (!stage) return;
    document.body.dataset.stageBusy = (stage.isBusy() || Boolean(stage.camAnim)) ? '1' : '0';
    document.body.dataset.stagePose = stage.currentPose || '';
    document.body.dataset.stageRem = String(stage.queue ? stage.queue.length : 0);
  }
});
