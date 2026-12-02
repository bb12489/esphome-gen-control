# Predator 5000 Remote Start System - Custom PCB Installation Guide

> **Hardware Platform**: This guide is for the **Custom PCB** platform (integrated design).
> For the **Bevrlink Board** platform, see `install-guide-bevrlink.md`.
> For a platform comparison, see `hardware-selection-guide.md`.

## Status: PCB Design In Progress

This guide will be completed once the custom PCB design is finalized. The PCB design specifications are currently documented in the planning file.

**Design Status**:
- ✅ Complete specifications defined
- ✅ Component selection finalized
- ⏳ KiCad schematic design (in progress)
- ⏳ PCB layout (pending)
- ⏳ Manufacturing files (pending)
- ⏳ Prototype testing (pending)

**Design Files**: PCB design files (KiCad) are not yet published in this repository.

---

## Table of Contents

1. [Overview](#overview)
2. [Parts List](#parts-list)
3. [Power Option Selection](#power-option-selection)
4. [PCB Assembly](#pcb-assembly)
5. [Generator Wiring](#generator-wiring)
6. [Initial Setup & Testing](#initial-setup--testing)
7. [Troubleshooting](#troubleshooting)

---

## Overview

The custom PCB is an integrated solution that combines:
- ESP32-C6-WROOM-N4 microcontroller module
- 4× SRD-05VDC-SL-C relays (5V coils)
- TPS54331 buck converter (12V → 5V)
- AMS1117-3.3 LDO regulator (5V → 3.3V)
- CH340C USB-to-UART bridge
- INA3221 R010 sensor socket
- Optional: Power over Ethernet (Si3402 + W5500)
- Optional: USB-C Power Delivery (CH224K)
- GPIO expansion header (2×10 pins)

**Key Advantages**:
- Compact integrated design (100×80mm)
- Lower cost at volume (~$22-32 vs ~$53-63 per unit)
- Multiple power options (battery, USB-C PD, or PoE)
- Optional Ethernet connectivity
- GPIO expansion for custom features

---

## Parts List

### Custom PCB Assembly
The PCB comes in multiple configurations. Choose based on your needs:

#### Base Configuration (Battery Power Only)
- Custom PCB with SMT components pre-assembled
- 4× SRD-05VDC-SL-C relays (through-hole)
- Screw terminals (through-hole):
  - 1× 2-pos (12V power input)
  - 6× 2-pos (INA3221 voltage sensing)
  - 1× 2-pos (external control)
  - 4× 3-pos (relay outputs)
- 1× Fuse holder + 5A fuse
- 1× USB-C connector (programming)
- INA3221 R010 module (separate)
- Cost: ~$38 (qty 5) or ~$22 (qty 50)

#### With USB-C Power Delivery (Optional)
Base configuration plus:
- CH224K PD negotiation chip (may be pre-assembled)
- Additional passive components
- Cost: +$1

#### With PoE + Ethernet (Optional)
Base configuration plus:
- Si3402-B PoE module (through-hole)
- W5500 Ethernet controller (SMT, pre-assembled)
- RJ45 jack with magnetics (through-hole)
- Cost: +$9

### Additional Components (Same as Bevrlink)
- **Wire** (16-18 AWG for generator connections)
- **Heat shrink tubing** or electrical tape
- **Enclosure** (weatherproof recommended)
- **Cable ties and mounts**

### Tools Required
- Soldering iron and solder (for through-hole components)
- Wire stripper
- Screwdriver
- Multimeter
- USB-C cable (for programming)

---

## Power Option Selection

The custom PCB supports three power input methods. Choose based on your installation:

### Option 1: 12V Battery (Always Supported)
**Best for**: Standard generator installations, battery nearby

**Wiring**:
- Battery + → 5A fuse → J1 (12V Input) Pin 1
- Battery - → J1 (12V Input) Pin 2

**Advantages**:
- Simplest option
- No additional components needed
- Proven, reliable

### Option 2: USB-C Power Delivery (Optional)
**Best for**: Bench testing, lab environments, non-battery installations

**Requirements**:
- USB-C PD power adapter (must support 12V output)
- Examples: Apple 61W, Anker PowerPort, etc.

**Wiring**:
- USB-C cable from PD adapter to J2 (USB-C port)
- CH224K chip auto-negotiates 12V from PD source

**Advantages**:
- No 12V battery needed for testing
- Convenient for bench setups

**Note**: Can be used simultaneously with battery (automatic OR-ing)

### Option 3: Power over Ethernet (Optional)
**Best for**: Remote installations, wired network preferred, single-cable deployment

**Requirements**:
- PoE-capable network switch (IEEE 802.3af or 802.3at)
- Cat5e/Cat6 Ethernet cable

**Wiring**:
- Ethernet cable from PoE switch to J15 (RJ45 jack)
- Power extracted automatically by Si3402 module
- Network connected via W5500 controller

**Advantages**:
- Single cable provides power + network
- No battery or WiFi needed
- More reliable than WiFi in outdoor/metal enclosures
- Easier wiring for remote installations

**Note**: Requires ESPHome configuration with `ethernet:` section (see YAML guide)

### Power Priority (Automatic OR-ing)
If multiple power sources connected:
1. **PoE** (highest priority, ~12V)
2. **USB-C PD** (12V negotiated)
3. **Battery** (9.5-15V)

Schottky diode OR-ing automatically selects highest voltage source.

---

## PCB Assembly

### What's Pre-Assembled (SMT Components)
When you order from JLCPCB with assembly, these are already soldered:
- ESP32-C6-WROOM-N4 module
- TPS54331 buck converter
- AMS1117-3.3 LDO regulator
- CH340C USB-to-UART bridge
- ULN2003A relay driver
- All resistors, capacitors, and diodes
- W5500 Ethernet controller (if PoE option selected)
- Crystal oscillator

### What You Solder (Through-Hole Components)
**Time Required**: 30-60 minutes

**Step 1: Screw Terminals** (15-20 minutes)
1. J1: 12V power input (2-pos)
2. J3-J8: INA3221 voltage sensing (6× 2-pos)
3. J9: External control (2-pos)
4. J10-J13: Relay outputs (4× 3-pos)

**Tips**:
- Insert from top, solder from bottom
- Ensure terminals are flush with board
- Solder one pin first, check alignment, then solder remaining pins

**Step 2: Relays** (10 minutes)
1. K1-K4: 4× SRD-05VDC-SL-C relays
2. Check orientation (pin 1 marker)
3. Insert and solder all pins

**Step 3: Fuse Holder** (5 minutes)
1. F1: Blade fuse holder
2. Insert 5A fuse after soldering

**Step 4: Optional Components** (if populated)
- J15: RJ45 jack with magnetics (PoE option)
- Si3402: PoE module (if ordered)
- Additional screw terminals as needed

**Step 5: INA3221 Module Socket** (5 minutes)
1. J14: 2×4 pin header socket
2. Insert INA3221 module (do NOT solder module itself)

### Post-Assembly Inspection
- [ ] All solder joints shiny and complete (no cold joints)
- [ ] No solder bridges between pins
- [ ] All components properly oriented
- [ ] Screw terminals tight and aligned
- [ ] Fuse installed

---

## Generator Wiring

Generator wiring is **identical** to Bevrlink platform. See shared sections:
- Relay K1 (Start Button) wiring
- Relay K2 (Kill Circuit) wiring - uses NC contact
- Relay K3 (Run Circuit) wiring
- Relay K4 (Eco Throttle) wiring
- INA3221 sensor connections

**Reference**: See `install-guide-bevrlink.md` sections on generator wiring for detailed diagrams and instructions. The relay contact wiring is the same.

---

## Initial Setup & Testing

### Step 1: Power-On Test (No Generator Connected)
1. Connect 12V power (or USB-C, or PoE)
2. Verify power LED illuminates
3. Measure voltages:
   - 5V rail: 4.85-5.15V
   - 3.3V rail: 3.20-3.40V
4. Check for excessive heat on components

### Step 2: Flash ESPHome Firmware
1. Connect USB-C cable to computer
2. Install CH340C drivers if needed (Windows)
3. Open ESPHome Dashboard
4. Compile firmware:
   - Use `predator5000-esphome.yaml` (WiFi only)
   - OR use `predator5000-custom-pcb.yaml` (if PoE/Ethernet populated)
5. Flash via USB
6. Monitor serial output for boot messages

### Step 3: I2C Sensor Check
1. Insert INA3221 module into J14 socket
2. Check orientation (VCC, GND, SDA, SCL labels)
3. Power on
4. Check ESPHome logs for I2C scan showing address 0x40

### Step 4: Relay Function Test
1. Open the embedded dashboard at `http://<controller-ip>/`
2. Test each relay individually:
   - Press "Press Start Button" → K1 clicks
   - Toggle "Power Switch" → K3 clicks
   - Toggle "Kill Circuit" → K2 clicks
   - Toggle "Eco Throttle" → K4 clicks
3. Use multimeter to verify relay contacts

### Step 5: Connect to Generator
Follow same procedure as Bevrlink platform. See `install-guide-bevrlink.md` for:
- Generator control wiring
- INA3221 voltage sensing connections
- External control (GPIO15) wiring
- Initial start test procedure

---

## ESPHome Configuration

### WiFi Only (Base Configuration)
Use standard `predator5000-esphome.yaml` - no changes needed.

### Ethernet (PoE Option)
If you populated the PoE/Ethernet components, add to your YAML:

```yaml
# Add this section for Ethernet support
ethernet:
  type: W5500
  clk_pin: GPIO18
  mosi_pin: GPIO20
  miso_pin: GPIO19
  cs_pin: GPIO21
  interrupt_pin: GPIO5  # Optional
  reset_pin: GPIO4      # Optional

# WiFi can remain as fallback, or disable
wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password
  # Optional: disable WiFi if using Ethernet only
  # enable_on_boot: false
```

See `predator5000-custom-pcb.yaml` for complete example configuration.

---

## Troubleshooting

### No Power LED
- Check 12V input voltage with multimeter
- Verify fuse not blown
- Check reverse polarity diode orientation

### 5V or 3.3V Rail Wrong Voltage
- Check TPS54331 buck converter soldering
- Check AMS1117 LDO soldering
- Verify no shorts on power rails
- Check output capacitors

### USB Not Recognized
- Install CH340C drivers
- Check USB-C cable (use data cable, not charge-only)
- Try different USB port
- Check for solder bridges on CH340C pins

### Ethernet Not Working (PoE Option)
- Verify PoE switch is IEEE 802.3af/at compatible
- Check Ethernet cable (Cat5e or better)
- Verify W5500 properly soldered (or SMT assembled)
- Check ESPHome logs for Ethernet initialization
- Verify `ethernet:` section in YAML

### Relays Not Clicking
- Check 5V rail voltage (should be 4.85-5.15V)
- Verify ULN2003A driver properly soldered/assembled
- Check relay coil soldering
- Test GPIO output with multimeter

### I2C Sensor Not Detected
- Verify INA3221 module inserted correctly
- Check VCC = 3.3V, not 5V
- Verify SDA/SCL connections
- Try I2C scan in ESPHome logs

---

## GPIO Expansion (Optional)

The custom PCB includes a 2×10 GPIO expansion header (J16) with 12-16 unused GPIOs.

**Available GPIOs** (depending on configuration):
- GPIO0, 1, 3, 4, 5, 8, 9, 12, 13, 14, 16, 17, 24-30
- If PoE populated: GPIO18-21 used by W5500 (not available)

**Example Uses**:
- Additional relay outputs
- Status LEDs (GPIO2, 13, 14)
- Physical buttons (emergency stop, manual start)
- Temperature sensors (1-Wire, DS18B20)
- Analog inputs (ESP32-C6 ADC)

**Pinout**:
```
J16 Expansion Header (2×10):
Odd rows:  GPIO signals
Even rows: GND, 3.3V, 5V power

Pin 1:  GPIO0      Pin 2:  GND
Pin 3:  GPIO1      Pin 4:  3.3V
Pin 5:  GPIO3      Pin 6:  GND
...etc (see silkscreen labels)
```

**Protection**: All GPIO pins have 100Ω series resistors for protection.

---

## Comparison to Bevrlink Platform

### Similarities (Identical)
- Generator wiring (relays, sensors)
- ESPHome firmware functionality
- Web dashboard interface
- All control logic and safety features
- INA3221 sensor usage

### Differences (Custom PCB)
- Integrated design (more compact)
- 5V relay coils instead of 12V
- Multiple power input options
- Optional Ethernet connectivity
- GPIO expansion header
- Through-hole assembly required

---

## Safety Notes

All safety warnings from `install-guide-bevrlink.md` apply equally:
- Generator produces lethal 120V AC
- Carbon monoxide hazard
- Fire safety with flammable gasoline
- Remote start safety considerations

**Additional for Custom PCB**:
- Verify correct polarity on 12V input (protected, but best to wire correctly)
- Do not exceed 15V input (beyond buck converter spec)
- PoE: Only use IEEE 802.3af/at compatible switches (do not use passive PoE)

---

## Next Steps After Installation

1. Configure generator settings via web interface
2. Set hour meter to current generator hours
3. Configure oil change intervals
4. Test full start/stop cycle
5. Test external control (if wired)
6. Configure auto-shutdown timer (if desired)
7. Set up Home Assistant integration (optional)

Select the **Predator 5000** profile for the wiring in this guide. See the [dashboard setup guide](dashboard-setup-guide.md) for browser access, profile setup, and troubleshooting.

---

## Additional Resources

- **Platform Comparison**: `hardware-selection-guide.md`
- **Bevrlink Install Guide**: `install-guide-bevrlink.md` (for generator wiring reference)
- **Battery Monitoring**: `battery-monitoring-guide.md`
- **External Control**: `external-control-guide.md`
- **Dashboard Setup**: `dashboard-setup-guide.md`
- **PCB Design Specs**: Not yet published in this repository

---

**Status**: This guide will be expanded with photos, detailed diagrams, and testing procedures once prototype PCBs are manufactured and validated.

**Questions?** See `CLAUDE.md` for project architecture and development guidance.
