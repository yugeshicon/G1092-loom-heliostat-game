# Phase 19 — Testing, Optimization & Bug Fixing

**Project:** G1092 — Loom Heliostat

---

## Bugs Fixed & Overlapping States Prevented
1. **Background Timer / EMP Tick During Modals**: Added `isBlockingModalOpen()` in `js/game.js` so simulation time, solar drift, EMP countdown, and dusk failure **pause cleanly** whenever Stage Select, Settings, or How to Play are open.
2. **Stale State Bleed on Return to Title**: `returnToTitle()` now resets `trackingActive`, `sunHeld`, `shakeAmount`, `empState`, and `challengeEval`.
3. **Stale Shake Impulse on Stage Restart**: `loadStage()` explicitly resets `shakeAmount = 0`.

## Canvas Rendering Optimizations
1. **Cached Static Gradients (`js/renderer.js`)**: `_outerGrad` and `_vignetteGrad` are now created once on `resize()` instead of allocating new `CanvasGradient` instances every frame.
2. **Reusable Optic Tracking Set**: `_activeOpticIds.clear()` eliminates per-frame `Set` allocation/GC pressure during 60 FPS ray rendering.

## QA & Mathematical Regression Suite (`tests/test_phase19_qa.py`)
Tests:
- Specular reflection exactness (`0°→90°`, `45°→0°`, `90°→180°`, `180°→270°`)
- Spectral 3-bit additive color mixing & subtractive filter truth table
- Tangled warp thread segment blocking math
- EMP countdown, warning window, exact MRU lock & automatic recovery
- All 16 project test suites, asset audit, and 8/8 optical stage solvability checks.
