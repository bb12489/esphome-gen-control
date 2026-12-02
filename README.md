# ESPHome Generator Control

ESPHome-based control system for a Predator 5000 portable generator using an ESP32-C6 with a Bevrlink 4-channel relay board.

## Features

- **Automated Start/Stop Sequences**: Complex two-button-press start sequence with retry logic
- **Battery Monitoring**: INA3221 measurements for generator output and starter battery health
- **Battery Charge Run** (optional): automatically runs the generator to recharge a low starter battery; see the [external control guide](Documentation/external-control-guide.md#battery-charge-run-starter-battery)
- **Hour Meter & Maintenance Tracking**: Persistent runtime tracking with oil change reminders
- **External Control Integration**: CerboGX/Victron Energy integration via a GPIO contact or over WiFi (MQTT, optional "Cerbo Link")
- **Schedules, Exercise Run and Quiet Hours** (optional): weekly exercise run, two schedule slots, NTP/Home Assistant clock; see the [dashboard setup guide](Documentation/dashboard-setup-guide.md#schedules-exercise-run-and-quiet-hours)
- **Run arbitration**: contact, Cerbo, battery charge and schedules share one rule: the generator stops only after every source has released; see the [external control guide](Documentation/external-control-guide.md#several-sources-at-once-arbitration)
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
