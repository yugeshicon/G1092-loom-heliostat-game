# G1092 — Loom Heliostat

**Version `1.0.0` · Sunlit Tapestry Weaving Loft & Solar-Mechanical 2D Simulation Game**

Guide live shafts of daylight through precision brass heliostats, dichroic beam splitters, spectral prisms, and stained-glass filters mounted on a Victorian Jacquard loom. Coordinate moving weaving shuttles, track shifting sunlight, route around active tangled warp threads, adapt to periodic EMP switch locks, and illuminate every collector spool to weave luminous geometric tapestries.

> **Zero-Backend Guarantee:** Runs completely locally in any modern browser via `file://` or an optional static server — zero npm packages, zero build step, zero external CDNs or network calls.

---

## Quick Start & Execution

### Option 1 — Open Directly (No Server Needed)
Double-click `index.html` (or drag it into Chrome, Edge, Firefox, or Safari). All classic `<script>` modules load sequentially with full offline audio, textures, optics, and `localStorage` persistence.

### Option 2 — Optional Local Static Server
```powershell
python -m http.server 8192 --bind 127.0.0.1
```
Then visit `http://127.0.0.1:8192/`.

---

## Levels & Modes

### Core Flagship Levels (Chapter I)
1. **Level 1 — The First Solar Loom (`first-light`)**  
   Medium introductory loft with **two interacting heliostat mirrors (`m1 → m2`)**, adjustable solar meridian, a gently moving weft collector, zero tangled threads, adaptive 3-step onboarding ribbon, daily illumination goal (`100%`), and `03:00` dusk limit.
2. **Level 2 — The Tangled Weaving Loft (`shuttle-fold`)**  
   Multi-node weaving loft featuring **1 Dichroic Splitter + 3 Brass Mirrors**, extended slide rail (`m2`), **drifting sunlight**, **2 moving collectors**, **2 obsidian pillars**, **2 active tangled warp threads**, **periodic EMP switch locks**, and progressive 3-part challenge objectives.

### Additional Campaign Chapters (Stages 3–8)
- **Chapter II:** *Split Thread* (splitter symmetry) · *First Prism* (Amber & Cyan dispersion)
- **Chapter III:** *Jade Weave* (Amber + Cyan → Emerald mixing) · *The Brass Rail* (slide rail + Rose filter)
- **Chapter IV:** *Meridian Drift* (drifting sun + Hold Sun) · *Jacquard Mandala* (3-way prism finale)

### Free Atelier Sandbox
Place, move, rotate, remove, clear, and load presets (`Sunlit Starburst`, `Tri-Color Loom`, `Prism Cathedral`) freely with full optical physics.

---

## Core Simulation Mechanics

- **Optical Raytracer (`js/optics.js`)**: Specular reflection (`R = D - 2(D·N)N`), dichroic splitters (reflect + transmit with cycle guards), directional spectral prisms, subtractive color filters, obsidian & tangled-cord blocking, and 3-bit additive color weaving (`Amber 1`, `Cyan 2`, `Rose 4` → `Emerald 3`, `Sunset 5`, `Violet 6`, `Solis 7`).
- **Shuttle-Weft Relay & Sync (`js/simulation/shuttle_weft.js`, `shuttle_sync.js`)**: Real incidence angles, inter-heliostat relay badges (`M1→M2 · 45°`), explicit `success`/`blocked`/`missed` feedback, and a flying wooden shuttle that grants a **2.4× weave charge boost** when sweeping beneath lit collectors.
- **Solar Tracking Day Cycle (`js/simulation/solar_tracking.js`)**: Graceful `08:00`→`16:00` day (`MORNING` / `ZENITH` / `GOLDEN HOUR`), ambient skylight tint, diegetic collector bar meters, and illumination validation.
- **Active Tangled Warp Threads (`js/simulation/tangled_threads.js`)**: Oscillating textile-red cords that physically intercept light beams.
- **EMP Pulse & Switch Lock (`js/simulation/emp_system.js`)**: Fair periodic discharge (`18s` interval, `4s` warning, `5s` lock) temporarily disabling the **exact most recently used switch** while alternate controls remain active until automatic recovery.
- **Telemetry, Achievements & End States (`js/simulation/telemetry.js`)**: Tracks illumination time, tracking accuracy %, collector performance, overall grade (`MASTER` / `ARTISAN` / `APPRENTICE`), persistent achievements, Victory card, Sunset Dusk Game Over card, Pause/Resume, and instant Retry.

---

## Controls

| Action | Mouse / Touch | Keyboard |
| --- | --- | --- |
| Select Mirror / Node | Tap or Click | `Tab` / `Shift+Tab`, or `1`–`9` |
| Rotate Optic Angle | Drag ring or Mouse Wheel | `Q` / `E` or `←` / `→` (`Shift` for `0.5°` fine step) |
| Slide Rail / Move Piece | Drag carriage center hub | `W` / `S` / `↑` / `↓` (`A` / `D` in Sandbox) |
| Solar Tracking Switch | Click `Track` button | `T` |
| Magnetic Snap Switch | Click `Snap` button | `F` |
| Guides / Protractors | Click `Guides` button | `G` |
| Telemetry Drawer | Click `Telemetry` button | `I` |
| Hold Sun / Motion | Click `Hold Sun` button | `Space` |
| Alignment Hint | Click `Hint` button | `H` |
| Undo / Redo | Click `Undo` / `Redo` | `Ctrl+Z` / `Ctrl+Y` |
| Restart Stage | Click `Reset` / `Retry` | `R` (also `Enter` on Game Over/Victory) |
| Pause / Resume | Click Pause button | `P` / `Esc` |
| Mute / Stage Select | Click icon buttons | `M` / `L` |

