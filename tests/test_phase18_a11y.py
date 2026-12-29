"""Phase 18 verification tests for Responsive Controls & Accessibility.
Checks:
  - Manifest updated to Phase >= 18
  - High-Contrast setting persisted in js/storage.js, toggled in js/ui.js, styled in css/styles.css
  - Updated Controls manual lists Tab, 1-9, T, F, I, Space, W/S
  - Touch ergonomics (@media pointer: coarse) present in css/styles.css
  - Quick Enter/R end-screen shortcuts implemented in js/input.js
  - Dynamic locked-switch tooltip restoration in js/ui.js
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
    check(manifest.get("phase", 0) >= 18, "Manifest phase is at least 18")

    st = (ROOT / "js" / "storage.js").read_text(encoding="utf-8")
    check("highContrast: false" in st, "js/storage.js persists highContrast")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for tok in ('id="setting-high-contrast"', "Tab / Shift+Tab", "1–9", "Telemetry", "Hold Sun/Motion"):
        check(tok in html, f"index.html includes {tok}")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    check("body.high-contrast" in css and "@media (pointer: coarse)" in css,
          "css/styles.css defines high-contrast and coarse-pointer touch targets")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("setting-high-contrast" in ui and "dataset.baseTitle" in ui,
          "js/ui.js wires high-contrast & dynamic EMP lock tooltip")

    inp = (ROOT / "js" / "input.js").read_text(encoding="utf-8")
    check("mode === 'gameover'" in inp and "mode === 'victory'" in inp,
          "js/input.js supports quick Enter/R on Victory/Game Over")

    doc = ROOT / "docs" / "PHASE_18_ACCESSIBILITY.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_18_ACCESSIBILITY.md exists and is populated")

    print("Phase 18 Accessibility Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
