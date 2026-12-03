# Changelog

Notable changes to ESP Gen Control. Versions follow 0.1.0, 0.1.1, 0.1.2 and so on; each release is on the [releases page](https://github.com/bb12489/esphome-gen-control/releases), and the controller installs new ones from the dashboard.

## 0.1.1 (2026-12-03)

### Changed
- **Relay setup:** the dashboard shows **Relay Profile** only while **Generator Model** is "Other (choose Relay Profile)", since a named model already sets the profile.
- **Relay settings without run feedback:** Generator Model, Relay Profile and the relay timings no longer need fresh run feedback, so they can be set before run detection is wired. They are still refused while the generator is last known running, during a start or stop, with any relay on, or while the auto-start contact requests a run.
- **Wiring guide:** all four relays are shown side by side in the board's relay order, each with its terminals, wire colors and note, instead of one relay per step. Relays a model does not use are marked "Not used".

## 0.1.0 (2026-12-02)

First numbered release; the earlier alpha pre-releases were removed.

### Upgrade notes
- **Predator 5000 kill circuit (K2):** K2 is no longer driven inverted. It is now energized only while the generator runs, so it draws no current at idle and a controller that loses power or crashes leaves the engine killed. Wire the cut Gray kill wire to K2 **COM and NC** (switch end to COM, harness end to NC) and leave the engine switch in OFF. An install that had the Gray wire on K2 COM and NO must move it from NO to NC when it installs this release, or the engine is killed while running.
- **Config files:** `esphome/predator5000-esphome.yaml` is replaced by an entry file per board (for example `esphome/bevrlink-c6-4ch.yaml`). Settings that were substitutions (time zone, Home Assistant entity, Cerbo) are now set from the dashboard.

### Added
- **Boards:** Olimex ESP32-C6-EVB (recommended; pins verified against its KiCad netlist), Waveshare ESP32-S3-Relay-6CH (recommended) and ESP32-C5-EVB, besides the Bevrlink reference board. One prebuilt firmware per board.
- **Board input run detection:** on boards with opto inputs, Run Detection Source "Board input (IN1)" reads the generator's 12 V DC output (or any run-only signal) with no extra hardware.
- **Prebuilt firmware and browser installer:** each release builds firmware for every board in `esphome/boards/` and publishes it, with a browser installer (ESP Web Tools), to GitHub Pages. No secrets are built in: WiFi is set in the installer (Improv) or the `Generator Setup` hotspot (open only within 15 minutes of power-on, before WiFi connects), and Home Assistant sets the API key when it adopts the controller.
- **Firmware updates:** prebuilt firmware checks GitHub Pages for new releases; "Install Firmware Update" installs one only while the generator is stopped and all relays are off.
- **Runtime settings:** "Home Assistant Run Entity", "Time Zone" (common zones, or the build default), and the Cerbo Broker, Portal ID, Relay and VE.Bus Instance are now set from the dashboard or Home Assistant instead of in the YAML.
- **Board files:** one firmware file per relay board, sharing `generator-core.yaml`. Supported: Bevrlink 4-channel ESP32-C6 (`bevrlink-c6-4ch.yaml`, tested) and Waveshare ESP32-S3-Relay-6CH (`waveshare-s3-relay-6ch.yaml`, untested). A "Relay Board" diagnostic sensor reports the board.
- **Wiring guide relay boards:** pick your relay board (it follows the controller's board) and the steps use that board's relay labels and pins, for example CH1–CH4 on the Waveshare. Boards live in `Documentation/wiring-profiles.json` and sync from GitHub.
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
- **Config layout:** board definitions moved to `esphome/boards/`; WiFi, API and OTA moved to `network-diy.yaml` (your own build) and `network-release.yaml` (prebuilt). The `ha_run_sensor` / `ha_run_binary_sensor` substitutions are replaced by the single `ha_run_entity` default. The device's friendly name is now "Generator Controller" (set `friendly_name` in your entry file to keep another).
- **Config file:** `esphome/predator5000-esphome.yaml` is replaced by `esphome/generator-core.yaml` plus a board file. Bevrlink users compile `esphome/bevrlink-c6-4ch.yaml`; the device name stays `generator-controller`, so OTA updates and Home Assistant are unaffected. Move personal substitutions (time zone, Home Assistant entity, Cerbo settings) into the board file.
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
- **Predator 5000 wiring guide:** the kill step now cuts the Gray wire and runs it through K2 COM/NC in series (a contact across the switch terminals cannot remove the kill while the switch is in OFF), and K3 is described as in parallel with the switch's RUN contacts.
- **Cerbo link:** removed the fixed MQTT client ID, so several controllers can share one Cerbo broker. The keepalive no longer makes the Cerbo republish every topic: it uses `suppress-republish` plus read requests for the two values it follows.
- **Lockout check:** the failed-start lockout is now checked in one place.
- **Comments and docs:** stale firmware comments, and the documented key-generation command.

### Removed
- **Standalone PWA:** removed, along with outdated installation guides, the old wiring diagram and a saved third-party product page.
