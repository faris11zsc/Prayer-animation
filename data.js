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

/**
 * Common prayer mistakes ordered chronologically from opening stance to Taslīm & Khushūʿ.
 * plateSrc = complete side-by-side photorealistic Mistake-vs-Correct studio plate.
 * correctPhotoSrc = cropped photorealistic Correct reference while the Mistake plate awaits image-gen quota reset.
 */
export const COMMON_MISTAKES = [
  {
    id: "gaze",
    num: "01",
    short: "Gaze",
    stepId: "niyyah",
    stepLabel: "Step 01 · Standing & Niyyah",
    category: "standing",
    severity: "Strongly Warned",
    title: "Looking Up or Around During Prayer",
    mistakeSubtitle: "(Looking Up or Around)",
    correctSubtitle: "(Gaze Lowered to Prostration)",
    mistakeDesc: "Lifting the eyes toward the ceiling, sky, or glancing around the room breaks humility (khushūʿ) and distracts the heart.",
    correctDesc: "Keep the head gently inclined and gaze softly toward the place where your forehead will touch in sujūd.",
    evidence: "Ṣaḥīḥ al-Bukhārī 750: Severe warning against raising the eyes toward the sky during prayer.",
    plateSrc: "./assets/mistakes/mistake-01-gaze.jpg",
    correctPhotoSrc: null
  },
  {
    id: "stance",
    num: "02",
    short: "Stance",
    stepId: "niyyah",
    stepLabel: "Step 01 · Standing & Niyyah",
    category: "standing",
    severity: "Pillar",
    title: "Slouching & Uneven Stance",
    mistakeSubtitle: "(Slouching & Uneven Stance)",
    correctSubtitle: "(Upright & Balanced on Both Feet)",
    mistakeDesc: "Leaning lazily onto one hip, drooping the shoulders, or standing crookedly weakens the upright standing pillar (qiyām).",
    correctDesc: "Stand tall, symmetrical, and composed facing the Qiblah with weight balanced evenly on both parallel feet.",
    evidence: "Qurʾān 2:238 & Ṣaḥīḥ al-Bukhārī 1117: Standing upright in obedience (qiyām) is a pillar for whoever is able.",
    plateSrc: null,
    correctPhotoSrc: null
  },
  {
    id: "takbir-hands",
    num: "03",
    short: "Takbīr",
    stepId: "takbir",
    stepLabel: "Step 02 · Takbīrat al-Iḥrām",
    category: "takbir",
    severity: "Sunnah",
    title: "Low Sloppy Hands or Palms Turned Inward",
    mistakeSubtitle: "(Low Sloppy Hands / Palms Inward)",
    correctSubtitle: "(Palms Open Facing Qiblah)",
    mistakeDesc: "Barely flicking half-closed hands near the lower chest or turning palms sideways/inward misses the clarity of the opening takbīr.",
    correctDesc: "Raise both open hands calmly to shoulder or earlobe height with relaxed fingers and palms facing straight toward the Qiblah.",
    evidence: "Ṣaḥīḥ Muslim 390: Authentic descriptions of raising the hands opposite the shoulders/ears at the opening takbīr.",
    plateSrc: null,
    correctPhotoSrc: "./assets/mistakes/correct-takbir.jpg"
  },
  {
    id: "arms-folded",
    num: "04",
    short: "Qiyām Arms",
    stepId: "qiyam",
    stepLabel: "Step 03 · Standing Recitation",
    category: "takbir",
    severity: "Sunnah",
    title: "Folding Arms Tightly Across the Chest",
    mistakeSubtitle: "(Arms Folded Tightly Across Chest)",
    correctSubtitle: "(Right Hand Over Left Wrist)",
    mistakeDesc: "Crossing arms tightly high across the chest with hands tucked inside opposite elbows resembles impatient waiting rather than humble prayer.",
    correctDesc: "Place the right palm gently over the left wrist/forearm (qabḍ — or relaxed at the sides in Mālikī sadl) with relaxed shoulders.",
    evidence: "Ṣaḥīḥ al-Bukhārī 740: Placed the right hand upon the left forearm during standing prayer.",
    plateSrc: "./assets/mistakes/mistake-02-arms-folded.jpg",
    correctPhotoSrc: null
  },
  {
    id: "ruku-back",
    num: "05",
    short: "Rukūʿ Back",
    stepId: "ruku",
    stepLabel: "Step 04 · Rukūʿ Bowing",
    category: "ruku",
    severity: "Pillar",
    title: "Rounded Back & Incomplete Half Bow",
    mistakeSubtitle: "(Rounded Back & Half Bow)",
    correctSubtitle: "(Flat Level 90° Back)",
    mistakeDesc: "Hunching the upper spine downward, bending the knees, or dipping only halfway (~45°) fails the calm, level bow of Rukūʿ.",
    correctDesc: "Hinge cleanly from the hips with straight legs until the back is flat and horizontal — steady enough to rest a cup of water.",
    evidence: "Ṣaḥīḥ al-Bukhārī 757 & 793: \"Bow until you are calm in bowing\" with the back straight and level.",
    plateSrc: null,
    correctPhotoSrc: null
  },
  {
    id: "ruku-head",
    num: "06",
    short: "Rukūʿ Head",
    stepId: "ruku",
    stepLabel: "Step 04 · Rukūʿ Bowing",
    category: "ruku",
    severity: "Sunnah",
    title: "Head Raised Up & Hands Off the Knees",
    mistakeSubtitle: "(Head Raised Up / Hands Off Knees)",
    correctSubtitle: "(Head Level & Palms on Knees)",
    mistakeDesc: "Craning the neck upward to look forward or letting hands slide loosely up the thighs breaks spinal alignment and knee support.",
    correctDesc: "Keep the head neutral in line with the flat spine, eyes looking softly down, and open palms firmly grasping both knees.",
    evidence: "Ṣaḥīḥ Muslim 498: In bowing, he neither raised his head nor lowered it, keeping it level between the two.",
    plateSrc: null,
    correctPhotoSrc: null
  },
  {
    id: "qawmah-rush",
    num: "07",
    short: "Qawmah",
    stepId: "qawmah",
    stepLabel: "Step 05 · Rising (Iʿtidāl)",
    category: "ruku",
    severity: "Pillar",
    title: "Rushing Down Without Standing Straight",
    mistakeSubtitle: "(Rushing Down Without Standing Straight)",
    correctSubtitle: "(Fully Upright Calm Pause)",
    mistakeDesc: "Stopping halfway up from Rukūʿ and dropping straight into Sujūd skips the independent pillar of standing straight and stillness (ṭumaʾnīnah).",
    correctDesc: "Rise completely upright until every vertebra settles in calm stillness before descending into prostration.",
    evidence: "Ṣaḥīḥ al-Bukhārī 757: \"Then raise your head until you stand completely upright.\"",
    plateSrc: "./assets/mistakes/mistake-03-qawmah-rush.jpg",
    correctPhotoSrc: null
  },
  {
    id: "sujud-head-nose",
    num: "08",
    short: "Forehead/Nose",
    stepId: "sujud1",
    stepLabel: "Step 06 · Sujūd Prostration",
    category: "sujud",
    severity: "Pillar",
    title: "Forehead & Nose Not Firmly Grounded",
    mistakeSubtitle: "(Head & Nose Off the Mat)",
    correctSubtitle: "(Forehead & Nose Both Grounded)",
    mistakeDesc: "Hovering the nose off the mat, resting only the cap rim/hair, or rushing before the head settles fails proper contact on the seven limbs.",
    correctDesc: "Press both the forehead and the tip of the nose calmly and firmly onto the prayer mat without rushing.",
    evidence: "Ṣaḥīḥ al-Bukhārī 812: \"I was commanded to prostrate on seven bones: the forehead (pointing to his nose)...\"",
    plateSrc: "./assets/mistakes/mistake-04-sujud-head-nose.jpg",
    correctPhotoSrc: null
  },
  {
    id: "sujud-elbows",
    num: "09",
    short: "Sujūd Elbows",
    stepId: "sujud1",
    stepLabel: "Step 06 · Sujūd Prostration",
    category: "sujud",
    severity: "Explicitly Forbidden",
    title: "Elbows & Forearms Spread Flat on the Mat",
    mistakeSubtitle: "(Elbows & Forearms Flat on Mat)",
    correctSubtitle: "(Elbows Lifted Clear Off Mat)",
    mistakeDesc: "Collapsing both forearms flat along the prayer mat in Sujūd is explicitly prohibited in authentic Hadith.",
    correctDesc: "Keep palms flat beside ears/shoulders with fingers pointing Qiblah, and lift elbows & forearms cleanly off the floor and away from the sides.",
    evidence: "Ṣaḥīḥ al-Bukhārī 822: \"Be straight in prostration, and let none of you spread his forearms like a dog spreads them.\"",
    plateSrc: null,
    correctPhotoSrc: "./assets/mistakes/correct-sujud-elbows.jpg"
  },
  {
    id: "sujud-feet",
    num: "10",
    short: "Sujūd Feet",
    stepId: "sujud1",
    stepLabel: "Step 06 · Sujūd Prostration",
    category: "sujud",
    severity: "Pillar",
    title: "Feet Crossed, Lifted, or Flat in Sujūd",
    mistakeSubtitle: "(Feet Crossed / Lifted or Flat)",
    correctSubtitle: "(Heels Upright, Toes to Qiblah)",
    mistakeDesc: "Crossing ankles, lifting feet into the air off the mat, or letting toes point backward breaks the 7-bone grounding rule.",
    correctDesc: "Keep both feet parallel side-by-side, heels pointing upright, and all toes firmly bent forward pressed against the mat toward Qiblah.",
    evidence: "Ṣaḥīḥ al-Bukhārī 828: Directing the toes of both feet toward the Qiblah during prostration.",
    plateSrc: "./assets/mistakes/mistake-05-sujud-feet.jpg",
    correctPhotoSrc: null
  },
  {
    id: "jalsa-slouch",
    num: "11",
    short: "Jalsah",
    stepId: "jalsa",
    stepLabel: "Step 07 · Sitting Between Sajdahs",
    category: "sitting",
    severity: "Pillar",
    title: "Slouching or Bouncing Straight Back Down",
    mistakeSubtitle: "(Slouching & Leaning Back)",
    correctSubtitle: "(Upright Spine & Calm Pause)",
    mistakeDesc: "Rounding the back, leaning carelessly sideways, or lifting the head slightly only to drop back down skips the calm sitting pillar (jalsah).",
    correctDesc: "Sit fully upright with a poised spine, palms flat on the thighs/knees, pausing calmly to ask forgiveness (Rabbighfir lī).",
    evidence: "Ṣaḥīḥ al-Bukhārī 757: \"Then raise your head until you sit calmly upright.\"",
    plateSrc: null,
    correctPhotoSrc: "./assets/mistakes/correct-jalsa-hands.jpg"
  },
  {
    id: "tashahhud-hand",
    num: "12",
    short: "Tashahhud",
    stepId: "tashahhud1",
    stepLabel: "Step 09–10 · Tashahhud Sitting",
    category: "sitting",
    severity: "Sunnah",
    title: "Open Loose Hand & Sloppy Raised Arm",
    mistakeSubtitle: "(Open Loose Hand / Sloppy Arm)",
    correctSubtitle: "(Clean Index Finger Pointing)",
    mistakeDesc: "Hovering the right forearm awkwardly high with fingers loosely splayed open, or sliding the left palm crookedly off the thigh.",
    correctDesc: "Rest the left palm flat on the left thigh/knee; settle the right wrist neatly on the right knee with fingers curled and index finger pointing cleanly.",
    evidence: "Ṣaḥīḥ Muslim 580: Description of the left palm on thigh and right hand grip with pointing index finger in Tashahhud.",
    plateSrc: "./assets/mistakes/mistake-06-tashahhud-hand.jpg",
    correctPhotoSrc: null
  },
  {
    id: "taslim-twist",
    num: "13",
    short: "Taslīm",
    stepId: "salam",
    stepLabel: "Step 11 · Closing Greeting",
    category: "sitting",
    severity: "Adab / Fiqh",
    title: "Twisting the Whole Torso & Shoulders",
    mistakeSubtitle: "(Twisting Whole Torso & Shoulders)",
    correctSubtitle: "(Head Turns Calmly, Chest Still)",
    mistakeDesc: "Rotating the chest, shoulders, and arms sharply away from the Qiblah during Salām breaks calm seated posture and risks turning away before finishing.",
    correctDesc: "Keep the chest, shoulders, and flat lap hands squared calmly toward the Qiblah while turning only the head smoothly toward each shoulder.",
    evidence: "Ṣaḥīḥ Muslim 582: Turning the head right and left (one front-right salām in Mālikī) in closing Taslīm.",
    plateSrc: null,
    correctPhotoSrc: null
  },
  {
    id: "fidgeting",
    num: "14",
    short: "Focus",
    stepId: "qiyam",
    stepLabel: "Throughout Prayer · Khushūʿ",
    category: "standing",
    severity: "Adab",
    title: "Fidgeting, Adjusting Clothes & Checking Watch",
    mistakeSubtitle: "(Fidgeting & Checking Watch)",
    correctSubtitle: "(Stillness & Full Focus)",
    mistakeDesc: "Repeatedly adjusting sleeves/cap, scratching needlessly, cracking fingers, or glancing at a watch erodes stillness and focus.",
    correctDesc: "Enter prayer unhurriedly and maintain calm stillness (khushūʿ) with eyes, hands, and heart anchored until Taslīm.",
    evidence: "Qurʾān 23:2: \"Those who are humble and serene in their prayer.\"",
    plateSrc: null,
    correctPhotoSrc: null
  }
];
