# Phase 16 — Visual Effects & Animation Polish

**Project:** G1092 — Loom Heliostat

---

## Controlled Visual Polish Additions
- **Glowing Mirror & Splitter Surfaces** (`js/renderer.js`): Optics actively receiving sunlight emit soft specular surface sheen (`isLit` computed from live `trace.hits`).
- **Subtle Mirror-Bounce Sparks** (`js/game.js`, `js/particles.js`): Micro specular sparks glint gently at active optical reflection points (disabled in `low` quality mode).
- **Dual-Ring EMP Shockwave**: Concentric textile-red & antique-gold expanding shockwave with brief interior tint flash on EMP discharge.
- **Controlled Mechanical Vibration** (`shakeAmount`): Crisp decaying `<= 3.2px` vibration impulse on EMP discharge and tapestry lock-in (disabled in `low` quality mode).
- **Smooth Victorian Shutter Transition** (`.scene-flash` / `@keyframes shutter-fade`): Silky brightness/contrast settle when switching between Title, Stage, and Sandbox screens.

## Performance Guarantee
All additive blooms, bounce sparks, shadows, and vibrations scale cleanly via Settings → **Render Quality** (`high` / `balanced` / `low`).

## Verification
- `python tests/test_phase16_vfx.py` + `audit_project.py` + `verify_levels.py` + prior suites.
