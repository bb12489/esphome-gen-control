# Hardware Platform Selection Guide

This guide helps you choose between the two supported hardware platforms for the ESPHome Generator Control system.

## Quick Recommendation

**Choose Bevrlink if**: You need 1-2 units quickly, prefer off-the-shelf components, and don't need Ethernet connectivity.

**Choose Custom PCB if**: You need multiple units, want cost savings at scale, require PoE/Ethernet, or need GPIO expansion.

---

## Platform Overview

The ESPHome Generator Control system supports two hardware platforms that provide **identical functionality** with the same ESPHome firmware:

### Option 1: Bevrlink 4-Channel Relay Board
Off-the-shelf development board solution using readily available modules.

### Option 2: Custom PCB
Integrated custom-designed PCB optimized for cost and features at volume.

---

## Detailed Comparison

| Feature | Bevrlink Board | Custom PCB (Base) | Custom PCB (Fully Loaded) |
|---------|----------------|-------------------|---------------------------|
| **Cost (1 unit)** | ~$53-63 | ~$38 | ~$48 |
| **Cost (10 units)** | ~$530-630 | ~$280 | ~$380 |
| **Cost (50 units)** | ~$2,650-3,150 | ~$1,100 | ~$1,600 |
| **Savings vs Bevrlink** | - | **$1,550-2,050** (50 units) | **$1,050-1,550** (50 units) |
| | | | |
| **Assembly Difficulty** | Easy (plug modules together) | Moderate (hand-solder through-hole components) | Moderate |
| **Lead Time** | Immediate (order today, ship tomorrow) | 1-2 weeks (PCB manufacturing + shipping) | 1-2 weeks |
| **Availability** | Off-the-shelf | Custom order (JLCPCB/PCBWay) | Custom order |
| | | | |
| **Power Input** | 12V battery only | 12V battery | 12V battery, USB-C PD, or PoE |
| **Network** | WiFi only | WiFi only | WiFi and/or Ethernet (10/100 Mbps) |
| **Ethernet Support** | ❌ No | ❌ No | ✅ Yes (W5500 controller) |
| **PoE Support** | ❌ No | ❌ No | ✅ Yes (IEEE 802.3af/at) |
| **USB-C PD** | ❌ No | ❌ No | ✅ Yes (bench power option) |
| | | | |
| **Board Size** | Large (separate modules) | Compact (100×80mm) | Compact (100×80mm) |
| **GPIO Expansion** | Limited (DevKit headers) | ✅ 2×10 header (12-16 GPIOs) | ✅ 2×10 header (12-16 GPIOs) |
| **Microcontroller** | ESP32-C6-DevKitC-1 | ESP32-C6-WROOM-N4 (4MB) | ESP32-C6-WROOM-N4 (4MB) |
| **Relay Coils** | 12V (SRD-12VDC-SLC) | 5V (SRD-05VDC-SL-C) | 5V (SRD-05VDC-SL-C) |
| **Sensor** | INA3221 R010 module | INA3221 R010 module (socket) | INA3221 R010 module (socket) |
| | | | |
| **Modularity** | High (easy to replace components) | Medium (integrated design) | Medium (integrated design) |
| **Repairability** | Easy (swap modules) | Moderate (component-level) | Moderate (component-level) |
| **Professional Appearance** | Moderate | High | High |

---

## Cost Analysis

### Single Unit (1x)
- **Bevrlink**: ~$60 ($42 board + $18 sensor)
- **Custom PCB (base)**: ~$38 (saves ~$22)
- **Custom PCB (PoE)**: ~$47 (saves ~$13, gains Ethernet)

**Verdict**: Bevrlink costs more but ships immediately. Custom PCB saves money but requires 1-2 week wait.

### Small Volume (5-10 units)
- **Bevrlink**: ~$300-600
- **Custom PCB (base)**: ~$190-280 (saves **~$110-320**)
- **Custom PCB (PoE)**: ~$235-380 (saves **~$65-220**, gains Ethernet on all units)

**Verdict**: Custom PCB becomes attractive, especially if you can wait for manufacturing.

### Medium Volume (20-50 units)
- **Bevrlink**: ~$1,200-3,000
- **Custom PCB (base)**: ~$440-1,100 (saves **~$760-1,900**)
- **Custom PCB (PoE)**: ~$620-1,550 (saves **~$580-1,450**, gains Ethernet on all units)

**Verdict**: Custom PCB is strongly recommended. Significant cost savings.

### Break-Even Analysis
Custom PCB becomes cost-effective at **~3-5 units** when considering:
- Manufacturing setup costs amortized across quantity
- Time value (Bevrlink ships faster)
- Assembly labor (Bevrlink is easier)

---

## Feature Comparison

### Power Options

