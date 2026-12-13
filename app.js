const positions = [
  {
    id: "opening",
    number: "01",
    title: "Open with takbīr",
    short: "Opening takbīr",
    kicker: "Takbīrat al-iḥrām",
    pose: "opening",
    chip: "Raise with calm",
    motion: "open",
    description: "Stand facing the qiblah. Raise both hands and enter the prayer with a clear, unhurried Allāhu akbar.",
    phraseArabic: "اللَّهُ أَكْبَرُ",
    phraseTransliteration: "Allāhu akbar",
    phraseMeaning: "Allah is greater",
    cue: "Let the first movement be slow enough for the heart to catch up."
  },
  {
    id: "qiyam",
    number: "02",
    title: "Stand and recite",
    short: "Qiyām",
    kicker: "Standing",
    pose: "qiyam",
    chip: "Arrive in stillness",
    motion: "settle",
    description: "Stand tall without stiffness. Keep the gaze softly toward the place of prostration and listen to the words being recited.",
    phraseArabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    phraseTransliteration: "Al-ḥamdu lillāhi rabbil-ʿālamīn",
    phraseMeaning: "All praise belongs to Allah, Lord of the worlds",
    cue: "The quiet shape of the body makes room for the meaning of the recitation."
  },
  {
    id: "ruku",
    number: "03",
    title: "Bow with respect",
    short: "Rukūʿ",
    kicker: "Bowing",
    pose: "ruku",
    chip: "Hinge from the hips",
    motion: "bow",
    description: "Say the transition takbīr as you bow. Keep the back level, place the hands on the knees, and let the head rest in line with the body.",
    phraseArabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    phraseTransliteration: "Subḥāna rabbiyal-ʿaẓīm",
    phraseMeaning: "Glory is to my Lord, the Most Great",
    cue: "Imagine a long, steady line from the crown of the head to the hips."
  },
  {
    id: "qawmah",
    number: "04",
    title: "Rise and settle",
    short: "Qawmah",
    kicker: "Rising from rukūʿ",
    pose: "qawmah",
    chip: "Arrive before moving on",
    motion: "rise",
    description: "Rise fully until every part of the body is settled. Hear the praise, answer it, then pause before going down.",
    phraseArabic: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ",
    phraseTransliteration: "Samiʿa Allāhu liman ḥamidah",
    phraseMeaning: "Allah hears the one who praises Him",
    cue: "Do not rush through the return. Standing upright is a position of its own."
  },
  {
    id: "sujud",
    number: "05",
    title: "Prostrate with humility",
    short: "Sujūd",
    kicker: "First prostration",
    pose: "sujud",
    chip: "Closest in humility",
    motion: "lower",
    description: "Move down with the takbīr. Let the forehead and nose, hands, knees, and toes make contact while the elbows stay lifted from the floor.",
    phraseArabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    phraseTransliteration: "Subḥāna rabbiyal-aʿlā",
    phraseMeaning: "Glory is to my Lord, the Most High",
    cue: "Small body, big meaning: this is a place of nearness, not performance."
  },
  {
    id: "jalsah",
    number: "06",
    title: "Sit between the two",
    short: "Jalsah",
    kicker: "Between two prostrations",
    pose: "jalsah",
    chip: "Ask gently",
    motion: "sit",
    description: "Rise from the first sujūd and sit with composure. Keep the hands resting naturally and allow the pause to be complete.",
    phraseArabic: "رَبِّ اغْفِرْ لِي",
    phraseTransliteration: "Rabbighfir lī",
    phraseMeaning: "My Lord, forgive me",
    cue: "A prayer can be soft and strong at the same time."
  },
  {
    id: "sujud2",
    number: "07",
    title: "Return to sujūd",
    short: "Second sujūd",
    kicker: "Second prostration",
    pose: "sujud2",
    chip: "Complete the pair",
    motion: "lower",
    description: "Return to the second prostration with the takbīr. Keep the movement measured and let the body settle again.",
    phraseArabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    phraseTransliteration: "Subḥāna rabbiyal-aʿlā",
    phraseMeaning: "Glory is to my Lord, the Most High",
    cue: "Two prostrations, two chances to arrive fully."
  },
  {
    id: "tashahhud",
    number: "08",
    title: "Sit for tashahhud",
    short: "Tashahhud",
    kicker: "Testimony & blessings",
    pose: "tashahhud",
    chip: "Sit with presence",
    motion: "rest",
    description: "Sit for the testimony. Place the hands on the thighs or knees and point with the right index finger according to the teaching you follow.",
    phraseArabic: "التَّحِيَّاتُ لِلَّهِ",
    phraseTransliteration: "At-taḥiyyātu lillāh",
    phraseMeaning: "All greetings are for Allah",
    cue: "The finger points to oneness; the rest of the hand stays at ease."
  },
  {
    id: "salam",
    number: "09",
    title: "Finish with peace",
    short: "Salām",
    kicker: "Closing greeting",
    pose: "salam",
    chip: "Send peace outward",
    motion: "release",
    description: "Turn the head to the right and then the left with the salām, leaving the prayer with a heart ready to carry peace into the world.",
    phraseArabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    phraseTransliteration: "As-salāmu ʿalaykum wa raḥmatullāh",
    phraseMeaning: "Peace and Allah’s mercy be upon you",
    cue: "The prayer closes by widening its circle: peace is shared, not kept."
  }
];

