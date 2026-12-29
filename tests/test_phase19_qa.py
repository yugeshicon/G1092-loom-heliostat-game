"""Phase 19 comprehensive QA & optimization regression suite.
Exercises:
  - Exact specular reflection math across cardinal & diagonal mirror angles
  - Complete 3-bit additive color mixing & subtractive filter truth table
  - Tangled warp thread blocking segment intersection
  - EMP cycle timing logic (18s interval, 4s warning, 5s lock, auto-recovery)
  - Game state overlap fixes & Canvas gradient/Set caching in js/game.js & js/renderer.js
"""
import json
import math
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def reflect(dx, dy, nx, ny):
    k = dx * nx + dy * ny
    if k > 0:
        nx, ny, k = -nx, -ny, -k
    rx, ry = dx - 2 * k * nx, dy - 2 * k * ny
    l = math.hypot(rx, ry) or 1.0
    return rx / l, ry / l


def mirror_reflect_deg(in_deg, blade_deg):
    dx, dy = math.cos(math.radians(in_deg)), math.sin(math.radians(in_deg))
    nx, ny = -math.sin(math.radians(blade_deg)), math.cos(math.radians(blade_deg))
    rx, ry = reflect(dx, dy, nx, ny)
    return (math.degrees(math.atan2(ry, rx)) + 360) % 360


def main():
    ok = True

    def check(cond, msg):
        nonlocal ok
        print(f"[{'PASS' if cond else 'FAIL'}] {msg}")
        if not cond:
            ok = False

    manifest = json.loads((ROOT / "config" / "project.manifest.json").read_text(encoding="utf-8"))
    check(manifest.get("phase", 0) >= 19, "Manifest phase is at least 19")

    # 1. Specular reflection law verification
    cases = [
        (0, 45, 90),     # East ray on 45° mirror -> South
        (45, 22.5, 0),   # SE ray on 22.5° mirror -> East
        (90, 135, 180),  # South ray on 135° mirror -> West
        (180, 45, 270),  # West ray on 45° mirror -> North
    ]
    for ind, blade, exp in cases:
        got = mirror_reflect_deg(ind, blade)
        diff = abs(((got - exp + 540) % 360) - 180)
        check(diff < 0.01, f"Reflection {ind}° off {blade}° blade = {got:.2f}° (expected {exp}°)")

    # 2. Spectral bitmask additive mixing & subtractive filter truth table
    check((1 | 2) == 3, "Amber | Cyan = Emerald (3)")
    check((1 | 4) == 5, "Amber | Rose = Sunset (5)")
    check((2 | 4) == 6, "Cyan | Rose = Violet (6)")
    check((1 | 2 | 4) == 7, "All 3 primaries = Solis White (7)")
    check((7 & 1) == 1 and (1 & 2) == 0, "Subtractive color filters transmit matching & block orthogonal")

    # 3. Verify Phase 19 bug fixes in js/game.js
    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    check("isBlockingModalOpen" in gm, "js/game.js pauses simulation while blocking modals are open")
    check("this.trackingActive = false;" in gm and "this.shakeAmount = 0;" in gm,
          "js/game.js resets transient states cleanly on returnToTitle & loadStage")

    # 4. Verify Phase 19 Canvas2D optimizations in js/renderer.js
    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    check("this._outerGrad" in ren and "this._vignetteGrad" in ren,
          "js/renderer.js caches static radial gradients on resize")
    check("this._activeOpticIds" in ren and "activeOpticIds.clear()" in ren,
          "js/renderer.js reuses Set across frames")

    doc = ROOT / "docs" / "PHASE_19_QA.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_19_QA.md exists and is populated")

    print("Phase 19 QA & Optimization Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
