"""Phase 12 verification tests for EMP Pulse & Switch Lock System.
Checks:
  - Manifest updated to Phase >= 12
  - js/simulation/emp_system.js implements INTERVAL_SEC, WARNING_SEC, LOCK_DURATION_SEC, recordSwitchUse, isLocked, step
  - Level 2 enables empEnabled: true
  - js/game.js guards all 5 switches with guardSwitch(...) and steps EmpSystem
  - js/ui.js updates #hud-emp-pill and .emp-btn-locked states
  - js/renderer.js draws EMP discharge ripple wave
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
    check(manifest.get("phase", 0) >= 12, "Manifest phase is at least 12")

    emp = (ROOT / "js" / "simulation" / "emp_system.js").read_text(encoding="utf-8")
    for tok in ("INTERVAL_SEC", "WARNING_SEC", "LOCK_DURATION_SEC", "recordSwitchUse", "isLocked", "step", "recoveredId"):
        check(tok in emp, f"js/simulation/emp_system.js implements {tok}")

    lv = (ROOT / "js" / "levels.js").read_text(encoding="utf-8")
    check("empEnabled: true" in lv, "Stage 2 enables EMP pulse system")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    check("js/simulation/emp_system.js" in html and 'id="hud-emp-pill"' in html,
          "index.html loads emp_system.js and includes #hud-emp-pill")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    for sw in ("guardSwitch('guides')", "guardSwitch('snap')", "guardSwitch('tracking')", "guardSwitch('solar-hold')", "guardSwitch('hint')"):
        check(sw in gm, f"js/game.js protects switch with {sw}")
    check("EmpSystem.step" in gm, "js/game.js steps EmpSystem")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("hud-emp-pill" in ui and "emp-btn-locked" in ui, "js/ui.js renders EMP pill & disabled switch styling")

    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    check("state.empState.pulseWave" in ren, "js/renderer.js draws EMP shockwave ripple")

    doc = ROOT / "docs" / "PHASE_12_EMP_SYSTEM.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_12_EMP_SYSTEM.md exists and is populated")

    print("Phase 12 EMP System Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
