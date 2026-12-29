# G1092 — Loom Heliostat

**A sunlit tapestry weaving loft & solar-mechanical 2D optical simulation game.**

Guide live beams of daylight through precision brass heliostat mirrors, dichroic beam splitters, spectral prisms, and stained-glass filters mounted on a Jacquard loom frame to weave luminous geometric tapestries.

---

## Project Structure

```text
G1092 - Loom Heliostat/
├── index.html                      # Semantic app shell, HUD, overlays, script loader
├── README.md                       # Project overview, run & verification guide
├── .gitignore                      # Git hygiene rules
├── config/
│   └── project.manifest.json       # Machine-readable metadata, board spec & 20-phase registry
├── docs/
│   └── PHASE_01_ARCHITECTURE.md    # Complete GDD, simulation rules, objectives & architecture
├── assets/
│   ├── sprites/                    # Sprite/SVG icon assets & naming conventions
│   ├── audio/                      # Optional sampled audio assets & synthesis specs
│   └── backgrounds/                # Weaving loft skylight, timber & textile layers
├── css/
│   └── styles.css                  # Sunlit brass & woven indigo design system
├── js/
│   ├── namespace.js                # Shared window.LoomHeliostat namespace & color bitmasks
│   ├── math.js                     # 2D vector, ray-segment/circle, reflection & angle utilities
│   ├── storage.js                  # Safe localStorage persistence for progress & settings
│   ├── textures.js                 # Offscreen procedural linen weave & grain generators
│   ├── optics.js                   # Pure 2D optical raytracer & additive color mixer
│   ├── audio.js                    # Procedural Web Audio synthesizer (loom, harp, prism, drone)
│   ├── levels.js                   # Data-driven campaign stages, title demo & sandbox presets
│   ├── particles.js                # Beam-illuminated dust motes & stitch lock bursts
│   ├── renderer.js                 # DPR-aware Canvas2D renderer
│   ├── input.js                    # Unified pointer, touch, wheel & keyboard controller
│   ├── ui.js                       # HUD, modals, stage select previews, settings & toasts
│   ├── game.js                     # Core loop, state machine, undo/redo, solar drift & sandbox
│   ├── main.js                     # Application bootstrap & resize wiring
│   ├── ui/                         # Modular UI component expansion folder
│   ├── simulation/                 # Extended solar-mechanical simulation expansion folder
│   ├── levels/
│   │   └── level_schema.json       # Formal JSON schema for campaign & custom levels
│   └── utils/                      # Shared utility helper expansion folder
└── tests/
    ├── audit_project.py            # Static asset, DOM binding & delimiter integrity audit
    ├── verify_levels.py            # Headless optical solvability verifier
    └── test_architecture.py        # Phase 01 structure, manifest & schema verifier
```

## Quick Start

- **Direct launch**: Open `index.html` in a modern desktop or mobile browser.
- **Local HTTP server**:
  ```powershell
  python -m http.server 8192 --bind 127.0.0.1
  ```
  Then open `http://127.0.0.1:8192/`.

## Verification Commands

```powershell
python tests/test_architecture.py
python tests/audit_project.py
python tests/verify_levels.py
```

## Architecture Reference

See [docs/PHASE_01_ARCHITECTURE.md](docs/PHASE_01_ARCHITECTURE.md) for the complete game concept, technical requirements, optical simulation rules, gameplay objectives, and 20-phase development roadmap.
