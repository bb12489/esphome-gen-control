# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ESPHome-based generator start/stop controller for portable generators (built around the Predator 5000), running on a 4-channel ESP32 relay board. Provides guarded start/stop sequences with five relay profiles, solar/inverter auto-start (GPIO15 contact or an optional Cerbo GX link over MQTT), battery charge run, schedules, quiet hours, travel mode, an activity log, hour meter and maintenance reminders, and an embedded web dashboard with a wiring guide.

**Config** (all in `esphome/`):
- `generator-core.yaml`: all logic (a package; never compiled directly).
- `boards/<id>.yaml`: chip and pins only (`board_id`, `board_name`, pin substitutions, `esp32:`).
- `network-diy.yaml` (secrets.yaml WiFi, fallback AP password, API key, encrypted OTA) or `network-release.yaml` (no secrets: Improv serial, open "Generator Setup" AP limited by `provisioning: timeout: 15min` and disabled after the first WiFi connect, keyless API provisioned by Home Assistant, OTA using that runtime key, `update: http_request` from GitHub Pages behind the guarded "Install Firmware Update" button, `esphome: project:` version from `release_version`).
- Entry files for your own build: `bevrlink-c6-4ch.yaml`, `waveshare-s3-relay-6ch.yaml` (board + core + network-diy, optional `cerbo-link.yaml`).
- `release.yaml`: prebuilt firmware, `esphome -s board <id> -s release_version <v> compile esphome/release.yaml` (board + core + network-release + cerbo-link). Built for every file in `boards/` by `.github/workflows/release.yml`.

## Supported Hardware

- **Olimex ESP32-C6-EVB** (`olimex-esp32-c6-evb.yaml`, recommended, untested): pins verified against the rev A KiCad netlist in github.com/OLIMEX/ESP32-C6-EVB. Relays REL1-4 = GPIO10/11/22/23 (LMUN2235 digital transistors, active-high, RAS-0515 5 V relays with COM/NO/NC). Opto inputs IN1-4 = GPIO1/2/3/15 (PC817, 3.9 k series, 47 k pull-ups to 3.3 V, LOW when 5-30 V DC is applied). I2C GPIO6/7 on UEXT (2.2 k pull-ups). LED GPIO8, BUT1 GPIO9, GPIO0 free on EXT. 8-50 V input. No supply-voltage ADC. Clones add a capacitor on BOOT and may need RESET after power-up (10 k BOOT-to-3.3 V fixes it).
- **Waveshare ESP32-S3-Relay-6CH** (`waveshare-s3-relay-6ch.yaml`, recommended, untested): ESP32-S3-WROOM-1U, six HLS8L-DC5V relays (COM/NO/NC) behind PC817 optocouplers on an isolated 5 V supply, 7-36 V input, native USB-C. K1-K4 = CH1-CH4 = GPIO1, GPIO2, GPIO41, GPIO42, all active-high. CH5/CH6 (GPIO45/46, strapping pins) unused. No inputs and no supply-voltage ADC. Buzzer GPIO21, RGB GPIO38, RS485 GPIO17/18 left alone. I2C GPIO6/7 and contact GPIO15 on the Pico-style header.
- **ESP32-C5-EVB** (`esp32-c5-evb.yaml`, untested): seller's manual (pin table + schematic). Relays R1-R4 = GPIO9/10/0/26 (the table's R numbers match the CON numbers; the schematic's RLY reference designators differ, so the relay order is flagged for checking). Opto inputs IN1-4 = GPIO1/2/3/15 (same circuit as the C6-EVB). I2C GPIO6/7 (GPIO7 strapping, `i2c_scl_strapping: "true"`), LED GPIO8, BOOT GPIO28, RS485 GPIO4/5. C5 strapping pins: 2, 7, 27, 28 (keep IN2 free of signals that can be on at power-up). 4.5-40 V input.
- **Bevrlink** (`bevrlink-c6-4ch.yaml`, reference, tested with the Predator 5000, out of stock): same relay/I2C/contact pins as the C6-EVB, SRD-12VDC-SL-C relays. K2 was driven inverted before 0.1.0 (energized while idle); it is now active-high like every board.
- **Other boards**: copy a board file and adjust it (see Board Files).
- **Run detection hardware is a work in progress.** The firmware currently reads an INA3221 R010 (channel 1 generator DC output, channel 2 starter battery). A better way to sense the generator's AC or DC output is still being worked out, so the README does not document INA3221 wiring and marks battery voltage/health and the battery charge run as pending.

