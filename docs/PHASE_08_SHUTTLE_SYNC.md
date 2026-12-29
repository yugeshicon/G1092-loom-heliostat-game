# Phase 08 — Shuttle-Weft Movement Synchronization

**Project:** G1092 — Loom Heliostat

---

## Meaningful Simulation Coupling

Instead of decorative motion, the flying weaving shuttle directly drives tapestry weaving rhythm & speed:

### Pure Synchronization Engine (`js/simulation/shuttle_sync.js`)
- **Track & Physics**: Smooth acceleration/deceleration across the lower loom raceway (`TRACK_X_MIN..TRACK_X_MAX`), bouncing off leather shuttle-box pickers (`dir: +1 / -1`).
- **Optical-Linked Speed**: Shuttle speed scales directly with heliostat transmission efficiency (`efficiencyPct`), slows when blocked, and pauses cleanly with `Hold Sun` (`Space`).
- **Real Synchronization Windows (`SYNC_WINDOW_PX = 42px`)**:
  - When a warp spool is **lit** and the flying shuttle sweeps through its X-column, `getWeaveMultiplier()` applies a **2.4× weave charge boost**!
  - Tracks `syncHits`, `syncStreak`, and live `syncState` (`idle` | `in-sync` | `missed-beat` | `blocked` | `woven` | `paused`).

### Visual & Audio Feedback
- **Audio** (`js/audio.js` → `playShuttleBeat(inSync)`): Wooden shuttle picker clack on turnaround; crisp harmonic D5 fifth chime on synchronized lit sweeps.
- **Canvas** (`js/renderer.js` → `drawSyncShuttleTrack`): Vertical golden synchronization plumb-line rising from the shuttle, pulsing `SYNC ×2.4` halo & badge, brass rail with leather end-boxes.
- **HUD** (`#hud-sync-pill`): Live sync counter (`→ N` / `← N` / `SYNC! ×N` / `HELD` / `WOVEN ×N`).

## Verification
- `python tests/test_shuttle_sync.py` + all prior test suites.
