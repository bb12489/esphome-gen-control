# Changelog

Notable changes to ESP Gen Control. Earlier alpha releases are listed on the [releases page](https://github.com/bb12489/esphome-gen-control/releases).

## Unreleased

### Added
- **Embedded dashboard:** served by the controller, with light and dark themes and a phone layout. It replaces the standalone PWA.
- **Generator Model:** pick your generator (12 models, or Other) and the controller sets its relay profile; the wiring guide opens on that model.
- **Relay profiles:** five, selectable at runtime: Predator 5000, maintained two-wire, momentary start/stop, key switch (ignition + crank with optional preheat), and single push-button.
- **Wiring guide:** a tab in the dashboard and a standalone page. Generator profiles live in `Documentation/wiring-profiles.json` and sync from GitHub.
- **Solar / inverter auto-start:** contact steady time, minimum run and cooldown, plus an optional Cerbo GX link over MQTT with fail-safe rules.
- **Automation:** battery charge run, weekly exercise run, two schedule slots (NTP or Home Assistant time) and quiet hours.
- **Status and control:** start source and Run Summary, "Auto-start armed" indicator, travel / storage mode and a 20-event activity log.
- **Run arbitration:** when several automatic sources request the generator, it stops only after all of them have released it.
- **Run detection source:** take the "generator running" signal from the local sensor, a Home Assistant entity (numeric or on/off) or a Victron Cerbo GX over MQTT, with Remote Run Threshold, Run Confirmation Timeout and a Run Detection Status readout.
- MIT license.

### Changed
- **Cerbo link:** now optional at build time (off by default), saving about 7% of flash.
- **Logging:** level lowered to INFO.
- **Status text:** status text sensors publish only when their text changes.
- **Timers:** per-second timers merged into one.
- **Home Assistant metadata:** settings are categorized as configuration and status readouts as diagnostic. Hour values use `h` with the duration device class. All template text sensors publish only on change. GPIO15's strapping-pin warning is documented and silenced.
- **Embed script:** `scripts/embed_wiring_data.py` uses argparse and passes ruff.

### Security
- **Firmware upload:** closed the unauthenticated `/update` endpoint on the dashboard port (`web_server: ota: false`).
- **OTA:** updates now use the API encryption key instead of a password. The YAML documents the one-time migration.
- **Fallback hotspot:** its password moved from the YAML to `fallback_ap_password` in secrets.yaml.
- **Dashboard login:** an optional login block for the dashboard (`web_server: auth`).

### Fixed
- **Cerbo link:** removed the fixed MQTT client ID, so several controllers can share one Cerbo broker. The keepalive no longer makes the Cerbo republish every topic: it uses `suppress-republish` plus read requests for the two values it follows.
- **Lockout check:** the failed-start lockout is now checked in one place.
- **Comments and docs:** stale firmware comments, and the documented key-generation command.

### Removed
- **Standalone PWA:** removed, along with outdated installation guides, the old wiring diagram and a saved third-party product page.
