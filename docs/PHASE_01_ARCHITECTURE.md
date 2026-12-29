# Phase 01 — Game Concept & Project Architecture

**Project:** G1092 — Loom Heliostat  
**Genre:** 2D Solar-Mechanical Optical Simulation / Tapestry Weaving Puzzle  
**Platform:** Modern Web Browsers (HTML5 Canvas2D, CSS3, Vanilla JavaScript — zero build step)  
**Theme:** Sunlit Tapestry Weaving Loft & Solar-Mechanical Engineering

---

## 1. Complete Game Concept

Inside a serene, elevated **tapestry weaving loft**, shafts of daylight stream through brass celestial apertures above a taut **Jacquard indigo loom**. The player acts as the **Master Solar Weaver**, tuning articulated brass heliostats, half-silvered dichroic splitters, crystal prisms, and stained-glass filters so live rays of sunlight thread cleanly through suspended **warp spool nodes** and weave radiant geometric patterns directly into the cloth.

### Creative Pillars
1. **Tactile Solar-Mechanical Craft** — Every element feels engineered from burnished brass, dark oak, faceted optical glass, and woven indigo linen rather than generic flat shapes or neon sci-fi lines.
2. **Readable, Authentic Optics** — Real specular reflection, beam splitting, spectral dispersion, subtractive filtering, and additive color braiding operate consistently and visibly in real time.
3. **Calm Precision & Satisfying Juice** — Smooth drag rotation with gentle magnetic detents, traveling silk shuttle pulses along active beams, beam-illuminated dust motes, and plucked harp/shuttle lock-in acoustics.
4. **Data-Driven Scalability** — New stages, optics, tapestry patterns, and sandbox presets plug into the same simulation and renderer via pure JSON-like level objects with zero duplicated gameplay code.

---

## 2. Technical Requirements

| Category | Requirement |
| --- | --- |
| **Rendering** | HTML5 Canvas2D, DPR-scaled (`<= 2x`), letterboxed logical coordinate space `1280 × 800` with inner brass frame padding `44px`. |
| **Performance** | Target steady `60 FPS`; clamped simulation delta (`dt <= 0.05s`); cached offscreen procedural textures; bounded particle pool and ray limits (`MAX_BOUNCES = 18`, `MAX_RAYS = 72`). |
| **Compatibility** | Runs on both `http://localhost` and `file://` using ordered classic scripts attached to the single namespace `window.LoomHeliostat`. |
| **Input** | Unified Pointer Events (mouse & touch), mouse wheel fine rotation, and keyboard shortcuts (`Q/E`, `←/→`, `Shift` fine step, `Ctrl+Z/Y`, `H`, `G`, `R`, `Space`, `P/Esc`, `M`, `L`). |
| **Audio** | Procedural Web Audio API synthesizer unlocked on first user gesture, with master volume, mute toggle, and optional ambient loft drone. |
| **Persistence** | Safe `localStorage` storage (`loom_heliostat_save_v1`) capturing unlocked levels, star ratings, best times/moves, and user preferences. |
| **Accessibility** | Colorblind-safe geometric glyphs on every spectral spool (▲ Amber, ● Cyan, ◆ Rose, ✦ Emerald, ⬡ Sunset, ✚ Violet, ☀ Solis), keyboard controls, and ARIA live HUD semantics. |
| **Quality Assurance** | Zero-dependency Python 3 verification suite covering architecture/manifest checks, DOM/delimiter integrity, and headless optical solvability. |

---

## 3. Simulation Rules

### 3.1 Spectral Bitmask Color Model
Light threads are represented as 3-bit integer masks enabling exact additive mixing and subtractive filtering:

| Color | Bitmask | Composition | Glyph |
| --- | :---: | --- | --- |
| **Amber** | `1` | Primary warm solar gold | ▲ Triangle |
| **Cyan** | `2` | Primary cool sky aqua | ● Circle |
| **Rose** | `4` | Primary coral magenta | ◆ Diamond |
| **Emerald** | `3` | `Amber (1) | Cyan (2)` | ✦ Star |
| **Sunset** | `5` | `Amber (1) | Rose (4)` | ⬡ Hexagon |
| **Violet** | `6` | `Cyan (2) | Rose (4)` | ✚ Plus |
| **Solis (White)** | `7` | `Amber | Cyan | Rose` | ☀ Sun |

### 3.2 Optical Physics Rules
- **Brass Mirror (`mirror`)**: Specular reflection across the blade normal: `R = D - 2(D · N)N`, where the normal automatically faces against the incoming ray.
- **Dichroic Splitter (`splitter`)**: Simultaneously emits a reflected child ray and a straight-through transmitted child ray with cycle deduplication to prevent infinite bounce loops.
- **Spectral Prism (`prism`)**: Captures incoming daylight and disperses its active color components into a directional fan centered on `prism.angle` (`ac`, `ar`, `cr`, or `all` split modes).
- **Color Filter (`filter`)**: Transmits `outColor = rayColor & filterColor`; blocks rays sharing no spectral component.
- **Obsidian Pillar (`pillar`)**: Solid non-reflective blocker that terminates rays cleanly at its surface.
- **Tapestry Warp Spool (`node`)**: Non-occluding pass-through target that ORs together the bitmask of every beam crossing its capture radius.
  - **Lit**: `got === req` (or `got > 0` for `any`).
  - **Partial**: `(got & ~req) === 0 && (got & req) > 0` (correct component(s), missing thread).
  - **Overmixed**: Extra or mismatched color bit present.

