# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ESPHome-based generator control system for a Predator 5000 portable generator using an ESP32-C6 microcontroller. Provides automated start/stop sequences, battery monitoring, hour meter tracking, oil change reminders, and integration with Victron Energy systems via external control.

**Supported Hardware Platforms**: Bevrlink 4-channel relay board (off-the-shelf) OR custom PCB (cost-optimized)
**Main Config**: `esphome/predator5000-esphome.yaml`

## Hardware Platform Options

This project supports **two hardware platforms** with identical firmware functionality:

### Option 1: Bevrlink 4-Channel Relay Board (Recommended for beginners)

**Overview**: Off-the-shelf development board solution
- **Microcontroller**: ESP32-C6-DevKitC-1 module
- **Relay Board**: Bevrlink 4-channel relay board (12V coils, SRD-12VDC-SLC)
- **Sensor**: Separate INA3221 R010 module (I2C voltage/current monitor)
- **Power Input**: 12V from generator battery only
- **Network**: WiFi only
- **GPIO Expansion**: Limited (uses DevKit pin headers)
- **Cost**: ~$35-45 (relay board) + ~$18 (INA3221) = **~$53-63 total**
- **Documentation**: See `Documentation/install-guide-bevrlink.md`

**Best For**:
- First-time builds and prototyping
- Proven, readily available components
- No PCB manufacturing wait time
- Users who prefer off-the-shelf modules
- Quick deployment

**Advantages**:
- No custom PCB design/manufacturing needed
- Easy to source components
- Well-documented and tested
- Can use existing DevKit for other projects

### Option 2: Custom PCB (Recommended for volume/advanced users)

**Overview**: Integrated custom-designed PCB solution
- **Microcontroller**: ESP32-C6-WROOM-1-N4 module (4MB flash, direct integration)
- **Relays**: 4× SRD-05VDC-SL-C (5V coils, integrated on PCB)
- **Sensor**: INA3221 R010 module (socket mount)
- **Power Input Options** (modular, populate as needed):
  - 12V battery (always supported)
  - USB-C Power Delivery (+$1)
  - Power over Ethernet with full Ethernet connectivity (+$9)
- **Network**: WiFi and/or Ethernet (10/100 Mbps with W5500 controller)
- **GPIO Expansion**: 2×10 header exposing 12-16 unused GPIOs
- **Cost**:
  - Base (battery only): **~$38** (qty 5) or **~$22** (qty 50)
  - +USB-C PD: ~$39 (qty 5) or ~$23 (qty 50)
  - +PoE+Ethernet: ~$47 (qty 5) or ~$31 (qty 50)
  - Fully loaded: ~$48 (qty 5) or ~$32 (qty 50)
- **Documentation**: See `Documentation/install-guide-custom-pcb.md`

**Best For**:
- Volume production (multiple units)
- Cost optimization at scale
- PoE/Ethernet requirements
- Remote installations (single cable for power + network)
- Custom installations with expansion needs

**Advantages**:
- Lower cost at volume ($22-32 vs $53-63 per unit)
- Integrated design (smaller, more professional)
- Multiple power input options
- Ethernet connectivity option (more reliable than WiFi)
- GPIO expansion headers for custom features
- Optional USB-C PD for bench testing

**Design Files**: PCB design files (KiCad) are not yet published in this repository.

### Hardware Comparison

| Feature | Bevrlink Board | Custom PCB |
|---------|---------------|------------|
| **Ease of Assembly** | Easy (plug-and-play modules) | Moderate (some SMT pre-assembled, through-hole soldering required) |
| **Cost (single unit)** | ~$53-63 | ~$38-48 |
| **Cost (qty 50)** | ~$53-63 each | ~$22-32 each |
| **Lead Time** | Immediate (off-the-shelf) | 1-2 weeks (PCB manufacturing) |
| **Power Options** | Battery only | Battery, USB-C PD, or PoE |
| **Network** | WiFi only | WiFi and/or Ethernet |
| **Size** | Larger (separate modules) | Compact (integrated design) |
| **GPIO Expansion** | Limited | 16 GPIOs on header |
| **Replaceability** | Easy (modular) | Moderate (integrated) |
| **Best Use Case** | Quick builds, prototyping | Volume production, PoE installations |

