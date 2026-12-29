# Salah 3D Studio

Interactive 3D prayer & jurisprudence teaching lab built with Three.js and real-time analytical inverse kinematics for demonstrating salah positions, fluid transitions, common posture mistakes, and the four Sunni madhhabs live to students.

## Features

- **Realistic 3D Articulated Figure (`figure.glb`)**: Full humanoid rig in modest white kameez, shalwar, kufi cap, and indoor prayer socks, driven by smooth quaternion interpolation and biomechanical transition waypoints (including *jalsat al-istirāḥah* for Shāfiʿī).
- **Sunlit Islamic Sanctuary Stage**: Procedural travertine tiled floor, woven emerald-and-gold prayer mat with bump-mapped weave and fringes, inlaid brass compass ring, Qiblah Mihrab wall with mashrabiya lattice windows (auto-fading for unobstructed 360° orbit), and PMREM studio lighting with **Daylight** and **Lantern** lighting moods (`T`).
- **3D Biomechanical Guides (`G`)**: Grounded 7-limb contact rings in Sujūd, foot placement markers in sitting postures, horizontal spine level bar in Rukūʿ, vertical plumb line in Qawmah, and cached SVG leader callouts.
- **11-Step Complete Prayer Walkthrough**: From Niyyah and Takbīrat al-Iḥrām through Qiyām, Rukūʿ, Qawmah, Sujūd, Jalsah, First & Final Tashahhud, and Taslīm — completely silent (no browser speech/audio).
- **Live Four-Madhhab Simulation (Ḥanafī, Mālikī, Shāfiʿī, Ḥanbalī)**:
  - **Qiyām**: Below navel (`Ḥanafī` / `Ḥanbalī`), above navel below chest (`Shāfiʿī`), or *sadl* at sides (`Mālikī`).
  - **Rafʿ al-Yadayn**: Opening only (`Ḥanafī` / `Mālikī`), before/after Rukūʿ (`Ḥanbalī`), plus rising after first Tashahhud (`Shāfiʿī`).
  - **Descent to Sujūd (*Nuzūl*)**: Knees-first (`Ḥanafī`, `Shāfiʿī`, `Ḥanbalī`) vs hands-first (`Mālikī`).
  - **Sitting (*Iftirāsh*, *Tawarruk*, *Iqʿāʾ*)** & **Tashahhud Index Finger**: Animated live per school.
  - **Taslīm**: Two salāms (`Ḥanafī`, `Shāfiʿī`, `Ḥanbalī`) vs single front-right salām (`Mālikī`).
- **Bilingual English / Arabic (RTL)**: English is the default; a top-right `عربي` / `English` toggle switches the entire studio, 4-school matrix, HD plate captions, 3D callout pins, and Common Mistakes gallery instantaneously into mirrored Arabic RTL (`?lang=ar`).
- **Ordered Common Mistakes Gallery (`M`)**: Always-visible `Common Mistakes` buttons (top bar + stage header) open a dedicated Mistake-vs-Correct comparison gallery ordered chronologically from Step 01 → Taslīm & Khushūʿ, featuring photorealistic studio comparison plates (Slide View + click-to-zoom + All-in-Order Grid View + Sahih Hadith/Qurʾān basis + one-click `"View Step in 3D"` jump).
- **Classroom Teaching Tools**:
  - Single-row transport bar with `Seq 01–11`, `Loop Step`, and `1-Rakʿah` playback modes (`L`) + `0.5× / 1× / 1.5×` speed.
  - All 7 Studio HD anatomical close-up plates (`V`) with click-to-zoom and arrow navigation.
  - Interactive 4-School comparison matrix (highlights active school; click column header to switch live).
  - Direct lesson share links (`?step=...&school=...&cam=...&foot=...&theme=...&mistakes=1`), HD PNG snapshots, `localStorage` preferences, Present/Fullscreen mode (`F`), and keyboard shortcuts modal (`?`).

## Credits & References

- 3D human character rig & mesh derived from Microsoft Rocketbox (`Male_Adult_15`, MIT License).
- Jurisprudence summaries cross-checked with Islamic Portal, SeekersGuidance, and Dorar.
