# Salah 3D Studio

Interactive 3D prayer & jurisprudence teaching lab built with Three.js and real-time analytical inverse kinematics for demonstrating salah positions, fluid transitions, common posture mistakes, and the four Sunni madhhabs live to students.

## Features

- **Realistic 3D Articulated Figure (`figure.glb`)**: Full 81-bone humanoid rig in modest white kameez, shalwar, kufi cap, and indoor prayer socks, driven by smooth quaternion interpolation and biomechanical transition waypoints.
- **11-Step Complete Prayer Walkthrough**: From Niyyah and Takbīrat al-Iḥrām through Qiyām, Rukūʿ, Qawmah, Sujūd, Jalsah, First & Final Tashahhud, and Taslīm.
- **Live Four-Madhhab Simulation (Ḥanafī, Mālikī, Shāfiʿī, Ḥanbalī)**:
  - **Qiyām**: Below navel (`Ḥanafī` / `Ḥanbalī`), above navel below chest (`Shāfiʿī`), or *sadl* at sides (`Mālikī`).
  - **Rafʿ al-Yadayn**: Opening only (`Ḥanafī` / `Mālikī`), before/after Rukūʿ (`Ḥanbalī`), plus rising after first Tashahhud (`Shāfiʿī`).
  - **Descent to Sujūd (*Nuzūl*)**: Knees-first (`Ḥanafī`, `Shāfiʿī`, `Ḥanbalī`) vs hands-first (`Mālikī`).
  - **Sitting (*Iftirāsh* vs *Tawarruk*)** & **Tashahhud Index Finger**: Animated live per school.
  - **Taslīm**: Two salāms (`Ḥanafī`, `Shāfiʿī`, `Ḥanbalī`) vs single front-right salām (`Mālikī`).
- **Classroom Teaching Tools**: 360° orbit camera + instant presets (`3/4 View`, `Front`, `Side`, `Rear / Feet`, `Hands`, `Top`), `0.5× / 1× / 1.5×` speed controls, Replay Move, toggleable 3D Anatomical Guide Pins, Common Mistake comparison mode, Present Mode (`F`), and a 4-School Comparison Matrix (`Compare All 4 Schools`).

## Credits & References

- 3D human character rig & mesh derived from Microsoft Rocketbox (`Male_Adult_15`, MIT License).
- Jurisprudence summaries cross-checked with Islamic Portal, SeekersGuidance, and Dorar.
