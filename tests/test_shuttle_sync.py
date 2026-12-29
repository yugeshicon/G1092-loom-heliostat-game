"""Phase 08 verification tests for Shuttle-Weft Movement Synchronization.
Validates:
  - Manifest updated to Phase >= 8
  - js/simulation/shuttle_sync.js exports createState, step, getWeaveMultiplier, SYNC_MULTIPLIER
  - js/audio.js implements playShuttleBeat
  - js/game.js steps shuttleSync and multiplies weave charge rate via getWeaveMultiplier
  - js/renderer.js draws drawSyncShuttleTrack with golden plumb-line & SYNC ×2.4 badge
  - index.html loads shuttle_sync.js and defines #hud-sync-pill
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
    check(manifest.get("phase", 0) >= 8, "Manifest phase is at least 8")

    sy = (ROOT / "js" / "simulation" / "shuttle_sync.js").read_text(encoding="utf-8")
    for tok in ("createState", "step", "getWeaveMultiplier", "SYNC_MULTIPLIER", "in-sync", "missed-beat"):
        check(tok in sy, f"js/simulation/shuttle_sync.js implements {tok}")

    aud = (ROOT / "js" / "audio.js").read_text(encoding="utf-8")
    check("playShuttleBeat" in aud, "js/audio.js exports playShuttleBeat")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    check("js/simulation/shuttle_sync.js" in html and 'id="hud-sync-pill"' in html,
          "index.html loads shuttle_sync.js and includes #hud-sync-pill")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    for tok in ("ShuttleSync.createState", "ShuttleSync.step", "ShuttleSync.getWeaveMultiplier", "playShuttleBeat"):
        check(tok in gm, f"js/game.js integrates {tok}")

    ren = (ROOT / "js" / "renderer.js").read_text(encoding="utf-8")
    check("drawSyncShuttleTrack" in ren and "SYNC ×2.4" in ren, "js/renderer.js renders synchronized shuttle track")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    check("hud-sync-pill" in ui and "shuttleSync" in ui, "js/ui.js updates live sync pill")

    doc = ROOT / "docs" / "PHASE_08_SHUTTLE_SYNC.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_08_SHUTTLE_SYNC.md exists and is populated")

    print("Phase 08 Shuttle-Sync Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
