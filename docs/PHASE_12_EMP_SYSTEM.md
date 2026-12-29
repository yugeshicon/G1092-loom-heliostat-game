# Phase 12 — EMP Pulse & Switch Lock System

**Project:** G1092 — Loom Heliostat

---

## Implemented Features

### Pure EMP Pulse Engine (`js/simulation/emp_system.js`)
Attached cleanly to `window.LoomHeliostat.Simulation.EmpSystem`:
- **Fair Periodic Cycle**: `INTERVAL_SEC = 18s`, `WARNING_SEC = 4s` advance notice, `LOCK_DURATION_SEC = 5s` temporary lock.
- **Exact Most-Recently-Used Switch Targeting**: Tracks `lastUsedSwitch` across `snap`, `tracking`, `guides`, `solar-hold`, and `hint`. If no switch was pressed yet, the discharge passes harmlessly!
- **Automatic Recovery**: Unlocks cleanly when `lockRemaining` reaches `0`, firing recovery chime, toast, and ARIA live alert.
- **Active Scope**: Enabled from Stage 2 (`The Tangled Weaving Loft`) onward, leaving introductory Level 1 calm.

### Visual, Audio & Control Feedback
- **HUD Warning Pill** (`#hud-emp-pill`): Displays `EMP Ns` → pulsing amber `⚠ EMP Ns` → pulsing textile-red `LOCK: <SWITCH> Ns`.
- **Disabled Switch Styling** (`.emp-btn-locked`, `aria-disabled="true"`): Clearly indicates which switch is temporarily disabled while all alternate controls remain responsive.
- **Canvas Shockwave Ripple**: Expanding textile-red arc ripple in `js/renderer.js` when the EMP fires.

## Verification
- `python tests/test_emp_system.py` + all prior Phase 01–11 suites + `audit_project.py` + `verify_levels.py`.
