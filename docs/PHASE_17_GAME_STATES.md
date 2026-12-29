# Phase 17 — Win, Lose, Pause & Restart Systems

**Project:** G1092 — Loom Heliostat

---

## Complete Gameplay State Machine
States: `title` | `playing` | `paused` | `victory` | `gameover` | `sandbox`

| Level | Success Condition | Failure Condition |
| --- | --- | --- |
| **Level 1 — The First Solar Loom** | Lock both warp collectors (`2/2 · 100%`) | Daylight expires at `timeLimitSec: 180s` (`03:00`) |
| **Level 2 — The Tangled Weaving Loft** | Route past active tangled warp threads & EMP locks and lock all `4/4` collectors | Daylight expires at `timeLimitSec: 165s` (`02:45`) |

## UI & Audio Systems
- **Victory Screen (`#overlay-victory`)**: Stars, Time, Moves, Par, Total Illumination Time, Tracking Accuracy %, Collector Performance, Grade, Unlocked Achievements, Next/Replay/Stages.
- **Game Over / Dusk Failure Screen (`#overlay-gameover`)**: Collectors locked, Time limit, Illumination Time, Tracking Accuracy %, contextual coaching note, **Instant Retry**, Stages, and Main Menu.
- **Pause (`#overlay-pause`)**: Resume, Restart, Stage Select, Settings, Return to Title (`P`/`Esc`).
- **Timer Warning (`.timer-warning`)**: `#hud-timer` pulses warm textile-red in the final 15 seconds.
- **Failure Chime** (`playFailure()` in `js/audio.js`): Gentle descending minor bell motif respecting Mute/Volume.
- **Progression & Settings Preservation**: Instant retry resets only the active stage state while preserving unlocked stages, best scores, achievements, and player preferences in `localStorage`.

## Verification
- `python tests/test_phase17_states.py` + `audit_project.py` + `verify_levels.py` + prior suites.
