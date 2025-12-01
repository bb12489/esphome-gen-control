# Battery Monitoring & Enhanced Dashboard Setup Guide

## Overview

This guide covers two major enhancements:
1. **Battery Voltage Monitoring** - Using a second INA219 sensor (simple!)
2. **Custom Web Dashboard** - Embedded directly in the Bevrlink

---

## Part 1: Battery Voltage Monitoring with INA219

### Why Monitor Battery Voltage?

- **Predict start failures** - Know if battery is too weak before attempting start
- **Track battery health** - See degradation over time  
- **Monitor charging** - See when generator is charging the battery
- **Current monitoring** - Know how much current battery is supplying/receiving
- **Preventive maintenance** - Replace battery before it fails

### Hardware Required

| Component | Specification | Quantity | Cost |
|-----------|--------------|----------|------|
| INA219 Module | I2C voltage/current sensor | 1 | $5-8 |
| Wire (18-20 AWG) | Red & black, stranded | 2 feet | $0.50 |

**Total cost: ~$6-8**

### Why Use INA219 Instead of Voltage Divider?

✅ **Simpler** - Just 4 wires, no resistor calculations
✅ **More accurate** - Built-in precision ADC
✅ **Bonus features** - Get current and power readings too
✅ **Safer** - Isolated from ESP32
✅ **Easier calibration** - No resistor tolerances to deal with
✅ **No soldering** - Unless you want to (can use jumper wires)

### How It Works

You'll have **two INA219 sensors**:

**INA219 #1** (Address 0x40):
- Connected to DC output receptacle
- Monitors generator output when running
- Detects if generator is running

**INA219 #2** (Address 0x41):
- Connected to battery terminals
- Monitors battery voltage 24/7
- Tracks current draw and charging

### Setting the I2C Address

INA219 modules have solder jumpers to set the address:

```
Default Address: 0x40
Alternative Addresses: 0x41, 0x44, 0x45

To set 0x41:
Bridge A0 pad on back of INA219 module
```

**For this project:**
- INA219 #1 (DC output): Leave at 0x40 (default)
- INA219 #2 (Battery): Set to 0x41 (bridge A0)

### Wiring Instructions

#### INA219 #1 - DC Output (Already Done)

This one you already have from the main installation:

```
DC Output Receptacle + → INA219 #1 VIN+
DC Output Receptacle - → INA219 #1 VIN-
Bevrlink 3.3V → INA219 #1 VCC
Bevrlink GND → INA219 #1 GND
Bevrlink GPIO6 → INA219 #1 SDA
Bevrlink GPIO7 → INA219 #1 SCL
```

#### INA219 #2 - Battery (New)

**Step 1: Set Address to 0x41**
1. On back of INA219, find A0 solder pad
2. Bridge A0 with solder (tiny blob connecting two pads)
3. This sets address to 0x41

**Step 2: Wire to Battery**

```
Battery Positive (+) → INA219 #2 VIN+
Battery Negative (-) → INA219 #2 VIN-
Bevrlink 3.3V → INA219 #2 VCC
Bevrlink GND → INA219 #2 GND
Bevrlink GPIO6 → INA219 #2 SDA (shared with INA219 #1)
Bevrlink GPIO7 → INA219 #2 SCL (shared with INA219 #1)
```

**Important Notes:**
- ⚠️ Connect VIN+ to battery AFTER the main fuse
- ⚠️ Use 18-20 AWG wire for battery connections
- ⚠️ I2C wires (SDA/SCL) are shared between both INA219 sensors
- ⚠️ Both INA219s use same 3.3V and GND from Bevrlink

### Complete Wiring Diagram

```
┌─────────────────────────────────────────────────────────┐
│                  GENERATOR 12V BATTERY                  │
│                                                         │
│     [+] ────── Main 5A Fuse ──┬── To Bevrlink V+       │
│                               │                         │
│                               └── INA219 #2 VIN+        │
│                                                         │
│     [-] ──────────────────────┬── To Bevrlink GND      │
│                               │                         │
│                               └── INA219 #2 VIN-        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│            DC OUTPUT RECEPTACLE (Front Panel)           │
│                                                         │
│     [+] ──────────────────────── INA219 #1 VIN+        │
│     [-] ──────────────────────── INA219 #1 VIN-        │
└─────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│                    BEVRLINK BOARD                       │
│                                                         │
│  I2C Bus (Shared):                                      │
│     GPIO6 (SDA) ──┬── INA219 #1 SDA                    │
│                   └── INA219 #2 SDA                     │
│                                                         │
│     GPIO7 (SCL) ──┬── INA219 #1 SCL                    │
│                   └── INA219 #2 SCL                     │
│                                                         │
│  Power (Shared):                                        │
│     3.3V Out ──┬── INA219 #1 VCC                       │
│                └── INA219 #2 VCC                        │
│                                                         │
│     GND ──┬── INA219 #1 GND                            │
│           └── INA219 #2 GND                             │
└─────────────────────────────────────────────────────────┘
```

