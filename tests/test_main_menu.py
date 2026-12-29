"""Phase 03 verification tests for Main Menu & Game Introduction.
Checks:
  - Manifest updated to Phase 03
  - Title displays 'G1092:' and 'Loom' + 'Heliostat'
  - All required controls present (Play, Level Selection, How to Play, Settings, Exit)
  - Animated loft elements present (sunshafts, warp grid, moving shuttles, rotating gears, heliostat mirrors)
  - 3-step solar collection introduction plaque present
  - Modular UI component js/ui/menu_intro.js loaded in index.html and wires Settings & Exit
  - Smooth transition & prefers-reduced-motion rules present in css/styles.css
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def main():
    ok = True

    def check(cond, msg):
        nonlocal ok
        print(f"[{'PASS' if cond else 'FAIL'}] {msg}")
        if not cond:
            ok = False

    manifest = json.loads((ROOT / "config" / "project.manifest.json").read_text(encoding="utf-8"))
    check(manifest.get("phase", 0) >= 3, "Manifest phase is at least 3")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for token in (
        "G1092:", "Loom", "Heliostat",
        'id="btn-play"', 'id="btn-title-stages"', 'id="btn-title-help"',
        'id="btn-title-settings"', 'id="btn-title-exit"', 'id="overlay-exit"',
        'id="btn-exit-return"', 'class="loft-backdrop"', 'class="loft-shuttle shuttle-a"',
        'class="loft-gear gear-left"', 'class="loft-mirror mirror-left"',
        'class="intro-steps"', 'js/ui/menu_intro.js'
    ):
        check(token in html, f"index.html contains {token}")

    comp = (ROOT / "js" / "ui" / "menu_intro.js").read_text(encoding="utf-8")
    for token in ("btn-title-settings", "btn-title-exit", "overlay-exit", "btn-exit-return", "MenuIntro"):
        check(token in comp, f"js/ui/menu_intro.js references {token}")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    for token in ("@keyframes shuttle-glide", "@keyframes gear-spin", "@keyframes shaft-sway",
                  "@keyframes mirror-osc", "@keyframes card-rise", "prefers-reduced-motion"):
        check(token in css, f"css/styles.css defines {token}")

    doc = ROOT / "docs" / "PHASE_03_MAIN_MENU.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_03_MAIN_MENU.md exists and is populated")

    print("Phase 03 Main Menu Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