#### Bevrlink
- ✅ **12V Battery** (only option)
- ❌ USB-C Power Delivery
- ❌ Power over Ethernet

**Best for**: Standard generator installations where 12V battery power is readily available.

#### Custom PCB (Base Configuration)
- ✅ **12V Battery** (always supported)
- ❌ USB-C Power Delivery
- ❌ Power over Ethernet

**Best for**: Standard installations, optimizing cost.

#### Custom PCB (Fully Loaded)
- ✅ **12V Battery** (always supported)
- ✅ **USB-C Power Delivery** (bench testing, lab use)
- ✅ **Power over Ethernet** (single-cable remote installations)

**Best for**: Maximum flexibility, remote PoE installations, bench testing scenarios.

### Network Connectivity

#### Bevrlink
- ✅ **WiFi** (2.4GHz only)
- ❌ Ethernet

**Limitations**:
- WiFi signal strength issues in outdoor/metal enclosures
- Less reliable than wired connection
- Requires WiFi credentials

#### Custom PCB (Base)
- ✅ **WiFi** (2.4GHz only)
- ❌ Ethernet

Same as Bevrlink.

#### Custom PCB (with PoE Option)
- ✅ **WiFi** (2.4GHz, fallback)
- ✅ **Ethernet** (10/100 Mbps, W5500 controller)

**Advantages**:
- More reliable connection (no signal strength issues)
- Lower latency
- Works in metal enclosures or far from WiFi
- Single cable for power + network
- Can disable WiFi entirely if desired

---

## Use Case Recommendations

### Prototyping / First Build
**Recommended**: **Bevrlink Board**
- Ships immediately
- Easy assembly
- Proven components
- Can reuse DevKit for other projects

### Single Permanent Installation
**Recommended**: **Bevrlink Board** (if WiFi works) OR **Custom PCB with PoE** (if Ethernet preferred)
- Bevrlink: Faster, slightly more expensive
- Custom PCB: 1-2 week wait, saves ~$20, option for Ethernet

### Multiple Generators (3-10 units)
**Recommended**: **Custom PCB (Base)**
- Cost savings: ~$110-320 total
- Professional integrated design
- Worth the manufacturing wait

### Volume Production (20+ units)
**Strongly Recommended**: **Custom PCB (Base or PoE)**
- Massive cost savings: ~$760-1,900+
- Professional appearance
- Optional PoE for Ethernet connectivity
- GPIO expansion for future features

### Remote/Outdoor Installation
**Recommended**: **Custom PCB with PoE**
- Single cable (power + network via PoE)
- Wired Ethernet more reliable than WiFi outdoors
- No WiFi signal strength issues

### Bench Testing / Lab Environment
**Recommended**: **Custom PCB with USB-C PD**
- Can power from USB-C PD adapter (12V)
- No need to wire 12V battery for testing
- Professional compact design

### Educational / Demonstration
**Recommended**: **Bevrlink Board**
- Easy to show modular construction
- Students can see individual components
- Easier to explain and replicate

---

## Decision Flowchart

```
START: How many units do you need?

├─ ONE unit
│  ├─ Need it quickly (< 1 week)? → **Bevrlink**
│  └─ Can wait 2 weeks for lower cost? → **Custom PCB**
│
├─ 2-5 units
│  ├─ Want easiest assembly? → **Bevrlink**
│  └─ Want cost savings (~$110-320)? → **Custom PCB**
│
├─ 6-19 units
│  ├─ WiFi sufficient? → **Custom PCB (Base)** - saves ~$320-760
│  └─ Need Ethernet? → **Custom PCB (PoE)** - saves ~$220-580
│
└─ 20+ units
   └─ **Custom PCB** - massive savings ($760-1,900+)
      ├─ WiFi ok? → Base config
      └─ Need Ethernet? → PoE config
```

---

## Assembly Comparison

### Bevrlink Board Assembly
**Difficulty**: ⭐ Easy
**Time**: 2-3 hours
**Skills Required**: Basic wiring, wire stripping
**Tools**: Wire stripper, screwdriver, multimeter

**Steps**:
1. Flash ESPHome firmware to Bevrlink board (USB)
2. Connect INA3221 module to I2C pins
3. Wire relay outputs to generator controls
4. Wire 12V power from battery
5. Test

**Advantages**:
- No soldering required
- Modular (easy to replace components)
- Can troubleshoot individual modules

### Custom PCB Assembly
**Difficulty**: ⭐⭐ Moderate
**Time**: 3-4 hours (first time), 1-2 hours (subsequent)
**Skills Required**: Through-hole soldering, wire stripping
**Tools**: Soldering iron, solder, wire stripper, screwdriver, multimeter