### Connection Table

| From | To | Wire Color | Wire Gauge | Notes |
|------|-----|-----------|------------|-------|
| **INA219 #2 Power Connections** |
| Battery + (after fuse) | INA219 #2 VIN+ | Red | 18-20 AWG | High-side connection |
| Battery - | INA219 #2 VIN- | Black | 18-20 AWG | Ground reference |
| **INA219 #2 Logic Connections** |
| Bevrlink 3.3V | INA219 #2 VCC | Red | 22-24 AWG | Logic power |
| Bevrlink GND | INA219 #2 GND | Black | 22-24 AWG | Logic ground |
| Bevrlink GPIO6 | INA219 #2 SDA | Yellow | 22-24 AWG | I2C data (shared) |
| Bevrlink GPIO7 | INA219 #2 SCL | Blue | 22-24 AWG | I2C clock (shared) |

### What You Get

**Voltage Monitoring:**
- Real-time battery voltage (0.01V accuracy)
- Voltage history and trends
- Health percentage (0-100%)

**Current Monitoring:**
- Current draw when starting
- Charging current when generator running
- Parasitic drain when off
- Current direction (charging vs discharging)

**Power Monitoring:**
- Watts being consumed or supplied
- Total energy usage calculations

### Testing Procedure

1. **Before connecting to battery:**
   - Verify INA219 #2 has A0 bridged (address 0x41)
   - Check wiring with multimeter for shorts
   - Verify 3.3V and GND connections

2. **After connection:**
   - Battery voltage should show 12.0-13.0V (engine off)
   - Current should show ~0.0A (minimal draw)
   - Start generator manually
   - Voltage should rise to 13.5-14.5V (charging)
   - Current should show positive (charging battery)

3. **Verify in dashboard:**
   - "Starter Battery Voltage" sensor updates every 10 seconds
   - "Starter Battery Health" gauge shows 0-100%
   - Note: Current and power sensors are monitored internally but not exposed in UI

### Battery Health Calculation

The system calculates battery health percentage:

| Voltage | Health % | Status | Meaning |
|---------|----------|--------|---------|
| 12.6V+ | 100% | Excellent | Fully charged |
| 12.4V | 75% | Good | Well charged |
| 12.2V | 50% | Fair | Moderate charge |
| 12.0V | 25% | Weak | Needs charging |
| 11.8V | 10% | Critical | Charge immediately |
| <11.5V | 0% | Replace | Battery failing |

### Advanced Features

**Starter Current Monitoring:**
When you start the generator, you can see:
- Peak current draw from starter motor (typically 50-100A)
- Duration of cranking
- Battery voltage drop during start
- Recovery time after start

**Charging System Check:**
With generator running:
- Charging voltage should be 13.5-14.5V
- Charging current depends on battery state
- Monitor alternator performance

**Parasitic Drain Detection:**
With everything off:
- Should see <0.1A draw
- If higher, something is draining battery
- Identify electrical issues early

---

## Part 2: Self-Contained Dark Mode Dashboard

*[Content about dashboard remains the same as previous version]*

---

## Part 3: Complete System Integration

### What You Have Now

**Two INA219 Sensors:**
1. Monitors generator DC output (running detection)
2. Monitors battery voltage/current (health tracking)

**Embedded Dashboard:**
- Served directly from Bevrlink at `/dashboard`
- Dark mode design
- Real-time updates every 2 seconds
- Battery health gauge
- All controls in one place

**Complete Self-Contained System:**
- No external servers
- No internet required
- No separate files to manage
- Professional monitoring and control

### Total Cost Summary

| Item | Cost |
|------|------|
| Bevrlink 4-Channel Board | ~$30 |
| INA219 #1 (DC output) | $5-8 |
| INA219 #2 (Battery) | $5-8 |
| Wiring & Connectors | $5 |
| **Total** | **~$45-51** |

**For less than $50**, you get:
- Remote start/stop
- Battery health monitoring
- Runtime tracking
- Maintenance reminders
- Professional web interface
- Mobile app experience

---

## Troubleshooting

### Both INA219s Not Detected

**Problem:** I2C scan doesn't find one or both sensors

**Solutions:**
1. Check I2C address bridges
   - INA219 #1 should have NO bridges (0x40)
   - INA219 #2 should have A0 bridged (0x41)
