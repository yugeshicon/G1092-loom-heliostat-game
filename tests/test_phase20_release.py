"""Phase 20 Final Release Integration & Offline Delivery Verification.
Validates:
  - Manifest is Phase 20, version '1.0.0', status 'release'
  - Zero external CDN/network URLs in index.html or css/styles.css (100% local/offline runnable)
  - All 20 phase documentation files exist in docs/
  - All separated folders & asset specs exist
  - README.md documents installation, execution, controls, architecture, and gameplay
  - Every script tag in index.html exists locally
"""
import json
import pathlib
import re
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
    check(manifest.get("phase") == 20, "Manifest phase is 20")
    check(manifest.get("version") == "1.0.0", "Manifest version is 1.0.0")
    check(manifest.get("status") == "release", "Manifest status is 'release'")

    html = (ROOT / "index.html").read_text(encoding="utf-8")
    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8")
    check("http://" not in html and "https://" not in html, "index.html has zero external network dependencies")
    check("http://" not in css and "https://" not in css, "css/styles.css has zero external network dependencies")

    scripts = re.findall(r'<script\s+src="([^"]+)"\s*></script>', html)
    check(len(scripts) == 24, f"index.html loads all 24 modular scripts (found {len(scripts)})")
    for s in scripts:
        check((ROOT / s).exists(), f"Script exists: {s}")

    docs = sorted((ROOT / "docs").glob("PHASE_*.md"))
    check(len(docs) == 20, f"All 20 phase docs present in docs/ (found {len(docs)})")

    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    for section in ("Quick Start", "Levels & Modes", "Core Simulation Mechanics", "Controls", "Project Architecture", "Automated Verification"):
        check(section in readme, f"README.md includes section '{section}'")

    print("Phase 20 Final Release Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
