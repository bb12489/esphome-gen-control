#!/usr/bin/env python3
"""Write the install/OTA manifests for the release workflow (.github/workflows/release.yml).

release_manifest.py BUILT_MANIFEST DEST BOARD VERSION [RELEASE_URL]
    Write DEST/manifest.json for one board from esphome/build-action's manifest. The same file
    serves ESP Web Tools (parts) and the firmware's update entity (ota).
release_manifest.py --boards WIRING_JSON FIRMWARE_DIR VERSION
    Print the installer's board list: boards from Documentation/wiring-profiles.json that
    have a build in FIRMWARE_DIR.
"""

import argparse
import hashlib
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WIRING = ROOT / "Documentation" / "wiring-profiles.json"


def board_info(wiring: Path, board: str) -> dict:
    boards = json.loads(wiring.read_text(encoding="utf-8")).get("boards", [])
    for item in boards:
        if item.get("firmware") == f"{board}.yaml":
            return item
    return {"name": board, "status": ""}


def write_manifest(args: argparse.Namespace) -> int:
    built = json.loads(Path(args.built).read_text(encoding="utf-8"))
    dest = Path(args.dest)
    chip = built["builds"][0]["chipFamily"]
    ota = dest / "firmware.ota.bin"
    md5 = hashlib.md5(ota.read_bytes()).hexdigest()  # noqa: S324 - ESPHome's OTA checksum format
    name = board_info(WIRING, args.board)["name"]
    summary = f"ESP Gen Control {args.version} for the {name}."
    ota_info = {"path": "firmware.ota.bin", "md5": md5, "summary": summary}
    if args.release_url:
        ota_info["release_url"] = args.release_url
    manifest = {
        "name": f"ESP Gen Control · {name}",
        "version": args.version,
        "home_assistant_domain": "esphome",
        "new_install_prompt_erase": True,
        "builds": [
            {
                "chipFamily": chip,
                "parts": [{"path": "firmware.factory.bin", "offset": 0}],
                "ota": ota_info,
            }
        ],
    }
    (dest / "manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")
    print(f"{args.board}: {chip}, {args.version}, md5 {md5}")
    return 0


def list_boards(args: argparse.Namespace) -> int:
    firmware = Path(args.firmware_dir)
    boards = json.loads(Path(args.wiring).read_text(encoding="utf-8")).get("boards", [])
    out = []
    for item in boards:
        board = item.get("firmware", "").removesuffix(".yaml")
        manifest = firmware / board / "manifest.json"
        if board and manifest.is_file():
            chip = json.loads(manifest.read_text(encoding="utf-8"))["builds"][0]["chipFamily"]
            out.append(
                {
                    "id": board,
                    "name": item["name"],
                    "status": item.get("status", ""),
                    "chip": chip,
                    "manifest": f"firmware/{board}/manifest.json",
                }
            )
    json.dump({"version": args.version, "boards": out}, sys.stdout, indent=2)
    print()
    return 0


def main() -> int:
    if len(sys.argv) > 1 and sys.argv[1] == "--boards":
        parser = argparse.ArgumentParser()
        parser.add_argument("--boards", dest="wiring", required=True)
        parser.add_argument("firmware_dir")
        parser.add_argument("version")
        return list_boards(parser.parse_args())
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("built")
    parser.add_argument("dest")
    parser.add_argument("board")
    parser.add_argument("version")
    parser.add_argument("release_url", nargs="?", default="")
    return write_manifest(parser.parse_args())


if __name__ == "__main__":
    sys.exit(main())
