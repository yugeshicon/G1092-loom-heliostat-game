"""Phase 04 verification tests for Game Environment & Background Design.
Validates:
  - Manifest updated to Phase >= 4
  - assets/backgrounds/loft_layers.json lists all required weaving loft layers
  - js/loft_environment.js exports drawBackdrop, drawMirrorMounts, drawCollectorStations
  - js/renderer.js integrates LoftEnvironment, Walnut & Selvedge textures
  - index.html loads js/loft_environment.js before js/renderer.js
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
    check(manifest.get("phase", 0) >= 4, "Manifest phase is at least 4")

    layers_doc = json.loads((ROOT / "assets" / "backgrounds" / "loft_layers.json").read_text(encoding="utf-8"))
    layer_ids = {l["id"] for l in layers_doc.get("layers", [])}
    for req in (
        "arched-windows", "sunlight-shafts", "wooden-floor", "textile-machinery-gears",
        "hanging-banners", "walnut-rafters", "margin-shuttle-tracks",
        "walnut-damask-frame", "mirror-mounts", "collector-stations", "floating-dust-motes"
    ):
        check(req in layer_ids, f"loft_layers.json defines layer '{req}'")

    env = (ROOT / "js" / "loft_environment.js").read_text(encoding="utf-8")
    for token in ("drawBackdrop", "drawMirrorMounts", "drawCollectorStations",
                  "drawArchedWindow", "drawGear", "drawHangingBanner", "drawMarginShuttleTrack"):
        check(token in env, f"js/loft_environment.js defines {token}")

    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    for token in ("LH.LoftEnvironment.drawBackdrop", "LH.LoftEnvironment.drawMirrorMounts",
                  "LH.LoftEnvironment.drawCollectorStations", "getWalnutPattern", "getSelvedgePattern"):
        check(token in ren, f"js/renderer.js integrates {token}")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    env_pos = html.find("js/loft_environment.js")
    ren_pos = html.find("js/renderer.js")
    check(env_pos != -1 and ren_pos != -1 and env_pos < ren_pos,
          "index.html loads js/loft_environment.js before js/renderer.js")

    doc = ROOT / "docs" / "PHASE_04_ENVIRONMENT.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_04_ENVIRONMENT.md exists and is populated")

    print("Phase 04 Environment Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
