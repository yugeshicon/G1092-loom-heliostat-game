"""Phase 09 verification tests for Level 1: The First Solar Loom.
Checks:
  - Manifest updated to Phase >= 9 and title updated to 'The First Solar Loom'
  - Level 1 has two rotatable heliostat mirrors, adjustable sun, moving collector, dailyIllumGoal, zero pillars/tangled threads
  - Beginner-friendly objective & tutorialSteps present
  - Victory summary reports Daily Illum %, Solar Clock & Sync count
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
    check(manifest.get("phase", 0) >= 9, "Manifest phase is at least 9")
    lv1_meta = manifest.get("corePlayableLevels", [{}])[0]
    check(lv1_meta.get("title") == "The First Solar Loom", "Manifest Level 1 title is 'The First Solar Loom'")

    lv = (ROOT / "js" / "levels.js").read_text(encoding="utf-8")
    # Extract Level 1 block before Stage 2
    blk = lv.split("STAGE 2:")[0]
    for tok in (
        "title: 'The First Solar Loom'",
        "difficulty: 'Medium'",
        "hasTangledThreads: false",
        "dailyIllumGoal: 100",
        "tutorialSteps:",
        "id: 'm1'",
        "id: 'm2'",
        "adjustable: true",
        "collectorMotion:"
    ):
        check(tok in blk, f"Level 1 block includes {tok}")
    check("type: 'pillar'" not in blk, "Level 1 has zero tangled obstacles/pillars")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("Daily Illum 100%" in ui and "syncHits" in ui, "Victory note displays Daily Illum % and Sync count")

    doc = ROOT / "docs" / "PHASE_09_LEVEL_1.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_09_LEVEL_1.md exists and is populated")

    print("Phase 09 Level 1 Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
