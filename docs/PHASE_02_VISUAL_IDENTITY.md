# Phase 02 — Visual Identity & Design Theme

**Project:** G1092 — Loom Heliostat  
**Art Direction:** Victorian Tapestry Weaving Loft & Solar-Mechanical Craftsmanship

---

## 1. Visual Identity Statement

G1092: Loom Heliostat draws its visual soul from **19th-century European tapestry weaving lofts** crossed with **precision Victorian solar-mechanical instruments**. Rather than sterile sci-fi neon on black, every frame feels built from oiled **dark walnut beams**, richly dyed **deep teal Jacquard cloth**, **antique gold** vernier rings, hammered **copper** brackets, **textile red** wax-seal & selvedge accents, **warm cream** drafting typography, and luminous **natural sunlight** pouring from elevated clerestory skylights.

### Visual Pillars
1. **Wooden Loom Architecture** — Dark walnut structural framing, mortised corners, beveled grain edges, and brass rivet plates ground the playfield in a tangible workshop.
2. **Colourful Woven Fabrics** — Deep teal Jacquard base linen patterned with herringbone warp/weft highlights and woven textile-red/gold selvedge diamond borders.
3. **Brass & Copper Machinery** — Heliostat gimbals, slide rails, gear collars, protractor arcs, and HUD plates blend antique gold highlights with burnished copper shadows.
4. **Natural Sunlight & Atmosphere** — Soft ivory-amber skylight washes, beam-lit floating dust motes, and crisp jewel-toned spectral threads that remain unmistakable on deep teal cloth.
5. **Industrial Craft Typography** — Classical serif display headlines (`Palatino Linotype` / `Book Antiqua` / `Georgia`) paired with clean tabular sans-serif instrumentation (`Segoe UI` / system UI).

---

## 2. Official Colour Palette (60 / 30 / 10 Balance)

| Swatch Name | Hex | CSS Token | JS Token (`LH.PALETTE`) | Role & Usage |
| --- | :---: | --- | --- | --- |
| **Deep Teal (Base)** | `#143C42` | `--teal` | `teal` | Primary woven loom cloth & modal depth |
| **Deep Teal (Shadow)** | `#0D282D` | `--teal-deep` | `tealDeep` | Recessed wells, viewport vignette, canvas edges |
| **Deep Teal (Lift)** | `#1D545C` | `--teal-light` | `tealLight` | Hover sheen on instrument plates & cloth highlights |
| **Dark Walnut (Frame)** | `#24160F` | `--walnut` | `walnut` | Loom beams, timber backdrop, HUD bar grounding |
| **Dark Walnut (Deep)** | `#170E09` | `--walnut-deep` | `walnutDeep` | Outer skylight shadows & bevel recesses |
| **Dark Walnut (Warm)** | `#3A2417` | `--walnut-light` | `walnutLight` | Illuminated wood grain & carriage plates |
| **Antique Gold** | `#D1A94E` | `--gold` | `gold` | Primary brass borders, protractors, mechanical trim |
| **Antique Gold (Bright)** | `#F0D285` | `--gold-bright` | `goldBright` | Active selection rings, engraved readouts, highlights |
| **Antique Gold (Shade)** | `#8A6522` | `--gold-dark` | `goldDark` | Chamfer shadows, aged bronze depth |
| **Copper** | `#B86B43` | `--copper` | `copper` | Secondary mechanical accents, rivets, shuttle hardware |
| **Copper (Bright)** | `#D68C61` | `--copper-bright` | `copperBright` | Warm metallic glints & interactive hover accents |
| **Copper (Shade)** | `#6E3A20` | `--copper-dark` | `copperDark` | Aged patina trim & structural under-shadows |
| **Textile Red** | `#9C2D35` | `--textile-red` | `textileRed` | Wax-seal badges, selvedge threads, destructive/alert actions |
| **Textile Red (Bright)** | `#C2414B` | `--textile-red-bright` | `textileRedBright` | Highlighted alert state & ribbon emphasis |
| **Warm Cream** | `#F5EBD6` | `--cream` | `cream` | Primary body/display text & chalk markings |
| **Warm Cream (Muted)** | `#D5C5A5` | `--cream-muted` | `creamMuted` | Secondary labels, taglines, blueprint guides |
| **Natural Sunlight** | `#FFF2C6` | `--sunlight` | `sunlight` | Solar aperture core, luminous Solis daylight beam |
| **Sunlight Warm** | `#FFD57A` | `--sunlight-warm` | `sunlightWarm` | Sunbeams, golden progress fills, weave lock bursts |