### 3.3 Weaving Charge & Lock Rules
- While a spool is **lit**, `progress` advances toward `1.0` at `CHARGE_RATE` (`1.55/s`).
- While unlit, `progress` unwinds gently at `DECAY_RATE` (`0.42/s`) so fast adjustments remain forgiving.
- Reaching `progress >= 0.999` **locks** the woven stitch with a particle burst and pentatonic harp/shuttle chime.
- Stage victory triggers after a brief celebratory beat once **every** spool in the stage is simultaneously locked.

### 3.4 Solar Meridian & Precision Controls
- Adjustable sun apertures expose a curved meridian dial arc clamped to `[minAngle, maxAngle]`.
- Drifting sun apertures oscillate smoothly via an independent `driftPhase` that pauses cleanly when `Hold Sun` (`Space`) is active or while dragging.
- Magnetic detent snapping gently aligns rotating optics to exact target ticks unless `Shift` is held or snap is disabled in Settings.

---

## 4. Gameplay Objectives & Core Two-Level Support

### Universal Stage Objective
1. Capture the incoming daylight beam(s) from the solar aperture(s).
2. Aim, slide, split, disperse, or filter the beams around obstacles to match every warp spool's target color simultaneously.
3. Hold the weave steady until all spools lock at `100%` to complete the tapestry and earn up to **3 Golden Shuttles**:
   - **✦** Complete the tapestry
   - **✦✦** Complete without hints **or** within `ceil(parMoves × 1.6)`
   - **✦✦✦** Complete within `parMoves` **and** without using a hint

### Initial Two Playable Core Levels (Zero Code Duplication)
Both levels execute through the exact same raytracer, input handler, renderer, and level-loader pipeline — differentiated purely by configuration objects in `js/levels.js`:
1. **Level 01 — `first-light` (Chapter I)**: Introduces single brass heliostat rotation, beam redirection, specular alignment, and simultaneous weaving of two aligned warp spools (`parMoves: 3`).
2. **Level 02 — `shuttle-fold` (Chapter I)**: Introduces chained dual-mirror reflection, obsidian pillar occlusion routing, and multi-spool tension locking (`parMoves: 5`).

### Seamless Expansion Path
The same level configuration schema (`js/levels/level_schema.json`) powers additional campaign chapters (splitters, prisms, additive color mixing, brass slide rails, tinted filters, drifting meridian suns) and the open-ended **Free Atelier** sandbox without modifying core simulation code.

---

## 5. Development Architecture

```mermaid
flowchart TD
    HTML["index.html + css/styles.css"] --> MAIN["js/main.js (Bootstrap & Resize)"]
    MAIN --> REN["js/renderer.js (DPR Canvas2D)"]
    MAIN --> PART["js/particles.js (Dust & Sparks)"]
    MAIN --> GAME["js/game.js (Loop, State & Undo/Redo)"]
    MAIN --> UI["js/ui.js (HUD, Modals & Previews)"]
    MAIN --> INP["js/input.js (Pointer, Wheel & Keys)"]

    GAME --> OPT["js/optics.js (Pure Raytracer)"]
    GAME --> LVL["js/levels.js + js/levels/level_schema.json"]
    GAME --> AUD["js/audio.js (Web Audio Synth)"]
    GAME --> STR["js/storage.js (localStorage)"]
    REN --> TEX["js/textures.js (Procedural Linen & Grain)"]
    OPT --> MATH["js/math.js (Geometry & Reflection)"]
    OPT --> NS["js/namespace.js (Board & Bitmasks)"]
    REN --> NS
    MATH --> NS
```

### State Machine
```mermaid
stateDiagram-v2
    [*] --> title
    title --> playing: Enter the Loom / Select Stage
    title --> sandbox: Free Atelier
    playing --> paused: P / Esc / Pause Button
    paused --> playing: Resume
    paused --> sandbox: Resume (from Sandbox)
    paused --> title: Return to Title
    playing --> victory: All Spools Locked
    victory --> playing: Next Stage / Replay
    victory --> sandbox: After Final Stage
    sandbox --> paused: P / Esc
    sandbox --> title: Return to Title
```

### Folder Separation Strategy
- **Presentation Shell**: `index.html`, `css/`
- **Assets**: `assets/sprites/`, `assets/audio/`, `assets/backgrounds/`
- **Simulation & Core Engines**: `js/namespace.js`, `js/math.js`, `js/optics.js`, `js/game.js`, `js/simulation/`
- **Rendering & Effects**: `js/textures.js`, `js/particles.js`, `js/renderer.js`
- **UI & Controls**: `js/ui.js`, `js/input.js`, `js/ui/`
- **Levels & Data**: `js/levels.js`, `js/levels/level_schema.json`, `config/project.manifest.json`
- **Utilities & Persistence**: `js/storage.js`, `js/audio.js`, `js/utils/`
- **Documentation & QA**: `docs/`, `tests/`

---

## 6. Verification Criteria (Phase 01)
- [x] Complete game concept, technical requirements, simulation rules, objectives, and architecture documented.
- [x] Clean scalable folder hierarchy separating HTML, CSS, JS, assets, sprites, audio, backgrounds, UI components, simulation mechanics, level configs, and utilities.
- [x] Machine-readable project manifest (`config/project.manifest.json`) and formal level schema (`js/levels/level_schema.json`) validating the two core playable levels and future expansion.
- [x] Zero breaking changes to existing working modules (`tests/audit_project.py` and `tests/verify_levels.py` pass).
