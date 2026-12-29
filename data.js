export const SCHOOLS = {
  all: {
    id: "all",
    name: "Compare All 4 Schools",
    short: "Compare",
    arabicMark: "◎",
    badge: "Comparative View",
    summary: "Shared pillars shown cleanly; tap any school to see its exact hand, descent, sitting, and salām postures live on the 3D figure.",
    qiyamPose: "qiyam_low",
    rafBeforeRuku: false,
    rafAfterRuku: false,
    rafAfterTashahhud: false,
    nuzulMode: "knees",
    jalsatIstirahah: false,
    firstSittingPose: "jalsa_iftirash",
    finalSittingPose: "tashahhud_tawarruk",
    fingerMode: "static",
    salamMode: "two",
    comparisonSummary: {
      hands: "Below navel (Ḥanafī/Ḥanbalī) · Above navel (Shāfiʿī) · At sides (Mālikī)",
      raf: "Opening only (Ḥanafī/Mālikī) · + Rukūʿ & Qawmah (Ḥanbalī) · + After 1st Tashahhud (Shāfiʿī)",
      nuzul: "Knees first (Ḥanafī, Shāfiʿī, Ḥanbalī) · Hands first (Mālikī)",
      sitting: "Iftirāsh always (Ḥanafī) · Tawarruk always (Mālikī) · Iftirāsh then Tawarruk (Shāfiʿī/Ḥanbalī)",
      finger: "Raise & lower (Ḥanafī) · Gentle side sway (Mālikī) · Raise & hold (Shāfiʿī) · Point at Allah (Ḥanbalī)",
      salam: "Two salāms: right then left (Jumhūr) · One salām front-right (Mālikī)"
    },
    note: "Differences among the four Sunni schools are authentic, principled transmissions from the Sunnah. Keep respect and follow a trusted teacher."
  },
  hanafi: {
    id: "hanafi",
    name: "Ḥanafī School",
    short: "Ḥanafī",
    arabicMark: "ح",
    badge: "Abū Ḥanīfah",
    summary: "Qabḍ below the navel; opening takbīr lift only; knees-first descent; iftirāsh in every sitting; two salāms.",
    qiyamPose: "qiyam_low",
    rafBeforeRuku: false,
    rafAfterRuku: false,
    rafAfterTashahhud: false,
    nuzulMode: "knees",
    jalsatIstirahah: false,
    firstSittingPose: "tashahhud_iftirash",
    finalSittingPose: "tashahhud_iftirash",
    fingerMode: "hanafi",
    salamMode: "two",
    comparisonSummary: {
      hands: "Right hand placed over left wrist below the navel (men); ring/grip on wrist",
      raf: "Raised at opening takbīr only (plus Witr Qunūt & ʿĪd takbīrs)",
      nuzul: "Knees descend to the mat before the palms",
      sitting: "Iftirāsh in both first and final sittings (left foot flat underneath, right upright)",
      finger: "Right index finger raised at 'lā ilāha' and lowered at 'illallāh'",
      salam: "Two salāms: turning right, then turning left"
    },
    note: "Concise Ḥanafī teaching summary. Quietly reciting the opening duʿāʾ (Subḥānaka Allāhumma…), Taʿawwudh, Bismillāh, and quiet Āmīn."
  },
  maliki: {
    id: "maliki",
    name: "Mālikī School",
    short: "Mālikī",
    arabicMark: "م",
    badge: "Mālik ibn Anas",
    summary: "Sadl (arms at sides) in obligatory prayer; opening lift only; hands-first descent; tawarruk in sittings; single salām.",
    qiyamPose: "qiyam_sadl",
    rafBeforeRuku: false,
    rafAfterRuku: false,
    rafAfterTashahhud: false,
    nuzulMode: "hands",
    jalsatIstirahah: false,
    firstSittingPose: "tashahhud_tawarruk",
    finalSittingPose: "tashahhud_tawarruk",
    fingerMode: "maliki",
    salamMode: "one",
    comparisonSummary: {
      hands: "Arms relaxed at the sides (sadl) is the well-known position in farḍ prayer (qabḍ also taught)",
      raf: "Raised at the opening takbīr only (well-known position)",
      nuzul: "Hands reach toward the mat before the knees",
      sitting: "Tawarruk in every sitting (hip seated on mat, left foot tucked beneath right leg)",
      finger: "Right index finger moved gently side to side throughout tashahhud",
      salam: "One salām to the front turning slightly right (for imām and praying alone)"
    },
    note: "Mālikī jurists transmit both sadl and qabḍ; no opening istiftāḥ duʿāʾ or audible Bismillāh is recited before Al-Fātiḥah in farḍ prayers."
  },
  shafii: {
    id: "shafii",
    name: "Shāfiʿī School",
    short: "Shāfiʿī",
    arabicMark: "ش",
    badge: "Muḥammad ibn Idrīs",
    summary: "Qabḍ above the navel below chest; 4 places of rafʿ al-yadayn; iftirāsh then tawarruk; jalsat al-istirāḥah; two salāms.",
    qiyamPose: "qiyam_high",
    rafBeforeRuku: true,
    rafAfterRuku: true,
    rafAfterTashahhud: true,
    nuzulMode: "knees",
    jalsatIstirahah: true,
    firstSittingPose: "tashahhud_iftirash",
    finalSittingPose: "tashahhud_tawarruk",
    fingerMode: "shafii",
    salamMode: "two",
    comparisonSummary: {
      hands: "Right hand over left wrist above the navel and below the chest",
      raf: "Raised at 4 points: opening, before rukūʿ, rising from rukūʿ, rising after 1st tashahhud",
      nuzul: "Knees descend to the mat before the palms",
      sitting: "Iftirāsh in earlier sittings (plus brief jalsat al-istirāḥah); tawarruk in final sitting",
      finger: "Right index finger raised at 'illallāh' and kept raised until the end",
      salam: "Two salāms: right (essential) then left (sunnah)"
    },
    note: "Common Shāfiʿī teaching summary: Bismillāh is recited aloud in loud prayers as a verse of Al-Fātiḥah, and Āmīn is said aloud."
  },
  hanbali: {
    id: "hanbali",
    name: "Ḥanbalī School",
    short: "Ḥanbalī",
    arabicMark: "ح",
    badge: "Aḥmad ibn Ḥanbal",
    summary: "Qabḍ below the navel; rafʿ at opening, before/after rukūʿ; iftirāsh then tawarruk in 3/4-rakʿah prayers; two salāms.",
    qiyamPose: "qiyam_low",
    rafBeforeRuku: true,
    rafAfterRuku: true,
    rafAfterTashahhud: false,
    nuzulMode: "knees",
    jalsatIstirahah: false,
    firstSittingPose: "tashahhud_iftirash",
    finalSittingPose: "tashahhud_tawarruk",
    fingerMode: "hanbali",
    salamMode: "two",
    comparisonSummary: {
      hands: "Right hand over left wrist below the navel (higher placement also reported)",
      raf: "Raised at opening takbīr, before rukūʿ, and when rising from rukūʿ",
      nuzul: "Knees descend to the mat before the palms",
      sitting: "Iftirāsh in first sitting; tawarruk in the final sitting of prayers with two tashahhuds",
      finger: "Right index finger pointed each time Allah is mentioned",
      salam: "Two salāms: turning right, then turning left"
    },
    note: "Concise Ḥanbalī summary: Subḥānaka Allāhumma is said quietly; Bismillāh quietly; Āmīn aloud in loud prayers."
  }
};