### Spectral Thread Palette (On Deep Teal Cloth)
All optical rays preserve exact 3-bit mixing bitmasks while harmonized for rich textile vibrancy:
- **Amber (`1`)**: `#FFBE55` (warm golden thread — ▲)
- **Cyan (`2`)**: `#5CE5FF` (cerulean aqua silk — ●)
- **Rose (`4`)**: `#FF6B8A` (dyed madder-rose thread — ◆)
- **Emerald (`3`)**: `#4CE8A8` (verdigris jade weave — ✦)
- **Sunset (`5`)**: `#FF824D` (burnished copper-orange — ⬡)
- **Violet (`6`)**: `#C28EFF` (royal plum-amethyst — ✚)
- **Solis (`7`)**: `#FFF4CF` (natural noon sunlight — ☀)

---

## 3. Material & Texture System (`js/textures.js`)

Generated deterministically once on startup onto cached offscreen canvases for steady 60 FPS performance:
1. **`getLinenPattern(ctx)`**: Deep teal woven Jacquard cloth (`64×64` tile) featuring alternating warp/weft yarn shading, warm cream cross-stitch gleams, antique gold herringbone flecks, and subtle textile-red selvedge accents.
2. **`getWalnutPattern(ctx)`**: Dark walnut wood grain (`128×64` tile) with longitudinal plank fibers, subtle warm-copper highlight streaks, and dark heartwood knots for outer loom beams and timber details.
3. **`getSelvedgePattern(ctx)`**: Colourful Victorian damask diamond trim (`32×16` tile) combining textile red, antique gold, copper, and deep teal to edge the woven tapestry border.
4. **`getGrainPattern(ctx)`**: Warm parchment/vellum micro-grain (`128×128` deterministic tile) adding tactile surface richness without muddy contrast.

---

## 4. UI & Interaction Consistency Rules

- **Panels & Modals**: Deep teal & dark walnut vertical gradients framed by `1px` antique gold borders with warm inset top highlights and subtle copper inner rules.
- **Primary Call-to-Action**: Brushed antique-gold button gradient with crisp dark walnut ink (`#1F130B`) for strong contrast (`> 8:1` WCAG AAA).
- **Secondary Controls**: Dark walnut-to-deep-teal riveted plates with antique gold hover rings and warm cream text.
- **Active / Toggled States**: Warm antique gold & copper glow bezel with bright sunlight text.
- **Destructive / Reset Actions**: Textile red wax-seal framing with warm blush text.
- **Focus Accessibility**: Clear `2px solid var(--gold-bright)` focus rings on all interactive buttons, chips, and selects.

---

## 5. Verification Criteria (Phase 02)
- [x] Official palette tokens documented and synchronized between `config/project.manifest.json`, `js/namespace.js` (`LH.PALETTE`), and `css/styles.css` (`:root`).
- [x] Procedural textures upgraded in `js/textures.js` to Deep Teal Jacquard Linen, Dark Walnut Wood Grain, Victorian Damask Selvedge, and Warm Grain.
- [x] Full UI stylesheet updated consistently with zero broken selectors or missing bindings.
- [x] Verified by `tests/test_visual_identity.py`, `tests/test_architecture.py`, `tests/audit_project.py`, and `tests/verify_levels.py`.
