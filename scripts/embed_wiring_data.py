#!/usr/bin/env python3
"""Copy Documentation/wiring-profiles.json into the dashboard's built-in fallback.

The dashboard syncs wiring profiles from GitHub, but ships this copy so the guide
works offline. Run after editing the JSON, then rebuild the firmware:

    python3 scripts/embed_wiring_data.py          # update esphome/ui/dashboard.js
    python3 scripts/embed_wiring_data.py --check  # exit 1 if the copy is out of date
"""

import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "Documentation" / "wiring-profiles.json"
SCRIPT = ROOT / "esphome" / "ui" / "dashboard.js"
BLOCK = re.compile(
    r"(/\* wiring-data:begin[^\n]*\*/\n)"
    r"const WIRING_FALLBACK = .*?;\n"
    r"(/\* wiring-data:end \*/)",
    re.S,
)


def compact_json(data: dict) -> str:
    """Serialize on one line and keep the literal safe inside a script file."""
    text = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    for raw, escaped in (("</", "<\\/"), ("\u2028", "\\u2028"), ("\u2029", "\\u2029")):
        text = text.replace(raw, escaped)
    return text


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument(
        "--check",
        action="store_true",
        help="exit 1 if the built-in copy is out of date instead of updating it",
    )
    args = parser.parse_args()

    data = json.loads(DATA.read_text(encoding="utf-8"))
    if data.get("schema") != 1 or not data.get("models"):
        print(f"{DATA}: expected schema 1 with at least one model", file=sys.stderr)
        return 1
    compact = compact_json(data)
    source = SCRIPT.read_text(encoding="utf-8")
    if len(BLOCK.findall(source)) != 1:
        print(f"{SCRIPT}: wiring-data markers not found exactly once", file=sys.stderr)
        return 1
    updated = BLOCK.sub(
        lambda m: f"{m.group(1)}const WIRING_FALLBACK = {compact};\n{m.group(2)}",
        source,
    )
    if args.check:
        if updated != source:
            print(
                "Built-in wiring data is out of date. "
                "Run scripts/embed_wiring_data.py.",
                file=sys.stderr,
            )
            return 1
        print("Built-in wiring data matches Documentation/wiring-profiles.json.")
        return 0
    SCRIPT.write_text(updated, encoding="utf-8")
    target = SCRIPT.relative_to(ROOT)
    print(
        f"Embedded {len(data['models'])} wiring profiles "
        f"({len(compact)} bytes) into {target}."
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
