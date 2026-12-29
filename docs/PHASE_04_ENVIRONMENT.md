# Phase 04 — Game Environment & Background Design

**Project:** G1092 — Loom Heliostat

---

## Layered Tapestry Weaving Loft Architecture

Implemented in **`js/loft_environment.js`**, catalogued in **`assets/backgrounds/loft_layers.json`**, and composited by **`js/renderer.js`** alongside the floating beam-illuminated dust system in **`js/particles.js`**:

1. **Deep Teal Jacquard Linen Base** — Cached procedural fabric tile (`LH.Textures.getLinenPattern`).
2. **Large Arched Clerestory Windows** — Three leaded arched windows with soft drifting cloud shimmer (`parallax: 10px`).
3. **Atmospheric Sunlight Shafts** — Warm diagonal skylight cones gently pulsing across the loom (`parallax: 7px`).
4. **Wooden Floor Horizon** — Perspective dark-walnut plank floor grounding the lower edge (`parallax: 5px`).
5. **Victorian Textile Machinery** — Counter-rotating brass & copper meshing gear trains with vertical tension belts (`parallax: 12px`).
6. **Hanging Woven Fabrics** — Gently swaying fringed silk banners in textile red, antique gold, deep teal, and copper (`parallax: 8px`).
7. **Dark Walnut Overhead Beams** — Timber rafters with copper tie-bolts framing the top bay (`parallax: 4px`).
8. **Moving Margin Shuttle Tracks** — Ambient top/bottom brass rails with shuttles gliding gently across the edges.
9. **Dark Walnut & Damask Selvedge Frame** — Procedural wood-grain frame beams trimmed with woven selvedge diamond strips and antique-gold/copper corner rivets.
10. **Solar Mirror Mounts** — Bolted circular mounting flanges beneath every interactive heliostat/optic.
11. **Illuminated Collector Stations** — Rotating dashed brass pedestal rings & grounding pins beneath each warp spool that brighten when lit or locked.
12. **Floating Loft Dust Motes** — Warm sunlit particles that brighten and tint inside live beams (`js/particles.js`).

## Gameplay Clarity Guarantee
- All decorative layers sit strictly behind the interactive playfield at restrained opacity so bright spectral beams, brass/crystal optics, and warp spools maintain unmistakable figure-ground contrast.
- Quality scaling (`low` / `balanced` / `high`) gracefully skips heavy background windows/shafts/banners in `low` mode for consistent performance.

## Verification
- `python tests/test_environment.py`
- `python tests/test_main_menu.py`
- `python tests/test_visual_identity.py`
- `python tests/test_architecture.py`
- `python tests/audit_project.py`
- `python tests/verify_levels.py`
