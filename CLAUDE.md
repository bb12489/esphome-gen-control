# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

ESPHome-based generator control system for a Predator 5000 portable generator using an ESP32-C6 with a Bevrlink 4-channel relay board. Provides automated start/stop sequences, battery monitoring, hour meter tracking, oil change reminders, and integration with Victron Energy systems via external control.

**Hardware Platform**: ESP32-C6-DevKitC-1 (using esp-idf framework)
**Main Config**: `esphome/predator5000-esphome.yaml`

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
4. **Second button press**: K1 held for configurable duration (default 3s) engages starter motor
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

### External Control Integration

**Single GPIO, Two-Wire Control** (Victron CerboGX):
- **GPIO15** (pull-up, inverted) connects to relay NO terminal
- Wiring: CerboGX relay COM → Bevrlink GND, CerboGX relay NO → GPIO15
- Relay energizes (COM to NO) → GPIO15 pulled LOW → Start generator
- Relay de-energizes → GPIO15 pulled HIGH → Stop generator
- Debouncing: 200ms on, 1000ms off (handles noisy contacts)
- Startup delay check prevents unwanted starts during ESP32 boot

### Hour Meter & Maintenance Tracking

- **Session tracking**: `session_start_time` set when `generator_running` goes ON
- **Runtime calculation**: Milliseconds converted to hours on generator stop
- **Persistent storage**: `hour_meter` number component with `restore_value: true`
- **Boot recovery**: If generator already running at boot, session timer resets (handles ESP32 reboots)
- **Oil change logic**: Tracks hours since last oil change, alerts when interval reached

### Dashboard

**Standalone PWA** (`webapp/index.html`): "ESP Generator Control" - A Progressive Web App that connects to the ESPHome API. Features include:
- Browser-based interface (can be hosted or opened locally)
- **Manual IP entry required** - user enters ESP32 IP address to connect
- Auto-refresh and connection management
- PWA capabilities (can be installed as an app with icon-512.png logo)
- Full control and monitoring interface
- Maintenance tracking with inline reset buttons
- Real-time battery health and runtime statistics
- Comprehensive input validation and error handling

**Device Discovery Decision**: Automatic device discovery (mDNS, NetBIOS, hostname resolution) was tested extensively but **removed due to unreliable cross-platform/cross-browser compatibility**. The dashboard requires manual IP entry, which provides the most reliable connection method across all operating systems and browsers. Users should configure a static IP for their ESP32 device (either via router DHCP reservation or ESPHome manual_ip config) for consistent access.

The ESP32 also provides a basic built-in web interface at `http://[DEVICE-IP]/` for basic monitoring.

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
2. Add to PWA dashboard (`webapp/index.html`) if needed
3. Update API fetch calls if exposing via ESPHome web server
4. Consider adding to status text_sensor for quick visibility

### Modifying Start Sequence
1. Edit `start_sequence` script (line ~414)
2. Test retry logic thoroughly
3. Second button press uses fixed 500ms delay (generator controls starter duration internally)
4. Consider impact on `is_starting` flag and `start_attempt` counter

### Changing Relay Logic
1. Verify inverted/non-inverted configuration matches hardware
2. Update `restore_mode` if default state should change
3. Test fail-safe behavior (what happens on ESP32 crash/reboot)
4. NC contacts (like K2 kill circuit) provide fail-safe default-off

### External Control Modifications
1. Adjust debounce in `filters` section of `external_start_request`
2. Modify startup_delay_complete check if boot behavior needs to change
3. **GPIO15** is hardcoded, changing requires wiring update
4. Test with actual relay to verify bounce characteristics

### Dashboard Modifications
1. **Do NOT add automatic device discovery** - unreliable across platforms/browsers
2. Manual IP entry is the supported connection method
3. All changes should maintain compatibility with direct IP connections
4. Test across multiple browsers (Chrome, Firefox, Safari) and operating systems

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
- [ ] Web server loads at `http://[IP]/`
- [ ] Standalone PWA dashboard accessible and connects via manual IP entry (`webapp/index.html`)
- [ ] Start sequence completes successfully
- [ ] Hour meter increments during runtime
- [ ] External control responds (if wired)
- [ ] System recovers correctly after ESP32 reboot while generator running

## Documentation Structure

- `Documentation/predator5000-install-guide.md`: Hardware installation, wiring, first-time setup
- `Documentation/battery-monitoring-guide.md`: INA3221 R010 installation and wiring guide
- `Documentation/external-control-guide.md`: CerboGX integration, two-wire control wiring
- `Documentation/dashboard-setup-guide.md`: Dashboard setup and usage (manual IP entry)
- `Documentation/DEPLOYMENT-GUIDE.md`: Quick deployment steps
- `CHANGELOG.md`: Project changelog

### External References

- **ESPHome Components Documentation**: https://esphome.io/components/ - Official ESPHome component reference for sensors, switches, scripts, and configuration best practices

## Version History Notes

- **v0.1.0-alpha.3**: Last stable release before device discovery experiments
- Device discovery features (mDNS, NetBIOS, auto-detection) were tested in later commits but removed due to inconsistent cross-platform behavior
- Current approach: Manual IP entry with static IP recommendation
