# ESP Gen Control

Remote start, stop and automation for portable generators, running on a 4-channel ESP32 relay board with [ESPHome](https://esphome.io/). It was built for the **Predator 5000** and supports Honda, Generac, Kohler, Cummins Onan, Champion, Yamaha and other generators: pick your model and it drives the relays to match. It includes a self-hosted web dashboard, solar/inverter auto-start (Victron Cerbo GX, EG4, Sol-Ark and others), schedules and Home Assistant support. Nothing depends on the cloud.

![Dashboard showing a running generator started by the solar contact](Documentation/images/dashboard-dark.png)

## Features

- **Start and stop safely.** Each start is retried a set number of times, then locked out if it keeps failing. A startup delay at boot prevents accidental starts. Every start and stop is confirmed by a run-detection input, not assumed.
- **Solar / inverter auto-start.** A dry contact (2-wire) on GPIO15 requests a run. A steady-time filter ignores relay blips, and minimum run and cooldown settings stop short cycling. Alternatively, follow a **Victron Cerbo GX** relay over WiFi (MQTT) with no cable. If the link is lost, the generator never starts, and a running generator stops after 10 minutes.
- **More automation.**
  - **Battery charge run** *(pending: needs battery-voltage sensing hardware)*: recharges a low starter battery.
  - **Weekly exercise run.**
  - **Two schedule slots.**
  - **Quiet hours.**
  - **Travel / storage mode:** blocks every automatic start.
  - **Shared runs:** when several sources request the generator, it keeps running until all of them have released it.
- **Status at a glance.**
  - who started the generator and for how long;
  - an "Auto-start ARMED" indicator, with the reason when it isn't;
  - a 20-event activity log;
  - starter battery voltage and health *(pending: needs battery-voltage sensing hardware)*;
  - hour meter;
  - oil, air filter, spark plug and carburetor reminders.
- **Pick your generator.** Choose your model from **Generator Model** in the dashboard and the controller drives its relays the right way, no reflashing needed:

  | Generator | Relay profile | Status |
  |---|---|---|
  | Predator 5000 | Predator 5000 | ✅ Tested, confirmed working |
  | Predator 10,000 / 11,500 / 13,000 / 14,500 | Single push-button | ⚠️ Untested |
  | Multiquip DCA25SSIU4F, Kohler 14RESA / RDC2, WINCO ULPSS8B2W/E | Maintained two-wire | ⚠️ Untested |
  | Cummins Onan HGJBB-112xA, Honda EU3000is, Generac GP6500E, Champion 100165 | Momentary start and stop | ⚠️ Untested |
  | Honda EU7000is, Yamaha EF4500iSDE, Kubota GL11000-USA | Key switch (ignition + crank, optional preheat) | ⚠️ Untested |

  > [!WARNING]
  > **The Predator 5000 is the only generator tested so far and confirmed working.** Every other model is mapped from OEM manuals and installation drawings but hasn't been run on real hardware. Check each connection with a meter and the generator's manual, and test carefully. If you get one working, please [open an issue](https://github.com/bb12489/esphome-gen-control/issues) so it can be marked as tested.

  Not listed? Choose **Other** and pick one of the five relay profiles that matches its controls.
- **Interactive wiring guide.** It walks you through each relay connection with wire colors, based on OEM manuals and installation drawings. Wiring guides sync from this repo, so a new model's guide appears without a firmware update (select it as **Other** with its relay profile until the next firmware adds it to the list).
- **Local-first.** The dashboard is served by the controller itself, in light or dark mode, and fits on a phone. Home Assistant discovers every entity through ESPHome's native API, with encryption. Firmware updates install over WiFi.

| | |
|---|---|
| ![Wiring guide for the Honda EU7000is](Documentation/images/wiring-guide-light.png) | ![Dashboard on a phone](Documentation/images/mobile-dark.png) |
| ![Battery charge run and schedules](Documentation/images/automation-dark.png) | ![Activity log](Documentation/images/activity-dark.png) |

## Hardware

You need an ESP32 relay board with at least four relays. Each supported board has its own firmware file in `esphome/`; all of them share the same features, generator models and dashboard.

| Board | Firmware file | Status |
|---|---|---|
| **Bevrlink 4-channel ESP32-C6** (reference): four 12 V relays, 12 V input | `bevrlink-c6-4ch.yaml` | ✅ Tested with the Predator 5000 |
| **[Waveshare ESP32-S3-Relay-6CH](https://docs.waveshare.com/ESP32-S3-Relay-6CH)**: six optocoupler-isolated relays, 7–36 V input, USB-C, DIN-rail case | `waveshare-s3-relay-6ch.yaml` | ⚠️ Untested |

Both run straight from the generator's 12 V starter battery. The firmware uses four relays, which it calls K1–K4; the wiring guide shows them with your board's own labels.

| Role | Bevrlink | Waveshare |
|---|---|---|
| K1 · start / crank | K1 (GPIO10) | CH1 (GPIO1) |
| K2 · kill circuit or stop | K2 (GPIO11) | CH2 (GPIO2) |
| K3 · run / ignition | K3 (GPIO22) | CH3 (GPIO41) |
| K4 · Eco throttle or diesel preheat | K4 (GPIO23) | CH4 (GPIO42) |
| I2C sensor (SDA / SCL) | GPIO6 / GPIO7 | GPIO6 / GPIO7 (header) |
| Auto-start contact (to GND) | GPIO15 | GPIO15 (header) |

**Another board?** Copy the closest board file and change the chip, relay pins and polarity, I2C pins and contact pin; the logic lives in `generator-core.yaml` and doesn't change. Please [open an issue](https://github.com/bb12489/esphome-gen-control/issues) with the board's documentation so it can be added for everyone.

> **Run detection.** The firmware confirms every start and stop against a "generator running" signal. A reliable sensor that wires directly to these relay boards is still being developed. Until then, the controller can take that signal from **Home Assistant** (any entity, from any inverter) or directly from a **Victron Cerbo GX**; see [Run detection source](Documentation/dashboard-setup-guide.md#run-detection-source). Never connect generator AC directly to the board.

## Installation

1. **Wire it up.** Use the wiring guide: open [`Documentation/wiring-guide.html`](Documentation/wiring-guide.html) from a checkout, before the controller is ever powered. Pick your generator and your relay board to see each relay connection.
2. **Configure.** Install [ESPHome](https://esphome.io/guides/installing_esphome) (2026.11 or newer), then create your secrets file:
   ```bash
   cp esphome/secrets.yaml.example esphome/secrets.yaml
   ```
   Fill in `wifi_ssid`, `wifi_password`, `fallback_ap_password` and `api_encryption_key` (generate the key with `openssl rand -base64 32`; it also encrypts OTA updates). Optionally:
   - set your time zone by adding a `timezone:` line to the `substitutions:` of your board file (for example `esphome/bevrlink-c6-4ch.yaml`);
   - to follow a Cerbo GX over WiFi, set the broker address, VRM Portal ID and relay number in `esphome/cerbo-link.yaml`, then uncomment its `packages:` include in your board file. It's off by default because MQTT adds about 7% to the firmware size.
3. **Flash.** Connect the board by USB for the first install. Later updates go over WiFi, encrypted with your API key. A controller still running older firmware with an OTA password needs one migration step; see the comment above `ota:` in the YAML.
   ```bash
   esphome run esphome/bevrlink-c6-4ch.yaml        # or esphome/waveshare-s3-relay-6ch.yaml
   ```
4. **First boot.**
   - Open `http://<controller-ip>/`. If WiFi fails, join the `Generator Fallback` hotspot instead, using your `fallback_ap_password`.
   - Under **Relay setup**, pick your **Generator Model** (or **Other** and a **Relay Profile**) and the **Run Detection Source**.
   - Confirm that run detection reports running and stopped correctly.
   - Test a manual start and stop before enabling any automatic source.

## Using it

- **Dashboard.** **Start generator** and **Stop generator** go through the same safety checks as automatic starts. The status card shows the confirmed engine state, what started it, and whether auto-start is armed. Settings, maintenance, battery charge and schedules sit in collapsible panels below. The theme button switches between system, light and dark.
- **Auto-start.**
  - **Contact:** wire your inverter's generator relay to GPIO15 and GND. Its timing is set by Steady Time (10 s), Minimum Run (20 min) and Cooldown (2 min).
  - **Cerbo over WiFi:** if you built the firmware with the Cerbo package, turn on **Cerbo Link** instead. See the [external control guide](Documentation/external-control-guide.md#cerbo-over-wifi-mqtt-no-2-wire-cable).
  - **Manual stop:** a manual stop always takes effect immediately.
- **Automation.** Enable **Exercise Run**, the schedules or **Quiet Hours** in the dashboard; all are off by default. **Battery Charge Run** is pending until battery-voltage sensing hardware is settled. Use **Travel / storage mode** before moving or servicing the generator. Details are in the [dashboard guide](Documentation/dashboard-setup-guide.md#schedules-exercise-run-and-quiet-hours).
- **Generator model and relay profile.** Picking a model sets its relay profile, and the wiring guide opens on that model. Either can change only while the generator is confirmed stopped.

  ![Relay setup panel](Documentation/images/relay-setup-light.png)

- **Run detection.** Every start and stop is confirmed against a "generator running" signal. Choose where it comes from with **Run Detection Source** under **Relay setup**:
  - **Local sensor** (default): a sensor wired to the controller.
  - **Home Assistant (numeric):** any Home Assistant entity, from any inverter (Victron, Sol-Ark, EG4 and others), a CT clamp or a smart plug. The generator counts as running above **Remote Run Threshold**, for example 90 for AC input volts. AC input voltage or frequency works best; watts read 0 with no load.
  - **Home Assistant (on/off):** any Home Assistant binary sensor, including a template sensor you build from an inverter's text status.
  - **Cerbo GX (MQTT):** reads the Victron inverter's AC input voltage straight from the Cerbo. It needs the Cerbo package.

  How it behaves:
  - **Confirmation:** remote sources confirm more slowly, so starts and stops wait up to **Run Confirmation Timeout** (default 90 s).
  - **Lost data:** if the data goes stale, for example Home Assistant disconnects, the state becomes unknown. New starts are blocked, but a running generator is never stopped because of it.
  - **Push-button profile:** it needs the local sensor.
  - **Status:** **Run Detection Status** shows the active source, its value and running or stopped.

  Choose the Home Assistant entity in the YAML before flashing; see [Run detection source](Documentation/dashboard-setup-guide.md#run-detection-source).

  ![Run detection status and source setting](Documentation/images/run-detection-dark.png)

- **Wiring guide.** Open the **Wiring guide** tab, or go to `http://<controller-ip>/#wiring`. It opens on your Generator Model and relay board, with relays named the way your board labels them; pick another model or board to compare. Use **Propose a wiring profile** to send a new model as a GitHub issue. Only the Predator 5000 has been tested; the other models are documented but untested on hardware.
- **Home Assistant.** Add the device through the ESPHome integration with your API key. Every sensor, switch and setting appears automatically.

## Documentation

| Guide | Covers |
|---|---|
| [Dashboard setup](Documentation/dashboard-setup-guide.md) | Access, relay profiles, run detection source, travel mode, activity log, schedules, battery charge run |
| [External control](Documentation/external-control-guide.md) | Contact wiring, Cerbo GX (wired and WiFi), timing, how several automatic sources share a run |
| [Generator profile review](Documentation/generator-profile-review.md) | Researched models and their relay mappings |

Developer notes are in [CLAUDE.md](CLAUDE.md). After editing [`wiring-profiles.json`](Documentation/wiring-profiles.json), run `python3 scripts/embed_wiring_data.py` so the firmware's built-in copy matches.

## Safety

This project starts an engine automatically. Run generators only outdoors, away from windows, and with a working CO alarm. Use only the board's isolated relay contacts on generator circuits, and verify every connection with a meter before powering up. Test manual operation, the stop path and run detection before enabling automatic starts. You take on all responsibility for installing and using it.

## License

[MIT](LICENSE). Provided as-is, without warranty.
