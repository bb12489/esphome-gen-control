# ESPHome Generator Control

ESPHome-based control system for a Predator 5000 portable generator using an ESP32-C6 with a Bevrlink 4-channel relay board.

## Features

- **Automated Start/Stop Sequences**: Complex two-button-press start sequence with retry logic
- **Battery Monitoring**: INA3221 measurements for generator output and starter battery health
- **Battery Charge Run** (optional): automatically runs the generator to recharge a low starter battery; see the [external control guide](Documentation/external-control-guide.md#battery-charge-run-starter-battery)
- **Hour Meter & Maintenance Tracking**: Persistent runtime tracking with oil change reminders
- **External Control Integration**: CerboGX/Victron Energy integration via GPIO
- **Web Dashboard**: Controller-hosted interface for monitoring, control, run summary, auto-start armed indicator, travel / storage mode, activity log, and generator profile setup

## Project Structure

```
esphome/
├── predator5000-esphome.yaml    # Main ESPHome configuration
├── secrets.yaml.example        # Template for local credentials
└── ui/                         # Embedded dashboard JavaScript and CSS

Documentation/                  # Installation, wiring and usage guides

CHANGELOG.md                       # Project changelog
```

## Quick Start

### 1. Setup Configuration

```bash
# Copy and edit secrets file
cp esphome/secrets.yaml.example esphome/secrets.yaml
nano esphome/secrets.yaml  # Add your WiFi credentials and API keys
```

### 2. Compile and Upload

```bash
# Compile and upload (via USB on first install, or OTA for updates)
esphome run esphome/predator5000-esphome.yaml
```

### 3. Access Dashboard

Open `http://<controller-ip>/` in a browser on the controller network. The controller serves the dashboard assets from firmware and provides live readings, generator controls, maintenance reminders, and settings.

See the [dashboard setup guide](Documentation/dashboard-setup-guide.md) for profile setup and connection troubleshooting.

## Hardware

- **Board**: ESP32-C6-DevKitC-1
- **Framework**: ESP-IDF
- **Relay Board**: Bevrlink 4-Channel 5V
- **Sensors**: INA3221 (channel 1 generator output, channel 2 starter battery)
- **Generator**: Predator 5000 portable generator. The dashboard guide also includes an [untested maintained two-wire configuration example](Documentation/dashboard-setup-guide.md#kohler-14resa-with-rdc2).

## Documentation

The controller's dashboard includes a **Wiring guide** tab (`http://<controller-ip>/#wiring`). You can also open [the same guide](Documentation/wiring-guide.html) from a checkout before the controller is powered. Choose your generator to trace each relay contact, or use **Propose a wiring profile** to prepare a GitHub issue. Generator profiles live in [`Documentation/wiring-profiles.json`](Documentation/wiring-profiles.json). When online, the guide syncs them from GitHub `main`, so new profiles appear without reflashing. Offline, it uses the copy built into the firmware.

See the [Documentation](Documentation/) folder for detailed guides:

- **Installation**: Hardware wiring and first-time setup
- **Battery Monitoring**: INA3221 setup and wiring
- **External Control**: CerboGX/Victron integration
- **Dashboard**: Controller access, profile setup, and troubleshooting

## Development

This project uses [ESPHome](https://esphome.io/) for configuration and deployment.

## License

This project is provided as-is for personal use.

## Safety Warning

⚠️ This system controls a gasoline-powered generator. Ensure proper ventilation, never operate indoors, and follow all manufacturer safety guidelines. Test thoroughly before relying on automated control.

## Schedules, exercise run and quiet hours

**Clock.** The Bevrlink board has no RTC, so the controller gets the time from NTP (primary) and Home Assistant (second source, when connected). The clock is unknown after every reboot until the first sync. Until then the dashboard shows "Clock not set — schedules paused", and no exercise, scheduled or quiet-hours logic can start the generator. Manual starts, the Auto-Start Contact and safety stops are unaffected. "Controller Time" and "Time Source" (NTP / Home Assistant / Not set) are shown under Live readings. If Home Assistant supplies its own time zone, that replaces the configured one while connected.

**Time zone.** Edit the `timezone` substitution at the top of `esphome/predator5000-esphome.yaml` (default `"UTC"`), for example `timezone: "America/Denver"` (an IANA name or a POSIX TZ string), then reflash. Schedules and quiet hours use this local time.

**Exercise Run** (default off): "Exercise Day", "Exercise Time" and "Exercise Duration" (default 15 min). It starts with source "Exercise" and stops itself after the duration unless the Auto-Start Contact still wants the run. It is skipped if the generator already ran at least the duration within the previous 7 days. If the generator was already running when it fired, it is not stopped.

**Schedules.** Two slots, each with Enabled, Days (Every day, Weekdays, Weekends, or one weekday), Start Time, Duration and Repeat ("Repeat weekly" or "Once"). Presets keep the entity count low. A "Once" slot turns itself off after its occurrence, even if skipped. Source is "Schedule". A run may cross midnight. Slots only fire within 3 minutes after their start time and never retroactively. The Auto-Start Minimum Run and Cooldown also apply to the scheduled stop, so a short run can last a few minutes longer.

**Quiet hours.** "Quiet Hours" (default off) with a start and end time (may cross midnight; equal times mean no quiet period). Quiet hours block automatic starts from the battery charge run, schedules and exercise (skipped, not delayed). The external solar contact is **not** blocked by default because the inverter may need power. Turn on "Quiet Hours Also Block Solar Auto-Start" to defer contact starts until quiet hours end. A running generator is never stopped by quiet hours. While the clock is unknown, quiet hours count as active for battery, schedule and exercise starts.

The dashboard shows "Schedule Status" (for example "Quiet hours until 07:00") and "Next Scheduled Run" (for example "Sat 09:00 (Exercise run)").