---

## Project Architecture & File Navigation

```text
G1092 - Loom Heliostat/
├── index.html                          # Main shell, loft menu, HUD, telemetry drawer & modals
├── README.md                           # Release documentation (this file)
├── .gitignore                          # Git hygiene rules
├── config/
│   └── project.manifest.json           # v1.0.0 manifest, palette, board spec & 20-phase metadata
├── css/
│   └── styles.css                      # Victorian weaving loft design system & responsive styles
├── assets/
│   ├── sprites/                        # Sprite/SVG asset conventions
│   ├── audio/                          # Optional sampled audio conventions
│   └── backgrounds/
│       ├── README.md
│       └── loft_layers.json            # Data-driven parallax loft layer manifest
├── js/
│   ├── namespace.js                    # Shared namespace, palette tokens, bitmasks & constants
│   ├── math.js                         # 2D ray/segment/circle intersection & reflection math
│   ├── storage.js                      # Safe localStorage persistence (progress, achievements, settings)
│   ├── textures.js                     # Cached procedural linen, walnut, damask & grain textures
│   ├── optics.js                       # Pure 2D optical raytracer with transmission telemetry
│   ├── audio.js                        # Procedural Web Audio synthesizer & loft harp music loop
│   ├── levels.js                       # Campaign stages (incl. Levels 1 & 2), title demo & presets
│   ├── particles.js                    # Beam-lit dust motes & stitch lock spark bursts
│   ├── loft_environment.js             # Layered parallax tapestry weaving loft backdrop
│   ├── renderer.js                     # DPR-aware Canvas2D renderer (cached gradients & pools)
│   ├── input.js                        # Pointer/touch/wheel/keyboard input controller
│   ├── ui.js                           # HUD, modals, stage select previews, settings & toasts
│   ├── game.js                         # Fixed-dt loop, state machine, undo/redo & sandbox
│   ├── main.js                         # Bootstrap & resize observer
│   ├── simulation/
│   │   ├── shuttle_weft.js             # Relay links, incidence math & moving collector kinematics
│   │   ├── solar_tracking.js           # Day clock, elevation curve & illumination validation
│   │   ├── shuttle_sync.js             # Physical shuttle track & 2.4x sync weave boost
│   │   ├── telemetry.js                # Metrics, grades & persistent achievements
│   │   ├── tangled_threads.js          # Active oscillating textile-red warp hazards
│   │   ├── emp_system.js               # Periodic EMP pulses & MRU switch locks
│   │   └── challenges.js               # Progressive Level 2 challenge objectives
│   ├── ui/
│   │   ├── menu_intro.js               # Main Menu Settings & web-safe Exit handler
│   │   └── hud_telemetry.js            # Collapsible right-side loft telemetry drawer
│   ├── levels/
│   │   └── level_schema.json           # Formal JSON schema for levels & expansion
│   └── utils/
│       └── a11y.js                     # Polite ARIA live-region announcer
├── docs/                               # Phase 01–20 technical & design records
└── tests/                              # 22 automated Python QA, math, optical & audit scripts
```

---

## Automated Verification Suite

Run every test across all 20 phases (Python 3, zero external packages):

```powershell
Get-ChildItem tests\*.py | Sort-Object Name | ForEach-Object { python $_.FullName }
```

Includes:
- `audit_project.py` — asset references, DOM ID bindings, delimiter balance
- `verify_levels.py` — mathematical solvability across all 8 campaign stages (incl. tangled threads)
- `test_architecture.py`, `test_visual_identity.py`, `test_main_menu.py`, `test_environment.py`, `test_controls.py`, `test_shuttle_weft.py`, `test_solar_tracking.py`, `test_shuttle_sync.py`, `test_level1.py`, `test_phase10_polish.py`, `test_level2.py`, `test_emp_system.py`, `test_phase13_challenges.py`, `test_phase14_hud.py`, `test_phase15_audio.py`, `test_phase16_vfx.py`, `test_phase17_states.py`, `test_phase18_a11y.py`, `test_phase19_qa.py`, `test_phase20_release.py`

---

## 20-Phase Development Summary

| Phase | Milestone | Phase | Milestone |
| :---: | --- | :---: | --- |
| 01 | Game Concept & Project Architecture | 11 | Level 2: The Tangled Weaving Loft |
| 02 | Visual Identity & Design Theme | 12 | EMP Pulse & Switch Lock System |
| 03 | Main Menu & Game Introduction | 13 | Advanced Level 2 Challenges |
| 04 | Game Environment & Background Design | 14 | Game HUD & Information Display |
| 05 | Player Controls & Interaction System | 15 | Sound Design & Atmospheric Effects |
| 06 | Core Shuttle-Weft Heliostat Mechanic | 16 | Visual Effects & Animation Polish |
| 07 | Sunlight Tracking & Collector Illumination | 17 | Win, Lose, Pause & Restart Systems |
| 08 | Shuttle-Weft Movement Synchronization | 18 | Responsive Controls & Accessibility |
| 09 | Level 1: The First Solar Loom | 19 | Testing, Optimization & Bug Fixing |
| 10 | Level 1 Gameplay Polish & Progression | 20 | Final Integration & Professional Delivery |
