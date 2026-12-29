# Phase 13 — Advanced Level 2 Challenges

**Project:** G1092 — Loom Heliostat

---

## Implemented Features

### Progressive Challenges Engine (`js/simulation/challenges.js`)
Pure, DOM-free module attached to `window.LoomHeliostat.Simulation.Challenges`:
- Tracks multi-part objectives on advanced tangled/EMP stages:
  1. **Relay Chain (`2+ links`)** — Link sunlight across multiple interacting heliostat nodes.
  2. **Shuttle Sync (`2+ hits`)** — Coordinate sweeping weaving shuttle timing with lit collectors (`SYNC ×2.4`).
  3. **Full Loft Lock (`4/4`)** — Simultaneously illuminate and lock all collectors around obstacles.

### Enhanced Level 2 (`The Tangled Weaving Loft`)
- **Changing Sunlight Direction**: Adjustable meridian aperture with gentle solar drift (`-10°` to `+10°`, `speed: 3.8`), counterable by skill (`Hold Sun`, `Track`, or manual dial dragging) even when EMP locks a switch!
- **Dual Moving Collectors**: Both `n1` (`y`-oscillation) and `n3` (`x`-oscillation) move continuously across the loom.
- **Rapid Repositioning**: Marked `rapidReposition: true`, combining extended rail carriage `m2`, splitter `s1`, mirrors `m1`/`m3`, obsidian pillars, active tangled warp threads, and periodic EMP pulses.
- **Live HUD Objective Pill** (`#hud-challenge-pill`): Displays `OBJ 0/3` → `3/3` with per-objective checklist tooltip.

## Verification
- `python tests/test_phase13_challenges.py` + `python tests/verify_levels.py` (8/8 PASS) + `audit_project.py` + all prior suites.