### Choosing Your Platform

**Choose Bevrlink if you**:
- Need a single unit quickly
- Prefer off-the-shelf, proven components
- Want easy assembly with no PCB manufacturing
- Don't need Ethernet connectivity
- Are building your first generator control system

**Choose Custom PCB if you**:
- Need multiple units (cost savings at scale)
- Require PoE + Ethernet (single-cable installation)
- Want the most compact/professional solution
- Need GPIO expansion for custom features
- Are comfortable with PCB assembly or want to optimize costs

**Note**: Both platforms use the **same ESPHome firmware** with only minor configuration differences (Ethernet section for custom PCB with PoE option).

## Development Commands

### Build and Deploy
```bash
# Compile configuration (check for errors)
esphome compile esphome/predator5000-esphome.yaml

# Upload via USB (first time or when OTA unavailable)
esphome upload esphome/predator5000-esphome.yaml

# Upload via OTA (subsequent updates)
esphome run esphome/predator5000-esphome.yaml

# Upload to specific IP address
esphome run esphome/predator5000-esphome.yaml --device 192.168.x.x

# View logs in real-time
esphome logs esphome/predator5000-esphome.yaml
```

### Configuration
- **Secrets**: Copy `esphome/secrets.yaml.example` to `esphome/secrets.yaml` and fill in your values (contains actual WiFi/API credentials, in .gitignore)
- **Generate encryption key**: `esphome generate-encryption-key`

## Architecture

### Control Flow: Multi-Relay Start Sequence

The generator uses a complex two-button-press start sequence requiring precise relay coordination:

1. **Pre-start checks**: Startup delay complete, battery voltage adequate, not already running, no failed-start lockout
2. **Power-on relays**: K2 (kill circuit, NC/inverted) turns ON to open NC contact, K3 (run circuit) turns ON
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

### Relay Wiring (Bevrlink 4-Channel Board)

- **K1** (GPIO10): Start button (momentary pulses)
- **K2** (GPIO11, inverted): Kill circuit - NC contact, energize to allow run
- **K3** (GPIO22): Run circuit - NO contact, energize to complete run path
- **K4** (GPIO23): Eco throttle switch

**Inverted logic on K2**: When relay OFF, NC contact connects (generator disabled). When relay ON, NC opens (generator can run).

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

Profile and timing changes are rejected unless `relay_settings_idle` holds (fresh stopped feedback, all relays off, no external request). Per-model wiring data is in `Documentation/wiring-profiles.json` (schema 1). The dashboard's Wiring guide tab syncs it from GitHub `main`, and `Documentation/wiring-guide.html` loads the same dashboard script in guide-only mode. After editing the JSON, run `python3 scripts/embed_wiring_data.py` to refresh the built-in fallback in `esphome/ui/dashboard.js` (`--check` verifies it).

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

**Cerbo link** (`esphome/cerbo-link.yaml`, a package): `mqtt:` client (`enable_on_boot: false`, no discovery, no topic prefix), "Cerbo Link" switch (default off, restored), 30 s `R/<portalId>/keepalive`, `cerbo_tick` (1 s) following `N/<portalId>/system/0/Relay/<n>/State`. Broker, port, Portal ID and relay come from the `cerbo_*` substitutions. Fresh = link on, MQTT connected, parsed 0/1 value younger than 90 s; data is cleared on every connect; missing, stale or unparsable data is never "closed" and never starts. Link or data lost while holding: keep running 10 min, then `auto_stop_request("cerbo link lost")` (still subject to arbitration). The relay topic is not yet verified on a live Cerbo. Docs: `Documentation/external-control-guide.md`.

