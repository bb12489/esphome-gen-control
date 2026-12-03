# Repository guidance

## Firmware and hardware

- The controller logic is in `esphome/generator-core.yaml`; each board file (`esphome/bevrlink-c6-4ch.yaml`, `esphome/waveshare-s3-relay-6ch.yaml`) sets the chip and pins and includes it. Trace changes through the template buttons, start sequence script, and external control input. Preserve the boot delay, failed-start lockout, and relay startup states when editing control paths.
- The INA3221 measures generator output on channel 1 (`dc_voltage`) and the starter battery on channel 2 (`battery_voltage`). The battery reading is available before cranking. Keep pre-start voltage checks tied to channel 2.
- Keep wiring changes consistent with the wiring guide data in `Documentation/wiring-profiles.json` and the README's pin map. Check component settings in the YAML when older comments or guides disagree.
- For local validation, supply the required keys in ignored `esphome/secrets.yaml` using `esphome/secrets.yaml.example` as the template. From the repository root, run `esphome config esphome/bevrlink-c6-4ch.yaml` and `esphome config esphome/waveshare-s3-relay-6ch.yaml`, and for the prebuilt firmware `esphome -s board bevrlink-c6-4ch config esphome/release.yaml` (no secrets needed; its only expected warning is the provisioning-window note). For firmware changes, also compile both board files to check embedded C++ lambdas. When you touch `esphome/cerbo-link.yaml` or the arbitration globals, also compile with its `packages:` include uncommented, since it is off by default.

## Dashboard

- The controller serves the dashboard at its HTTP root using the JavaScript and CSS in `esphome/ui/`. Recompile and upload the firmware to deploy changes to either asset.
- Wiring profiles live in `Documentation/wiring-profiles.json`. The dashboard syncs them from GitHub `main` in the viewer's browser and falls back to a built-in copy. After editing the JSON, run `python3 scripts/embed_wiring_data.py`; `--check` must pass before committing. Keep the schema backward compatible or bump `schema`, since deployed controllers validate synced data against the schema they shipped with.
- The embedded dashboard receives same-origin state updates from `/events` and sends commands through ESPHome HTTP endpoints. Keep assets local and verify entity names and command paths when changing an exposed firmware entity.
