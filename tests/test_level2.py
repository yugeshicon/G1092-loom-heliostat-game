"""Phase 11 verification tests for Level 2: The Tangled Weaving Loft.
Validates:
  - Manifest updated to Phase >= 11 and Level 2 title updated
  - js/simulation/tangled_threads.js exports updateThreads
  - js/optics.js checks scene.tangledThreads and blocks beams with kind='tangle'
  - Level 2 includes splitter, 3 mirrors, extended rail, moving collector, 2 tangled warp threads, 2 pillars, 4 spools
  - js/renderer.js draws braided tangled warp threads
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
    check(manifest.get("phase", 0) >= 11, "Manifest phase is at least 11")
    lv2_meta = manifest.get("corePlayableLevels", [{}, {}])[1]
    check(lv2_meta.get("title") == "The Tangled Weaving Loft", "Manifest Level 2 title updated")

    tt = (ROOT / "js" / "simulation" / "tangled_threads.js").read_text(encoding="utf-8")
    check("updateThreads" in tt and "TangledThreads" in tt, "js/simulation/tangled_threads.js exports updateThreads")

    opt = (ROOT / "js" / "optics.js").read_text(encoding="utf-8")
    check("tangledThreads" in opt and "'tangle'" in opt, "js/optics.js handles tangledThreads blocking")

    lv = (ROOT / "js" / "levels.js").read_text(encoding="utf-8")
    blk = lv.split("STAGE 2:")[1].split("STAGE 3:")[0]
    for tok in (
        "title: 'The Tangled Weaving Loft'",
        "hasTangledThreads: true",
        "tangledThreads:",
        "id: 'tw1'", "id: 'tw2'",
        "id: 's1'", "id: 'm1'", "id: 'm2'", "id: 'm3'",
        "x1: 450, y1: 560, x2: 670, y2: 560",
        "collectorMotion:", "id: 'n4'"
    ):
        check(tok in blk, f"Level 2 block includes {tok}")

    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    check("drawTangledThreads" in ren, "js/renderer.js renders tangled warp threads")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    check("js/simulation/tangled_threads.js" in html, "index.html loads tangled_threads.js")

    doc = ROOT / "docs" / "PHASE_11_LEVEL_2.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_11_LEVEL_2.md exists and is populated")

    print("Phase 11 Level 2 Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
