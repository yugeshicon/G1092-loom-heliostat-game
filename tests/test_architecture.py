"""Phase 01 verification test suite for G1092: Loom Heliostat.
Validates:
  - Project manifest JSON schema & core fields (20 phases, 2 core playable levels)
  - Full scalable folder separation (html, css, js, ui, simulation, levels, utils, assets, sprites, audio, backgrounds, docs, config, tests)
  - Formal level JSON schema validity
  - Required architecture documentation presence and non-empty content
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

    # 1. Manifest checks
    manifest_path = ROOT / "config" / "project.manifest.json"
    check(manifest_path.exists(), "config/project.manifest.json exists")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    check(manifest.get("code") == "G1092", "Project code is G1092")
    check(manifest.get("totalPhases") == 20, "Manifest defines exactly 20 phases")
    check(len(manifest.get("corePlayableLevels", [])) >= 2, "Manifest defines at least 2 core playable levels")

    # 2. Required directories exist
    for key, rel in manifest.get("directories", {}).items():
        p = ROOT / rel
        check(p.exists() and p.is_dir(), f"Directory '{key}' exists at {rel}")

    # 3. Spectral bitmask consistency with js/namespace.js
    ns_text = (ROOT / "js" / "namespace.js").read_text(encoding="utf-8")
    for name, val in manifest.get("spectralBitmasks", {}).items():
        check(f"{name.upper()}: {val}" in ns_text, f"Bitmask {name}={val} matches js/namespace.js")

    # 4. Core two levels present in js/levels.js
    levels_text = (ROOT / "js" / "levels.js").read_text(encoding="utf-8")
    for lv in manifest.get("corePlayableLevels", []):
        check(f"id: '{lv['id']}'" in levels_text, f"Core level '{lv['id']}' present in js/levels.js")

    # 5. Level schema valid JSON with required keys
    schema_path = ROOT / "js" / "levels" / "level_schema.json"
    check(schema_path.exists(), "js/levels/level_schema.json exists")
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    for req_key in ("id", "chapter", "title", "suns", "optics", "nodes"):
        check(req_key in schema.get("required", []), f"Level schema requires '{req_key}'")

    # 6. Architecture docs & hygiene
    for doc_rel in ("README.md", ".gitignore", "docs/PHASE_01_ARCHITECTURE.md"):
        p = ROOT / doc_rel
        check(p.exists() and p.stat().st_size > 80, f"Document {doc_rel} exists and is populated")

    print("Phase 01 Architecture Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
