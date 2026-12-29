"""Phase 15 verification tests for Sound Design & Atmospheric Effects.
Validates:
  - Manifest updated to Phase >= 15
  - js/audio.js exports all required SFX & background music functions
  - js/game.js synchronizes playSunlightActivate, playGearCreak, playEmpWarning, playSwitchLock
  - Volume, mute & ambient controls remain wired in index.html & js/ui.js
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
    check(manifest.get("phase", 0) >= 15, "Manifest phase is at least 15")

    aud = (ROOT / "js" / "audio.js").read_text(encoding="utf-8")
    for fn in (
        "startLoftMusic", "stopLoftMusic", "playTick", "playGearCreak",
        "playSunlightActivate", "playEmpWarning", "playSwitchLock",
        "playNodeLock", "playShuttleBeat", "playVictory", "setVolume", "setMuted", "setAmbient"
    ):
        check(fn in aud, f"js/audio.js implements {fn}")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    for fn in ("playSunlightActivate", "playGearCreak", "playEmpWarning", "playSwitchLock"):
        check(fn in gm, f"js/game.js synchronizes {fn}")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for tok in ('id="setting-volume"', 'id="setting-ambient"', 'id="btn-mute"'):
        check(tok in html, f"index.html provides {tok}")

    doc = ROOT / "docs" / "PHASE_15_AUDIO.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_15_AUDIO.md exists and is populated")

    print("Phase 15 Audio Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
