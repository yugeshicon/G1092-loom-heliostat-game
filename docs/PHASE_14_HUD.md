# Phase 14 — Game HUD & Information Display

**Project:** G1092 — Loom Heliostat

---

## Implemented Features

### Textile-Inspired Telemetry Drawer (`js/ui/hud_telemetry.js`)
Sleek, collapsible instrument panel (`#hud-telemetry-drawer`) toggled via **`#btn-telemetry`** or hotkey **`I`**, keeping gameplay 100% unobstructed:
- **Sunlight Direction**: Live angle & compass direction (`0° E`, `90° S`, etc.).
- **Active Heliostat Nodes**: Lit count vs total interactive optics (`hitOpticCount / interactiveCount`).
- **Mirror Angles**: Live per-optic chip grid highlighting the selected heliostat.
- **Collector Illumination %**: Colour-coded individual mini progress bars (`0–100%`).
- **Shuttle Position**: Track percentage, direction chevron (`→`/`←`), and animated horizontal gauge indicator.
- **EMP Countdown & Switch-Lock Status**: Clean mechanical status (`INACTIVE` / `PULSE Ns` / `LOCK <SWITCH> Ns`).
- **Live Gameplay Objectives**: Interactive checklist (`✓` / `○`).

### Styling & Transitions (`css/styles.css`)
- Deep teal & dark walnut vertical gradient with antique gold trim and textile-red selvedge accent border.
- Smooth slide-in/fade transitions without blocking board interaction when collapsed.

## Verification
- `python tests/test_phase14_hud.py` + `audit_project.py` + `verify_levels.py` + prior suites.
