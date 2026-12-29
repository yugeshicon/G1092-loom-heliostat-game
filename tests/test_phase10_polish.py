"""Phase 10 verification tests for Level 1 Gameplay Polish & Progression.
Validates:
  - Manifest updated to Phase >= 10
  - js/simulation/telemetry.js exports ACHIEVEMENTS, createSession, stepSession, getSummary, checkUnlocks
  - js/storage.js persists achievements object
  - Victory modal includes Illum Time, Accuracy, Collectors, Grade & Achievements elements
  - js/ui.js dynamically steps through tutorialSteps and populates performance breakdown
  - js/game.js steps telemetry, triggers achievement unlocks, and passes summary to showVictory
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
    check(manifest.get("phase", 0) >= 10, "Manifest phase is at least 10")

    tel = (ROOT / "js" / "simulation" / "telemetry.js").read_text(encoding="utf-8")
    for tok in ("ACHIEVEMENTS", "createSession", "stepSession", "getSummary", "checkUnlocks",
                "first-stitch", "relay-apprentice", "harmonic-beat", "solar-steward", "purist-weaver"):
        check(tok in tel, f"js/simulation/telemetry.js implements {tok}")

    st = (ROOT / "js" / "storage.js").read_text(encoding="utf-8")
    check("achievements:" in st, "js/storage.js persists achievements")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for tok in ("js/simulation/telemetry.js", 'id="victory-illum-time"', 'id="victory-accuracy"',
                'id="victory-collectors"', 'id="victory-grade"', 'id="victory-achievements"'):
        check(tok in html, f"index.html includes {tok}")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    for tok in ("Telemetry.createSession", "Telemetry.stepSession", "Telemetry.getSummary", "Telemetry.checkUnlocks"):
        check(tok in gm, f"js/game.js integrates {tok}")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    for tok in ("tutorialSteps", "victory-illum-time", "victory-accuracy", "victory-collectors", "victory-grade", "ach-badge"):
        check(tok in ui, f"js/ui.js handles {tok}")

    doc = ROOT / "docs" / "PHASE_10_POLISH.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_10_POLISH.md exists and is populated")

    print("Phase 10 Polish & Progression Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
