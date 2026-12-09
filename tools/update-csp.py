#!/usr/bin/env python3
"""Refresh the script hashes in each page's Content-Security-Policy.

Buck Watch's pages only run inline <script> blocks whose exact SHA-256 hash is
listed in the page's Content-Security-Policy <meta> tag. Changing even one
character inside a <script> block changes its hash, and the browser then
refuses to run that script. Run this after editing any inline script:

    python3 tools/update-csp.py              # updates index.html and contact.html
    python3 tools/update-csp.py page.html    # updates the pages you name

Only the 'sha256-...' entries in script-src are replaced; everything else in
the policy is left as it is. Uses only the Python standard library.
"""
import base64
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_PAGES = ["index.html", "contact.html"]

META = re.compile(r'(<meta http-equiv="Content-Security-Policy" content=")([^"]*)(")')
SCRIPT = re.compile(r"<script>(.*?)</script>", re.S)
HASH = re.compile(r"\s*'sha256-[A-Za-z0-9+/=]+'")


def script_hashes(html: str) -> list[str]:
    return [
        "'sha256-" + base64.b64encode(hashlib.sha256(body.encode("utf-8")).digest()).decode() + "'"
        for body in SCRIPT.findall(html)
    ]


def update(path: Path) -> bool:
    html = path.read_text(encoding="utf-8")
    meta = META.search(html)
    if not meta:
        print(f"{path.name}: no Content-Security-Policy meta tag found, skipped")
        return False

    policy = meta.group(2)
    parts = [p.strip() for p in policy.split(";") if p.strip()]
    hashes = " ".join(script_hashes(html))
    changed = False
    for i, part in enumerate(parts):
        if part.startswith("script-src"):
            base = HASH.sub("", part)
            tokens = base.split()
            # keep 'self' first, put the hashes right after it, then any hosts
            rest = [t for t in tokens[1:] if t != "'self'"]
            new = " ".join(["script-src", "'self'", hashes, *rest]).replace("  ", " ").strip()
            changed = new != part
            parts[i] = new
            break
    else:
        print(f"{path.name}: policy has no script-src, skipped")
        return False

    new_policy = "; ".join(parts)
    if new_policy == policy:
        print(f"{path.name}: already up to date ({len(script_hashes(html))} scripts)")
        return True
    html = html[: meta.start(2)] + new_policy + html[meta.end(2):]
    path.write_text(html, encoding="utf-8")
    print(f"{path.name}: updated hashes for {len(script_hashes(html))} scripts")
    return changed


def main() -> int:
    names = sys.argv[1:] or DEFAULT_PAGES
    ok = True
    for name in names:
        path = (ROOT / name) if not Path(name).is_absolute() else Path(name)
        if not path.exists():
            print(f"{name}: file not found")
            ok = False
            continue
        update(path)
    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())
