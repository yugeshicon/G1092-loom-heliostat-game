# Phase 09 — Level 1: The First Solar Loom

**Project:** G1092 — Loom Heliostat

---

## Level Overview
- **ID / Title:** `first-light` — **The First Solar Loom** (Chapter I)
- **Difficulty:** Medium (introductory, **zero tangled warp threads**, no blocking pillars)
- **Mechanics Introduced:**
  - **Two Interacting Heliostat Nodes (`m1` → `m2`)**: Sun emits due East into `m1` (`540, 210`); redirecting `m1` to `45°` reflects straight South into `m2` (`540, 500`); redirecting `m2` to `45°` projects sunlight due East across both warp collectors!
  - **Adjustable Solar Aperture (`sun1`)**: Smooth meridian dial (`-16°` to `+16°`) with `T` Solar Tracking toggle support.
  - **Moving Weft Collector (`n2`)**: Gentle vertical oscillation (`collectorMotion: { axis: 'y', amp: 12, speed: 0.95 }`) keeping alignment lively without punishing beginners.
  - **Daily Illumination Requirement**: `dailyIllumGoal: 100%` tracked live via diegetic spool meters and `#hud-solar-clock`.
- **Beginner-Friendly Guidance**: Clear contextual `objective` ribbon plus structured 3-step `tutorialSteps` metadata.
- **Completion Sequence**: Particle silk blossom burst, D-major harp/shuttle victory arpeggio, 3-star golden shuttle card now reporting `Daily Illum 100% · <clock> · <syncs> Syncs`.

## Verification
- `python tests/test_level1.py`
- `python tests/verify_levels.py` (8/8 PASS)
- Plus all prior Phase 01–08 suites.
