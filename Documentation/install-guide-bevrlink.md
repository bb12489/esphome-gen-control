# Predator 5000 Remote Start System - Bevrlink Board Installation Guide

> **Hardware Platform**: This guide is for the **Bevrlink 4-Channel Relay Board** setup (off-the-shelf modules).
> For the **Custom PCB** platform, see `install-guide-custom-pcb.md`.
> For a platform comparison, see `hardware-selection-guide.md`.

## Table of Contents
1. [Parts List](#parts-list)
2. [Safety Warnings](#safety-warnings)
3. [Tools Required](#tools-required)
4. [Wiring Diagram](#wiring-diagram)
5. [Step-by-Step Installation](#step-by-step-installation)
6. [ESPHome Configuration](#esphome-configuration)
7. [Initial Setup & Testing](#initial-setup--testing)
8. [Using the Web Interface](#using-the-web-interface)
9. [Troubleshooting](#troubleshooting)
10. [Maintenance](#maintenance)

---

## Parts List

### Required Components
- **Bevrlink 4-Channel ESP32 Relay Module (12V)**
- **INA219 I2C Voltage/Current Sensor Module**
- **Wire** (16-18 AWG, various colors recommended)
- **Heat shrink tubing** or electrical tape
- **Wire connectors** (crimp or screw terminals)
- **Fuse holder and 5A fuse** (for power connection)
- **Enclosure** (weatherproof recommended if mounting outdoors)

### Optional but Recommended
- **Emergency stop button** (normally closed, for safety)
- **Status LED indicators** (red, green, yellow)
- **Terminal blocks** (for organized connections)
- **Label maker or labels** (for wire identification)
- **Cable ties and mounts**

---

## Safety Warnings

### ⚠️ CRITICAL SAFETY INFORMATION

**READ BEFORE STARTING:**

1. **Electrical Hazard**: Generator produces 120V AC which can be lethal. Always disconnect power before working on any electrical connections.

2. **Carbon Monoxide**: Never run generator indoors or in enclosed spaces. Ensure proper ventilation at all times.

3. **Fire Hazard**: Keep generator away from flammable materials. Ensure all electrical connections are secure and properly insulated.

4. **Fuel Safety**: Gasoline is highly flammable. Never refuel while generator is running or hot.

5. **Automatic Start Risk**: With remote start enabled, generator can start unexpectedly. Always assume it could start at any time.

6. **Battery Disconnection**: Disconnect the generator battery negative terminal before working on control circuits.

7. **Test Thoroughly**: Test all safety features before relying on the system.

8. **Emergency Access**: Always maintain manual control capability. Do not rely solely on remote control.

### Legal Considerations
- Check local building codes and electrical codes
- May void generator warranty (consult manufacturer)
- Consider liability insurance implications for automated systems

---

## Tools Required

### Basic Tools
- Wire strippers
- Wire cutters
- Screwdrivers (Phillips and flat head)
- Multimeter (for testing voltage and continuity)
- Crimping tool (if using crimp connectors)
- Drill and bits (if mounting enclosure)

### Optional Tools
- Soldering iron and solder
- Heat gun (for heat shrink tubing)
- Label maker
- Cable tie gun

---

## Wiring Diagram

### Generator Control Switch Connections

```
POWER SWITCH (6-Terminal DPDT)
┌─────────────────────────────────┐
│  Terminal 1: Red/White          │
│  Terminal 2: Red                │
│  Terminal 5: Black              │
│  Terminal 6: Grey               │
└─────────────────────────────────┘

OFF Position: Terminals 5-6 connected (Black ↔ Grey)
ON Position:  Terminals 1-2 connected (Red/White ↔ Red)


START BUTTON (2-Terminal Momentary)
┌─────────────────────────────────┐
│  Terminal 1: Red/White          │
│  Terminal 2: Black              │
└─────────────────────────────────┘

Press 1: Powers up control panel
Press 2: Engages starter motor


ECO THROTTLE SWITCH (2-Terminal Toggle)
┌─────────────────────────────────┐
│  Terminal 1: Wire Color TBD     │
│  Terminal 2: Wire Color TBD     │
└─────────────────────────────────┘

Simple on/off switch for economy mode
```

### Bevrlink Relay Board Connections

```
BEVRLINK 4-CHANNEL RELAY MODULE

┌─────────────────────────────────────────────────┐
│  Power Input: 7-24V DC (use generator 12V)      │
│  I2C: SDA=GPIO6, SCL=GPIO7                       │
├─────────────────────────────────────────────────┤
│  K1 (GPIO10) - START BUTTON                     │
│    COM: Red/White                                │
│    NO:  Black                                    │
│    NC:  (not used)                               │
├─────────────────────────────────────────────────┤
│  K2 (GPIO11) - KILL CIRCUIT (uses NC)           │
│    COM: Black                                    │
│    NO:  (not used)                               │
│    NC:  Grey                                     │
├─────────────────────────────────────────────────┤
│  K3 (GPIO22) - RUN CIRCUIT                      │
│    COM: Red                                      │
│    NO:  Red/White                                │
│    NC:  (not used)                               │
├─────────────────────────────────────────────────┤
│  K4 (GPIO23) - ECO THROTTLE                     │
│    COM: ESC Common Lead                          │
│    NO:  ESC Output Lead                          │
│    NC:  (not used)                               │
└─────────────────────────────────────────────────┘
```

### INA219 Sensor Wiring

```
INA219 VOLTAGE/CURRENT SENSOR

Connect to Generator DC Output Plug (12V, powered when running):

┌─────────────────────────────────────────────────┐
│  VIN+  → DC Output Positive (+12V when running) │
│  VIN-  → DC Output Negative/Ground              │
│  VCC   → Bevrlink 3.3V output                   │
│  GND   → Bevrlink Ground                        │
│  SDA   → Bevrlink GPIO6                         │
│  SCL   → Bevrlink GPIO7                         │
└─────────────────────────────────────────────────┘

IMPORTANT: Use the DC output receptacle on the front panel,
NOT the battery terminals. This ensures voltage is only
present when generator is actually running.
```

### Power Supply Wiring

```
POWER SUPPLY FOR BEVRLINK BOARD

┌─────────────────────────────────────────────────┐
│  Generator Battery (+) → 5A Fuse → Bevrlink V+  │
│  Generator Battery (-) → Bevrlink GND           │
└─────────────────────────────────────────────────┘

CRITICAL: Install 5A fuse in positive wire for protection.
Bevrlink accepts 7-24V DC input.
```

### Complete Wiring Summary Table

| Connection | From | To | Wire Color (Recommended) | Notes |
|------------|------|----|-----------------------------|-------|
| **Power** |
| Battery + | Generator Battery | Bevrlink V+ (via 5A fuse) | Red (12-14 AWG) | Always fused |
| Battery - | Generator Battery | Bevrlink GND | Black (12-14 AWG) | Common ground |
| **K1 - Start Button** |
| COM | Start Button Terminal | K1 COM | Red/White (16-18 AWG) | Match generator wire |
| NO | Start Button Terminal | K1 NO | Black (16-18 AWG) | Match generator wire |
| **K2 - Kill Circuit** |
| COM | Power Switch Term 5 | K2 COM | Black (16-18 AWG) | Uses NC contact |
| NC | Power Switch Term 6 | K2 NC | Grey (16-18 AWG) | Match generator wire |
| **K3 - Run Circuit** |
| COM | Power Switch Term 2 | K3 COM | Red (16-18 AWG) | Match generator wire |
| NO | Power Switch Term 1 | K3 NO | Red/White (16-18 AWG) | Match generator wire |
| **K4 - Eco Throttle** |
| COM | Eco Switch Terminal | K4 COM | TBD | Identify on your unit |
| NO | Eco Switch Terminal | K4 NO | TBD | Identify on your unit |
| **INA219 Sensor** |
| VIN+ | DC Output + | INA219 VIN+ | Red (18-20 AWG) | Front panel DC plug |
| VIN- | DC Output - | INA219 VIN- | Black (18-20 AWG) | Front panel DC plug |
| VCC | Bevrlink 3.3V | INA219 VCC | Red (22-24 AWG) | Logic power |
| GND | Bevrlink GND | INA219 GND | Black (22-24 AWG) | Common ground |
| SDA | Bevrlink GPIO6 | INA219 SDA | Yellow (22-24 AWG) | I2C data |
| SCL | Bevrlink GPIO7 | INA219 SCL | Blue (22-24 AWG) | I2C clock |

---

## Step-by-Step Installation

### Phase 1: Preparation

#### Step 1: Safety First
1. Turn generator OFF completely
2. **Disconnect battery negative terminal**
3. Wait 5 minutes for capacitors to discharge
4. Verify no voltage present with multimeter
5. Place "DO NOT START" sign on generator

#### Step 2: Identify Generator Wires
1. Remove generator control panel cover (usually 4-6 screws)
2. Locate the 6-terminal power switch
3. Identify and label wires:
   - Terminal 1: Red/White
   - Terminal 2: Red
   - Terminal 5: Black
   - Terminal 6: Grey
4. Locate 2-terminal start button
5. Identify wires: Red/White and Black
6. Locate eco throttle switch (2 wires - colors vary)
7. Take photos for reference

#### Step 3: Test Generator Switch Operation
1. Use multimeter in continuity mode
2. With switch in OFF position:
   - Terminals 5-6 should have continuity (Black-Grey)
   - Terminals 1-2 should be open (Red/White-Red)
3. With switch in ON position:
   - Terminals 1-2 should have continuity (Red/White-Red)
   - Terminals 5-6 should be open (Black-Grey)
4. Document your findings

### Phase 2: Board Preparation

#### Step 4: Flash ESPHome to Bevrlink Board
1. Install ESPHome Dashboard on computer
2. Create `secrets.yaml` file:
   ```yaml
   wifi_ssid: "YourWiFiNetwork"
   wifi_password: "YourWiFiPassword"
   api_encryption_key: "generate-32-character-key"
   ota_password: "your-secure-password"
   ```
3. Use the provided ESPHome configuration
4. Connect Bevrlink to computer via USB
5. Compile and upload firmware
6. Verify successful upload in logs

#### Step 5: Bench Test Relays
**DO NOT CONNECT TO GENERATOR YET**

1. Power Bevrlink from 12V bench supply
2. Access web interface (check IP in ESPHome logs)
3. Test each relay:
   - Toggle "Power Switch" - hear K3 click
   - Toggle "Eco Throttle" - hear K4 click
   - Click "Press Start Button" - hear K1 click briefly
4. Use multimeter to verify:
   - K1: Continuity between COM-NO when activated
   - K2: Continuity between COM-NC when deactivated
   - K3: Continuity between COM-NO when activated
   - K4: Continuity between COM-NO when activated
5. If any relay fails, troubleshoot before proceeding

### Phase 3: Installation

#### Step 6: Mount Bevrlink Board
1. Choose mounting location:
   - Protected from weather (if outdoor generator)
   - Away from hot engine parts
   - Accessible for troubleshooting
   - Within wire reach of all connections
2. Mount in weatherproof enclosure if needed
3. Secure board with standoffs or mounting brackets
4. Ensure good ventilation for relay heat dissipation

#### Step 7: Wire Power Supply
1. Install 5A fuse holder near battery
2. Connect wires:
   - Battery + → Fuse → Bevrlink V+ (use 12-14 AWG red wire)
   - Battery - → Bevrlink GND (use 12-14 AWG black wire)
3. **DO NOT connect to battery yet**
4. Secure wires with cable ties
5. Label all connections

#### Step 8: Wire K1 - Start Button
1. At start button, identify existing Red/White and Black wires
2. Splice or parallel connect:
   - Red/White wire → K1 COM
   - Black wire → K1 NO
3. Use wire connectors or solder joints
4. Insulate all connections with heat shrink or tape
5. Test continuity: should match original button behavior

#### Step 9: Wire K2 - Kill Circuit
1. At power switch Terminal 5 (Black wire):
   - Splice wire → K2 COM
2. At power switch Terminal 6 (Grey wire):
   - Splice wire → K2 NC
3. Insulate all connections
4. **Critical**: Verify NC (Normally Closed) terminal used

#### Step 10: Wire K3 - Run Circuit
1. At power switch Terminal 2 (Red wire):
   - Splice wire → K3 COM
2. At power switch Terminal 1 (Red/White wire):
   - Splice wire → K3 NO
3. Insulate all connections
4. Test continuity matches switch ON position

#### Step 11: Wire K4 - Eco Throttle (Optional)
1. Locate eco throttle switch
2. Identify the two wires
3. Connect:
   - Wire 1 → K4 COM
   - Wire 2 → K4 NO
4. Insulate connections
5. Note: Can be done later if needed

#### Step 12: Wire INA219 Sensor
1. Locate DC output receptacle on generator front panel
2. Access wiring from back of receptacle
3. Connect sensor power lines (requires tapping into output):
   - DC Output + → INA219 VIN+
   - DC Output - → INA219 VIN-
4. Run wires to Bevrlink board
5. Connect I2C and power:
   - INA219 VCC → Bevrlink 3.3V
   - INA219 GND → Bevrlink GND
   - INA219 SDA → Bevrlink GPIO6
   - INA219 SCL → Bevrlink GPIO7
6. Secure sensor with mounting tape or bracket

### Phase 4: Testing

#### Step 13: Visual Inspection
1. Verify all connections are secure
2. Check for:
   - Exposed wire (none should be visible)
   - Loose connections
   - Wires touching metal chassis
   - Proper fuse installation
   - Relay wiring matches diagram
3. Take photos of completed installation

#### Step 14: Power-Up Test
1. **Generator still OFF, battery disconnected**
2. Double-check all wiring one final time
3. Reconnect battery negative terminal
4. Bevrlink should power up (LED indicators)
5. Check ESPHome logs for errors
6. Verify WiFi connection successful

#### Step 15: Relay Function Test (Generator OFF)
1. Access web interface
2. Test each relay individually:
   - Click "Press Start Button" (should hear relay click)
   - Toggle "Power Switch" ON/OFF
   - Toggle "Eco Throttle" ON/OFF
3. Use multimeter to verify:
   - Start button continuity during press
   - Power switch positions change correctly
   - No shorts to ground
4. If any issues, disconnect battery and troubleshoot

#### Step 16: First Start Test
**IMPORTANT: Have someone ready at generator for emergency manual stop**

1. Move generator to well-ventilated outdoor area
2. Ensure fuel tank has gas, oil level correct
3. Set choke manually if needed (auto-choke should be fine)
4. Stand clear of generator
5. In web interface:
   - Click "Start Generator"
   - Watch for status updates
6. Generator should:
   - Power on control panel (first button press)
   - Engage starter (second button press)
   - Start running
7. Verify INA219 shows ~12V DC output
8. "Generator Running" sensor should show ON
9. Let run for 2-3 minutes
10. Click "Stop Generator"
11. Generator should shut down properly

#### Step 17: Validate All Functions
1. **Start sequence test**:
   - Start generator from web UI
   - Verify automatic detection of successful start
   - Verify hour meter begins counting
   
2. **Stop sequence test**:
   - Use "Stop Generator" button
   - Verify cooldown period works (if enabled)
   - Verify clean shutdown
   
3. **Stop generator test**:
   - Start generator
   - Use "Stop Generator" button
   - Should initiate shutdown sequence
   
4. **Failed start test** (optional):
   - Remove spark plug wire
   - Attempt start
   - Should retry configured times
   - Should lock out after failures
   - Reconnect spark plug wire
   
5. **Eco throttle test** (if wired):
   - Start generator
   - Toggle eco mode ON
   - Verify engine RPM changes
   - Toggle OFF
   
6. **Auto-shutdown test**:
   - Set auto-shutdown to 0.1 hours (6 minutes)
   - Start generator
   - Wait for shutdown warning (at ~1 minute)
   - Verify automatic stop at 6 minutes
   - Reset auto-shutdown to desired value

### Phase 5: Final Configuration

#### Step 18: Configure Settings
1. Access web interface
2. Set initial values:
   - **Generator Hour Meter**: Enter current hours from generator's built-in meter
   - **Last Oil Change at Hours**: Set to current hours (or when last changed)
   - **Oil Change Interval**: 100 hours (default)
   - **Start Retry Attempts**: 2 (default)
   - **Start Retry Delay**: 10 seconds (default)
   - **Auto-Shutdown Timer**: 0 (disabled) or set as desired
   - **Startup Delay**: 60 seconds (prevents start on power-up)
   - **Failed Start Lockout**: 15 minutes (default)
   - **Cooldown Period**: 3 minutes (default)
   - **Low Voltage Warning**: 11.5V (default)

   Note: Starter engagement duration is controlled by the generator's internal timer (fixed 500ms button press)

3. Test each setting to ensure it works as expected

#### Step 19: Home Assistant Integration (Optional)
1. In Home Assistant, go to Settings → Integrations
2. Look for ESPHome integration
3. Add device (should auto-discover)
4. All sensors and controls will appear
5. Create automation templates (see examples below)

#### Step 20: Label Everything
1. Label all wires at both ends
2. Label relay terminals on board
3. Create connection diagram and tape inside enclosure
4. Label fuses
5. Add "REMOTE START - MAY START AUTOMATICALLY" warning label to generator

---

## Using the Web Interface

### Accessing the Interface
1. **Local Network**: `http://[IP-ADDRESS]` or `http://generator-controller.local`
2. **Fallback Mode**: If WiFi fails, connect to "Generator Fallback" network, then go to `http://192.168.4.1`
3. **Relay setup**: Use the **Predator 5000** profile for this guide’s wiring. Follow the [dashboard setup guide](dashboard-setup-guide.md#set-the-generator-profile) to verify the active profile.

### Web UI Layout

The interface shows:

#### Control Buttons
- **Start Generator**: Initiates full automatic start sequence
- **Stop Generator**: Initiates shutdown sequence
- **Reset Oil Change Reminder**: After performing oil change

#### Status Displays
- **Generator Status**: Current state (Off, Starting, Running, etc.)
- **Generator Running**: Yes/No indicator
- **Lockout Status**: Shows if start is locked out and countdown
- **Current Session Runtime**: Hours running in current session
- **Generator Hour Meter**: Total lifetime hours

#### Settings (Adjustable Numbers)
- **Start Retry Attempts**: 0–5 retries after the initial attempt
- **Start Retry Delay**: 10-60 seconds between attempts
- **Auto-Shutdown Timer**: 0-24 hours (0=disabled)
- **Oil Change Interval**: 25-500 hours
- **Startup Delay**: 0-300 seconds (prevents starts on boot)
- **Failed Start Lockout**: 0-60 minutes
- **Low Voltage Warning**: 10-12.5V threshold

Note: Starter engagement duration is handled by the generator's internal timer

#### Monitoring
- **Hours Until Oil Change**: Countdown to next service
- **Generator Output Voltage**: DC voltage at the generator output
- **Starter Battery Voltage**: Voltage at the starter battery
- **Starter Battery Health**: Estimate based on starter battery voltage
- **WiFi Signal**: Connection strength
- **Uptime**: System uptime

#### Alerts & Warnings
- **Oil Change Status**: Indicates when an oil change is due
- **Start Failed**: Activates after all retries exhausted
- **Low Battery Warning**: Shows if voltage below threshold
- **Shutdown Warning**: 5-minute warning before auto-shutdown
- **Start Locked Out**: Indicates failed start lockout active

#### Eco Throttle
- **Eco Throttle**: Controls economy mode (K4)

---

## ESPHome Configuration

The complete ESPHome YAML configuration is provided in a separate artifact. Key features:

### Safety Features
- **Startup delay**: Prevents accidental starts on boot
- **Starter lockout**: Prevents starting if already running
- **Failed start lockout**: Timeout after repeated failed starts
- **Low voltage warning**: Alerts if battery weak
- **Cooldown period**: Unloaded run time before shutdown
- **Emergency stop**: Immediate shutdown capability

### Smart Features
- **Automatic start detection**: Aborts retries when running
- **Hour meter**: Automatic runtime tracking
- **Oil change reminders**: Based on actual runtime
- **Auto-shutdown**: Configurable runtime limit
- **Shutdown warning**: 5-minute advance notice

### Monitoring
- **Real-time status**: Current state always visible
- **Voltage/current monitoring**: Track generator output
- **Session runtime**: Track current run duration
- **WiFi status**: Connection strength monitoring

---

## Troubleshooting

### Generator Won't Start

**Symptom**: Start sequence runs but engine doesn't start

**Possible Causes**:
1. **No fuel**: Check fuel level and fuel valve
2. **Choke issue**: Auto-choke may be stuck
3. **Spark plug**: Fouled or disconnected
4. **Low battery**: Check voltage < 11.5V
5. **Start button relay**: May not be energizing long enough

**Solutions**:
- Verify generator starts manually first
- Check all physical connections on generator
- Check battery voltage under load
- Verify spark plug wire connected
- Increase retry attempts to give generator multiple chances

### Relays Not Clicking

**Symptom**: No relay sound when pressing buttons

**Possible Causes**:
1. **Power issue**: Board not receiving 12V
2. **WiFi disconnected**: Can't send commands
3. **Firmware issue**: Code not running correctly

**Solutions**:
- Verify 12V at board terminals with multimeter
- Check fuse not blown
- Verify WiFi connection in logs
- Reboot board (disconnect/reconnect power)
- Re-flash firmware if needed

### Start Button Doesn't Work

**Symptom**: K1 relay clicks but nothing happens on generator

**Possible Causes**:
1. **Wrong wiring**: COM/NO reversed or wrong wires
2. **Generator already powered**: First press already done
3. **Relay contact failure**: Bad relay

**Solutions**:
- Verify K1 wiring matches diagram exactly
- Test continuity across relay contacts when activated
- Try manual button to verify generator button works
- Check for voltage at start button terminals

### Generator Starts But Not Detected

**Symptom**: Generator runs but "Generator Running" stays OFF

**Possible Causes**:
1. **INA219 wiring wrong**: Not getting voltage signal
2. **DC output not connected**: Tapped wrong circuit
3. **Sensor threshold wrong**: Voltage too low
4. **I2C communication issue**: SDA/SCL wiring problem

**Solutions**:
- Verify INA219 connected to DC OUTPUT receptacle, not battery
- Check I2C wiring: GPIO6=SDA, GPIO7=SCL
- View "DC Voltage" sensor - should show 12-14V when running
- Try scanning I2C bus in logs (address should be 0x40)
- Verify 3.3V power to INA219 VCC

### Eco Throttle Doesn't Work

**Symptom**: K4 relay clicks but no RPM change

**Possible Causes**:
1. **Wrong switch wires**: Eco throttle not identified correctly
2. **Switch already in eco mode**: Toggle starting position wrong
3. **Generator doesn't have eco mode**: Some models lack this

**Solutions**:
- Verify you found correct eco throttle switch
- Try reversing the two wires on K4
- Test eco switch manually to confirm it works
- Check generator manual for eco throttle operation

### Auto-Shutdown Not Working

**Symptom**: Generator runs past set time

**Possible Causes**:
1. **Auto-shutdown set to 0**: Feature disabled
2. **Generator not detected running**: INA219 issue (see above)
3. **Timer not started**: Started manually not via remote

**Solutions**:
- Verify "Auto-Shutdown Timer" is greater than 0
- Check "Generator Running" sensor shows ON
- Stop and restart via web interface
- Check logs for auto-shutdown messages

### Web Interface Not Accessible

**Symptom**: Cannot reach web interface

**Possible Causes**:
1. **WiFi not connected**: Wrong credentials or router issue
2. **IP address changed**: DHCP assigned new address
3. **Firewall blocking**: Network security blocking access

**Solutions**:
- Check ESPHome logs via USB for IP address
- Try fallback hotspot: "Generator Fallback" / "generator123"
- Use mDNS: `http://generator-controller.local`
- Set static IP in router (recommended)
- Check router admin for device list

### Failed Start Lockout

**Symptom**: Cannot start generator, "Start Locked Out" message

**Possible Causes**:
1. **Previous failed attempts**: Lockout timer active
2. **Lockout time not expired**: Still counting down

**Solutions**:
- Wait for lockout timer to expire (check "Lockout Status")
- Adjust "Failed Start Lockout" to shorter time if desired
- Verify generator is actually startable manually
- Reboot board to clear lockout immediately (not recommended)

### Hour Meter Not Updating

**Symptom**: Runtime not being recorded

**Possible Causes**:
1. **Generator not detected**: INA219 issue
2. **Software bug**: Timing calculation error

**Solutions**:
- Verify "Generator Running" sensor working
- Check "Current Session Runtime" shows time increasing
- Manually set "Generator Hour Meter" if needed
- Check logs for hour meter update messages

---

## Maintenance

### Regular Maintenance Tasks

#### Weekly (if used frequently)
- [ ] Check physical connections are secure
- [ ] Verify web interface accessible
- [ ] Test emergency stop button

#### Monthly
- [ ] Test full start/stop cycle
- [ ] Verify all relays clicking properly
- [ ] Check for loose wires or corrosion
- [ ] Test eco throttle function
- [ ] Verify hour meter accuracy against generator's meter

#### Every 100 Hours (with oil change)
- [ ] Press "Reset Oil Change Reminder" button
- [ ] Inspect all wiring for wear
- [ ] Check relay contacts for pitting
- [ ] Test failed start lockout feature
- [ ] Verify auto-shutdown working
- [ ] Update firmware if new version available

#### Annually
- [ ] Re-apply heat shrink where degraded
- [ ] Check fuse holder for corrosion
- [ ] Test with extended runtime (8+ hours)
- [ ] Verify all safety features working
- [ ] Check enclosure weather sealing
- [ ] Review and update Home Assistant automations

### Firmware Updates

To update ESPHome firmware:

1. Access ESPHome Dashboard
2. Click "Update" next to device
3. Compile new firmware
4. Upload via OTA (Over-The-Air)
5. No need to disconnect from generator
6. Verify all settings preserved after update

### Backup Configuration

**Important**: Keep backup copies of:
1. ESPHome YAML configuration file
2. secrets.yaml file
3. Photos of wiring
4. Hour meter reading before changes
5. Any custom settings

Store in cloud storage for disaster recovery

---

## Home Assistant Automation Examples

### Oil Change Notification
```yaml
automation:
  - alias: "Generator Oil Change Due"
    trigger:
      - platform: state
        entity_id: binary_sensor.oil_change_due
        to: 'on'
    action:
      - service: notify.mobile_app_your_phone
        data:
          title: "🔧 Generator Maintenance"
          message: "Oil change due! Generator has run {{ states('number.generator_hour_meter') }} hours."
          data:
            priority: high
```

### Failed Start Alert
```yaml
automation:
  - alias: "Generator Failed to Start"
    trigger:
      - platform: state
        entity_id: binary_sensor.start_failed
        to: 'on'
    action:
      - service: notify.mobile_app_your_phone
        data:
          title: "⚠️ Generator Alert"
          message: "Generator failed to start after {{ states('number.start_retry_attempts') }} attempts!"
          data:
            priority: critical
```

### Power Outage Auto-Start
```yaml
automation:
  - alias: "Auto-Start Generator on Power Outage"
    trigger:
      - platform: state
        entity_id: binary_sensor.grid_power
        to: 'off'
        for:
          minutes: 2
    action:
      - service: button.press
        target:
          entity_id: button.start_generator
      - service: notify.mobile_app_your_phone
        data:
          message: "Power outage detected. Starting generator."
```

### Low Voltage Warning
```yaml
automation:
  - alias: "Generator Low Battery Warning"
    trigger:
      - platform: state
        entity_id: binary_sensor.low_battery_warning
        to: 'on'
    action:
      - service: notify.mobile_app_your_phone
        data:
          title: "🔋 Generator Battery Low"
          message: "Battery voltage is {{ states('sensor.generator_dc_voltage') }}V. Consider charging or replacing battery."
```

### Runtime Report
```yaml
automation:
  - alias: "Weekly Generator Runtime Report"
    trigger:
      - platform: time
        at: "18:00:00"
    condition:
      - condition: time
        weekday:
          - sun
    action:
      - service: notify.mobile_app_your_phone
        data:
          message: >
            Generator Runtime Report:
            Total Hours: {{ states('number.generator_hour_meter') }}
            Hours Until Service: {{ states('sensor.hours_until_oil_change') }}
            This Week Runtime: [Requires custom sensor tracking]
```

---

## FAQ

**Q: Can I still start the generator manually?**
A: Yes! All manual controls remain fully functional. The relays are wired in parallel with existing switches.

**Q: What happens if WiFi goes down?**
A: The board creates a fallback hotspot. Connect to "Generator Fallback" and access at 192.168.4.1.

**Q: Will this void my generator warranty?**
A: Possibly. Consult your generator's warranty documentation. Most modifications void warranty.

**Q: How much power does the Bevrlink board consume?**
A: Very minimal - typically 50-100mA at 12V (less than 2W). Won't drain battery even over weeks.

**Q: Can I use this for automatic transfer switch integration?**
A: Yes, but you'll need additional transfer switch hardware. This system handles generator start/stop only.

**Q: What if the generator runs out of gas while remote starting?**
A: The INA219 will detect the generator stopped and update status. No harm to the system. Refuel and restart.

**Q: Is it safe to leave this connected all the time?**
A: Yes, with the startup delay configured. The system won't accidentally start on power-up.

**Q: Can I monitor fuel level?**
A: Not with this basic setup. You could add a fuel level sensor as a future enhancement.

**Q: What's the range for remote operation?**
A: Limited by your WiFi network range. Consider WiFi extenders or mesh network for distant generators.

**Q: Can multiple people control the generator?**
A: Yes, anyone with network access can use the web interface. Consider access control if needed.

**Q: What happens during a firmware update?**
A: Updates take 1-2 minutes. Generator won't start during update. If running, it continues but can't be controlled.

**Q: Can I integrate with Alexa/Google Home?**
A: Yes, via Home Assistant using ESPHome integration, then expose to voice assistants.

**Q: How accurate is the hour meter?**
A: Very accurate - tracks milliseconds and converts to hours. More accurate than most mechanical hour meters.

**Q: What if I need to replace the Bevrlink board?**
A: Flash new board with same configuration. Hour meter reading is in the YAML config (restore_value: true).

**Q: Can this work with other generator brands?**
A: Possibly, if they have similar control systems. You'll need to identify your generator's wiring first.

**Q: Is there a mobile app?**
A: The web interface is mobile-responsive. For native app experience, use Home Assistant mobile app.

**Q: Can I add a physical start/stop button at the house?**
A: Yes! Wire normally-open momentary buttons to ESP32 GPIO pins and add to the configuration.

**Q: How long does the starter engage?**
A: The generator's internal timer controls starter duration. The ESP32 sends a brief 500ms button press to trigger the start sequence.

**Q: Does this support load shedding?**
A: No, this only controls the generator. Load management requires separate equipment.

**Q: Can I monitor generator load (watts)?**
A: The INA219 monitors DC output load. For AC output load, you'd need additional current sensors on the AC lines.

**Q: What happens if both manual and remote try to start simultaneously?**
A: Manual control always works. Remote system detects generator running and aborts its sequence.

**Q: How do I change WiFi credentials?**
A: Update secrets.yaml file and re-flash firmware, or use the fallback AP to reconfigure.

---

## Advanced Customization

### Adding Physical Stop Button

Add to ESPHome YAML:

```yaml
binary_sensor:
  - platform: gpio
    pin:
      number: GPIO21
      mode: INPUT_PULLUP
      inverted: true
    name: "Physical Stop Button"
    device_class: safety
    on_press:
      - logger.log: "Physical stop button pressed!"
      - button.press: stop_generator_button
```

Wire normally-open momentary button between GPIO21 and GND.

### Adding Status LEDs

Add to ESPHome YAML:

```yaml
light:
  - platform: status_led
    name: "System Status LED"
    pin: GPIO2
    
output:
  - platform: gpio
    pin: GPIO13
    id: running_led
    
  - platform: gpio
    pin: GPIO14
    id: error_led

# In binary_sensor generator_running:
on_press:
  - output.turn_on: running_led
on_release:
  - output.turn_off: running_led

# In binary_sensor start_failed:
on_press:
  - output.turn_on: error_led
on_release:
  - output.turn_off: error_led
```

### MQTT Integration (Alternative to Home Assistant)

Add to ESPHome YAML:

```yaml
mqtt:
  broker: your_mqtt_broker_ip
  username: !secret mqtt_username
  password: !secret mqtt_password
  discovery: true
  discovery_prefix: homeassistant
```

### Custom Web Dashboard

The supplied firmware serves the dashboard at the controller’s HTTP address. Customize the JavaScript and CSS in `esphome/ui/`, then rebuild and upload the firmware. See the [dashboard setup guide](dashboard-setup-guide.md) for browser access, profile setup, and troubleshooting.

### SMS Notifications (via Home Assistant)

```yaml
automation:
  - alias: "SMS on Generator Start"
    trigger:
      - platform: state
        entity_id: binary_sensor.generator_running
        to: 'on'
    action:
      - service: notify.twilio_sms
        data:
          message: "Generator started at {{ now().strftime('%H:%M') }}"
          target: "+1234567890"
```

### Data Logging to Google Sheets

Via Home Assistant and Google Sheets integration:

```yaml
automation:
  - alias: "Log Generator Runtime"
    trigger:
      - platform: state
        entity_id: binary_sensor.generator_running
        to: 'off'
    action:
      - service: google_sheets.append_sheet
        data:
          worksheet: "Generator Log"
          data:
            Date: "{{ now().strftime('%Y-%m-%d') }}"
            Start Time: "{{ trigger.from_state.last_changed.strftime('%H:%M') }}"
            Stop Time: "{{ now().strftime('%H:%M') }}"
            Runtime: "{{ states('sensor.current_session_runtime') }}"
            Total Hours: "{{ states('number.generator_hour_meter') }}"
```

---

## Safety Checklists

### Pre-Installation Safety Check
- [ ] Generator owner's manual reviewed
- [ ] Local electrical codes checked
- [ ] Proper tools and PPE available
- [ ] Fire extinguisher nearby
- [ ] First aid kit accessible
- [ ] Emergency contacts posted
- [ ] Work area well-ventilated
- [ ] No fuel leaks present
- [ ] Generator in stable position

### Pre-First-Start Safety Check
- [ ] All wiring connections secure and insulated
- [ ] No exposed conductors
- [ ] Fuse properly installed
- [ ] Battery terminals tight
- [ ] Generator outdoors with proper ventilation
- [ ] Clear of flammable materials (minimum 10 feet)
- [ ] All tools removed from generator area
- [ ] Manual emergency stop procedure reviewed
- [ ] Observer present for first start
- [ ] Generator control panel cover replaced

### Monthly Safety Inspection
- [ ] Check for wire chafing or damage
- [ ] Verify all connections tight
- [ ] Inspect for corrosion on terminals
- [ ] Test emergency stop function
- [ ] Check enclosure for water ingress
- [ ] Verify proper ventilation around equipment
- [ ] Ensure warning labels legible
- [ ] Review emergency procedures with household
- [ ] Test manual override capability
- [ ] Check battery voltage and condition

---

## Technical Specifications

### System Requirements
- **Power Supply**: 9.5-15V DC (from generator 12V battery)
- **Current Draw**: 50-100mA idle, 400mA peak (all relays energized)
- **WiFi**: 2.4GHz 802.11 b/g/n
- **Operating Temperature**: -10°C to 50°C (14°F to 122°F)
- **Humidity**: 0-95% non-condensing
- **Relay Rating**: 10A @ 24V DC per channel
- **I2C Voltage**: 3.3V logic level
- **Update Rate**: 1-10 seconds depending on sensor

### Relay Specifications
- **Type**: SPDT (Single Pole, Double Throw)
- **Coil Voltage**: 12V DC
- **Contact Rating**: 10A resistive, 5A inductive
- **Expected Life**: 100,000 cycles minimum
- **Switching Time**: <10ms
- **Contact Material**: Silver alloy

### INA219 Specifications
- **Voltage Range**: 0-26V DC
- **Current Range**: ±3.2A (with 0.1Ω shunt)
- **Accuracy**: ±0.5% (voltage), ±1% (current)
- **Resolution**: 4mV (voltage), 1mA (current)
- **I2C Address**: 0x40 (default)
- **Sample Rate**: Up to 2 samples per second

### Network Specifications
- **WiFi Range**: Typical 50-150 feet indoor
- **Fallback AP Range**: 30-100 feet
- **Web Server**: HTTP on port 80
- **API**: Native ESPHome API (encrypted)
- **OTA Updates**: Yes, over WiFi
- **mDNS**: Supported (.local addressing)

---

## Warranty and Liability

### Disclaimer
This is a DIY project guide. By following these instructions, you acknowledge:

1. **No Warranty**: This system is provided "as-is" without warranty of any kind
2. **Generator Warranty**: Installation may void manufacturer warranty
3. **Liability**: You assume all risk for installation and operation
4. **Electrical Work**: Consult licensed electrician if unsure
5. **Code Compliance**: Ensure compliance with local electrical codes
6. **Insurance**: Check with insurance provider about modifications

### Responsibility
The installer/user is solely responsible for:
- Safe installation practices
- Proper operation and maintenance
- Compliance with local codes and regulations
- Generator upkeep and fuel management
- Carbon monoxide safety
- Fire safety precautions
- Protecting against unauthorized access

---

## Support and Community

### Getting Help

**ESPHome Documentation**: https://esphome.io/
**ESPHome Discord**: Large community for real-time help
**Home Assistant Forum**: Active ESPHome section
**Reddit**: r/homeassistant and r/esphome

### Reporting Issues

If you encounter problems:
1. Check troubleshooting section above
2. Review ESPHome logs via USB or the ESPHome CLI
3. Test components individually
4. Document the issue with photos/logs
5. Post in community forums with details

### Contributing Improvements

Suggestions for improvements:
- Enhanced safety features
- Additional sensor integration
- Mobile app development
- Load monitoring capabilities
- Fuel level sensing
- Temperature monitoring
- Vibration analysis

---

## Appendices

### Appendix A: Wire Gauge Selection Chart

| Circuit | Max Current | Recommended Wire Gauge | Max Length |
|---------|-------------|------------------------|------------|
| Main Power | 2A | 16 AWG | 20 feet |
| Relay Control | 0.5A | 18 AWG | 15 feet |
| Signal Wires | 0.1A | 20-22 AWG | 10 feet |
| I2C Bus | 0.01A | 22-24 AWG | 3 feet |

### Appendix B: Connector Types

**Recommended Connectors:**
- **Crimp terminals**: Best for vibration resistance
- **Lever nuts**: Easy to install, reliable
- **Screw terminals**: Good for permanent installations
- **Solder joints**: Most reliable but hardest to modify

**Not Recommended:**
- Wire nuts (can loosen from vibration)
- Twist-and-tape (unreliable)
- Alligator clips (temporary only)

### Appendix C: Tool Sources

**Where to Buy Components:**
- **Bevrlink Board**: https://bevrlink.com/
- **INA219 Sensor**: Amazon, AliExpress, Adafruit
- **Wire and Connectors**: Home Depot, Lowe's, Amazon
- **Heat Shrink Tubing**: Amazon, electronic supply stores
- **Enclosures**: Hammond, BUD Industries, Amazon

### Appendix D: Related Projects

**Similar Implementations:**
- Onan generator remote start
- Honda generator WiFi control
- Generac automation projects
- DIY transfer switch integration

### Appendix E: Revision History

**v1.0** - Initial release
- Basic start/stop functionality
- Hour meter tracking
- Oil change reminders
- Auto-shutdown feature
- Cooldown capability
- Failed start protection
- Low voltage warnings
- Comprehensive safety features

---

## Quick Reference Card

**EMERGENCY PROCEDURES**

**To Manually Stop Generator:**
1. Press generator's physical stop button, OR
2. Switch power switch to OFF position, OR
3. Turn off fuel valve

**Emergency Contacts:**
- Fire Department: 911
- Poison Control (CO): 1-800-222-1222
- Electrician: [Your electrician's number]

**System Access:**
- Web UI: http://[IP-ADDRESS]
- Fallback WiFi: SSID "Generator Fallback" / Password "generator123"
- Fallback URL: http://192.168.4.1

**Critical Settings:**
- Oil Change Every: 100 hours
- Auto-Shutdown: [Your setting] hours
- Startup Delay: 60 seconds
- Failed Start Lockout: 15 minutes

**Maintenance Schedule:**
- Weekly: Test start/stop
- Monthly: Full inspection
- 100 hours: Oil change
- Annually: Complete system check

---

*Document Version 1.0*
*Last Updated: [Current Date]*
*For: Predator 5000 Generator Remote Start System*

---

## Print-and-Post Labels

**Generator Warning Label:**
```
⚠️ WARNING ⚠️
REMOTE START ENABLED
GENERATOR MAY START AUTOMATICALLY
WITHOUT WARNING

Ensure area is clear before system activation
Emergency stop: [Manual stop button location]
System installed: [Date]
Installer: [Your name/contact]
```

**Enclosure Label:**
```
GENERATOR REMOTE START CONTROLLER
Bevrlink ESP32 4-Channel Relay

Emergency Stop Procedure:
1. Press generator stop button
2. Turn power switch OFF
3. Disconnect battery if needed

Web Interface: http://[IP-ADDRESS]
Fallback WiFi: "Generator Fallback"

DANGER: 120V AC PRESENT WHEN RUNNING
```

**Terminal Block Labels:**
```
K1-COM: Start Button Red/White
K1-NO: Start Button Black
K2-COM: Kill Circuit Black
K2-NC: Kill Circuit Grey
K3-COM: Run Circuit Red
K3-NO: Run Circuit Red/White
K4-COM: Eco Switch Wire 1
K4-NO: Eco Switch Wire 2
V+: Battery Positive (via fuse)
GND: Battery Negative
```

---

**END OF INSTALLATION GUIDE**

For updates and community support, visit ESPHome documentation and forums.
