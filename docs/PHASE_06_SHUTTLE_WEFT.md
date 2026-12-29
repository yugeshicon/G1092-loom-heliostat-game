# Phase 06 — Core Shuttle-Weft Heliostat Mechanic

**Project:** G1092 — Loom Heliostat

---

## Implemented Core Mechanic

### Pure Simulation Module (`js/simulation/shuttle_weft.js`)
Attached cleanly to `window.LoomHeliostat.Simulation.ShuttleWeft` (zero DOM dependencies):
- **Realistic Light Direction Calculations**:
  - `computeIncidenceDeg(dx, dy, nx, ny)` computes exact optical incidence angle relative to surface normal (`0°–90°`).
  - `computeAlignmentErrorDeg(ox, oy, dx, dy, tx, ty)` measures angular aiming error against any collector target.
- **Two Interacting Heliostat Nodes Coupling**:
  - `evaluateTransmission(trace, scene)` detects every active optical relay link (`fromOpticId → hitOpticId`), counts active/blocked/missed segments, computes live transmission efficiency %, and outputs overall status (`open` | `blocked` | `linked` | `locked`).
- **Movable Sun-Mirror Mounts & Moving Collectors**:
  - `updateMotion(scene, dt, motionPaused)` advances oscillating weft collector spools (`collectorMotion`) and automated shuttle tracks (`shuttleTrack`) while honoring `Hold Sun` (`Space`).
  - Stage 2 (`shuttle-fold`) combines two interacting heliostat mirrors (`m1 → m2`), a movable rail carriage mount on `m2`, obsidian blockers, and an oscillating weft collector spool (`n3`)!

### Optical Telemetry & Visual Feedback (`js/optics.js`, `js/renderer.js`, `js/ui.js`)
- Every ray segment and impact flare carries explicit transmission status:
  - **`success`**: Luminous core, shuttle pulses, and glowing gold/emerald impact ring.
  - **`blocked`**: Textile-red `×` ring at obsidian obstacle absorption points.
  - **`missed`**: Muted dashed chalk reticle on loom-frame wall hits.
- **Inter-Heliostat Relay Badges**: When Mirror A redirects light straight into Mirror B (e.g., `M1→M2 · 45°`), a pulsing antique-gold badge appears along the bridge beam.
- **Live HUD Telemetry Pill** (`#hud-relay-pill`): Shows `OPEN` / `BLOCKED` / `LINK ×N` / `WOVEN` in real time.

## Verification
- `python tests/test_shuttle_weft.py`
- `python tests/verify_levels.py`
- `python tests/audit_project.py`
- Plus all prior phase test suites (`test_controls.py`, `test_environment.py`, `test_main_menu.py`, `test_visual_identity.py`, `test_architecture.py`).
