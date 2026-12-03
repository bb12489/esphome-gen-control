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
- **Interactive wiring guide.** It shows all four relay connections side by side, in the board's own relay order, with wire colors, based on OEM manuals and installation drawings. Wiring guides sync from this repo, so a new model's guide appears without a firmware update (select it as **Other** with its relay profile until the next firmware adds it to the list).
- **Local-first.** The dashboard is served by the controller itself, in light or dark mode, and fits on a phone. Home Assistant discovers every entity through ESPHome's native API, with encryption. Firmware updates install over WiFi.

| | |
|---|---|
| ![Wiring guide for the Honda EU7000is](Documentation/images/wiring-guide-light.png) | ![Dashboard on a phone](Documentation/images/mobile-dark.png) |
| ![Battery charge run and schedules](Documentation/images/automation-dark.png) | ![Activity log](Documentation/images/activity-dark.png) |

## Hardware

You need an ESP32 relay board with at least four relays. Each supported board has its own prebuilt firmware in the [installer](https://bb12489.github.io/esphome-gen-control/); all of them share the same features, generator models and dashboard. All of them run straight from the generator's 12 V starter battery.

| Board | Why pick it | Status |
|---|---|---|
| **[Olimex ESP32-C6-EVB](https://www.olimex.com/Products/IoT/ESP32-C6/ESP32-C6-EVB/open-source-hardware)** (also at DigiKey) | Open-source hardware. Four relays (COM/NO/NC), **four opto-isolated inputs** for run detection and the auto-start contact, 8–50 V DC input, USB-C. | ⭐ Recommended · ⚠️ untested |
| **[Waveshare ESP32-S3-Relay-6CH](https://www.waveshare.com/esp32-s3-relay-6ch.htm)** | Six isolated relays, 7–36 V DC input, USB-C, DIN-rail case. No inputs: run detection comes from Home Assistant, a Cerbo GX or a header sensor. | ⭐ Recommended · ⚠️ untested |
| **ESP32-C5-EVB** (AliExpress, Tindie) | C5 version of the C6-EVB layout with 2.4 and 5 GHz WiFi, 4.5–40 V DC input. Check the relay order before wiring. | ⚠️ Untested |
| **Bevrlink 4-channel ESP32-C6** | The reference board, same pin layout as the C6-EVB. | ✅ Tested with the Predator 5000 · out of stock |

> **Buy the genuine Olimex C6-EVB.** Clones of it have been reported to need a press of RESET after power-up, which is a problem for a controller that has to restart on its own after a power cut. If yours does, a 10 kΩ resistor from BOOT (GPIO9) to 3.3 V fixes it.

The firmware uses four relays, which it calls K1–K4; the wiring guide shows them with your board's own labels. Every relay is energized by a HIGH pin.

| Role | Olimex C6-EVB / Bevrlink | Waveshare 6CH | ESP32-C5-EVB |
|---|---|---|---|
| K1 · start / crank | REL1 (GPIO10) | CH1 (GPIO1) | R1 (GPIO9) |
| K2 · kill circuit or stop | REL2 (GPIO11) | CH2 (GPIO2) | R2 (GPIO10) |
| K3 · run / ignition | REL3 (GPIO22) | CH3 (GPIO41) | R3 (GPIO0) |
| K4 · Eco throttle or diesel preheat | REL4 (GPIO23) | CH4 (GPIO42) | R4 (GPIO26) |
| Run detection input | IN1 (GPIO1, opto) | none | IN1 (GPIO1, opto) |
| Auto-start contact | IN4 (GPIO15, opto) | GPIO15 to GND (header) | IN4 (GPIO15, opto) |
| I2C sensor (SDA / SCL) | GPIO6 / GPIO7 (UEXT) | GPIO6 / GPIO7 (header) | GPIO6 / GPIO7 (UEXT) |

**Opto inputs** (C6-EVB and C5-EVB) take 5–30 V DC and are isolated from the board. For run detection, wire the generator's 12 V DC output to IN1 and choose **Board input (IN1)** as the Run Detection Source. For the auto-start contact, wire battery + → inverter relay → IN4+, and IN4− → battery −.

**Battery voltage** isn't measured by any of these boards on their own; a sensor on the I2C pins (or, in a future release, a two-resistor divider to a spare ADC pin) is needed, so the battery readings and the battery charge run are pending.

**Another board?** Copy the closest file in `esphome/boards/` and change the chip, relay pins and polarity, I2C pins and contact pin, then add an entry file like `esphome/olimex-esp32-c6-evb.yaml`; the logic lives in `generator-core.yaml` and doesn't change. Every file in `esphome/boards/` gets prebuilt firmware with the next release. Please [open an issue](https://github.com/bb12489/esphome-gen-control/issues) with the board's documentation so it can be added for everyone.

> **Never connect generator AC to the board.** Run detection uses the generator's DC output, Home Assistant or a Cerbo GX.

## Installation

1. **Wire it up.** Use the [wiring guide](https://bb12489.github.io/esphome-gen-control/Documentation/wiring-guide.html) before the controller is ever powered. Pick your generator and your relay board to see each relay connection.
2. **Flash it from your browser.** Open the **[installer](https://bb12489.github.io/esphome-gen-control/)** in Chrome or Edge on a computer, choose your board, connect it by USB and click **Connect and install**. When it finishes, enter your WiFi network. No ESPHome install or YAML needed.
3. **First boot.**
   - Open `http://<controller-ip>/`. If you skipped WiFi in the installer, join the open `Generator Setup` hotspot within 15 minutes of powering the board and pick your network.
   - Under **Relay setup**, pick your **Generator Model** (or **Other** and a **Relay Profile**) and the **Run Detection Source**.
   - Under **Controller settings**, set the **Time Zone** and, if you use them, the **Home Assistant Run Entity** or the **Cerbo** settings. Those apply after **Restart Controller**.
   - Confirm that run detection reports running and stopped correctly, and test a manual start and stop before enabling any automatic source.
4. **Home Assistant** (optional). Add the discovered device within 15 minutes of powering the controller; Home Assistant sets its encryption key while adopting it.

**Updates.** The controller checks for new releases. Install one with **Install Firmware Update** in the dashboard or Home Assistant; it refuses while the generator runs, because the controller restarts and its relays switch off.

**Security of the prebuilt firmware.** The `Generator Setup` hotspot is open, so it only opens while the controller hasn't reached WiFi since power-on and closes 15 minutes after power-on. Until Home Assistant adopts it, the controller's API has no key; if you don't use Home Assistant, the API refuses connections after those 15 minutes. The dashboard has no login, so keep the controller on a trusted network.

<details><summary><strong>Build it yourself</strong> (custom pins, a dashboard login, your own keys)</summary>

1. Install [ESPHome](https://esphome.io/guides/installing_esphome) (2026.11 or newer), then create your secrets file:
   ```bash
   cp esphome/secrets.yaml.example esphome/secrets.yaml
   ```
   Fill in `wifi_ssid`, `wifi_password`, `fallback_ap_password` and `api_encryption_key` (generate the key with `openssl rand -base64 32`; it also encrypts OTA updates).
2. Optional, in your entry file (`esphome/bevrlink-c6-4ch.yaml` or `esphome/waveshare-s3-relay-6ch.yaml`): the default `timezone`, a `friendly_name`, and the Cerbo package (uncomment its line under `packages:`; it's off by default in your own build because MQTT adds about 7% to the firmware size).
3. Flash by USB the first time; later updates go over WiFi, encrypted with your API key. A controller still running older firmware with an OTA password needs one migration step; see the comment above `ota:` in `esphome/network-diy.yaml`.
   ```bash
   esphome run esphome/bevrlink-c6-4ch.yaml        # or esphome/waveshare-s3-relay-6ch.yaml
   ```
4. If WiFi fails, the controller opens the `Generator Fallback` hotspot, protected by your `fallback_ap_password`.

Your own build doesn't check the project's releases for updates; pull the repo and run `esphome run` again.
</details>

## Using it

- **Dashboard.** **Start generator** and **Stop generator** go through the same safety checks as automatic starts. The status card shows the confirmed engine state, what started it, and whether auto-start is armed. Settings, maintenance, battery charge and schedules sit in collapsible panels below. The theme button switches between system, light and dark.
- **Auto-start.**
  - **Contact:** wire your inverter's generator relay to GPIO15 and GND. Its timing is set by Steady Time (10 s), Minimum Run (20 min) and Cooldown (2 min).
  - **Cerbo over WiFi:** set the **Cerbo Broker**, **Cerbo Portal ID** and **Cerbo Relay**, restart, then turn on **Cerbo Link** instead (included in the prebuilt firmware; in your own build, enable the Cerbo package). See the [external control guide](Documentation/external-control-guide.md#cerbo-over-wifi-mqtt-no-2-wire-cable).
  - **Manual stop:** a manual stop always takes effect immediately.
- **Automation.** Enable **Exercise Run**, the schedules or **Quiet Hours** in the dashboard; all are off by default. **Battery Charge Run** is pending until battery-voltage sensing hardware is settled. Use **Travel / storage mode** before moving or servicing the generator. Details are in the [dashboard guide](Documentation/dashboard-setup-guide.md#schedules-exercise-run-and-quiet-hours).
- **Generator model and relay profile.** Picking a model sets its relay profile, and the wiring guide opens on that model. Either can change only while the generator is stopped with every relay off.

  ![Relay setup panel](Documentation/images/relay-setup-light.png)

- **Run detection.** Every start and stop is confirmed against a "generator running" signal. Choose where it comes from with **Run Detection Source** under **Relay setup**:
  - **Local sensor** (default): an INA3221 on the I2C pins.
  - **Board input (IN1):** on boards with opto inputs, the generator's 12 V DC output wired to IN1. No extra hardware.
  - **Home Assistant (numeric):** any Home Assistant entity, from any inverter (Victron, Sol-Ark, EG4 and others), a CT clamp or a smart plug. The generator counts as running above **Remote Run Threshold**, for example 90 for AC input volts. AC input voltage or frequency works best; watts read 0 with no load.
  - **Home Assistant (on/off):** any Home Assistant binary sensor, including a template sensor you build from an inverter's text status.
  - **Cerbo GX (MQTT):** reads the Victron inverter's AC input voltage straight from the Cerbo (set **Cerbo VE.Bus Instance** too).

  How it behaves:
  - **Confirmation:** remote sources confirm more slowly, so starts and stops wait up to **Run Confirmation Timeout** (default 90 s).
  - **Lost data:** if the data goes stale, for example Home Assistant disconnects, the state becomes unknown. New starts are blocked, but a running generator is never stopped because of it.
  - **Push-button profile:** it needs the local sensor.
  - **Status:** **Run Detection Status** shows the active source, its value and running or stopped.

  Set the entity with **Home Assistant Run Entity** under **Controller settings** (for example `sensor.inverter_ac_input_voltage`, or a `binary_sensor` for on/off), then restart the controller; see [Run detection source](Documentation/dashboard-setup-guide.md#run-detection-source).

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