### Start Source, Travel Mode, Armed Indicator and Activity Log

- **Start source**: `start_generator_button` copies global `next_start_source` into `start_source` when its guards pass. `auto_start_request` sets `next_start_source` just before pressing the button and resets it to `"manual"` right after, so everything else (dashboard, Home Assistant, `Press Start Button`, `Power Switch`) is `"manual"`. ESPHome gives a button press no origin, so the dashboard and Home Assistant cannot be told apart. A generator that reports running while `is_starting` is false (found running after a reboot, or started at the generator) gets `"detected"`.
- **Stop reason**: `shutdown_generator` takes a `reason` parameter. `stop_reason` is kept until the run ends; `last_stop_reason` and `last_run_ms` feed "Run Summary" (text sensor, 1 s, only publishes on change).
- **Travel Mode** (switch `travel_mode`, `RESTORE_DEFAULT_OFF`): blocks every automatic start (see above). Manual starts and a running generator are untouched; a pending automatic stop still happens. Turning it off with the contact closed and not yet confirmed restarts the contact steady time. Every new automatic source must go through `auto_start_request`.
- **Armed**: binary sensor "Auto-Start Armed" = startup delay done, travel mode off, no failed-start lockout, output feedback healthy (`feedback_healthy`), and not `quiet_solar_blocked`. Text sensor "Auto-Start Armed Reason" gives `Armed`, `Startup delay`, `Travel mode`, `Lockout N min`, `Feedback lost`, `Quiet hours until HH:MM` (armed stays on unless the solar block is on; the note says battery/schedule/exercise are held) or `Clock not set — schedules paused` (only while quiet hours, schedules or exercise are enabled; armed stays on because the contact still works).
- **Activity log**: script `log_event(msg)` appends to RAM-only parallel vectors (`event_msgs`, `event_ms`, `event_epoch`, max 20, oldest dropped, messages cut to 44 characters) and `refresh_activity_log` republishes text sensors "Activity Log 1" to "Activity Log 4" (newest first, five `age|text` lines each, under 255 characters) and "Activity Latest" (also every 30 s so relative ages advance). `event_epoch` stores the real timestamp from `event_epoch_now` when the clock is valid, else 0; the dashboard still shows relative ages. Every automatic source logs its events (due/skipped/blocked, low battery, too low to start, Cerbo relay closed/opened/link lost/recovered/link-lost stop, run complete).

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

### Power Considerations
- ESP32 powered by USB or 5V supply (not directly from 12V battery)
- Relays energized from board's 5V → requires adequate power supply
- INA3221 module uses 3.3V from ESP32 VCC
- Generator and battery monitored via parallel voltage taps (high-side sensing)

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

### Hardware-Specific Guides
- `Documentation/hardware-selection-guide.md`: Comparison of Bevrlink vs Custom PCB platforms
- `Documentation/install-guide-bevrlink.md`: Bevrlink board installation, wiring, first-time setup
- `Documentation/install-guide-custom-pcb.md`: Custom PCB assembly, power options, installation

### Shared Guides (Both Platforms)
- `Documentation/battery-monitoring-guide.md`: INA3221 R010 installation and wiring guide
- `Documentation/external-control-guide.md`: CerboGX integration, two-wire control wiring
- `Documentation/dashboard-setup-guide.md`: Embedded dashboard setup and generator profiles

### Project Documentation
- `CHANGELOG.md`: Project changelog
- `CLAUDE.md`: This file - development guidance and architecture overview

### External References

- **ESPHome Components Documentation**: https://esphome.io/components/ - Official ESPHome component reference for sensors, switches, scripts, and configuration best practices

## Version History Notes

- **v0.1.0-alpha.3**: Last stable release before device discovery experiments
- Device discovery features (mDNS, NetBIOS, auto-detection) were tested in later commits but removed due to inconsistent cross-platform behavior
