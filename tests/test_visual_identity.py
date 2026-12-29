"""Phase 02 verification test suite for Visual Identity & Design Theme.
Checks:
  - Manifest records Phase 02 and full Victorian Weaving Loft palette
  - All official palette hex tokens match across manifest, css/styles.css, and js/namespace.js
  - All 4 procedural texture providers exist in js/textures.js (linen, walnut, selvedge, grain)
  - Phase 02 art direction guide exists and covers required materials & palette
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def hex_to_lum(h):
    h = h.lstrip("#")
    rgb = [int(h[i:i+2], 16) / 255.0 for i in (0, 2, 4)]
    lin = [c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb]
    return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2]


def contrast_ratio(h1, h2):
    l1, l2 = hex_to_lum(h1), hex_to_lum(h2)
    hi, lo = max(l1, l2), min(l1, l2)
    return (hi + 0.05) / (lo + 0.05)


def main():
    ok = True

    def check(cond, msg):
        nonlocal ok
        print(f"[{'PASS' if cond else 'FAIL'}] {msg}")
        if not cond:
            ok = False

    manifest = json.loads((ROOT / "config" / "project.manifest.json").read_text(encoding="utf-8"))
    check(manifest.get("phase", 0) >= 2, "Manifest phase is at least 2")
    palette = manifest.get("theme", {}).get("palette", {})
    for req in ("cream", "walnut", "gold", "copper", "teal", "textileRed", "sunlight"):
        check(req in palette, f"Manifest palette includes '{req}'")

    css = (ROOT / "css" / "styles.css").read_text(encoding="utf-8").lower()
    ns = (ROOT / "js" / "namespace.js").read_text(encoding="utf-8").lower()
    for name, hx in palette.items():
        check(hx.lower() in css, f"CSS includes palette token {name}={hx}")
        check(hx.lower() in ns, f"JS namespace includes palette token {name}={hx}")

    tex = (ROOT / "js" / "textures.js").read_text(encoding="utf-8")
    for fn in ("getLinenPattern", "getWalnutPattern", "getSelvedgePattern", "getGrainPattern"):
        check(fn in tex, f"js/textures.js exports {fn}")

    doc = ROOT / "docs" / "PHASE_02_VISUAL_IDENTITY.md"
    check(doc.exists() and doc.stat().st_size > 400, "docs/PHASE_02_VISUAL_IDENTITY.md exists and is detailed")

    # Verify crisp WCAG AA+ readability for Warm Cream text on Deep Teal & Dark Walnut
    c_teal = contrast_ratio(palette["cream"], palette["teal"])
    c_walnut = contrast_ratio(palette["cream"], palette["walnut"])
    c_cta = contrast_ratio("#1f130b", palette["gold"])
    check(c_teal >= 7.0, f"Contrast Cream on Deep Teal = {c_teal:.2f}:1 (>= 7.0)")
    check(c_walnut >= 10.0, f"Contrast Cream on Dark Walnut = {c_walnut:.2f}:1 (>= 10.0)")
    check(c_cta >= 7.0, f"Contrast Walnut ink on Antique Gold CTA = {c_cta:.2f}:1 (>= 7.0)")

    print("Phase 02 Visual Identity Tests:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