2. Verify SDA/SCL wiring (GPIO6 and GPIO7)
3. Check 3.3V power to both sensors
4. Try scanning: Add to YAML temporarily:
```yaml
i2c:
  sda: GPIO6
  scl: GPIO7
  scan: true
```

### Battery Voltage Reading Wrong

**Problem:** Shows incorrect voltage

**Solutions:**
1. Verify connection to battery (not DC output)
2. Check VIN+ and VIN- not reversed
3. Compare to multimeter reading
4. No calibration needed - INA219 is accurate out of box

### Battery Current Shows Backwards (Internal Sensor)

**Note:** Battery current sensor is internal (not exposed in UI) but still monitored for system health.

**Problem:** Charging shows negative, discharging positive

**Solutions:**
1. Swap VIN+ and VIN- connections, OR
2. Use `multiply: -1` filter in config (already included)

### One INA219 Works, Other Doesn't

**Problem:** Only one sensor reporting

**Solutions:**
1. Check address bridges on non-working sensor
2. Verify both have 3.3V power
3. Check both have GND connected
4. Verify SDA/SCL on both
5. Try swapping sensors to isolate problem

---

## Summary

✅ **Simple Setup** - Two INA219 modules, no resistors needed
✅ **Comprehensive Monitoring** - Voltage, current, power, health
✅ **Professional Dashboard** - Embedded, dark mode, mobile-friendly  
✅ **Complete Package** - Everything in one self-contained system
✅ **Total Cost** - Under $50 for complete remote generator control

**Installation time: 30 minutes**
**Result: Professional generator monitoring system!**

---

## Part 2: Self-Contained Dark Mode Dashboard

### Overview

Your dashboard is a single HTML file that runs completely standalone:
- **No external servers needed**
- **No internet connection required**
- **Works on any device** (phone, tablet, computer)
- **Dark mode design** for comfortable viewing
- **Connects directly to your ESPHome device**

### How to Use

1. **Save the dashboard HTML file**
   - Find the artifact titled "Generator Control Dashboard"
   - Save it as `generator-dashboard.html` on your device

2. **Open the file in your browser**
   - Double-click the HTML file
   - Opens in your default web browser

3. **Enter your device IP address**
   - First time: Enter your ESPHome device IP (e.g., `192.168.1.100`)
   - Click "Save & Connect"
   - IP is saved - won't need to enter again

4. **Start controlling your generator!**
   - Dashboard auto-updates every 2 seconds
   - All controls work instantly
   - View real-time battery health, voltage, runtime

### Features

**Dark Mode Design:**
- Easy on eyes, especially at night
- High contrast for readability
- Smooth animations and gradients

**Real-Time Monitoring:**
- Battery health gauge (0-100%)
- Live voltage readings
- Runtime statistics
- Oil change countdown
- Connection status indicator

**Full Control:**
- Start/stop generator with one click
- Emergency stop button
- Toggle eco mode
- Adjust all settings
- Reset maintenance timers

**Smart Alerts:**
- Low battery warnings
- Oil change reminders
- Visual indicators for all issues

### Mobile Usage

**Add to Home Screen:**

**iPhone/iPad:**
1. Open dashboard in Safari
2. Tap Share button (box with arrow)
3. Scroll and tap "Add to Home Screen"
4. Name it "Generator"
5. Now it's an app icon on your home screen!

**Android:**
1. Open dashboard in Chrome
2. Tap menu (three dots)
3. "Add to Home screen"
4. Creates app-like icon

**Result:** One tap opens full generator control!

### Desktop Usage

**Create Shortcut:**
1. Save HTML file somewhere convenient
2. Create desktop shortcut/alias
3. Double-click to open instantly
4. Bookmark in browser for quick access

### Completely Self-Contained

**What's included:**
- ✅ All HTML, CSS, JavaScript in one file
- ✅ No external dependencies
- ✅ Works offline (just needs local WiFi)
- ✅ No installation required
- ✅ No subscriptions or accounts

**What's NOT needed:**
- ❌ Internet connection
- ❌ Web server
- ❌ Cloud services  
- ❌ Home Assistant (optional, not required)
- ❌ Additional software

**Only requirement:** ESPHome device on same WiFi network

### Accessing from Multiple Devices

Want to control from phone AND computer?

1. Save dashboard file on each device
2. Enter same IP address on each
3. All devices control the same generator
4. Everything stays in sync

Perfect for:
- Phone in your pocket for quick checks
- Tablet mounted in garage
- Computer at desk for settings changes

---

## Part 3: Battery Voltage Monitoring Setup

*[Rest of battery monitoring content remains the same]*

---

## Integration with Home Assistant

### Automatic Discovery

Once ESPHome device is online, Home Assistant will auto-discover all entities:

