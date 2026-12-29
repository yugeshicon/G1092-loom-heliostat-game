# Phase 15 — Sound Design & Atmospheric Effects

**Project:** G1092 — Loom Heliostat

---

## Procedural Web Audio Loft Soundscape (`js/audio.js`)
Zero external audio files required — runs crisply offline with master volume (`#setting-volume`), mute (`#btn-mute` / `M`), and ambient toggle (`#setting-ambient`):

| Sound | Trigger |
| --- | --- |
| **Ambient Loft Drone** | Warm D3+A3 filtered fifth chord while unmuted & enabled |
| **Background Loft Music** (`startLoftMusic`) | Serene D-major pentatonic harp pattern every `2.4s` |
| **Weaving Shuttle Beat** (`playShuttleBeat`) | Wooden picker clack + harmonic D5 chime on synchronized sweep |
| **Rotating Mirrors** (`playTick`) | Crisp brass gimbal detent click |
| **Mechanical Gears** (`playGearCreak`) | Band-pass filtered brass/wood gear creak on rail slide |
| **Sunlight Activation** (`playSunlightActivate`) | Warm major chord swell on stage start & tracking activation |
| **Collector Illumination** (`playNodeLock`) | Pentatonic harp pluck + wooden loom shuttle thwack |
| **EMP Warning** (`playEmpWarning`) | Descending coil tone fired once on entering warning window |
| **Switch Lock / Recovery** (`playSwitchLock`) | Bronze relay latch thunk on lock; bright chime on recovery |
| **Level Completion** (`playVictory`) | Radiant 6-note D-major arpeggio |

## Verification
- `python tests/test_phase15_audio.py` + `audit_project.py` + `verify_levels.py` + prior suites.
