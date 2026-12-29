"""Static integrity audit for Loom Heliostat:
- Verifies all script and stylesheet tags in index.html exist on disk
- Verifies every DOM id referenced in js/ui.js and js/main.js exists in index.html
- Verifies balanced braces/parens/brackets across all JS files
"""
import pathlib
import re
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent


def check_delimiters(path: pathlib.Path):
    text = path.read_text(encoding="utf-8")
    # Remove block comments, single-line comments, and string literals (keeping template exprs balanced)
    i = 0
    n = len(text)
    cleaned = []
    while i < n:
        ch = text[i]
        nxt = text[i + 1] if i + 1 < n else ""
        if ch == "/" and nxt == "*":
            i += 2
            while i + 1 < n and not (text[i] == "*" and text[i + 1] == "/"):
                i += 1
            i += 2
        elif ch == "/" and nxt == "/":
            while i < n and text[i] != "\n":
                i += 1
        elif ch in ("'", '"'):
            q = ch
            i += 1
            while i < n and text[i] != q:
                if text[i] == "\\":
                    i += 1
                i += 1
            i += 1
        elif ch == "`":
            i += 1
            while i < n and text[i] != "`":
                if text[i] == "\\":
                    i += 2
                    continue
                if text[i] == "$" and i + 1 < n and text[i + 1] == "{":
                    i += 2
                    depth = 1
                    while i < n and depth > 0:
                        if text[i] == "{":
                            depth += 1
                        elif text[i] == "}":
                            depth -= 1
                        if depth > 0:
                            cleaned.append(text[i])
                        i += 1
                    continue
                i += 1
            i += 1
        else:
            cleaned.append(ch)
            i += 1
    pairs = {"(": ")", "[": "]", "{": "}"}
    stack = []
    for ch in cleaned:
        if ch in pairs:
            stack.append(pairs[ch])
        elif ch in ")]}":
            if not stack or stack[-1] != ch:
                return f"Unmatched '{ch}' in {path.name}"
            stack.pop()
    if stack:
        return f"Unclosed delimiters in {path.name}: {stack[-5:]}"
    return None


def main():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    scripts = re.findall(r'<script\s+src="([^"]+)"\s*></script>', html)
    styles = re.findall(r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>', html)
    ids_html = set(re.findall(r'id="([^"]+)"', html))

    print(f"Stylesheets: {len(styles)} | Scripts: {len(scripts)} | HTML IDs: {len(ids_html)}")
    ok = True

    for rel in styles + scripts:
        p = ROOT / rel
        if not p.exists():
            print(f"[FAIL] Missing asset: {rel}")
            ok = False

    # Check DOM ID bindings across ui.js and main.js
    for rel in ("js/ui.js", "js/main.js"):
        src = (ROOT / rel).read_text(encoding="utf-8")
        refs = set(re.findall(r"\$\('([^']+)'\)", src))
        refs |= set(re.findall(r"click\('([^']+)'", src))
        refs |= set(re.findall(r"openModal\('([^']+)'\)", src))
        refs |= set(re.findall(r"closeModal\('([^']+)'\)", src))
        refs |= set(re.findall(r"getElementById\('([^']+)'\)", src))
        missing = sorted(refs - ids_html)
        if missing:
            print(f"[FAIL] Missing IDs referenced in {rel}: {missing}")
            ok = False

    # Check HTML buttons all have handlers or data-tool attributes
    buttons = re.findall(r'<button[^>]*id="([^"]+)"[^>]*>', html)
    ui_src = (ROOT / "js/ui.js").read_text(encoding="utf-8")
    unwired = [b for b in buttons if b not in ui_src]
    if unwired:
        print(f"[WARN] Buttons in index.html not explicitly named in ui.js: {unwired}")

    # Check JS delimiter balance
    for rel in scripts:
        err = check_delimiters(ROOT / rel)
        if err:
            print(f"[FAIL] {err}")
            ok = False

    print("Audit result:", "PASS" if ok else "FAIL")
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main()
