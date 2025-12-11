# INA3221 Sensor Installation Guide

> **Applies to**: Both Bevrlink Board and Custom PCB platforms
> This sensor setup is identical for both hardware options.

## Overview

This guide covers the INA3221 R010 3-channel power monitoring sensor installation. This single sensor replaces the previous dual INA219 setup and provides simplified wiring with no address conflicts.

---

## Hardware Required

| Component | Specification | Quantity | Cost |
|-----------|--------------|----------|------|
| INA3221 R010 Module | 3-channel I2C sensor with 0.01Ω shunt resistors | 1 | $15-20 |
| Wire (18-20 AWG) | Red & black, stranded | 3 feet | $0.50 |

**Total cost: ~$16-21** (vs ~$30 for dual INA219 setup)

---

## Why INA3221 R010?

✅ **Simplified Installation** - Single module, no address bridging required
✅ **Higher Current Capacity** - 16A theoretical vs 3.2A (INA219)
✅ **Lower Voltage Drop** - 0.01Ω vs 0.1Ω shunt resistors
✅ **Future Expandable** - Third channel ready for additional monitoring
✅ **Cost Effective** - ~40% cost reduction vs dual INA219
✅ **No Conflicts** - Single I2C address, eliminates setup complexity

---

## Simple Wiring

### Voltage-Only Monitoring (Parallel Connections)

The INA3221 connects via parallel taps for voltage monitoring only. No series wiring needed.

**Channel 1 - Generator Output Detection:**
```
Generator DC Output (+) ──── INA3221 CH1_VIN+
Generator DC Output (-) ──── INA3221 CH1_VIN-
```

**Channel 2 - Battery Health Monitoring:**
```
Battery Terminal (+) ──── INA3221 CH2_VIN+
Battery Terminal (-) ──── INA3221 CH2_VIN-
```

**I2C + Power Connections:**
```
ESP32 GPIO6 (SDA) ──── INA3221 SDA
ESP32 GPIO7 (SCL) ──── INA3221 SCL
ESP32 3.3V        ──── INA3221 VCC
ESP32 GND         ──── INA3221 GND
```

**Channel 3 - Available for Future Use**
- Ready for load monitoring or additional measurements

---

## Installation Steps

1. **Power Off System** - Ensure ESP32 and generator are powered down

2. **Connect I2C Bus:**
   - VCC → ESP32 3.3V
   - GND → ESP32 GND
   - SDA → ESP32 GPIO6
   - SCL → ESP32 GPIO7

3. **Connect Voltage Monitoring:**
   - **Channel 1**: Parallel tap to generator DC output receptacle
   - **Channel 2**: Parallel tap to battery terminals

4. **Verify Connections** with multimeter before powering on

5. **Test Installation** - Power on ESP32 and check logs for I2C device detection

---

## Advantages Over Previous Setup

**Before (Dual INA219):**
- Required A0 bridge soldering on second sensor
- Two separate modules to mount and wire
- Potential I2C address conflicts
- Higher cost (~$30)

**After (Single INA3221):**
- No bridge soldering required
- Single module installation
- No address conflicts (uses default 0x40)
- Lower cost (~$16-21)
- Third channel available for expansion

---

## Testing Checklist

After installation:
- [ ] I2C scan shows device at address 0x40
- [ ] Battery voltage matches multimeter reading
- [ ] Generator output voltage shows 0V when off, >10V when running
- [ ] Web dashboard displays both voltage readings
- [ ] System logs show no I2C errors

---

## Support

For installation issues:
1. Check I2C wiring (SDA/SCL, VCC/GND)
2. Verify voltage connections with multimeter
3. Review ESPHome logs for I2C communication
4. Ensure 3.3V power supply to sensor module

The INA3221 installation is much simpler than the previous dual sensor setup!