const schools = {
  all: {
    label: "A respectful comparison",
    shortLabel: "Compare",
    mark: "◎",
    summary: "Tap a school to personalize the illustrated details.",
    handMode: "folded-mid",
    hands: "Varies by school",
    handsDetail: "Compare the four well-known teaching summaries",
    rafBeforeRuku: "Varies by school",
    rafBeforeRukuDetail: "Opening takbīr is shared; later lifts differ",
    rafAfterRuku: "Varies by school",
    rafAfterRukuDetail: "A recognized point of juristic difference",
    rafAfterFirstTashahhud: "Varies by school",
    sitting: "Varies by school",
    sittingDetail: "Iftirāsh and tawarruk are both taught",
    finger: "Varies by school",
    note: "These are recommended practice differences, not different prayers. Follow a trusted teacher and keep the adab of respect."
  },
  hanafi: {
    label: "Ḥanafī lens",
    shortLabel: "Ḥanafī",
    mark: "ح",
    summary: "A common Ḥanafī teaching summary",
    handMode: "folded-low",
    hands: "Below the navel · qabḍ",
    handsDetail: "Right hand over the left while standing",
    rafBeforeRuku: "No additional lift",
    rafBeforeRukuDetail: "The opening takbīr is the established raising point",
    rafAfterRuku: "No additional lift",
    rafAfterRukuDetail: "Rise with the transition takbīr and settle fully",
    rafAfterFirstTashahhud: "No additional lift",
    sitting: "Iftirāsh in every sitting",
    sittingDetail: "Sit on the left foot with the right foot upright",
    finger: "Raise at lā ilāha; lower at illallāh",
    note: "This is a concise teaching summary. Local Ḥanafī teachers may explain variants and supporting evidence differently."
  },
  maliki: {
    label: "Mālikī lens",
    shortLabel: "Mālikī",
    mark: "م",
    summary: "A common Mālikī teaching summary",
    handMode: "sides",
    hands: "At the sides · sadl",
    handsDetail: "The well-known position in obligatory prayer; qabḍ is also taught",
    rafBeforeRuku: "No additional lift",
    rafBeforeRukuDetail: "The well-known position raises at the opening takbīr",
    rafAfterRuku: "No additional lift",
    rafAfterRukuDetail: "Rise with composure and the transition wording",
    rafAfterFirstTashahhud: "No additional lift",
    sitting: "Tawarruk in every sitting",
    sittingDetail: "A seated posture with the left foot brought beneath the right leg",
    finger: "Move gently side to side throughout",
    note: "Mālikī jurists transmit more than one position on some details. This view shows a well-known teaching summary, not a verdict."
  },
  shafii: {
    label: "Shāfiʿī lens",
    shortLabel: "Shāfiʿī",
    mark: "ش",
    summary: "A common Shāfiʿī teaching summary",
    handMode: "folded-high",
    hands: "Above the navel, below the chest",
    handsDetail: "Right hand over the left while standing",
    rafBeforeRuku: "Raise both hands",
    rafBeforeRukuDetail: "A Sunnah before rukūʿ with the transition takbīr",
    rafAfterRuku: "Raise both hands",
    rafAfterRukuDetail: "A Sunnah while rising from rukūʿ",
    rafAfterFirstTashahhud: "Raise both hands",
    sitting: "Iftirāsh, then tawarruk at the final sitting",
    sittingDetail: "The final posture changes when there are two tashahhuds",
    finger: "Raise at illallāh and keep raised",
    note: "The app shows a common Shāfiʿī summary. Ask a Shāfiʿī teacher for the exact timing and form of each Sunnah."
  },
  hanbali: {
    label: "Ḥanbalī lens",
    shortLabel: "Ḥanbalī",
    mark: "ح",
    summary: "A common Ḥanbalī teaching summary",
    handMode: "folded-low",
    hands: "Below the navel · qabḍ",
    handsDetail: "The well-known position; a higher placement is also reported",
    rafBeforeRuku: "Raise both hands",
    rafBeforeRukuDetail: "A Sunnah before rukūʿ with the transition takbīr",
    rafAfterRuku: "Raise both hands",
    rafAfterRukuDetail: "A Sunnah while rising from rukūʿ",
    rafAfterFirstTashahhud: "No additional lift (well-known position)",
    sitting: "Iftirāsh, then tawarruk in the final sitting of prayers with two tashahhuds",
    sittingDetail: "The final sitting differs from the first in longer prayers",
    finger: "Point when Allah is mentioned",
    note: "This is a concise, commonly taught Ḥanbalī summary. Detailed manuals discuss additional reports and conditions."
  }
};

