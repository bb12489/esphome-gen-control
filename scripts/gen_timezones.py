#!/usr/bin/env python3
"""Regenerate the Time Zone select's options and rule table in esphome/generator-core.yaml.

ESPHome parses time zones only when it builds the firmware, so the select offers a fixed list
whose rules are worked out here with ESPHome's own parser. Run it with the Python that has
ESPHome installed after editing ZONES:

    python scripts/gen_timezones.py          # update esphome/generator-core.yaml
    python scripts/gen_timezones.py --check  # exit 1 if the YAML is out of date
"""

import argparse
import re
import sys
from pathlib import Path

from aioesphomeapi.posix_tz import parse_posix_tz
from esphome.components.time import validate_tz

ROOT = Path(__file__).resolve().parent.parent
CORE = ROOT / "esphome" / "generator-core.yaml"

# (option label, IANA zone). Option 0 of the select is always "Build default".
ZONES = [
    ("UTC", "Etc/UTC"),
    ("US Eastern", "America/New_York"),
    ("US Central", "America/Chicago"),
    ("US Mountain", "America/Denver"),
    ("US Arizona (no DST)", "America/Phoenix"),
    ("US Pacific", "America/Los_Angeles"),
    ("US Alaska", "America/Anchorage"),
    ("US Hawaii", "Pacific/Honolulu"),
    ("Canada Atlantic", "America/Halifax"),
    ("Canada Newfoundland", "America/St_Johns"),
    ("Mexico Central", "America/Mexico_City"),
    ("Brazil (Sao Paulo)", "America/Sao_Paulo"),
    ("UK and Ireland", "Europe/London"),
    ("Central Europe", "Europe/Berlin"),
    ("Eastern Europe", "Europe/Athens"),
    ("South Africa", "Africa/Johannesburg"),
    ("India", "Asia/Kolkata"),
    ("Japan", "Asia/Tokyo"),
    ("Australia Eastern", "Australia/Sydney"),
    ("Australia Queensland", "Australia/Brisbane"),
    ("Australia Central", "Australia/Adelaide"),
    ("Australia Western", "Australia/Perth"),
    ("New Zealand", "Pacific/Auckland"),
]

RULE_TYPES = {
    "NONE": "NONE",
    "MONTH_WEEK_DAY": "MONTH_WEEK_DAY",
    "JULIAN_NO_LEAP": "JULIAN_NO_LEAP",
    "DAY_OF_YEAR": "DAY_OF_YEAR",
}
OPTIONS = re.compile(r"(# tz-options:begin[^\n]*\n)(.*?)(\s*# tz-options:end)", re.S)
TABLE = re.compile(r"(// tz-table:begin[^\n]*\n)(.*?)(\s*// tz-table:end)", re.S)


def rule(r) -> str:
    kind = RULE_TYPES[getattr(r.type, "name", str(r.type)).split(".")[-1]]
    return (
        f"{{{r.time_seconds}, {r.day}, time::DSTRuleType::{kind}, "
        f"{r.month}, {r.week}, {r.day_of_week}}}"
    )


def render(options_indent: str, table_indent: str) -> tuple[str, str]:
    options = [f'{options_indent}- "{label}"' for label, _ in ZONES]
    rows = []
    for label, zone in ZONES:
        tz = parse_posix_tz(validate_tz(zone))
        rows.append(
            f"{table_indent}{{{tz.std_offset_seconds}, {tz.dst_offset_seconds}, "
            f"{rule(tz.dst_start)}, {rule(tz.dst_end)}}},  // {label}: {zone}"
        )
    return "\n".join(options), "\n".join(rows)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--check", action="store_true", help="exit 1 if the YAML is out of date")
    args = parser.parse_args()

    source = CORE.read_text(encoding="utf-8")
    om, tm = OPTIONS.search(source), TABLE.search(source)
    if not om or not tm:
        print(f"{CORE}: tz-options / tz-table markers not found", file=sys.stderr)
        return 1
    opt_indent = re.match(r"\s*", om.group(3).lstrip("\n")).group(0)
    tab_indent = re.match(r"\s*", tm.group(3).lstrip("\n")).group(0)
    options, table = render(opt_indent, tab_indent)
    updated = OPTIONS.sub(lambda m: m.group(1) + options + m.group(3), source, count=1)
    updated = TABLE.sub(lambda m: m.group(1) + table + m.group(3), updated, count=1)
    if args.check:
        if updated != source:
            print("Time zone table is out of date. Run scripts/gen_timezones.py.", file=sys.stderr)
            return 1
        print("Time zone table is up to date.")
        return 0
    CORE.write_text(updated, encoding="utf-8")
    print(f"Wrote {len(ZONES)} time zones into {CORE.relative_to(ROOT)}.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