```yaml
# Example Home Assistant Dashboard Card
type: entities
title: Generator Control
entities:
  - sensor.battery_voltage
  - sensor.battery_health
  - binary_sensor.generator_running
  - button.start_generator
  - button.stop_generator
  - sensor.current_session_runtime
```

### Custom Lovelace Card

Create a visually appealing card:

```yaml
type: vertical-stack
cards:
  - type: glance
    title: Generator Status
    entities:
      - entity: binary_sensor.generator_running
        name: Running
      - entity: sensor.battery_health
        name: Battery
      - entity: sensor.current_session_runtime
        name: Runtime

  - type: gauge
    entity: sensor.battery_voltage
    min: 11
    max: 14
    severity:
      green: 12.4
      yellow: 12.0
      red: 11.5

  - type: horizontal-stack
    cards:
      - type: button
        tap_action:
          action: call-service
          service: button.press
          target:
            entity_id: button.start_generator
        name: Start
        icon: mdi:play
      - type: button
        tap_action:
          action: call-service
          service: button.press
          target:
            entity_id: button.stop_generator
        name: Stop
        icon: mdi:stop
```

---

## Testing & Verification

### Battery Monitoring Tests

- [ ] Voltage reads correctly (±0.1V of multimeter)
- [ ] Health percentage updates properly
- [ ] Low voltage warning triggers below 11.5V
- [ ] Voltage increases when generator charging
- [ ] Readings stable (not fluctuating wildly)

### Dashboard Tests

- [ ] All sensors display data
- [ ] Start/stop buttons work
- [ ] Status updates in real-time
- [ ] Alerts appear when appropriate
- [ ] Mobile layout looks good
- [ ] Settings save correctly

---

## Troubleshooting

### Battery Voltage Reading Issues

**Problem:** No voltage reading (shows 0V)
- Check GPIO35 connection
- Verify voltage divider wiring
- Test resistor values with multimeter

**Problem:** Voltage too high/low
- Adjust calibration in code
- Check resistor values (should be exactly 15kΩ and 4.7kΩ)
- Verify connections

**Problem:** Erratic readings
- Check for loose connections
- Add 0.1µF capacitor across 4.7kΩ resistor for filtering
- Shield signal wire from interference

### Dashboard Issues

**Problem:** Dashboard won't load
- Check ESPHome device IP address
- Verify web server enabled in YAML
- Check firewall settings

**Problem:** Data not updating
- Verify API endpoints in JavaScript
- Check browser console for errors
- Ensure CORS enabled if hosting externally

**Problem:** Buttons don't work
- Check ESPHome API is accessible
- Verify button entity IDs match code
- Look for JavaScript errors in console

---

## Advanced Features

### Data Logging

Log battery voltage to track health over time:

```yaml
# Add to ESPHome YAML
sensor:
  - platform: adc
    # ... existing battery voltage sensor
    on_value:
      then:
        - logger.log:
            format: "Battery: %.2fV, Health: %.0f%%"
            args: ['x', 'id(battery_health).state']
```

### Alerts via Email/SMS

Set up Home Assistant automations:

```yaml
automation:
  - alias: "Low Battery Alert"
    trigger:
      platform: numeric_state
      entity_id: sensor.battery_voltage
      below: 11.8
    action:
      - service: notify.mobile_app
        data:
          title: "Generator Battery Low"
          message: "Battery at {{ states('sensor.battery_voltage') }}V - charge or replace soon"
```

### Historical Graphs

Add to dashboard with Chart.js or use Home Assistant history:

```html
<canvas id="batteryChart"></canvas>
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
<script>
// Create battery voltage history chart
const ctx = document.getElementById('batteryChart').getContext('2d');
const chart = new Chart(ctx, {
    type: 'line',
    data: {
        // Fetch from Home Assistant history API
    }
});
</script>
```

---

## Maintenance

### Monthly
- Check voltage divider connections
- Verify battery voltage accuracy
- Test low voltage warnings

### Annually  
- Measure resistor values (should not drift)
- Recalibrate if needed
- Update dashboard with new features

---

## Safety Notes

⚠️ **Important:**
- 1A fuse protects voltage divider circuit
- Voltage divider consumes <1mA (negligible drain)
- GPIO35 is ADC-only pin, cannot be used for output
- Keep voltage divider away from high-current wires
- Use 1% tolerance resistors for accuracy

---

## Summary

You've now added:
✅ Real-time battery voltage monitoring
✅ Battery health tracking  
✅ Modern web dashboard
✅ Mobile-friendly interface
✅ Enhanced monitoring capabilities

**Total additional cost: ~$1.20 (resistors only)**

The battery monitoring provides critical insight into your generator's readiness, while the custom dashboard gives you a professional control interface accessible from any device!

