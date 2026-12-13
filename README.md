# Prayer Motion Lab

Prayer Motion Lab is a lightweight, static Vercel-ready lesson for learning the movement and teaching cues of salah.

## Included

- Illustrated step-by-step movement studio with 9 prayer frames.
- Previous/next controls, autoplay, keyboard navigation, a clickable position map, and a reset button.
- A browser-native “Coach cue” voice feature using `speechSynthesis` when available.
- Four Sunni school lenses: Ḥanafī, Mālikī, Shāfiʿī, and Ḥanbalī.
- School-sensitive teaching summaries for hand placement, raising the hands, sitting, and the tashahhud finger.
- Responsive layout, reduced-motion support, focus states, and no external runtime dependencies.

## Accuracy and teaching note

The school data is intentionally framed as a concise visual summary rather than a fatwa. Jurists transmit more than one report on several details, and local teachers may teach a different valid position. The app should be used alongside a trusted teacher.

The comparison wording was checked against the overview in [Islamic Portal’s Salah Practice Studio](https://www.islamicportal.com/salah/studio) and cross-checked with school-specific explanatory material from [SeekersGuidance](https://seekersguidance.org/answers/prayer-shafii-fiqh/raising-ones-hands-in-the-movements-of-the-prayer/) and [Dorar’s Islamic Fiqh](https://dorar.net/en/feqhia/76).

## Run locally

This is a static site. Open `index.html` directly, or serve the folder with any static server. Vercel can deploy it without a build command.
