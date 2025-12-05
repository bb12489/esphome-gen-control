# ESPHome Generator Control

ESPHome-based control system for a Predator 5000 portable generator using an ESP32-C6 with a Bevrlink 4-channel relay board.

## Features

- **Automated Start/Stop Sequences**: Complex two-button-press start sequence with retry logic
- **Battery Monitoring**: Dual INA219 sensors for generator output and starter battery health
- **Hour Meter & Maintenance Tracking**: Persistent runtime tracking with oil change reminders
- **External Control Integration**: CerboGX/Victron Energy integration via GPIO
- **Web Dashboard**: Standalone Progressive Web App (PWA) interface for monitoring and control

## Project Structure

```
esphome/
├── predator5000-esphome.yaml    # Main ESPHome configuration
├── secrets.yaml                  # Your credentials (not tracked, see secrets.yaml.example)
└── secrets.yaml.example          # Template for credentials

webapp/
├── index.html                    # Standalone PWA dashboard
├── manifest.json                 # PWA manifest
├── sw.js                         # Service worker for offline support
└── ICON-INSTRUCTIONS.md          # Instructions for adding PWA icons

Documentation/
├── predator5000-install-guide.md
├── battery-monitoring-guide.md
├── external-control-guide.md
├── dashboard-setup-guide.md
└── DEPLOYMENT-GUIDE.md

CLAUDE.md                          # AI assistant development guide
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
# First time upload (via USB)
esphome upload esphome/predator5000-esphome.yaml

# Subsequent updates (via OTA)
esphome run esphome/predator5000-esphome.yaml
```

### 3. Access Dashboard

- **Built-in Interface**: Navigate to `http://[DEVICE-IP]/` for basic ESPHome web interface
- **PWA Dashboard**: Open `webapp/index.html` in a browser for full-featured control interface

## Hardware

- **Board**: ESP32-C6-DevKitC-1
- **Framework**: ESP-IDF
- **Relay Board**: Bevrlink 4-Channel 5V
- **Sensors**: 2x INA219 (DC voltage/current monitoring)
- **Generator**: Predator 5000 portable generator

## Documentation

See the [Documentation](Documentation/) folder for detailed guides:

- **Installation**: Hardware wiring and first-time setup
- **Battery Monitoring**: INA219 configuration and A0 bridge instructions
- **External Control**: CerboGX/Victron integration
- **Dashboards**: Setup and usage instructions
- **Deployment**: Quick deployment checklist

## Development

This project uses [ESPHome](https://esphome.io/) for configuration and deployment.

For AI-assisted development with Claude Code, see [CLAUDE.md](CLAUDE.md) for project-specific guidance.

## License

This project is provided as-is for personal use.

## Safety Warning

⚠️ This system controls a gasoline-powered generator. Ensure proper ventilation, never operate indoors, and follow all manufacturer safety guidelines. Test thoroughly before relying on automated control.