const state = {
  index: 0,
  school: "all",
  playing: false,
  timer: null,
  toastTimer: null
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const elements = {
  studioCard: $("#studioCard"),
  figureArt: $("#figureArt"),
  figureSvg: $("#figureSvg"),
  stepCount: $("#stepCount"),
  studioStatus: $("#studioStatus"),
  poseChipText: $("#poseChipText"),
  stageLessonTag: $("#stageLessonTag"),
  stageLessonTitle: $("#stageLessonTitle"),
  stageLessonSub: $("#stageLessonSub"),
  tagNumber: $(".tag-number"),
  motionLabelText: $("#motionLabelText"),
  captionNumber: $("#captionNumber"),
  captionKicker: $("#captionKicker"),
  poseTitle: $("#poseTitle"),
  poseDescription: $("#poseDescription"),
  phraseArabic: $("#phraseArabic"),
  phraseTransliteration: $("#phraseTransliteration"),
  phraseMeaning: $("#phraseMeaning"),
  progressFill: $("#progressFill"),
  positionMap: $("#positionMap"),
  schoolName: $("#schoolName"),
  schoolSummary: $("#schoolSummary"),
  schoolCurrentMark: $("#schoolCurrentMark"),
  detailList: $("#detailList"),
  schoolNote: $("#schoolNote"),
  cueText: $("#cueText"),
  playButton: $("#playButton"),
  playButtonText: $("#playButtonText"),
  previousButton: $("#previousButton"),
  nextButton: $("#nextButton"),
  toast: $("#toast"),
  motionToggle: $("#motionToggle")
};

function currentPosition() {
  return positions[state.index];
}

function currentSchool() {
  return schools[state.school];
}

function getHandY(mode) {
  if (mode === "folded-low") return 262;
  if (mode === "folded-high") return 218;
  return 240;
}

function rugMarkup(y = 456, tilt = 0, width = 250) {
  return `
    <g transform="rotate(${tilt} 210 ${y})">
      <ellipse class="ground-shadow" cx="210" cy="${y + 5}" rx="${width / 2}" ry="15"></ellipse>
      <path class="prayer-rug" d="M${210 - width / 2} ${y} Q210 ${y - 18} ${210 + width / 2} ${y} L${210 + width / 2 - 16} ${y + 26} Q210 ${y + 38} ${210 - width / 2 + 16} ${y + 26} Z"></path>
      <path class="rug-line" d="M${210 - width / 2 + 26} ${y + 8} Q210 ${y + 25} ${210 + width / 2 - 26} ${y + 8}"></path>
      <path class="rug-line" d="M210 ${y - 8} L210 ${y + 24}"></path>
    </g>`;
}

function headMarkup(x, y, tilt = 0, scale = 1) {
  return `
    <g transform="translate(${x} ${y}) rotate(${tilt}) scale(${scale})">
      <path class="skin" d="M-24 -8 Q-24 -33 0 -38 Q28 -37 31 -9 L27 17 Q17 36 0 36 Q-18 34 -25 14 Z"></path>
      <path class="head-cover" d="M-30 -13 Q-28 -43 2 -47 Q29 -44 35 -16 L24 -16 Q20 -28 2 -30 Q-17 -29 -22 -13 Z"></path>
      <path class="robe-detail" d="M-8 -29 Q0 -21 9 -29"></path>
      <circle class="skin" cx="25" cy="1" r="3"></circle>
    </g>`;
}

function standingMarkup(mode = "folded-mid") {
  const handY = getHandY(mode);
  let arms = "";

  if (mode === "raised") {
    arms = `
      <path class="arm-fill" d="M178 163 Q152 143 145 110 Q142 100 135 91 L147 84 Q158 96 162 111 Q173 139 190 151 Z"></path>
      <path class="arm-fill" d="M242 163 Q268 143 275 110 Q278 100 285 91 L273 84 Q262 96 258 111 Q247 139 230 151 Z"></path>
      <circle class="hand-mark" cx="140" cy="88" r="10"></circle>
      <circle class="hand-mark" cx="280" cy="88" r="10"></circle>
      <path class="hand-line" d="M135 84 l10 6 M275 90 l10 -6"></path>`;
  } else if (mode === "sides") {
    arms = `
      <path class="arm-fill" d="M176 164 Q153 187 151 223 Q150 266 157 300 L172 298 Q177 262 177 224 Q178 192 190 179 Z"></path>
      <path class="arm-fill" d="M244 164 Q267 187 269 223 Q270 266 263 300 L248 298 Q243 262 243 224 Q242 192 230 179 Z"></path>
      <circle class="hand-mark" cx="164" cy="304" r="10"></circle>
      <circle class="hand-mark" cx="256" cy="304" r="10"></circle>`;
  } else {
    arms = `
      <path class="arm-fill" d="M176 164 Q153 185 165 218 Q181 238 201 ${handY - 3} L210 ${handY + 10} Q192 ${handY + 11} 169 236 Q147 215 154 182 Z"></path>
      <path class="arm-fill" d="M244 164 Q267 185 255 218 Q239 238 219 ${handY - 3} L210 ${handY + 10} Q228 ${handY + 11} 251 236 Q273 215 266 182 Z"></path>
      <circle class="hand-mark" cx="207" cy="${handY}" r="11"></circle>
      <circle class="hand-mark" cx="216" cy="${handY + 5}" r="11"></circle>
      <path class="hand-line" d="M202 ${handY - 4} Q210 ${handY + 5} 218 ${handY + 8}"></path>`;
  }

  return `
    <g class="pose-art" filter="url(#personShadow)">
      ${rugMarkup(456, 0, 245)}
      <ellipse class="pose-glint" cx="103" cy="76" rx="4" ry="4"></ellipse>
      <ellipse class="pose-glint" cx="327" cy="132" rx="3" ry="3"></ellipse>
      <path class="pants" d="M184 323 Q210 317 236 323 L244 409 Q233 425 218 416 L209 355 L202 416 Q187 425 176 409 Z"></path>
      <path class="leg-fill" d="M181 397 Q196 397 207 404 L204 454 Q191 463 177 454 Z"></path>
      <path class="leg-fill" d="M213 404 Q224 397 239 397 L243 454 Q229 463 216 454 Z"></path>
      <path class="robe" d="M177 157 Q210 139 243 157 L261 327 Q238 349 210 349 Q182 349 159 327 Z"></path>
      <path class="robe-light" d="M184 166 Q210 152 236 166 L232 314 Q210 327 188 314 Z" opacity="0.38"></path>
      <path class="robe-seam" d="M210 165 L210 319"></path>
      <path class="robe-detail" d="M185 193 Q210 202 235 193 M180 285 Q210 298 240 285"></path>
      ${arms}
      ${headMarkup(210, 111, 0, 1)}
      <path class="head-cover" d="M185 84 Q210 67 235 84 L229 104 Q210 92 191 104 Z"></path>
    </g>`;
}

function rukuMarkup() {
  return `
    <g class="pose-art" filter="url(#personShadow)">
      ${rugMarkup(456, 0, 250)}
      <ellipse class="pose-glint" cx="102" cy="92" rx="4" ry="4"></ellipse>
      <path class="pants" d="M183 315 Q210 310 237 316 L244 410 Q232 425 216 415 L208 350 L200 415 Q184 425 174 410 Z"></path>
      <path class="leg-fill" d="M180 399 Q195 398 207 406 L203 454 Q190 463 177 454 Z"></path>
      <path class="leg-fill" d="M213 406 Q226 398 240 399 L243 454 Q230 463 216 454 Z"></path>
      <path class="robe" d="M168 204 Q188 182 214 186 Q247 184 278 207 L305 287 Q277 313 241 320 Q204 326 166 300 Z"></path>
      <path class="robe-light" d="M181 216 Q207 203 237 207 L266 292 Q235 307 196 302 Z" opacity="0.42"></path>
      <path class="robe-seam" d="M199 211 Q224 250 260 298"></path>
      <path class="robe-detail" d="M192 234 Q228 228 271 245"></path>
      <path class="arm-fill" d="M166 214 Q151 234 151 274 L151 313 L166 315 L178 278 Q179 247 184 226 Z"></path>
      <path class="arm-fill" d="M270 214 Q290 227 299 262 L303 306 L288 310 L275 275 Q266 248 254 231 Z"></path>
      <circle class="hand-mark" cx="158" cy="313" r="11"></circle>
      <circle class="hand-mark" cx="294" cy="307" r="11"></circle>
      <path class="hand-line" d="M153 309 l10 6 M289 303 l10 7"></path>
      ${headMarkup(311, 207, 65, 0.9)}
      <path class="head-cover" d="M281 179 Q306 157 335 174 L335 190 Q307 179 284 196 Z"></path>
    </g>`;
}

function sujudMarkup(second = false) {
  const offset = second ? 5 : 0;
  return `
    <g class="pose-art" filter="url(#personShadow)" transform="translate(${offset} 0)">
      ${rugMarkup(421, -1, 300)}
      <ellipse class="pose-glint" cx="91" cy="303" rx="4" ry="4"></ellipse>
      <path class="pants" d="M143 323 Q158 309 179 315 L208 350 L199 379 Q182 385 166 370 L136 347 Z"></path>
      <path class="leg-fill" d="M137 338 Q153 339 165 350 L149 402 Q132 411 119 398 Z"></path>
      <path class="leg-fill" d="M173 361 Q190 359 205 367 L218 408 Q204 420 187 411 Z"></path>
      <path class="robe" d="M143 251 Q184 234 239 250 Q274 266 305 303 L290 344 Q245 346 205 327 Q163 308 130 286 Z"></path>
      <path class="robe-light" d="M164 260 Q201 250 237 263 L274 313 Q241 328 202 311 Q177 300 153 282 Z" opacity="0.46"></path>
      <path class="robe-seam" d="M168 267 Q208 292 258 319"></path>
      <path class="arm-fill" d="M145 270 Q119 276 106 306 L93 347 L107 353 L128 318 Q147 298 165 295 Z"></path>
      <path class="arm-fill" d="M260 277 Q287 279 305 306 L320 341 L306 348 L282 318 Q267 308 247 302 Z"></path>
      <circle class="hand-mark" cx="100" cy="350" r="11"></circle>
      <circle class="hand-mark" cx="313" cy="344" r="11"></circle>
      <path class="hand-line" d="M95 346 l10 7 M308 340 l10 7"></path>
      ${headMarkup(315, 302, 74, 0.82)}
      <path class="head-cover" d="M288 274 Q312 255 337 270 L342 286 Q316 274 294 291 Z"></path>
      <path class="skin" d="M324 337 Q336 343 338 357 Q333 366 321 360 Q317 348 324 337 Z"></path>
    </g>`;
}

function seatedMarkup(style = "iftirash", finger = false, salam = false) {
  const tawarruk = style === "tawarruk";
  const headTilt = salam ? (state.index === 8 ? 18 : -12) : 0;
  const sittingLegs = tawarruk
    ? `
      <path class="pants" d="M169 343 Q194 327 222 341 L282 386 Q289 402 274 414 L223 385 L194 405 Q176 407 161 391 Z"></path>
      <path class="leg-fill" d="M218 372 Q232 365 247 374 L282 419 Q276 435 259 432 L227 401 Z"></path>
      <path class="leg-fill" d="M171 382 Q188 380 201 394 L178 431 Q162 437 151 425 Z"></path>`
    : `
      <path class="pants" d="M172 333 Q208 325 239 344 L270 385 Q274 401 258 411 L219 379 L190 409 Q172 413 160 399 L189 361 Z"></path>
      <path class="leg-fill" d="M183 378 Q198 379 209 391 L185 432 Q169 438 158 425 Z"></path>
      <path class="leg-fill" d="M244 378 Q258 378 271 388 L274 432 Q258 440 245 429 Z"></path>`;

  const fingerMarkup = finger
    ? `<path class="finger-mark" d="M270 319 Q280 292 283 265"></path><circle class="hand-mark" cx="283" cy="261" r="7"></circle>`
    : "";

  return `
    <g class="pose-art" filter="url(#personShadow)">
      ${rugMarkup(448, 0, 275)}
      <ellipse class="pose-glint" cx="104" cy="183" rx="4" ry="4"></ellipse>
      ${sittingLegs}
      <path class="robe" d="M171 212 Q206 193 241 212 L256 347 Q228 369 201 367 Q173 366 155 347 Z"></path>
      <path class="robe-light" d="M181 222 Q208 211 232 222 L239 330 Q211 347 180 329 Z" opacity="0.43"></path>
      <path class="robe-seam" d="M208 221 L208 340"></path>
      <path class="robe-detail" d="M174 276 Q209 287 246 276"></path>
      <path class="arm-fill" d="M171 228 Q151 245 157 284 L171 332 L187 328 L180 282 Q181 255 195 240 Z"></path>
      <path class="arm-fill" d="M241 228 Q263 245 258 281 L250 325 L267 331 L280 282 Q281 247 249 224 Z"></path>
      <circle class="hand-mark" cx="179" cy="330" r="10"></circle>
      <circle class="hand-mark" cx="267" cy="328" r="10"></circle>
      <path class="hand-line" d="M174 326 l10 7 M262 324 l10 7"></path>
      ${fingerMarkup}
      ${headMarkup(208, 181, headTilt, 0.94)}
      <path class="head-cover" d="M180 156 Q208 136 236 155 L233 174 Q208 163 183 174 Z"></path>
      ${salam ? `<path class="robe-detail" d="M254 159 Q279 188 285 218"></path>` : ""}
    </g>`;
}

function figureMarkup(position, school) {
  switch (position.pose) {
    case "opening":
      return standingMarkup("raised");
    case "qiyam":
      return standingMarkup(school.handMode);
    case "ruku":
      return rukuMarkup();
    case "qawmah":
      return standingMarkup("sides");
    case "sujud":
      return sujudMarkup(false);
    case "jalsah":
      return seatedMarkup("iftirash", false);
    case "sujud2":
      return sujudMarkup(true);
    case "tashahhud":
      return seatedMarkup(school.sitting.includes("tawarruk") && state.school !== "hanafi" ? "tawarruk" : "iftirash", true);
    case "salam":
      return seatedMarkup(school.sitting.includes("tawarruk") && state.school !== "hanafi" ? "tawarruk" : "iftirash", false, true);
    default:
      return standingMarkup("folded-mid");
  }
}

function schoolDescription(position, school) {
  if (state.school === "all") {
    return position.description;
  }

  if (position.id === "qiyam") {
    return `${position.description} In this lens, ${school.hands.toLowerCase()}.`;
  }

  if (position.id === "ruku") {
    const action = school.rafBeforeRuku === "Raise both hands" ? "Raise both hands before the bow" : "Keep the hands from rising again before the bow";
    return `${position.description} ${action}, according to this common ${school.shortLabel} summary.`;
  }

  if (position.id === "qawmah") {
    const action = school.rafAfterRuku === "Raise both hands" ? "The hands rise again while returning upright" : "The hands do not rise again at this transition";
    return `${position.description} ${action}, according to this common ${school.shortLabel} summary.`;
  }

  if (position.id === "tashahhud") {
    return `${position.description} This lens teaches ${school.sitting.toLowerCase()}. After the first tashahhud, ${school.rafAfterFirstTashahhud.toLowerCase()}.`;
  }

  if (position.id === "salam") {
    return `${position.description} This lens teaches ${school.sitting.toLowerCase()}.`;
  }

  return position.description;
}

function detailRows(position, school) {
  const movement = (() => {
    if (position.id === "opening") return ["↟", "Opening lift", "All schools raise at the opening takbīr"];
    if (position.id === "qiyam") return ["⌁", "Hands while standing", school.hands];
    if (position.id === "ruku") return ["↘", "Before rukūʿ", school.rafBeforeRuku];
    if (position.id === "qawmah") return ["↗", "Rising from rukūʿ", school.rafAfterRuku];
    if (position.id === "tashahhud") return ["◒", "Sitting & finger", `${school.sitting}; ${school.finger}`];
    if (position.id === "salam") return ["☼", "Closing", "Turn right, then left, with salām"];
    return ["•", "This frame", "The shared shape of the prayer"];
  })();

  const second = position.id === "tashahhud"
    ? ["↟", "Rise after first tashahhud", school.rafAfterFirstTashahhud]
    : state.school === "all"
      ? ["✦", "Why it matters", "These details are established through different juristic readings"]
      : ["i", "Teacher’s note", school.sittingDetail];

  return [movement, second];
}

function renderMap() {
  elements.positionMap.innerHTML = positions.map((position, index) => `
    <button class="map-item${index === state.index ? " is-active" : ""}" type="button" data-index="${index}" aria-current="${index === state.index ? "step" : "false"}">
      <span class="map-item-number">${position.number}</span>
      <span class="map-item-name">${position.short}</span>
      <span class="map-item-type">${position.kicker}</span>
    </button>
  `).join("");
}

function renderSchoolPanel() {
  const school = currentSchool();
  elements.schoolName.textContent = school.label;
  elements.schoolSummary.textContent = school.summary;
  elements.schoolCurrentMark.textContent = school.mark;
  elements.schoolNote.textContent = school.note;

  $$(".school-tab").forEach((tab) => {
    const active = tab.dataset.school === state.school;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
  });

  elements.detailList.innerHTML = detailRows(currentPosition(), school).map(([icon, title, value]) => `
    <div class="detail-row">
      <span class="detail-icon" aria-hidden="true">${icon}</span>
      <div>
        <strong>${title}</strong>
        <small>${value}</small>
      </div>
    </div>
  `).join("");
}

function renderPosition(animate = true) {
  const position = currentPosition();
  const school = currentSchool();

  if (animate) {
    elements.figureArt.classList.remove("pose-enter");
    void elements.figureArt.offsetWidth;
  }

  elements.figureArt.innerHTML = figureMarkup(position, school);
  if (animate) requestAnimationFrame(() => elements.figureArt.classList.add("pose-enter"));

  elements.figureSvg.setAttribute("aria-label", `Illustration showing ${position.title}`);
  elements.stepCount.textContent = `${position.number} / ${String(positions.length).padStart(2, "0")}`;
  elements.poseChipText.textContent = position.chip;
  elements.tagNumber.textContent = position.number;
  elements.stageLessonTitle.textContent = position.title;
  elements.stageLessonSub.textContent = `${position.short} · ${position.kicker}`;
  elements.motionLabelText.textContent = position.motion;
  elements.captionNumber.textContent = position.number;
  elements.captionKicker.textContent = position.short;
  elements.poseTitle.textContent = position.title;
  elements.poseDescription.textContent = schoolDescription(position, school);
  elements.phraseArabic.textContent = position.phraseArabic;
  elements.phraseTransliteration.textContent = position.phraseTransliteration;
  elements.phraseMeaning.textContent = position.phraseMeaning;
  elements.cueText.textContent = `“${position.cue}”`;
  elements.progressFill.style.width = `${((state.index + 1) / positions.length) * 100}%`;
  elements.studioStatus.textContent = state.playing ? "Auto-moving" : "Guided mode";
  elements.previousButton.disabled = state.index === 0;
  elements.nextButton.disabled = state.index === positions.length - 1;

  $$(".map-item").forEach((item, index) => {
    const active = index === state.index;
    item.classList.toggle("is-active", active);
    item.setAttribute("aria-current", active ? "step" : "false");
  });

  renderSchoolPanel();
}

function renderPlayState() {
  elements.playButton.classList.toggle("is-playing", state.playing);
  elements.playButton.setAttribute("aria-pressed", String(state.playing));
  elements.playButtonText.textContent = state.playing ? "Pause sequence" : "Play positions";
  elements.playButton.querySelector(".control-play-icon").textContent = state.playing ? "Ⅱ" : "▶";
  elements.studioStatus.textContent = state.playing ? "Auto-moving" : "Guided mode";
}

function render() {
  renderPosition(true);
  renderPlayState();
}

function setIndex(nextIndex, options = {}) {
  const { wrap = false, scroll = false } = options;
  let next = nextIndex;
  if (wrap) {
    next = (next + positions.length) % positions.length;
  } else {
    next = Math.max(0, Math.min(positions.length - 1, next));
  }

  state.index = next;
  render();

  if (scroll) {
    const item = $(`.map-item[data-index="${state.index}"]`);
    item?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "nearest" });
  }
}