### Runtime Settings

Prebuilt firmware can't carry personal settings, so they are entities (restored across reboots, `entity_category: config`):
- "Home Assistant Run Entity" (text, default `${ha_run_entity}`): validated as `domain.object_id`; subscribed once in `on_boot` with `api::global_api_server->subscribe_home_assistant_state()`, which feeds the internal template `ha_run_value` (number, NaN if not numeric) and `ha_run_flag` ("on"/"off", else invalidated). Applies after a restart (`ha_run_entity_active` holds the subscribed one).
- "Time Zone" (select, `time_zone_index`): option 0 "Build default" restores the build-time zone captured at boot; the others come from a generated table of `time::ParsedTimezone` rules (`scripts/gen_timezones.py` writes the options and table between the `tz-options` / `tz-table` markers; run it with ESPHome's Python, `--check` verifies). Applied by script `apply_time_zone`; Home Assistant's zone replaces it while connected.
- Cerbo (in `cerbo-link.yaml`): "Cerbo Broker", "Cerbo Portal ID" (texts), "Cerbo Relay", "Cerbo VE.Bus Instance" (numbers). An `on_boot` at priority -50 sets the broker and builds/subscribes the topics at runtime (`cerbo_*_topic` globals), so changes apply after a restart.
- `on_boot` in the core is a list so packages can add their own boot steps.

### Board Files

- A board definition (`boards/<id>.yaml`) defines the substitutions `board_id` (same as the file name), `board_name`, `k1_pin`..`k4_pin`, `k1_inverted`..`k4_inverted` (true when a LOW pin energizes that relay, so switch ON always means coil energized), `i2c_sda`, `i2c_scl`, `contact_pin`, `contact_strapping` (true only after checking the pin's strapping role is harmless), plus `esp32:`. Build-time defaults (`timezone`, `friendly_name`, `ha_run_entity`, `cerbo_*`) are overridden in the entry file's substitutions, which win over the packages'.
- The firmware publishes `board_name` as the diagnostic text sensor "Relay Board". `board_name` must match a `boards[].name` in `Documentation/wiring-profiles.json`, whose `relays` list maps each role (K1-K4) to the board's own relay label and GPIO; the wiring guide shows those labels and follows the controller's board.
- Adding a board: `boards/<id>.yaml`, an entry file `<id>.yaml`, a `boards` entry in the JSON with `"firmware": "<id>.yaml"` (then `python3 scripts/embed_wiring_data.py`), README hardware table. The release workflow picks up every file in `boards/` automatically; the installer lists boards from the JSON that have a build. Avoid strapping pins for relays (CH5/CH6 on the Waveshare are on GPIO45/46 and stay unused).

## Development Commands

### Build and Deploy
```bash
# Compile configuration (check for errors)
esphome compile esphome/bevrlink-c6-4ch.yaml

# Upload via USB (first time or when OTA unavailable)
esphome upload esphome/bevrlink-c6-4ch.yaml

# Upload via OTA (subsequent updates)
esphome run esphome/bevrlink-c6-4ch.yaml

# Upload to specific IP address
esphome run esphome/bevrlink-c6-4ch.yaml --device 192.168.x.x

# View logs in real-time
esphome logs esphome/bevrlink-c6-4ch.yaml
```

### Configuration
- **Secrets**: Copy `esphome/secrets.yaml.example` to `esphome/secrets.yaml` and fill in your values (contains actual WiFi/API credentials, in .gitignore)
- **Generate encryption key**: `openssl rand -base64 32` (the API key also encrypts OTA; `fallback_ap_password` protects the fallback hotspot)

## Architecture

### Control Flow: Multi-Relay Start Sequence

The generator uses a complex two-button-press start sequence requiring precise relay coordination:

1. **Pre-start checks**: Startup delay complete, battery voltage adequate, not already running, no failed-start lockout
2. **Power-on relays**: K2 (kill circuit) is energized to open its NC contact, K3 (run circuit) turns ON
3. **First button press**: Brief K1 pulse powers the generator control panel
4. **Second button press**: K1 held for a fixed 500ms (the generator controls starter duration internally)
5. **Verification**: DC output voltage sensor (INA3221 Channel 1) detects >10V when generator actually running
6. **Retry logic**: Configurable attempts (default 2) with delays if start fails

**Critical**: Start sequence uses `battery_voltage` sensor (INA3221 Channel 2) for pre-start checks, NOT `dc_voltage` (Channel 1 shows 0V when generator off).

### Sensor Architecture: INA3221 R010 Configuration

**Single INA3221 Module** (address 0x40, no bridging required):
- **Channel 1**: Generator DC output monitoring (front panel receptacle)
  - Provides running detection (voltage only present when engine running)
  - **Exposed sensor**: "Generator Output Voltage" (`dc_voltage`)
  - **Internal only**: current, power, shunt voltage (not shown in UI)

- **Channel 2**: Battery health monitoring (12V starter battery)
  - Pre-start voltage validation and health tracking
  - **Exposed sensors**: "Starter Battery Voltage" (`battery_voltage`), "Starter Battery Health" (calculated %)
  - **Internal only**: current, power, shunt voltage (not shown in UI)

- **Channel 3**: Available for future expansion
  - Ready for load monitoring, charging current, or additional equipment monitoring

**Advantages**: Single I2C device, no address conflicts, 0.01Ω shunt resistors for higher current capacity and lower voltage drop

### Relay Wiring (Predator 5000; pins are in each board file)

- **K1**: Start button (momentary pulses), COM/NO across the start push button (Red/White and Black)
- **K2**: Kill circuit. The Gray kill wire is cut at the engine switch and runs through K2 COM/NC; the engine switch stays in OFF (its OFF contact grounds the kill circuit through Gray). De-energized (idle, controller unpowered or crashed): NC closed, engine killed. Energized only while running: NC open. No coil current while idle.
- **K3**: Run circuit, COM/NO in parallel with the engine switch's RUN contacts (terminals 1 and 2, Red and Red/White)
- **K4**: Eco throttle switch

Every relay is active-high on every supported board (`kN_inverted: "false"`); switch ON always means the coil is energized. Turning the engine switch to RUN bypasses the controller for manual use.

### Relay Profiles

The persistent **Relay Profile** select (index stored in `relay_profile_index`, order must match the option list and the `*_profile` substitutions) reuses the same four relays:

| Index | Profile | Relays |
|---|---|---|
| 0 | Predator 5000 (default) | Sequence above |
| 1 | Maintained two-wire | K3 COM/NO held closed to run |
| 2 | Momentary start and stop | K1 pulse start, K2 pulse stop (`Relay Pulse Duration`) |
| 3 | Key switch (ignition + crank) | K2+K3 held while running, optional K4 preheat (`Key Switch Preheat Time`), K1 cranks until run confirmed or `Key Switch Crank Time` |
| 4 | Single push-button (start/stop) | K1 presses a toggle ENGINE START/STOP button (`Push-Button Press Time` to start, `Push-Button Stop Press Time` to stop); see below |

**Single push-button profile (index 4)**: one press toggles, so the firmware only presses when run feedback is fresh and confirms the opposite state. Start presses K1 only while `confirmed_stopped` (re-checked before every retry press), then waits 15 s for confirmed running; retries and the failed-start lockout come from `start_sequence`. Stop presses K1 only when feedback is fresh and running, waits 15 s for confirmed stopped, presses once more if still running, then logs a stop failure and sets `pushbutton_stop_note` (shown in Generator Status). Stale or unknown feedback never gets a press (`pushbutton_stop_note` = 2). Numbers: `Push-Button Press Time` and `Push-Button Stop Press Time` (0.2-5 s, default 1.0 s, persisted, gated by `relay_settings_idle`). K2, K3 and K4 are unused.

**Generator Model** select (persisted `generator_model_index`, 255 = unset, derived at boot): each option maps to a relay profile through the `model_profiles` substitution (same order as the options; `model_other` is the last option, "Other (choose Relay Profile)", which keeps the current profile). Picking a model sets `relay_profile_index` (and preheat 0 for the Honda EU7000is and Yamaha EF4500iSDE); choosing a Relay Profile that differs from the model's sets the model to Other. Option names must match `name` in `Documentation/wiring-profiles.json` exactly so the dashboard's wiring guide follows the model. Adding a model: add the option before "Other", its profile to `model_profiles`, bump `model_other`, and add the JSON entry.

Profile and timing changes are rejected unless `relay_settings_idle` holds (generator not last known running, no start or stop in progress, all relays off, no external request; fresh feedback is not required, so a controller can be set up before its run detection is wired). Per-model wiring data is in `Documentation/wiring-profiles.json` (schema 1). The dashboard's Wiring guide tab syncs it from GitHub `main`, and `Documentation/wiring-guide.html` loads the same dashboard script in guide-only mode. After editing the JSON, run `python3 scripts/embed_wiring_data.py` to refresh the built-in fallback in `esphome/ui/dashboard.js` (`--check` verifies it).

### Automatic Sources and Run Arbitration

Five automatic sources can start the generator. All of them start **only** through `auto_start_request(source)` with a lower-case source phrase, which ends up in `start_source`, the activity log and Run Summary:

| Source phrase | Trigger | Blocked by |
|---|---|---|
| `"external contact"` | GPIO15 "Auto-Start Contact" closed for `Auto-Start Contact Steady Time` (default 10 s), checked in `auto_start_tick` (1 s) | travel mode; quiet hours only if "Quiet Hours Also Block Solar Auto-Start" is on |
| `"cerbo"` | Cerbo GX relay over MQTT (`cerbo-link.yaml`, `cerbo_tick`) | same as the contact |
| `"battery charge"` | `battery_charge_tick`: `battery_voltage` below "Battery Charge Start Voltage" for "Battery Charge Delay" while confirmed stopped | travel mode, quiet hours, startup delay, lockout, below 10.5 V, invalid reading, 6 h limit |
| `"schedule"` / `"exercise run"` | `schedule_tick`: slot time reached within 3 minutes, clock valid | travel mode, quiet hours, no clock; exercise also skipped if it ran in the last 7 days |

- **Travel mode** is checked in every caller (so each can log once) and again in `auto_start_request` as the backstop. **Quiet hours**: `quiet_auto_blocked` gates battery, schedule and exercise (also while the clock is unknown if Quiet Hours is on); `quiet_solar_blocked` gates the contact and Cerbo and needs the solar switch. `auto_start_request` repeats both checks. A blocked contact or Cerbo closure is not latched: it starts when the block ends while still closed. A blocked schedule/exercise occurrence is skipped (a "Once" slot is used up), never made up.
- **One attempt per closure**: the contact and Cerbo each latch (`contact_confirmed`, `cerbo_confirmed`) until the next open.
- **Entry points**: `auto_start_request(source)` drops any pending or deferred automatic stop (unless blocked) and presses `start_generator_button`, so startup delay, confirmed-stopped feedback and the failed-start lockout all apply. `auto_stop_request(source)` is the only way an automatic source stops the generator; Manual Stop, auto-shutdown, start-failed and safety stops call `shutdown_generator(reason)` directly and are never delayed or arbitrated. A manual stop leaves nothing pending.
- **Arbitration (final rules)**: a source "holds" the run while it needs it: contact (`contact_confirmed` and closed, or open for less than the steady time), Cerbo (`cerbo_holding`, which also lasts through the 10-minute link-lost wait), battery charge (`charge_run_active`), schedule/exercise (`sched_holds_run`: a slot's run time has not ended). `auto_stop_request(source)` is ignored for stopping purposes while **any other** source holds (`run_held_by_other`); the release is remembered as `auto_stop_deferred` with `auto_stop_source`. Every second `auto_start_tick` (1) drops a pending/deferred stop if the generator already stopped, (2) turns a pending stop back into a deferred one if another source started holding, and (3) turns a deferred stop into a real pending stop once nobody holds. The pending stop then waits for `Auto-Start Minimum Run` (counted from confirmed running) plus `Auto-Start Cooldown`, and `shutdown_generator(auto_stop_source)` runs. Result: the generator stops only when every source has released; a source's own timer never stops a run another source still needs. Sources that only joined a running generator (schedule on a manually started run) never stop it themselves (`sched_owns_run`). A charge run whose time ends while the contact is steady-closed is "handed over" without a stop request.
- **Stop reason**: the source phrase of the request that finally stopped it (`"external contact"`, `"battery charge"`, `"schedule"`, `"exercise run"`, `"cerbo"`, `"cerbo link lost"`), or `"manual"`, `"auto-shutdown"`, `"start failed"`, `"stopped on its own"`.
- State: globals `contact_since_ms`, `contact_confirmed`, `auto_stop_pending`, `auto_stop_deferred`, `auto_stop_request_ms`, `auto_stop_source`; text sensor "Auto-Start Status"; numbers "Auto-Start Contact Steady Time" / "Auto-Start Minimum Run" / "Auto-Start Cooldown" (persisted). The contact wiring is GPIO15 (pull-up, inverted), COM to GND and NO to GPIO15, 100 ms hardware debounce.

**Battery charge run details**: one run per 6 h (`charge_has_run`, not kept across reboots); no start below 10.5 V or when the reading is missing, NaN or below 1 V; a crank sag never counts because the timer only runs while confirmed stopped; run time is measured from confirmed running and the cooldown comes on top. `charge_block_code`: 1 too low, 2 six-hour limit, 3 startup delay/lockout, 4 invalid reading, 5 travel mode, 6 quiet hours.

**Schedules**: time is `sntp` (`sntp_time`, used by all logic) plus `homeassistant`; zone from the `timezone` substitution (default UTC). No RTC, so `${clock_valid}` is false after boot until a sync and `schedule_tick` does nothing. Slots fire only within 3 minutes after their start time (persisted `sched_fired` epoch minutes). `exercise_last_long_run` is set in the `generator_running` on_release lambda.

**Cerbo link** (`esphome/cerbo-link.yaml`, an optional package, commented out under `packages:` by default because MQTT costs about 7% of flash): `mqtt:` client (`enable_on_boot: false`, no discovery, no topic prefix), "Cerbo Link" switch (default off, restored), 30 s `R/<portalId>/keepalive`, `cerbo_tick` (1 s) following `N/<portalId>/system/0/Relay/<n>/State`. Broker, port, Portal ID and relay come from the `cerbo_*` substitutions. `cerbo_holding` and `cerbo_stale_since_ms` live in the main file (default false/0) so arbitration compiles without the package. Fresh = link on, MQTT connected, parsed 0/1 value younger than 90 s; data is cleared on every connect; missing, stale or unparsable data is never "closed" and never starts. Link or data lost while holding: keep running 10 min, then `auto_stop_request("cerbo link lost")` (still subject to arbitration). The relay topic is not yet verified on a live Cerbo. Docs: `Documentation/external-control-guide.md`.

### Start Source, Travel Mode, Armed Indicator and Activity Log

- **Start source**: `start_generator_button` copies global `next_start_source` into `start_source` when its guards pass. `auto_start_request` sets `next_start_source` just before pressing the button and resets it to `"manual"` right after, so everything else (dashboard, Home Assistant, `Press Start Button`, `Power Switch`) is `"manual"`. ESPHome gives a button press no origin, so the dashboard and Home Assistant cannot be told apart. A generator that reports running while `is_starting` is false (found running after a reboot, or started at the generator) gets `"detected"`.
- **Stop reason**: `shutdown_generator` takes a `reason` parameter. `stop_reason` is kept until the run ends; `last_stop_reason` and `last_run_ms` feed "Run Summary" (text sensor, 1 s, only publishes on change).
- **Travel Mode** (switch `travel_mode`, `RESTORE_DEFAULT_OFF`): blocks every automatic start (see above). Manual starts and a running generator are untouched; a pending automatic stop still happens. Turning it off with the contact closed and not yet confirmed restarts the contact steady time. Every new automatic source must go through `auto_start_request`.
- **Armed**: binary sensor "Auto-Start Armed" = startup delay done, travel mode off, no failed-start lockout, output feedback healthy (`feedback_healthy`), and not `quiet_solar_blocked`. Text sensor "Auto-Start Armed Reason" gives `Armed`, `Startup delay`, `Travel mode`, `Lockout N min`, `Feedback lost`, `Quiet hours until HH:MM` (armed stays on unless the solar block is on; the note says battery/schedule/exercise are held) or `Clock not set — schedules paused` (only while quiet hours, schedules or exercise are enabled; armed stays on because the contact still works).
- **Activity log**: script `log_event(msg)` appends to RAM-only parallel vectors (`event_msgs`, `event_ms`, `event_epoch`, max 20, oldest dropped, messages cut to 44 characters) and `refresh_activity_log` republishes text sensors "Activity Log 1" to "Activity Log 4" (newest first, five `age|text` lines each, under 255 characters) and "Activity Latest" (also every 30 s so relative ages advance). `event_epoch` stores the real timestamp from `event_epoch_now` when the clock is valid, else 0; the dashboard still shows relative ages. Every automatic source logs its events (due/skipped/blocked, low battery, too low to start, Cerbo relay closed/opened/link lost/recovered/link-lost stop, run complete).

### Run Detection Source

"Generator running" (`generator_running`, plus freshness via `output_voltage_valid` / `output_voltage_sample_ms` and `${output_feedback_fresh}`) can come from five sources, chosen with the persisted **Run Detection Source** select (`run_source_index`, `run_source_*` substitutions; keep the option order):

| Index | Source | Fed by | Fresh while |
|---|---|---|---|
| 0 | Local sensor (default) | INA3221 channel 1 `on_value` (> 10 V); ignored when another source is selected | samples arrive (every 1 s) |
| 1 | Home Assistant (numeric) | template sensor `ha_run_value` (fed by the "Home Assistant Run Entity" subscription) above **Remote Run Threshold** | `api::global_api_server->is_connected(true)` (a state-subscribed client) and the entity has a finite state |
| 2 | Home Assistant (on/off) | template binary sensor `ha_run_flag` (same subscription, "on"/"off") | same |
| 3 | Cerbo GX (MQTT) | `cerbo-link.yaml` writes `remote_cerbo_v` / `remote_cerbo_ms` from `N/<portalId>/vebus/<Cerbo VE.Bus Instance>/Ac/ActiveIn/L1/V` (a fresh `null` = 0 V); above Remote Run Threshold | `cerbo_link_up` (link on and MQTT connected) and data under 90 s old |
| 4 | Board input (IN1) | the board's opto input: board files with inputs define the gpio binary sensor `board_run_input` (IN1, inverted, 200 ms debounce) and set `board_input_present` / `board_input_on` (core globals) from an `on_boot` at priority -50 and `on_state` | always (local input, not a remote source) |

- Remote sources are evaluated first in the 1 s interval; invalid data clears `output_voltage_valid`, so feedback reads as unknown (no starts, no setting changes, a running generator is never stopped for it).
- `${remote_feedback}` extends the start-confirmation wait and the post-stop wait to at least **Run Confirmation Timeout** (`${remote_confirm_ms}`, default 90 s). The key-switch crank still ends at Key Switch Crank Time.
- The single push-button profile and remote sources exclude each other: both selects refuse the combination, and boot falls back to the local sensor.
- Changing the source needs a stopped, idle controller but not fresh feedback, so a source with no data can always be switched away from. `remote_cerbo_v`, `remote_cerbo_ms` and `cerbo_link_up` live in the main file so it compiles without the Cerbo package.
- Text sensor "Run Detection Status" shows the source, its value and running/stopped.

### Timers and Status Text

- One `interval: 1s` runs, in order: remote run detection, `auto_start_tick`, the output-feedback lost/restored check, `schedule_tick`, `battery_charge_tick`. `cerbo_tick` has its own 1 s interval inside the package. Keep new per-second work in that single interval.
- Template text sensors that refresh every second (Generator Status, Auto-Start Status, Battery Charge Status, Run Summary, Auto-Start Armed Reason, Run Detection Status) publish only when their text changes (`return {}` otherwise), so dashboards and Home Assistant aren't sent repeats. Follow the same pattern for new status text.

### Hour Meter & Maintenance Tracking

- **Session tracking**: `session_start_time` set when `generator_running` goes ON
- **Runtime calculation**: Milliseconds converted to hours on generator stop
- **Persistent storage**: `hour_meter` number component with `restore_value: true`
- **Boot recovery**: If generator already running at boot, session timer resets (handles ESP32 reboots)
- **Oil change logic**: Tracks hours since last oil change, alerts when interval reached

### Dashboard

The controller serves the embedded dashboard at `http://<controller-ip>/` using the assets in `esphome/ui/`. It receives state updates from the same-origin `/events` stream and sends commands through the ESPHome HTTP API. Rebuild and upload the firmware to deploy asset changes.

See the [dashboard setup guide](Documentation/dashboard-setup-guide.md) for controller access and generator profiles.

## Critical Implementation Details

### Battery vs Generator Output Sensors
- `battery_voltage` (INA3221 Channel 2, "Starter Battery Voltage"): Always reflects battery state, use for pre-start checks
- `dc_voltage` (INA3221 Channel 1, "Generator Output Voltage"): Only shows voltage when generator running, use for running detection

**Wrong**: `id(dc_voltage).state < id(low_voltage_threshold).state` (always 0V when off)
**Correct**: `id(battery_voltage).state < id(low_voltage_threshold).state`

**Sensor Visibility**: Only voltage sensors are exposed in UI/Home Assistant. Current and power sensors exist internally for system monitoring but are not shown to users to reduce clutter.

### Failed Start Lockout
- After all retry attempts exhausted, `failed_start_lockout_time` set to current millis()
- Prevents repeated start attempts for configurable period (default 15 minutes)
- Cleared on successful start
- Checked before any start attempt

### Auto-Shutdown Timer
- Script `check_auto_shutdown` starts when generator transitions to running
- If `auto_shutdown_hours > 0`, waits for (total - 5min), shows warning, waits 5min, stops
- User can disable by setting to 0
- Script stops if generator manually stopped

### Startup Delay Safety
- Global `startup_delay_complete` initially false
- On boot, delays configurable seconds (default 60s) before setting true
- All start sequences (button, external) check this flag
- Prevents accidental starts during ESP32 boot/initialization

## Common Modification Patterns

### Adding New Sensor
1. Define sensor in appropriate platform section
2. Verify the sensor appears in the embedded dashboard when exposed via the web server
3. Consider adding to status text_sensor for quick visibility

### Modifying Start Sequence
1. Edit the `start_sequence` script (each relay profile has its own branch; `shutdown_generator` mirrors it)
2. Test retry logic thoroughly
3. Second button press uses fixed 500ms delay (generator controls starter duration internally)
4. Consider impact on `is_starting` flag and `start_attempt` counter

### Changing Relay Logic
1. Verify inverted/non-inverted configuration matches hardware
2. Update `restore_mode` if default state should change
3. Test fail-safe behavior (what happens on ESP32 crash/reboot)
4. NC contacts (like K2 kill circuit) provide fail-safe default-off

### External Control Modifications
1. Adjust the hardware debounce in `filters` of `external_start_request`; adjust timing via the three Auto-Start numbers or `auto_start_tick`
2. Modify startup_delay_complete check in `auto_start_tick` if boot behavior needs to change
   (new automatic sources must call `auto_start_request`, which applies Travel Mode)
3. **GPIO15** is hardcoded, changing requires wiring update
4. Test with actual relay to verify bounce characteristics

### Dashboard Modifications
1. Edit embedded assets in `esphome/ui/`. Check that state and commands use same-origin ESPHome paths.
2. Verify dashboard loading, live data, reconnection, and commands in a browser with a reachable controller.

## Hardware-Specific Notes

### I2C Configuration
- **SDA**: GPIO6
- **SCL**: GPIO7
- **scan: true** enables I2C device detection at boot (check logs for 0x40)
- Single INA3221 module at default address 0x40 (no address conflicts)

### ESP32-C6 Compatibility
- Uses `esp-idf` framework (not Arduino)
- Some ESPHome components may have limited support on C6
- `web_server: version: 2` required for proper functionality
- OTA updates fully supported

### Security
- OTA uses `encryption: {}` (the API key); there is no OTA password. The comment above `ota:` gives the one-time migration block for a device still on password OTA.
- `web_server: ota: false` closes the unauthenticated `/update` endpoint that the captive portal would otherwise enable on port 80. Keep it.
- The fallback hotspot password comes from `fallback_ap_password` in secrets.yaml (its captive portal can install firmware). Optional dashboard login: the commented `auth:` block under `web_server:`.

### Entity Conventions
- Settings (numbers, selects, times, schedule/charge switches, Cerbo Link, reset buttons) use `entity_category: config`; status readouts such as Run Detection Status, Controller Time, Time Source and Lockout Status use `diagnostic`. Primary controls and the main status stay uncategorized.
- Hour values use `unit_of_measurement: "h"` with `device_class: duration` (sensors also `state_class: measurement`).
- Template text sensors publish only when their text changes (see Timers and Status Text).

### Power and Logging
- The Bevrlink board runs from the generator's 12 V starter battery and drives 12 V relay coils; generic boards may need a buck converter.
- `logger: level: INFO` keeps flash use and log traffic down. Raise it to `DEBUG` only while troubleshooting.
- Never connect generator AC to the board or the sensor inputs.

## Testing Checklist

After configuration changes:
- [ ] Compile completes without errors or warnings
- [ ] I2C scan shows 0x40 at boot (INA3221)
- [ ] Battery voltage matches multimeter reading
- [ ] Generator output voltage shows 0V when off, >10V when running
- [ ] Embedded dashboard loads and receives updates at `http://<controller-ip>/`
- [ ] Start sequence completes successfully
- [ ] Hour meter increments during runtime
- [ ] External control responds (if wired)
- [ ] System recovers correctly after ESP32 reboot while generator running

## Documentation Structure

- `README.md`: overview, supported hardware, installation and usage (with screenshots in `Documentation/images/`)
- `Documentation/dashboard-setup-guide.md`: dashboard access, relay profiles, travel mode, activity log, schedules, battery charge run
- `Documentation/external-control-guide.md`: GPIO15 contact and Cerbo GX (wired and over WiFi), timing and arbitration
- `Documentation/generator-profile-review.md`: researched generator models and proposed relay mappings
- `Documentation/wiring-profiles.json` + `Documentation/wiring-guide.html`: wiring guide data and standalone guide
- `CHANGELOG.md`: release notes
- `LICENSE`: MIT

### External References

- **ESPHome Components Documentation**: https://esphome.io/components/ - Official ESPHome component reference for sensors, switches, scripts, and configuration best practices

## Releases

- Versions are `0.1.0`, `0.1.1`, `0.1.2`, ... Publishing a GitHub release with that tag runs `.github/workflows/release.yml`: it builds `esphome/release.yaml` for every file in `esphome/boards/` (`release_version` = the tag), attaches `esp-gen-control-<board>.factory.bin` / `.ota.bin` to the release, and deploys the installer (`web/`), `firmware/<board>/manifest.json` + bins, `firmware/boards.json` and the wiring guide to GitHub Pages (https://bb12489.github.io/esphome-gen-control/). Prebuilt controllers check `firmware/<board_id>/manifest.json` every 6 h.
- Move the CHANGELOG "Unreleased" notes under the new version before tagging.
