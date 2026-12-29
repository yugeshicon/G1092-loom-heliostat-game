# Phase 03 — Main Menu & Game Introduction

**Project:** G1092 — Loom Heliostat

---

## Deliverables
- **Title Branding**: Displays **`G1092: Loom Heliostat`** in antique gold & warm cream serif typography over a deep teal & dark walnut atelier medallion.
- **Animated Tapestry Weaving Loft Backdrop** (pure GPU-friendly CSS + inline SVG, layered cleanly with the live Canvas2D prism demo):
  - Three gently swaying natural **clerestory sunlight shafts**.
  - Taut vertical **warp threads**.
  - Three gliding wooden **weaving shuttles** with trailing textile-red, antique-gold, and deep-teal weft silk threads.
  - Counter-rotating Victorian **brass & copper mechanical gears**.
  - Oscillating **brass heliostat mirror emblems** emitting soft sunlit beams.
- **Solar Collection Introduction**: 3-step diegetic plaque inside the main menu card (**I. Collect Light → II. Align Optics → III. Weave Tapestry**).
- **Complete Menu Controls** (all wired, zero dead controls):
  - **Play** (`#btn-play`) → starts/continues campaign
  - **Level Selection** (`#btn-title-stages`) → opens Stage Select archive
  - **How to Play** (`#btn-title-help`) → opens Controls & Optics manual
  - **Settings** (`#btn-title-settings`) → opens Preferences modal *(wired via `js/ui/menu_intro.js`)*
  - **Free Atelier** (`#btn-title-sandbox`) → opens sandbox mode
  - **Exit** (`#btn-title-exit`) → web-safe exit handler opening `#overlay-exit` farewell modal (`#btn-exit-return` returns cleanly to menu; attempts `window.close()` when permitted on script-opened windows)
- **Smooth Transitions & Accessibility**:
  - Soft fade/rise entrance animations on the main menu and modals.
  - Full `prefers-reduced-motion` support disabling continuous backdrop animation.
  - Responsive mobile collapse for the 3-step intro grid and corner mirrors.

## Modular Component Added
- `js/ui/menu_intro.js` — attached cleanly to `window.LoomHeliostat.UIComponents.MenuIntro`.
- Verified by `tests/test_main_menu.py`, `tests/test_visual_identity.py`, `tests/test_architecture.py`, `tests/audit_project.py`, and `tests/verify_levels.py`.
