# Repository guidance

## Coordination

Astra coordinates work in this repository. When the user asks to dispatch tasks or subagents, use the Orca orchestration skill and select Sol for each worker. Astra scopes the assignments, reviews the returned changes together, and verifies the result. If the skill is unavailable when dispatch is requested, tell the user before substituting another mechanism.

## Firmware and hardware

- The controller configuration is in `esphome/predator5000-esphome.yaml`. Trace changes through the template buttons, start sequence script, and external control input. Preserve the boot delay, failed-start lockout, and relay startup states when editing control paths.
- The INA3221 measures generator output on channel 1 (`dc_voltage`) and the starter battery on channel 2 (`battery_voltage`). The battery reading is available before cranking. Keep pre-start voltage checks tied to channel 2.
- Keep wiring changes consistent with the applicable Bevrlink or custom PCB installation guide and the wiring diagram in `Documentation/`. Check component settings in the YAML when older comments or guides disagree.
- For local validation, supply the required keys in ignored `esphome/secrets.yaml` using `esphome/secrets.yaml.example` as the template. From the repository root, run `esphome config esphome/predator5000-esphome.yaml`. For firmware changes, also run `esphome compile esphome/predator5000-esphome.yaml` to check embedded C++ lambdas.

## Dashboard

- The controller serves the dashboard at its HTTP root using the JavaScript and CSS in `esphome/ui/`. Recompile and upload the firmware to deploy changes to either asset.
- Wiring profiles live in `Documentation/wiring-profiles.json`. The dashboard syncs them from GitHub `main` in the viewer's browser and falls back to a built-in copy. After editing the JSON, run `python3 scripts/embed_wiring_data.py`; `--check` must pass before committing. Keep the schema backward compatible or bump `schema`, since deployed controllers validate synced data against the schema they shipped with.
- The embedded dashboard receives same-origin state updates from `/events` and sends commands through ESPHome HTTP endpoints. Keep assets local and verify entity names and command paths when changing an exposed firmware entity.