**Steps**:
1. Order PCB with SMT assembly (ICs pre-soldered)
2. Hand-solder through-hole components:
   - Screw terminals (10-15 minutes)
   - Relays (10 minutes)
   - Fuse holder (5 minutes)
   - Optional: RJ45 jack, USB-C connector
3. Insert INA3221 module into socket
4. Wire relay outputs to generator controls
5. Wire 12V power from battery (or PoE, or USB-C)
6. Flash firmware via USB-C
7. Test

**Advantages**:
- Integrated design (more compact)
- Professional appearance
- Optional PoE/Ethernet
- GPIO expansion header

**Note**: PCBs are delivered with SMT components (ICs, resistors, capacitors) already soldered. You only solder the larger through-hole parts (connectors, relays).

---

## Common Questions

### Can I switch from Bevrlink to Custom PCB later?
**Yes**. The ESPHome firmware is nearly identical. You can:
1. Export your current configuration settings
2. Build a Custom PCB unit
3. Flash the same firmware (with minor Ethernet additions if using PoE)
4. Swap the hardware

The generator wiring stays the same.

### Can I start with one platform and expand with another?
**Yes**. You can mix platforms in a multi-generator installation. For example:
- Install 1 Bevrlink unit for initial testing
- Order Custom PCBs for 10 more generators
- All units use the same firmware and dashboard

### Is the firmware really identical?
**Almost**. The only difference is for Custom PCB with PoE option:
- Add `ethernet:` section to YAML
- Optionally disable WiFi

All other functionality (relays, sensors, logic) is identical.

### Can I upgrade a base Custom PCB to add PoE later?
**Not easily**. The PoE components (Si3402, W5500, RJ45 jack) would need to be soldered to unpopulated footprints. It's better to decide upfront. However, you can always use WiFi on a PoE-capable board.

### Which platform is more reliable?
**Both are equally reliable** for core functionality. However:
- **Custom PCB with Ethernet** may be more reliable in poor WiFi environments
- **Bevrlink** is easier to repair (swap modules)

---

## Procurement Guide

### Bevrlink Platform

**Where to Buy**:
1. Bevrlink 4-Channel Relay Board:
   - https://bevrlink.com/
   - Amazon (search "Bevrlink ESP32 relay")
   - Cost: ~$35-45

2. INA3221 R010 Module:
   - Amazon (search "INA3221 R010")
   - AliExpress
   - Adafruit
   - Cost: ~$16-20

3. Wiring supplies:
   - Local hardware store (Home Depot, Lowe's)
   - Amazon

**Total Lead Time**: 2-7 days (depends on shipping)

### Custom PCB Platform

**Where to Order**:
1. PCB Manufacturing + Assembly:
   - **JLCPCB** (recommended): https://jlcpcb.com
   - PCBWay: https://www.pcbway.com
   - Cost: ~$2-5 for 5 bare PCBs, ~$10-15 for SMT assembly

2. INA3221 R010 Module: (same as Bevrlink)

3. Design Files:
   - See `(unpublished PCB design notes)` for complete specifications
   - KiCad project (to be created)

**Total Lead Time**: 1-2 weeks (PCB manufacturing + shipping)

**Note**: Custom PCB requires KiCad design files and manufacturing setup. This is a one-time effort that benefits all future units.

---

## Summary Recommendations

| Your Situation | Recommended Platform | Rationale |
|----------------|---------------------|-----------|
| First-time builder | **Bevrlink** | Easy assembly, proven, ships fast |
| Need 1 unit quickly | **Bevrlink** | Immediate availability |
| Need 3-5 units | **Custom PCB (Base)** | Cost savings (~$110-320 total) |
| Need 10+ units | **Custom PCB** | Massive cost savings ($400-1,900+) |
| Poor WiFi signal | **Custom PCB (PoE)** | Wired Ethernet, single cable |
| Remote outdoor install | **Custom PCB (PoE)** | PoE power + network |
| Bench testing / lab | **Custom PCB (USB-C PD)** | USB-C power, compact |
| Educational demo | **Bevrlink** | Modular, easy to explain |
| Volume production | **Custom PCB** | Professional, cost-effective |

---

## Next Steps

### If you chose Bevrlink:
1. Read `install-guide-bevrlink.md`
2. Order components (Bevrlink board + INA3221 module)
3. Follow step-by-step installation guide

### If you chose Custom PCB:
1. Read complete PCB specifications: `(unpublished PCB design notes)`
2. Decide on power options (Battery only, +USB-C PD, +PoE, or Fully Loaded)
3. (Future) Download KiCad design files
4. Order PCBs from JLCPCB/PCBWay
5. Read `install-guide-custom-pcb.md` (to be created)

---

**Questions?** See the main `CLAUDE.md` file for project architecture and development guidance.

**Both platforms are fully supported** with identical core functionality. Choose based on your specific needs!
