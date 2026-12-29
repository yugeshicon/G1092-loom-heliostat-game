"""Phase 17 verification tests for Win, Lose, Pause & Restart Systems.
Validates:
  - Manifest updated to Phase >= 17
  - Levels 1 & 2 define explicit timeLimitSec failure conditions
  - index.html includes #overlay-gameover, failure metrics & Retry/Stages/Menu buttons
  - js/audio.js exports playFailure
  - js/game.js implements triggerGameOver & stops updates in gameover state
  - js/ui.js wires #btn-fail-retry/#btn-fail-stages/#btn-fail-menu, showGameOver & timer-warning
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
    check(manifest.get("phase", 0) >= 17, "Manifest phase is at least 17")

    lv = (ROOT / "js" / "levels.js").read_text(encoding="utf-8")
    check("timeLimitSec: 180" in lv and "timeLimitSec: 165" in lv,
          "Levels 1 & 2 define explicit timeLimitSec conditions")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    for tok in ('id="overlay-gameover"', 'id="fail-collectors"', 'id="fail-time-limit"',
                'id="fail-illum-time"', 'id="fail-accuracy"', 'id="btn-fail-retry"',
                'id="btn-fail-stages"', 'id="btn-fail-menu"'):
        check(tok in html, f"index.html includes {tok}")

    aud = (ROOT / "js" / "audio.js").read_text(encoding="utf-8")
    check("playFailure" in aud, "js/audio.js exports playFailure")

    gm = (ROOT / "js" / "game.js").read_text(encoding="utf-8")
    for tok in ("triggerGameOver", "mode === 'gameover'", "overlay-gameover", "playFailure"):
        check(tok in gm, f"js/game.js integrates {tok}")

    ui = (ROOT / "js" / "ui.js").read_text(encoding="utf-8")
    for tok in ("btn-fail-retry", "btn-fail-stages", "btn-fail-menu", "showGameOver", "timer-warning"):
        check(tok in ui, f"js/ui.js handles {tok}")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    check(".gameover-panel" in css and ".timer-warning" in css, "css/styles.css styles gameover & timer warning")

    doc = ROOT / "docs" / "PHASE_17_GAME_STATES.md"
    check(doc.exists() and doc.stat().st_size > 200, "docs/PHASE_17_GAME_STATES.md exists and is populated")

    print("Phase 17 Game States Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
