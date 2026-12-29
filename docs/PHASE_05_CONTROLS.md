# Phase 05 — Player Controls & Interaction System

**Project:** G1092 — Loom Heliostat

---

## Implemented Controls & Interaction Features

### Mouse & Touch Pointer Controls (`js/input.js`)
- **Select & Rotate Heliostats / Prisms / Filters / Splitters**: Drag the blade or gimbal ring smoothly around its pivot.
- **Rail Carriage Slide**: Drag the center hub of any rail-mounted heliostat along its brass track.
- **Adjustable Sun Dial**: Drag the brass knob along the solar meridian arc.
- **Touch Forgiveness**: Touch pointers automatically gain `+14px` enlarged hit radii on dials, optics, rails, and sandbox nodes.
- **Mouse Wheel Fine Aim**: Scroll over the hovered or selected optic (`±2.5°`, hold `Shift` for `±0.5°`).
- **Context-Aware Cursors**: `grab` / `grabbing` (rails & moves), `ew-resize` (rotating), `pointer` (hover), `copy` (place), `crosshair` (remove).

### Keyboard & Heliostat Switch Controls
| Key | Action |
| --- | --- |
| `Tab` / `Shift+Tab` | Cycle selectable heliostats & adjustable suns |
| `1` – `9` | Direct quick-select optic by index |
| `Q` / `E` or `←` / `→` | Rotate selected optic (`±2.5°`; hold `Shift` for `±0.5°`) |
| `W` / `S` or `↑` / `↓` | Slide selected rail heliostat (or nudge sandbox piece) |
| `A` / `D` | Move selected piece horizontally in Free Atelier sandbox |
| `T` | Toggle **Solar Tracking** switch & live optical sightline (`#btn-tracking`) |
| `F` | Toggle **Magnetic Alignment Snap** switch (`#btn-snap`) |
| `G` | Toggle **Protractor & Grid Guides** (`#btn-guides`) |
| `Space` | Hold / Resume drifting solar aperture (`#btn-solar-hold`) |
| `H` | Reveal chalk alignment hint (`#btn-hint`) |
| `R` | Reset stage (`#btn-reset`) |
| `Ctrl+Z` / `Ctrl+Y` | Undo / Redo move history |
| `P` / `Esc` | Pause / Resume / Close active modal |
| `M` | Mute / Unmute audio |
| `L` | Open Stage Select |

### Accessibility & Smooth Feedback
- **`js/utils/a11y.js`**: Screen-reader live announcer (`#a11y-live`, `aria-live="polite"`) announces selections, switches, and mode changes.
- Focusable canvas (`tabindex="0"`) with antique-gold `:focus-visible` ring.
- Crisp optic ID + angle readout pill (`M1 · 72°`) and live **Solar Tracking** normal/sightline guide in `js/renderer.js`.
- Verified by `tests/test_controls.py` alongside all previous phase test suites.