export const PRAYER_STEPS = [
  {
    id: "niyyah",
    num: "01",
    short: "Qiyām & Niyyah",
    kicker: "Preparation · Standing",
    title: "Stand facing the Qiblah",
    summary: "Stand upright with calm composure, feet comfortably apart (shoulder width or slightly narrower), and rest your gaze softly toward the place of prostration.",
    arabic: "اِسْتَقْبِلِ الْقِبْلَةَ",
    translit: "Istiqbāl al-Qiblah & Niyyah",
    meaning: "Face the Qiblah & intend the prayer in the heart",
    defaultCam: "threeQuarter",
    essentials: [
      "Body upright without stiffness; weight balanced evenly on both feet.",
      "Gaze lowered toward the spot where the forehead will touch in sujūd.",
      "Intention (niyyah) is settled silently in the heart for Allah."
    ],
    mistakeLabel: null,
    dhikrCount: "Quietly",
    differsAcrossSchools: false,
    teacherCue: "Pause in stillness before raising the hands so the heart arrives before the body moves.",
    schoolRow: (s) => ({
      label: "Intention & Standing",
      text: s.id === "shafii"
        ? "Intention is in the heart; many Shāfiʿī scholars encourage softly whispering it to aid focus."
        : s.id === "hanafi"
          ? "Intention is in the heart; later Ḥanafī manuals also allow quietly articulating it to gather focus."
          : "Intention is strictly in the heart; stand calmly facing the Qiblah."
    })
  },
  {
    id: "takbir",
    num: "02",
    short: "Takbīrat al-Iḥrām",
    kicker: "Opening · Entering Prayer",
    title: "Raise hands with Allāhu Akbar",
    summary: "All four schools agree: raise both open hands gently to earlobe or shoulder height with palms facing the Qiblah and fingers naturally relaxed as you say Allāhu akbar.",
    arabic: "اللَّهُ أَكْبَرُ",
    translit: "Allāhu akbar",
    meaning: "Allah is the Greatest",
    defaultCam: "threeQuarter",
    essentials: [
      "Palms open and facing forward toward the Qiblah.",
      "Hands raised calmly to shoulder or earlobe level without jerking.",
      "Saying Allāhu akbar enters the sacred state of prayer (iḥrām)."
    ],
    mistakeLabel: null,
    dhikrCount: "×1",
    differsAcrossSchools: false,
    teacherCue: "All four schools unite here: lifting the hands symbolizes leaving worldly distractions behind.",
    schoolRow: () => ({
      label: "Opening Rafʿ al-Yadayn",
      text: "Unanimous across all four Sunni schools (thumbs near earlobes or fingers level with shoulders/ears)."
    })
  },
  {
    id: "qiyam",
    num: "03",
    short: "Qiyām · Recitation",
    kicker: "Standing · Al-Fātiḥah",
    title: "Place hands & recite Al-Fātiḥah",
    summary: "Stand settled while reciting Al-Fātiḥah and a sūrah. Notice how the model updates hand posture live for each school: below the navel, above the navel, or relaxed at the sides.",
    arabic: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
    translit: "Al-ḥamdu lillāhi rabbil-ʿālamīn",
    meaning: "All praise is for Allah, Lord of all worlds",
    defaultCam: "hands",
    essentials: [
      "Right hand rests over the left wrist/forearm (qabḍ) or arms hang calmly (Mālikī sadl).",
      "Shoulders remain relaxed, chest upright, gaze fixed at the place of prostration.",
      "Recite Al-Fātiḥah calmly and deliberately, pausing at each verse."
    ],
    mistakeLabel: null,
    dhikrCount: "Recite",
    differsAcrossSchools: true,
    teacherCue: "Switch the school tabs right now so students can watch the hands glide between below-navel, above-navel, and sadl.",
    schoolRow: (s) => ({
      label: "Hand Placement (Qiyām)",
      text: s.comparisonSummary.hands
    })
  },
  {
    id: "ruku",
    num: "04",
    short: "Rukūʿ · Bowing",
    kicker: "Bowing · Glorification",
    title: "Bow with a level back",
    summary: "Say Allāhu akbar as you hinge from the hips. Keep the back flat and horizontal, grasp the knees firmly with open fingers, and keep the head level with the spine.",
    arabic: "سُبْحَانَ رَبِّيَ الْعَظِيمِ",
    translit: "Subḥāna rabbiyal-ʿaẓīm",
    meaning: "Glory be to my Lord, the Most Great",
    defaultCam: "side",
    essentials: [
      "Back straight and parallel to the floor — steady enough to hold a cup of water.",
      "Head aligned naturally with the spine (neither drooping down nor craning up).",
      "Legs straight and feet planted; palms firmly grasping the knees."
    ],
    mistakeLabel: "Mistake: Rounded back & drooping head",
    mistakeSummary: "Avoid hunching the upper back or dropping the head below the spine line; hinge cleanly from the hips with knees straight.",
    mistakeFix: "Hinge at the hips until the spine is flat and horizontal, head level with the back, legs straight.",
    dhikrCount: "×3",
    differsAcrossSchools: true,
    teacherCue: "Switch to Side Profile and toggle 'Common Mistake' to show students the difference between a rounded hunch and a straight horizontal back.",
    schoolRow: (s) => ({
      label: "Rafʿ Before Rukūʿ",
      text: s.rafBeforeRuku
        ? "Sunnah to raise both hands to shoulder/ear level with the takbīr just before bowing."
        : "No extra hand lift before bowing; move smoothly from Qiyām straight into Rukūʿ."
    })
  },
  {
    id: "qawmah",
    num: "05",
    short: "Qawmah · Rising",
    kicker: "Iʿtidāl · Upright Pause",
    title: "Rise fully & pause upright",
    summary: "Rise cleanly until every vertebra returns upright as you say Samiʿa Allāhu liman ḥamidah, then pause in stillness (ṭumaʾnīnah) saying Rabbanā wa lakal-ḥamd.",
    arabic: "سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ · رَبَّنَا وَلَكَ الْحَمْدُ",
    translit: "Samiʿa Allāhu liman ḥamidah · Rabbanā wa lakal-ḥamd",
    meaning: "Allah hears whoever praises Him · Our Lord, to You belongs all praise",
    defaultCam: "threeQuarter",
    essentials: [
      "Return completely upright — never rush straight from rukūʿ into sujūd.",
      "Pause briefly in full stillness until every joint settles.",
      "Shāfiʿī & Ḥanbalī raise both hands while rising; Ḥanafī & Mālikī keep hands lowered."
    ],
    mistakeLabel: "Mistake: Rushing forward without standing straight",
    mistakeSummary: "Stopping halfway up and dropping immediately into sujūd violates ṭumaʾnīnah (calmness in every pillar).",
    mistakeFix: "Stand completely upright and pause in stillness until every joint settles before descending.",
    dhikrCount: "×1",
    differsAcrossSchools: true,
    teacherCue: "Remind students: Qawmah is an independent pillar of prayer — pause so every bone settles before going down.",
    schoolRow: (s) => ({
      label: "Rafʿ Rising from Rukūʿ",
      text: s.rafAfterRuku
        ? "Raise both hands while rising with 'Samiʿa Allāhu liman ḥamidah', then relax arms down."
        : "Rise smoothly with arms returning naturally to the sides without raising hands."
    })
  },
  {
    id: "sujud1",
    num: "06",
    short: "Sujūd · Prostration",
    kicker: "First Prostration · 7 Limbs",
    title: "Prostrate on seven limbs",
    summary: "Descend smoothly with Allāhu akbar. Ground the forehead and nose firmly, palms flat beside the head/shoulders with fingers together pointing Qiblah, elbows lifted clear, knees down, and toes bent forward.",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    translit: "Subḥāna rabbiyal-aʿlā",
    meaning: "Glory be to my Lord, the Most High",
    defaultCam: "side",
    essentials: [
      "7 contact points: forehead+nose, 2 palms, 2 knees, and toes of both feet.",
      "Elbows & forearms lifted cleanly off the floor — arms kept clear of sides.",
      "Toes bent forward toward the Qiblah (heels upright, not floating off the mat)."
    ],
    mistakeLabel: "Mistake: Forearms resting flat & toes lifted",
    mistakeSummary: "Do not rest forearms/elbows flat on the floor (explicitly forbidden in Hadith) or let the toes lift off the mat.",
    mistakeFix: "Lift elbows cleanly off the mat, keep upper arms clear of sides, and brace all toes toward Qiblah.",
    dhikrCount: "×3",
    differsAcrossSchools: true,
    teacherCue: "Watch the transition in Slow-Mo (0.5×): Jumhūr brings knees down first, whereas Mālikī reaches hands down first!",
    schoolRow: (s) => ({
      label: "Descent (Nuzūl) & Elbows",
      text: s.nuzulMode === "hands"
        ? "Mālikī well-known view: hands touch down before the knees; all schools keep elbows lifted off the floor."
        : "Knees descend to the mat before the palms; keep elbows lifted clear of the floor and thighs."
    })
  },
  {
    id: "jalsa",
    num: "07",
    short: "Jalsah · Between",
    kicker: "Sitting Between Prostrations",
    title: "Sit calmly in Iftirāsh",
    summary: "Rise saying Allāhu akbar and sit upright with composure. Rest hands naturally on the thighs near the knees, sit on the flat left foot with the right foot upright (or sit on both upright heels in Sunnah Iqʿāʾ), and ask for forgiveness.",
    arabic: "رَبِّ اغْفِرْ لِي",
    translit: "Rabbighfir lī",
    meaning: "My Lord, forgive me",
    defaultCam: "rear",
    essentials: [
      "Spine upright and composed; hands rest flat on the thighs/knees facing Qiblah.",
      "Iftirāsh (majority sunnah): left foot laid flat beneath seat, right foot upright with toes braced to Qiblah.",
      "Iqʿāʾ · إقعاء (Sunnah reported in Ṣaḥīḥ Muslim from Ibn ʿAbbās): sit evenly atop both vertical heels between prostrations."
    ],
    mistakeLabel: "Mistake: Slouching or bouncing immediately back down",
    mistakeSummary: "Do not lift your head halfway and drop straight into the second prostration; sit fully upright first.",
    mistakeFix: "Settle completely upright with hands flat on thighs/knees and pause calmly before the second sajdah.",
    dhikrCount: "×1–3",
    differsAcrossSchools: true,
    teacherCue: "Switch to 'Feet Focus' and toggle between Iftirāsh, Tawarruk, and Iqʿāʾ (إقعاء) right below the 3D stage so students see the heel & toe positions clearly!",
    schoolRow: (s) => ({
      label: "Sitting Posture",
      text: s.id === "maliki"
        ? "Mālikī scholars commonly teach tawarruk in sittings; the rest of the schools teach iftirāsh here."
        : "Iftirāsh: sit comfortably on the flat left foot while keeping the right foot upright."
    })
  },
  {
    id: "sujud2",
    num: "08",
    short: "Second Sujūd",
    kicker: "Completing the Pair",
    title: "Return calmly to second sujūd",
    summary: "Prostrate a second time just like the first: forehead and nose settled, palms flat beside ears/shoulders, elbows lifted, knees grounded, and toes bent toward the Qiblah.",
    arabic: "سُبْحَانَ رَبِّيَ الْأَعْلَى",
    translit: "Subḥāna rabbiyal-aʿlā",
    meaning: "Glory be to my Lord, the Most High",
    defaultCam: "side",
    essentials: [
      "Two complete prostrations form each rakʿah.",
      "Maintain stillness (ṭumaʾnīnah) before rising for the next rakʿah or sitting.",
      "Shāfiʿī note: brief pause sitting (jalsat al-istirāḥah) before standing for rakʿah 2 or 4."
    ],
    mistakeLabel: null,
    dhikrCount: "×3",
    differsAcrossSchools: true,
    teacherCue: "Use this moment to mention Jalsat al-Istirāḥah: in Shāfiʿī fiqh you pause briefly sitting before pushing up to the next rakʿah.",
    schoolRow: (s) => ({
      label: "Rising After 2nd Sujūd (Rakʿah 1 / 3)",
      text: s.jalsatIstirahah
        ? "Shāfiʿī sunnah: sit briefly (jalsat al-istirāḥah) before rising to stand for the next rakʿah."
        : "Rise straight up from the second prostration to stand (or sit if this is rakʿah 2 or the final rakʿah)."
    })
  },
  {
    id: "tashahhud1",
    num: "09",
    short: "First Tashahhud",
    kicker: "After 2 Rakʿahs · Testimony",
    title: "Sit & point in First Tashahhud",
    summary: "In 3- or 4-rakʿah prayers, sit after the second rakʿah to recite At-Taḥiyyāt. Left hand rests open on the left knee; the right hand curls into the Sunnah ring/53 shape with the index finger pointing.",
    arabic: "التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ",
    translit: "At-taḥiyyātu lillāhi waṣ-ṣalawātu waṭ-ṭayyibāt",
    meaning: "All greetings, prayers, and pure praises belong to Allah",
    defaultCam: "hands",
    essentials: [
      "Left palm rests flat on the left thigh/knee.",
      "Right thumb, middle, ring & pinky curl while the right index finger points cleanly.",
      "Iftirāsh in Ḥanafī, Shāfiʿī, and Ḥanbalī; Tawarruk in Mālikī."
    ],
    mistakeLabel: null,
    dhikrCount: "Recite",
    differsAcrossSchools: true,
    teacherCue: "Zoom to 'Hands Focus' and toggle each school to show the 4 distinct right-index-finger traditions, plus Shāfiʿī rafʿ al-yadayn when standing up afterward!",
    schoolRow: (s) => ({
      label: "Finger & Rising After 1st Tashahhud",
      text: `${s.comparisonSummary.finger}. ${s.rafAfterTashahhud ? "Shāfiʿī raises hands upon standing for rakʿah 3." : "No extra hand lift upon standing for rakʿah 3."}`
    })
  },
  {
    id: "tashahhud2",
    num: "10",
    short: "Final Tashahhud",
    kicker: "Final Sitting · Ṣalāh & Duʿāʾ",
    title: "Tawarruk & final testimony",
    summary: "In the final sitting, recite At-Taḥiyyāt, the Ibrāhīmic blessings (Ṣalāh ʿalan-Nabiyy ﷺ), and personal supplications. Switch to 'Rear / Feet' to compare Iftirāsh vs Tawarruk live!",
    arabic: "أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ",
    translit: "Ash-hadu an lā ilāha illallāh · wa ash-hadu anna Muḥammadan ʿabduhu wa rasūluh",
    meaning: "I bear witness there is no deity worthy of worship except Allah, and Muhammad is His servant and messenger",
    defaultCam: "rear",
    essentials: [
      "Tawarruk (Shāfiʿī, Ḥanbalī, Mālikī): seat rests directly on the mat; left foot tucked forward under the right shin.",
      "Iftirāsh (Ḥanafī men): remain seated on the flat left foot in every sitting.",
      "Recite At-Taḥiyyāt, Ṣalāh Ibrāhīmiyyah, and seek refuge from four trials before Salām."
    ],
    mistakeLabel: null,
    dhikrCount: "Recite",
    differsAcrossSchools: true,
    teacherCue: "Click 'Rear / Feet' and switch between Ḥanafī and Shāfiʿī/Mālikī/Ḥanbalī — students immediately see the left foot slide out into Tawarruk!",
    schoolRow: (s) => ({
      label: "Final Sitting Foot Posture",
      text: s.comparisonSummary.sitting
    })
  },
  {
    id: "salam",
    num: "11",
    short: "Taslīm · Closing",
    kicker: "Closing Greeting of Peace",
    title: "Turn with As-Salāmu ʿAlaykum",
    summary: "Conclude the prayer by turning the head calmly to the right saying As-salāmu ʿalaykum wa raḥmatullāh, and then to the left (or a single salām slightly right in the Mālikī school).",
    arabic: "السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ",
    translit: "As-salāmu ʿalaykum wa raḥmatullāh",
    meaning: "Peace and the mercy of Allah be upon you",
    defaultCam: "front",
    essentials: [
      "Turn the head smoothly without twisting the shoulders/chest away from the Qiblah.",
      "Intend greeting the angels and fellow worshippers on each side.",
      "Jumhūr (Ḥanafī, Shāfiʿī, Ḥanbalī): two salāms. Mālikī: one salām slightly right."
    ],
    mistakeLabel: null,
    dhikrCount: "Right · Left",
    differsAcrossSchools: true,
    teacherCue: "Switch between Mālikī and the other schools here to illustrate the single front-right salām vs two full salāms.",
    schoolRow: (s) => ({
      label: "One Salām or Two",
      text: s.comparisonSummary.salam
    })
  }
];

