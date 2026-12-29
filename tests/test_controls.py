"""Phase 05 verification tests for Player Controls & Interaction System.
Checks:
  - Manifest updated to Phase >= 5
  - Accessibility live region, focusable canvas, Snap & Tracking switches exist in index.html
  - js/utils/a11y.js exports LH.Utils.A11y.announce
  - js/input.js implements touch hit padding, Tab cycling, number quick-select, WASD/Arrows, T tracking, F snap
  - js/game.js implements toggleTracking, toggleSnap, cycleSelection, selectOpticByIndex, nudgeSelectedPosition
  - js/renderer.js draws Solar Tracking sightline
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
    check(manifest.get("phase", 0) >= 5, "Manifest phase is at least 5")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for tok in ('tabindex="0"', 'id="a11y-live"', 'id="btn-snap"', 'id="btn-tracking"', 'js/utils/a11y.js'):
        check(tok in html, f"index.html includes {tok}")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    check(".sr-only" in css and "#game-canvas:focus-visible" in css, "CSS defines .sr-only and canvas focus ring")

    a11y = (ROOT / "js" / "utils" / "a11y.js").read_text(encoding="utf-8")
    check("LH.Utils.A11y" in a11y and "announce" in a11y, "js/utils/a11y.js exports LH.Utils.A11y.announce")

    inp = (ROOT / "js" / "input.js").read_text(encoding="utf-8")
    for tok in ("isTouch", "key === 'tab'", "key === 't'", "key === 'f'",
                "nudgeSelectedPosition", "selectOpticByIndex", "cycleSelection"):
        check(tok in inp, f"js/input.js implements {tok}")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    for tok in ("toggleTracking", "toggleSnap", "cycleSelection", "selectOpticByIndex", "nudgeSelectedPosition", "trackingActive"):
        check(tok in gm, f"js/game.js implements {tok}")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("btn-snap" in ui and "btn-tracking" in ui and "tracking-label" in ui, "js/ui.js wires Snap & Tracking buttons")

    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    check("drawTrackingSightline" in ren, "js/renderer.js renders Solar Tracking sightline")

    doc = ROOT / "docs" / "PHASE_05_CONTROLS.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_05_CONTROLS.md exists and is populated")

    print("Phase 05 Controls Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
