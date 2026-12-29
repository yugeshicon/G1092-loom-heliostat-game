"""Phase 14 verification tests for Game HUD & Information Display.
Checks:
  - Manifest updated to Phase >= 14
  - js/ui/hud_telemetry.js implements HudTelemetry (init, update, setOpen, compassDir)
  - index.html includes #btn-telemetry, #hud-telemetry-drawer, and all telemetry readouts
  - css/styles.css defines smooth drawer transitions & textile styling
  - js/ui.js refreshes HudTelemetry on updateHud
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
    check(manifest.get("phase", 0) >= 14, "Manifest phase is at least 14")

    ht = (ROOT / "js" / "ui" / "hud_telemetry.js").read_text(encoding="utf-8")
    for tok in ("HudTelemetry", "compassDir", "tel-sun-angle", "tel-active-nodes",
                "tel-mirror-list", "tel-collectors-list", "tel-shuttle-pos", "tel-emp-status", "tel-objectives-list"):
        check(tok in ht, f"js/ui/hud_telemetry.js implements {tok}")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for tok in ('id="btn-telemetry"', 'id="hud-telemetry-drawer"', 'id="btn-close-telemetry"',
                'id="tel-sun-angle"', 'id="tel-shuttle-dot"', 'js/ui/hud_telemetry.js'):
        check(tok in html, f"index.html includes {tok}")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    check(".telemetry-drawer" in css and ".drawer-open" in css and ".tel-shuttle-gauge" in css,
          "css/styles.css styles telemetry drawer & gauge")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("LH.UIComponents.HudTelemetry.update" in ui, "js/ui.js refreshes HudTelemetry")

    doc = ROOT / "docs" / "PHASE_14_HUD.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_14_HUD.md exists and is populated")

    print("Phase 14 HUD Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
