# Changelog

Notable changes to ESP Gen Control. Earlier alpha releases are listed on the [releases page](https://github.com/bb12489/esphome-gen-control/releases).

## Unreleased

### Added
- **Embedded dashboard:** served by the controller, with light and dark themes and a phone layout. It replaces the standalone PWA.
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

### Removed
- **Standalone PWA:** removed, along with outdated installation guides, the old wiring diagram and a saved third-party product page.
