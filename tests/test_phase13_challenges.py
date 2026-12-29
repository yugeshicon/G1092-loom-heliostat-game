"""Phase 13 verification tests for Advanced Level 2 Challenges.
Validates:
  - Manifest updated to Phase >= 13
  - js/simulation/challenges.js implements getStageObjectives, createState, evaluate
  - Level 2 adds solar drift, dual moving collectors, rapidReposition, EMP & tangled threads
  - index.html loads challenges.js and defines #hud-challenge-pill
  - js/game.js & js/ui.js integrate live challenge progress tracking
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
    check(manifest.get("phase", 0) >= 13, "Manifest phase is at least 13")

    ch = (ROOT / "js" / "simulation" / "challenges.js").read_text(encoding="utf-8")
    for tok in ("getStageObjectives", "createState", "evaluate", "relay-chain", "sync-rhythm", "rapid-weave"):
        check(tok in ch, f"js/simulation/challenges.js implements {tok}")

    lv = (ROOT / "js" / "levels.js").read_text(encoding="utf-8")
    blk = lv.split("STAGE 2:")[1].split("STAGE 3:")[0]
    check("rapidReposition: true" in blk, "Level 2 enables rapidReposition")
    check("drift:" in blk, "Level 2 features drifting sunlight")
    check(blk.count("collectorMotion:") >= 2, "Level 2 has at least 2 moving collectors")
    check("empEnabled: true" in blk and "hasTangledThreads: true" in blk, "Level 2 combines EMP & tangled threads")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    check("js/simulation/challenges.js" in html and 'id="hud-challenge-pill"' in html,
          "index.html loads challenges.js and includes #hud-challenge-pill")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    check("Challenges.createState" in gm and "Challenges.evaluate" in gm, "js/game.js integrates Challenges")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("hud-challenge-pill" in ui and "challengeEval" in ui, "js/ui.js updates live challenge pill")

    doc = ROOT / "docs" / "PHASE_13_CHALLENGES.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_13_CHALLENGES.md exists and is populated")

    print("Phase 13 Challenges Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