function stopPlaying() {
  state.playing = false;
  if (state.timer) {
    window.clearInterval(state.timer);
    state.timer = null;
  }
  renderPlayState();
}

function startPlaying() {
  state.playing = true;
  if (state.timer) window.clearInterval(state.timer);
  state.timer = window.setInterval(() => {
    if (state.index >= positions.length - 1) {
      state.index = 0;
    } else {
      state.index += 1;
    }
    render();
  }, 2600);
  renderPlayState();
}

function togglePlaying() {
  if (state.playing) stopPlaying();
  else startPlaying();
}

function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("is-visible");
  window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(() => elements.toast.classList.remove("is-visible"), 2800);
}

function speakCue() {
  const position = currentPosition();
  const school = currentSchool();
  const schoolLine = state.school === "all" ? "" : ` ${school.shortLabel} note: ${school.hands}.`;
  const message = `${position.phraseTransliteration}. ${position.description}${schoolLine}`;

  if (!("speechSynthesis" in window)) {
    showToast("Voice playback is not available in this browser.");
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(message);
  utterance.rate = 0.88;
  utterance.pitch = 1.02;
  utterance.volume = 0.9;
  window.speechSynthesis.speak(utterance);
  showToast("Playing a gentle coach cue");
}

function bindEvents() {
  elements.previousButton.addEventListener("click", () => setIndex(state.index - 1, { scroll: true }));
  elements.nextButton.addEventListener("click", () => setIndex(state.index + 1, { scroll: true }));
  elements.playButton.addEventListener("click", togglePlaying);
  $("#heroPlay").addEventListener("click", () => {
    document.querySelector("#lesson")?.scrollIntoView({ behavior: "smooth", block: "start" });
    if (!state.playing) startPlaying();
  });
  $("#cueButton").addEventListener("click", speakCue);
  $("#resetButton").addEventListener("click", () => {
    stopPlaying();
    setIndex(0, { scroll: true });
    showToast("Back to the opening frame");
  });

  $$(".school-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      state.school = tab.dataset.school;
      render();
      showToast(`${schools[state.school].label} selected`);
    });
  });

  elements.positionMap.addEventListener("click", (event) => {
    const item = event.target.closest("[data-index]");
    if (!item) return;
    stopPlaying();
    setIndex(Number(item.dataset.index));
  });

  elements.motionToggle.addEventListener("change", () => {
    elements.studioCard.classList.toggle("motion-off", !elements.motionToggle.checked);
  });

  document.addEventListener("keydown", (event) => {
    const tag = document.activeElement?.tagName?.toLowerCase();
    if (["input", "textarea", "select"].includes(tag)) return;

    if (event.key === "ArrowRight") {
      event.preventDefault();
      setIndex(state.index + 1, { scroll: true });
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setIndex(state.index - 1, { scroll: true });
    }
    if (event.key === "Home") {
      event.preventDefault();
      setIndex(0, { scroll: true });
    }
    if (event.key === "End") {
      event.preventDefault();
      setIndex(positions.length - 1, { scroll: true });
    }
    if (event.key === " ") {
      event.preventDefault();
      togglePlaying();
    }
  });
}

renderMap();
bindEvents();
renderPosition(false);
renderPlayState();
