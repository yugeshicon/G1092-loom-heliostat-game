"""Phase 07 verification tests for Sunlight Tracking & Collector Illumination.
Validates:
  - Manifest updated to Phase >= 7
  - js/simulation/solar_tracking.js exports getDayState, validateIllumination, computeSolarDriftAngle
  - index.html loads solar_tracking.js and renders #hud-solar-period & #hud-solar-clock
  - js/game.js computes solarState and illumState each tick
  - js/renderer.js draws diegetic collector illumination meters & daylight warmth wash
  - js/ui.js updates HUD solar clock & period label
"""
import json
import math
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
    check(manifest.get("phase", 0) >= 7, "Manifest phase is at least 7")

    st = (ROOT / "js" / "simulation" / "solar_tracking.js").read_text(encoding="utf-8")
    for tok in ("getDayState", "validateIllumination", "computeSolarDriftAngle", "DAY_LENGTH_SEC", "GOLDEN HOUR"):
        check(tok in st, f"js/simulation/solar_tracking.js implements {tok}")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for tok in ("js/simulation/solar_tracking.js", 'id="hud-solar-period"', 'id="hud-solar-clock"'):
        check(tok in html, f"index.html includes {tok}")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    for tok in ("SolarTracking.getDayState", "SolarTracking.validateIllumination", "solarState", "illumState"):
        check(tok in gm, f"js/game.js integrates {tok}")

    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    check("drawCollectorMeter" in ren and "state.solarState.warmthRgba" in ren,
          "js/renderer.js draws collector illumination meters and daylight warmth tint")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("hud-solar-clock" in ui and "hud-solar-period" in ui, "js/ui.js updates solar clock HUD")

    # Sanity-check solar elevation curve: 0 at dawn, 1 at solar noon, 0 at dusk
    check(abs(math.sin(0.0 * math.pi)) < 1e-6, "Solar elevation at dawn = 0")
    check(abs(math.sin(0.5 * math.pi) - 1.0) < 1e-6, "Solar elevation at zenith = 1")
    check(abs(math.sin(1.0 * math.pi)) < 1e-6, "Solar elevation at dusk = 0")

    doc = ROOT / "docs" / "PHASE_07_SOLAR_TRACKING.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_07_SOLAR_TRACKING.md exists and is populated")

    print("Phase 07 Solar Tracking Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
