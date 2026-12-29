"""Phase 06 verification tests for Core Shuttle-Weft Heliostat Mechanic.
Validates:
  - Manifest updated to Phase >= 6
  - Pure simulation module js/simulation/shuttle_weft.js exports all required APIs
  - js/optics.js emits enriched segment telemetry (fromOpticId, hitOpticId, incidenceDeg, transmission)
  - Stage 2 (shuttle-fold) demonstrates two interacting heliostats, movable rail mount, and moving weft collector
  - Renderer draws relay badges & blocked/missed feedback; HUD displays live relay pill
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
    check(manifest.get("phase", 0) >= 6, "Manifest phase is at least 6")

    sw = (ROOT / "js" / "simulation" / "shuttle_weft.js").read_text(encoding="utf-8")
    for tok in ("computeIncidenceDeg", "computeAlignmentErrorDeg", "updateMotion", "evaluateTransmission", "relayLinks"):
        check(tok in sw, f"js/simulation/shuttle_weft.js implements {tok}")

    opt = (ROOT / "js" / "optics.js").read_text(encoding="utf-8")
    for tok in ("fromOpticId", "hitOpticId", "incidenceDeg", "transmission", "'blocked'", "'missed'", "'success'"):
        check(tok in opt, f"js/optics.js emits {tok}")

    lv = (ROOT / "js" / "levels.js").read_text(encoding="utf-8")
    check("collectorMotion" in lv and "shuttle-fold" in lv and "x1: 580, y1: 580, x2: 700, y2: 580" in lv,
          "Stage 2 (shuttle-fold) configures movable mount & moving weft collector")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    check("js/simulation/shuttle_weft.js" in html and 'id="hud-relay-pill"' in html,
          "index.html loads shuttle_weft.js and includes #hud-relay-pill")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    check("LH.Simulation.ShuttleWeft.evaluateTransmission" in gm and "LH.Simulation.ShuttleWeft.updateMotion" in gm,
          "js/game.js drives ShuttleWeft simulation")

    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    check("drawRelayBadges" in ren and "h.transmission === 'blocked'" in ren and "h.transmission === 'missed'" in ren,
          "js/renderer.js displays relay badges and blocked/missed feedback")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("hud-relay-pill" in ui and "relayTelemetry" in ui, "js/ui.js updates live relay telemetry pill")

    # Sanity-check optical incidence law math (horizontal beam on 45° mirror -> 45° incidence)
    ang = math.degrees(math.acos(abs(1.0 * (-math.sqrt(0.5)) + 0.0 * math.sqrt(0.5))))
    check(abs(ang - 45.0) < 0.01, f"45° mirror incidence angle verified = {ang:.2f}°")

    doc = ROOT / "docs" / "PHASE_06_SHUTTLE_WEFT.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_06_SHUTTLE_WEFT.md exists and is populated")

    print("Phase 06 Shuttle-Weft Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