export const FULL_COMPARISON_ROWS = [
  {
    topic: "Hands While Standing (Qiyām)",
    hanafi: "Below the navel (right over left wrist)",
    maliki: "At the sides (sadl) in farḍ; qabḍ also transmitted",
    shafii: "Above the navel, below the chest",
    hanbali: "Below the navel (higher placement also reported)"
  },
  {
    topic: "Raising Hands (Rafʿ al-Yadayn)",
    hanafi: "Opening takbīr only",
    maliki: "Opening takbīr only (well-known)",
    shafii: "Opening, before rukūʿ, rising from rukūʿ, after 1st tashahhud",
    hanbali: "Opening, before rukūʿ, and rising from rukūʿ"
  },
  {
    topic: "Opening Duʿāʾ & Bismillāh",
    hanafi: "Subḥānaka quietly; Bismillāh & Āmīn quietly",
    maliki: "No opening duʿāʾ or Bismillāh in farḍ; Āmīn quietly",
    shafii: "Wajjahtu quietly; Bismillāh & Āmīn aloud in loud prayers",
    hanbali: "Subḥānaka & Bismillāh quietly; Āmīn aloud in loud prayers"
  },
  {
    topic: "Going Down to Sujūd (Nuzūl)",
    hanafi: "Knees touch mat before hands",
    maliki: "Hands reach mat before knees (well-known)",
    shafii: "Knees touch mat before hands",
    hanbali: "Knees touch mat before hands"
  },
  {
    topic: "Jalsat al-Istirāḥah (Brief Rest Sitting)",
    hanafi: "Not done; rise directly",
    maliki: "Not done; rise directly",
    shafii: "Recommended sunnah before standing for rakʿah 2 & 4",
    hanbali: "Well-known view is not to do it (also reported)"
  },
  {
    topic: "Sitting Posture (Iftirāsh vs Tawarruk)",
    hanafi: "Iftirāsh in every sitting (men)",
    maliki: "Tawarruk in every sitting",
    shafii: "Iftirāsh first; Tawarruk in final sitting",
    hanbali: "Iftirāsh first; Tawarruk in final sitting of 3/4-rakʿah prayers"
  },
  {
    topic: "Sunnah Iqʿāʾ · إقعاء (Between Sajdahs)",
    hanafi: "Not preferred; iftirāsh preferred between sajdahs",
    maliki: "Not done; tawarruk preferred",
    shafii: "Permissible Sunnah at times between prostrations (both heels upright)",
    hanbali: "Disliked/uncommon compared to iftirāsh (permitted by Ibn ʿAbbās report)"
  },
  {
    topic: "Index Finger in Tashahhud",
    hanafi: "Raise at 'lā ilāha', lower at 'illallāh'",
    maliki: "Move gently side to side throughout",
    shafii: "Raise at 'illallāh' and hold raised",
    hanbali: "Point each time Allah is mentioned"
  },
  {
    topic: "Closing Greeting (Taslīm)",
    hanafi: "Two salāms (right, then left)",
    maliki: "One salām slightly front-right (imām & solo)",
    shafii: "Two salāms (right, then left)",
    hanbali: "Two salāms (right, then left)"
  }
];
