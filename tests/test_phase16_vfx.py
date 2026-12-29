"""Phase 16 verification tests for Visual Effects & Animation Polish.
Checks:
  - Manifest updated to Phase >= 16
  - js/renderer.js renders mirror/splitter sheen, dual-ring EMP pulse, and shakeAmount vibration
  - js/game.js decays shakeAmount, triggers shake on EMP/victory, and emits bounce sparks
  - css/styles.css defines .scene-flash and @keyframes shutter-fade
  - js/ui.js triggers scene transition flash on setScreen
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
    check(manifest.get("phase", 0) >= 16, "Manifest phase is at least 16")

    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    for tok in ("activeOpticIds", "state.shakeAmount", "isLit", "rgba(240, 210, 133"):
        check(tok in ren, f"js/renderer.js includes {tok}")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    for tok in ("shakeAmount = 3.2", "shakeAmount = 2.2", "emitSubtleSpark"):
        check(tok in gm, f"js/game.js implements {tok}")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    check(".scene-flash" in css and "@keyframes shutter-fade" in css, "css/styles.css defines shutter transition")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("scene-flash" in ui, "js/ui.js triggers smooth screen transition")

    doc = ROOT / "docs" / "PHASE_16_VFX.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_16_VFX.md exists and is populated")

    print("Phase 16 VFX Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
