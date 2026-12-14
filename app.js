import { SCHOOLS, PRAYER_STEPS, FULL_COMPARISON_ROWS } from './data.js';
import { PrayerStage } from './scene.js';

const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];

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
  toastTimer: null
};

const el = {
  canvasMount: $('#canvasMount'),
  loaderOverlay: $('#loaderOverlay'),
  loaderText: $('#loaderText'),
  calloutLayer: $('#calloutLayer'),
  stepNumBadge: $('#stepNumBadge'),
  stepKickerBadge: $('#stepKickerBadge'),
  guidesBtn: $('#guidesBtn'),
  mistakeBtn: $('#mistakeBtn'),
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

function renderPositionStrip() {
  el.positionStrip.innerHTML = PRAYER_STEPS.map((step, i) => `
    <button
      class="strip-item${i === state.stepIndex ? ' is-active' : ''}"
      type="button"
      data-index="${i}"
      aria-current="${i === state.stepIndex ? 'step' : 'false'}"
    >
      <span class="strip-num">${step.num}</span>
      <span class="strip-name">${step.short}</span>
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
    if (el.calloutLayer.childElementCount) el.calloutLayer.innerHTML = '';
    return;
  }
  el.calloutLayer.innerHTML = pins.map((pin) => `
    <div
      class="callout-pin tone-${pin.tone}"
      style="left:${pin.x.toFixed(1)}px;top:${pin.y.toFixed(1)}px"
    >${pin.label}</div>
  `).join('');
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

  $$('.strip-item').forEach((item, idx) => {
    const active = idx === state.stepIndex;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-current', active ? 'step' : 'false');
  });

  $$('.cam-btn').forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.cam === state.activeCam);
  });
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
  const nextStep = currentStep();

  if (state.autoCam) {
    state.activeCam = nextStep.defaultCam;
  }

  renderUI();
  stage?.setState(prevStep.id, nextStep.id, currentSchool(), {
    showMistake: false,
    autoCam: state.autoCam,
    camPreset: state.activeCam
  });

  if (fromUser) {
    const item = $(`.strip-item[data-index="${state.stepIndex}"]`);
    item?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
  }
}

function stopPlay() {
  state.playing = false;
  clearInterval(state.playTimer);
  state.playTimer = null;
  renderPlayState();
}

function startPlay() {
  state.playing = true;
  clearInterval(state.playTimer);
  const intervalMs = Math.round(3200 / state.speed);
  state.playTimer = setInterval(() => {
    const next = state.stepIndex >= PRAYER_STEPS.length - 1 ? 0 : state.stepIndex + 1;
    goToStep(next, { fromUser: true });
  }, intervalMs);
  renderPlayState();
}

function togglePlay() {
  if (state.playing) stopPlay();
  else startPlay();
}

function selectSchool(schoolId) {
  state.schoolId = schoolId;
  const step = currentStep();
  const school = currentSchool();
  renderUI();
  stage?.setState(step.id, step.id, school, {
    showMistake: state.showMistake,
    autoCam: false
  });
  showToast(`${school.name} active`);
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
    if (!state.showGuides) el.calloutLayer.innerHTML = '';
  });

  el.mistakeBtn.addEventListener('click', () => {
    const step = currentStep();
    if (!step.mistakeLabel) return;
    state.showMistake = !state.showMistake;
    renderUI();
    stage?.setState(step.id, step.id, currentSchool(), { showMistake: state.showMistake });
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

  el.presentBtn.addEventListener('click', () => {
    document.body.classList.toggle('is-presenting');
    const on = document.body.classList.contains('is-presenting');
    el.presentBtn.textContent = on ? '✕ Exit Present' : '⛶ Present Mode';
    setTimeout(() => stage?.handleResize(), 50);
  });

  el.matrixOpenBtn.addEventListener('click', () => {
    el.matrixModal.hidden = false;
  });
  el.matrixCloseBtn.addEventListener('click', () => {
    el.matrixModal.hidden = true;
  });
  el.matrixModal.addEventListener('click', (e) => {
    if (e.target === el.matrixModal) el.matrixModal.hidden = true;
  });

  document.addEventListener('keydown', (e) => {
    if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
    if (e.key === 'Escape' && !el.matrixModal.hidden) {
      el.matrixModal.hidden = true;
      return;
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
  },
  onError: () => {
    el.loaderText.textContent = 'Could not load 3D figure. Please serve over HTTP/HTTPS.';
  },
  onFrame: (pins) => {
    renderCallouts(pins);
  }
});
