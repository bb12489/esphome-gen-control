# External Control Integration Guide
## Victron CerboGX & Energy Management Systems

> **Applies to**: Both Bevrlink Board and Custom PCB platforms
> GPIO15 external control interface is identical for both hardware options. To configure the relays that control the generator itself, see the [dashboard profile setup](dashboard-setup-guide.md#set-the-generator-profile).

---

## Overview

Your generator control system can now be controlled by **external energy management systems** like Victron CerboGX, in addition to the web interface and Home Assistant.

**This integration allows:**
- ✅ Automatic generator start when batteries are low
- ✅ Automatic generator stop when batteries are charged
- ✅ Integration with solar/battery systems
- ✅ Smart load management
- ✅ All existing features remain fully functional

**Control methods work together:**
- Web dashboard
- Home Assistant
- **External dry contact relays** ← NEW!

---

## How It Works

### CerboGX Relay Configuration

Victron CerboGX uses a **single relay** with three terminals for generator control:

**Relay Terminals:**
- **NC** (Normally Closed) - Connected to COM when relay is OFF
- **COM** (Common) - Switches between NC and NO
- **NO** (Normally Open) - Connected to COM when relay is ON

**Two-Wire Control System:**
- Only **COM** and **NO** are used
- When relay **energized** (ON): COM connects to NO = **Start Generator**
- When relay **de-energized** (OFF): COM disconnects from NO = **Stop Generator**

**Steady time, minimum run and cooldown:**

Many inverters have no minimum run of their own, so the controller filters the contact in firmware. Three settings (dashboard **Controller settings**, also in Home Assistant) apply only to the contact; they take effect immediately and are saved across reboots:

| Setting | Default | Range | Effect |
|---|---|---|---|
| **Auto-Start Contact Steady Time** | 10 s | 0–120 s | The contact must stay closed this long before an automatic start, and open this long before a stop is requested. A short blip never starts or stops the generator. |
| **Auto-Start Minimum Run** | 20 min | 0–240 min (0 = off) | If the contact opens early, the stop waits until the generator has run this long since it was confirmed running. |
| **Auto-Start Cooldown** | 2 min | 0–60 min (0 = off) | After the stop is requested (and the minimum run is over), the generator keeps running this long, then stops. |

- Re-closing the contact during the steady time, minimum run or cooldown cancels the pending stop.
- One start attempt is made per closure. A start blocked by the startup delay waits for it; one blocked by the failed-start lockout is not retried while the contact stays closed.
- A contact held closed through a controller reboot starts the generator once the startup delay and the steady time have both passed.
- These delays apply only to stops requested by the contact. **Stop Generator** (dashboard or Home Assistant), the Auto-Shutdown Timer and safety stops stop immediately and are never delayed. After a manual stop with the contact still closed, the generator stays stopped until the contact is opened and closed again.
- A generator started manually is only stopped by the contact if the contact had been closed for the steady time before it opened.

**Travel / storage mode:**

The **Travel Mode** switch (dashboard: “Travel / storage mode — blocks all automatic starts”, also in Home Assistant) blocks every automatic start, including this contact. Use it while the generator is stored or transported with the controller powered, or when the inverter must not start it.

- Closing the contact while travel mode is on does nothing except one note in the activity log (“Auto-start blocked: travel mode”).
- Manual starts (dashboard, Home Assistant) still work. A running generator is not stopped, and an open contact still stops a generator that the contact started.
- Turning it on cancels a contact countdown that has not started the generator yet. Turning it off with the contact still closed restarts the steady time, then the generator starts through the normal checks (startup delay, fresh stopped feedback, failed-start lockout).
- The switch is remembered across reboots (default off).

**Simple and Elegant:**
- Just 2 wires total
- 1 GPIO pin needed
- 1 relay handles both start and stop

---

## Hardware Wiring

### Required Components

| Component | Quantity | Notes |
|-----------|----------|-------|
| Wire (22-24 AWG) | 2 wires | For relay connections |
| None! | - | Uses existing Bevrlink board |

**No additional hardware needed!** The Bevrlink ESP32 already has everything required.

### Wiring Diagram

```
┌─────────────────────────────────────────────────────────┐
│               VICTRON CERBO GX                          │
│                                                         │
│  Generator Start/Stop Relay:                            │
│    [NC] (not used)                                      │
│    [COM] ──────────────────┐                           │
│    [NO]  ──────────────┐   │                           │
│                        │   │                           │
└────────────────────────┼───┼───────────────────────────┘
                         │   │
                         │   │
┌────────────────────────┼───┼───────────────────────────┐
│                        │   │   BEVRLINK ESP32          │
│                        │   │                           │
│                        │   └──→ GND (Common)           │
│                        │                               │
│                        └──────→ GPIO15 (Start/Stop)    │
│                                                        │
└────────────────────────────────────────────────────────┘

Operation:
• Relay OFF (de-energized): COM disconnected from NO
  → GPIO15 pulled HIGH by internal pull-up
  → STOP / No Start Request

• Relay ON (energized): COM connected to NO  
  → GPIO15 pulled LOW (to GND)
  → START Generator
```

### Connection Table

| From CerboGX | To Bevrlink | Wire Color | Function |
|--------------|-------------|------------|----------|
| Relay COM | GND | Black | Ground reference |
| Relay NO | GPIO15 | Yellow | Start/Stop signal |

**That's it! Just 2 wires.**

### Physical Wiring Steps

1. **Identify CerboGX relay terminals:**
   - Check CerboGX manual for "Generator Start/Stop" relay
   - Locate the three terminals: NC, COM, NO
   - You'll only use COM and NO

2. **Wire from CerboGX to Bevrlink:**
   ```
   CerboGX Relay COM → Bevrlink GND
   CerboGX Relay NO  → Bevrlink GPIO15
   ```

3. **Leave NC terminal unconnected**
   - NC terminal is not used
   - Only COM and NO are needed

4. **Use proper wire gauge:**
   - 22-24 AWG is sufficient
   - These are signal wires, not power
   - Keep wires under 10 feet for reliability

5. **Secure connections:**
   - Use screw terminals or crimp connectors
   - Label wires clearly: "GEN COM" and "GEN NO"
   - Route away from high-voltage AC lines

---

## Victron CerboGX Configuration

### Setup in VenusOS

1. **Access CerboGX settings:**
   - Go to Settings → Relay
   - Find "Generator start/stop" relay (usually Relay 1)
   - Enable the relay function

2. **Configure as "Generator start/stop":**
   - Settings → Generator start/stop
   - Function: Generator
   - Set battery voltage thresholds
   - Set SOC (State of Charge) triggers
   - Configure minimum runtime

3. **Example Configuration:**
   ```
   Start when:
   - Battery SOC < 50%
   - OR Battery voltage < 12.0V
   - Quiet hours: OFF
   
   Stop when:
   - Battery SOC > 80%
   - AND Generator runtime > 30 minutes
   
   Minimum run time: 30 minutes
   Quiet hours: 22:00 - 07:00 (no auto-start)
   ```

4. **Relay behavior:**
   - When start conditions met: Relay energizes (COM to NO)
   - When stop conditions met: Relay de-energizes (COM disconnects)

5. **Test the relay:**
   - CerboGX has manual test function
   - Go to Settings → Relay → Test
   - Should hear relay click
   - Verify Bevrlink sees state change in logs

### Advanced Settings

**Minimum Runtime:**
- Prevents short cycling
- Recommended: 30-60 minutes minimum

**Cooldown Period:**
- Time before restart allowed
- Recommended: 5-10 minutes

**Quiet Hours:**
- Disable auto-start during night
- Example: No start 10 PM - 7 AM

**SOC Hysteresis:**
- Start at 50%, stop at 80%
- Prevents rapid on/off cycling

---

## System Behavior

### Priority & Logic

**What happens when multiple control methods are active?**

The system uses **intelligent priority handling:**

1. **Safety first:**
   - Emergency stop always works (any method)
   - Start lockouts are respected
   - Startup delay is honored

2. **Start requests:**
   - Any method can start (web, HA, external)
   - Duplicate start requests are ignored safely
   - Already running = start request ignored

3. **Stop requests:**
   - Any method can stop (web, HA, external)
   - Cooldown period applies to all stop methods
   - Emergency stop bypasses cooldown

**Example Scenarios:**

**Scenario 1: CerboGX starts, user stops via web**
- ✅ Works perfectly
- Generator starts from CerboGX
- User clicks stop in dashboard
- Generator stops immediately (the minimum run and cooldown only delay contact stops)
- The generator stays stopped until the contact opens and closes again

**Scenario 2: User starts via web, CerboGX tries to stop**
- ✅ Works as expected
- Generator starts from web dashboard
- CerboGX activates stop relay (conditions met)
- Generator stops normally

**Scenario 3: Both try to start simultaneously**
- ✅ Handled safely
- First signal initiates start sequence
- Second signal ignored (already starting)
- No conflicts or issues

### Status Monitoring

**In ESPHome/Home Assistant:**
- **Auto-Start Contact** shows the debounced relay state (Closed = run request, Open = no request)
- **Auto-Start Status** shows what the timers are doing, e.g. `Idle`, `Contact closed, starting in 7 s`, `Contact closed, blocked by travel mode`, `Running, minimum run 12 min left`, `Cooling down, stopping in 90 s`
- **Auto-Start Armed** is on only when an automatic start could happen now; **Auto-Start Armed Reason** says why not (`Startup delay`, `Travel mode`, `Lockout N min`, `Feedback lost`)
- **Run Summary** shows the start source (`Started by external contact · running 38 min`) and the last run (`Stopped · last run 1.2 h (external contact)`)
- **Activity Latest** and **Activity Log 1–4** keep the last 20 events (RAM only, cleared on reboot); the dashboard shows them in its Activity panel
- Logs show `Automatic start requested by external contact` and `Automatic stop requested by ...`
- **Battery Charge Status** and `Automatic start requested by Battery charge` log lines show battery charge runs (see Battery Charge Run below)

**Useful for:**
- Debugging integration
- Verifying CerboGX commands
- Understanding why generator started/stopped

---

## Wiring for Other Systems

### Generic Energy Management System

Any system with dry contact relay outputs can control the generator:

**Requirements:**
- Two relay outputs (start & stop)
- Dry contact (NO - Normally Open)
- Relay rating: Any (we're using as signal only)

**Compatible Systems:**
- Victron CerboGX / Venus GX
- Schneider Electric Conext
- Outback Power systems
- SMA Sunny Island
- Magnum Energy systems
- Custom Arduino/PLC controllers

**Wiring same for all systems:**
```
System Relay 1 NO  → GPIO15 (Start)
System Relay 1 COM → GND

System Relay 2 NO  → GPIO33 (Stop)
System Relay 2 COM → GND
```

### Using Only One Relay (Start Only)

Some systems have only one generator relay:

**Option A: Auto-stop based on runtime**
- Wire CerboGX start relay to GPIO15
- Leave GPIO33 disconnected
- Configure auto-shutdown timer in ESPHome
- Generator stops automatically after X hours

**Option B: Manual stop**
- Wire CerboGX start relay to GPIO15
- Stop manually from the controller dashboard when needed

**Option C: SOC-based stop (in CerboGX)**
- Use momentary relay mode
- CerboGX pulses relay for 2 seconds to start
- System auto-stops when batteries charged (detected via voltage)

---

## Testing & Verification

### Step-by-Step Test Procedure

**1. Verify Wiring:**
- Check all connections secure
- Confirm GPIO15 and GPIO33 wired correctly
- Test for shorts with multimeter

**2. Check ESPHome Logs:**
```
Access http://[BEVRLINK-IP]/
View logs
Should show: "External start signal: OFF"
             "External stop signal: OFF"
```

**3. Test Start Signal:**
- Manually close start relay on CerboGX (or short GPIO15 to GND)
- Watch ESPHome logs: "External start signal received"
- Generator should start sequence
- Verify generator starts

**4. Test Stop Signal:**
- Manually close stop relay (or short GPIO33 to GND)
- Watch logs: "External stop signal received"
- Generator should stop

**5. Test CerboGX Integration:**
- Set low SOC threshold in CerboGX
- Discharge battery below threshold
- Verify generator auto-starts
- Charge battery above threshold
- Verify generator auto-stops

**6. Verify Priority Handling:**
- Start generator via web dashboard
- Try to stop via CerboGX
- Should work (any method can control)

### Troubleshooting

**Problem: No signal detected**

Solutions:
- Check wiring to GPIO15/GPIO33
- Verify GND connection
- Test relay manually (short GPIO to GND)
- Check CerboGX relay actually activating

**Problem: False triggers**

Solutions:
- Add shielded cable if near AC wiring
- Check for loose connections
- Verify pull-up resistors enabled (in code)
- Increase **Auto-Start Contact Steady Time** in Controller settings (the hardware debounce is fixed at 100 ms)

**Problem: CerboGX won't trigger start**

Solutions:
- Verify CerboGX relay configured correctly
- Check battery thresholds set properly
- Ensure relay test function works
- Check relay wiring polarity (NO vs NC)

**Problem: Generator starts but immediately stops**

Solutions:
- Check both start AND stop relays not active
- Verify CerboGX stop conditions
- Check for wiring shorts
- Review CerboGX logs

---

## Advanced Integration Examples

### Example 1: Solar + Battery + Generator System

**System Components:**
- Solar panels + charge controller
- Battery bank (24V or 48V)
- Victron MultiPlus inverter/charger
- Victron CerboGX
- Predator 5000 generator with our control system

**Operation:**
1. Solar charges batteries during day
2. Batteries power loads at night
3. If battery SOC drops below 40%:
   - CerboGX activates generator start relay
   - Generator auto-starts
   - MultiPlus charges batteries from generator
4. When batteries reach 85% SOC:
   - CerboGX activates generator stop relay
   - Generator stops (with cooldown)
5. System returns to solar/battery mode

### Example 2: Off-Grid Cabin

**Scenario:**
- Remote cabin with limited solar in winter
- Need generator backup automatically
- Don't want to manually monitor

**Configuration:**
- Start generator if battery < 30% SOC
- Stop generator when battery > 90% SOC
- Quiet hours: 10 PM - 7 AM (no auto-start)
- Maximum runtime: 6 hours per cycle
- Minimum runtime: 1 hour (prevent short cycling)

**Result:**
- Fully automated power management
- Generator runs only when needed
- Batteries always maintained
- No user intervention required

### Example 3: Emergency Backup

**Scenario:**
- Grid-tied solar with battery backup
- Generator for extended outages

**Configuration:**
- Detect grid failure (via Victron system)
- If grid fails AND battery < 60%:
  - Start generator immediately
- When grid restored:
  - Stop generator (allow cooldown)
  - Return to grid/solar

---

## Safety Considerations

### Important Notes

⚠️ **Generator Auto-Start Risks:**
- Generator can start automatically without warning
- Ensure proper ventilation always available
- Post warning signs about automatic operation
- Maintain clear space around generator
- Never refuel while auto-start enabled

⚠️ **Electrical Safety:**
- All wiring should be proper gauge
- Use only dry contact relay (no voltage)
- Don't connect AC power to GPIO pins
- Maintain proper grounding

⚠️ **System Reliability:**
- Test auto-start regularly
- Verify fail-safe operation
- Have manual override always available
- Monitor system logs

### Recommended Safety Features

**Already Included:**
- ✅ Startup delay (prevents boot starts)
- ✅ Start lockout (prevents damage)
- ✅ Cooldown period (protects engine)
- ✅ Low battery warning
- ✅ Failed start detection

**Additional Recommendations:**
- Add physical lockout switch
- Install emergency stop button
- Use generator alarm/monitoring
- Set maximum daily runtime
- Configure email/SMS alerts

---

## Wiring Diagram Visual Reference

### Complete System Diagram

```
                    ┌──────────────────────────┐
                    │   VICTRON CERBO GX       │
                    │                          │
                    │  Gen Relay               │
                    │  [NC] [COM] [NO]         │
                    │   X    │     │           │
                    └────────┼─────┼───────────┘
                             │     │
                          Black Yellow
                           (GND) (Signal)
                             │     │
                    ┌────────┴─────┴───────────┐
                    │   BEVRLINK ESP32         │
                    │                          │
                    │  GND    ←── Black        │
                    │  GPIO15 ←── Yellow       │
                    │                          │
                    │  Relay ON → Start Gen    │
                    │  Relay OFF → Stop Gen    │
                    │                          │
                    │  K1-K4: Control Relays   │
                    │  GPIO6/7: I2C Sensors    │
                    └──────┬────────────────────┘
                           │
                   ┌───────┴────────┐
                   │  PREDATOR 5000  │
                   │   GENERATOR     │
                   └─────────────────┘
```

---

## Quick Setup Checklist

- [ ] Wire CerboGX start relay NO to GPIO15
- [ ] Wire CerboGX start relay COM to GND
- [ ] Wire CerboGX stop relay NO to GPIO33
- [ ] Wire CerboGX stop relay COM to GND
- [ ] Flash updated ESPHome firmware
- [ ] Configure CerboGX generator settings
- [ ] Test manual relay activation
- [ ] Verify generator starts from CerboGX
- [ ] Verify generator stops from CerboGX
- [ ] Configure battery thresholds in CerboGX
- [ ] Test full automatic cycle
- [ ] Document configuration settings

---

## Cerbo over WiFi (MQTT, no 2-wire cable)

Instead of (or as well as) the GPIO15 dry contact, the controller can follow the Cerbo GX relay over your network. It subscribes to the Cerbo's built-in MQTT broker; the native API for Home Assistant keeps working.

### Cerbo side

1. On the Cerbo GX: **Settings > Services > MQTT on LAN (plaintext)** → on. (The controller uses plain MQTT on port 1883; no login.)
2. **Settings > Relay**: set the relay you want (Relay 1 or Relay 2) to **Generator start/stop**, and configure the start/stop conditions (battery SoC, load, and so on) under **Settings > Generator start/stop**. The controller does not decide when to run; it follows that relay.
3. Note the **VRM Portal ID** (**Settings > VRM online portal > VRM Portal ID**). Venus OS numbers the relays 0 and 1 in MQTT: Relay 1 is `0`, Relay 2 is `1`.

### Firmware side

The broker cannot change at runtime, so set these in the `substitutions:` block of `esphome/predator5000-esphome.yaml` (the defaults live in `esphome/cerbo-link.yaml`) or on the command line:

```yaml
substitutions:
  cerbo_broker: "192.168.1.50"     # Cerbo GX IP address (give it a DHCP reservation)
  cerbo_port: "1883"
  cerbo_portal_id: "c0619ab12345"  # VRM Portal ID
  cerbo_relay: "0"                 # 0 or 1
```

Recompile and upload, then turn on the **Cerbo Link** switch (dashboard **Controller settings**, or Home Assistant). It defaults to **off** and is remembered across reboots. While it is off the MQTT client is disabled.

### Topics and keepalive

| Direction | Topic | Payload |
|---|---|---|
| Subscribe | `N/<portalId>/system/0/Relay/<n>/State` | `{"value": 1}` closed, `{"value": 0}` open |
| Publish every 30 s | `R/<portalId>/keepalive` | empty |

Victron's `dbus-flashmq` stops publishing topics after 60 s without a keepalive, so the controller sends one every 30 s (and on every connect). An empty keepalive makes the Cerbo republish its topics, so the relay state arrives at least every 30 s; the controller treats data older than 90 s (three missed keepalives) as stale. Sources: [victronenergy/dbus-flashmq README](https://github.com/victronenergy/dbus-flashmq) (topic layout, `R/<portal ID>/keepalive`, "Keep-alive timeout is 60 seconds"). The `system/0/Relay/<n>/State` path and its 0/1 values come from the Venus OS D-Bus service list and were not checked against a live Cerbo; check **Cerbo Link Status** after setup.

### Behaviour (fail-safe rules)

- Relay **closed** → automatic start request from source "Cerbo" (through the same entry point as the contact). Startup delay, confirmed-stopped feedback and the failed-start lockout still apply. One start attempt per closure.
- Relay **open** → automatic stop request. The **Auto-Start Minimum Run** and **Auto-Start Cooldown** apply (the contact's steady time does not; the Cerbo relay already has its own conditions and delays). A generator started manually is not stopped by an open relay; only a run that a Cerbo closure requested is.
- **Connection or data lost while running from a Cerbo request:** the generator keeps running for up to 10 minutes, then a normal automatic stop is requested and logged. Minimum run and cooldown still apply after the 10 minutes, so the actual stop can come later (confirmed design). If the link recovers first, the timer is cancelled and the relay state is followed again.
- **A lost connection never starts the generator.** Stale, missing, `null`, empty or unparsable data never counts as "closed", and the last value is discarded on every reconnect.
- Turning **Cerbo Link** off releases a held request like an open relay.
- Manual **Stop generator**, the auto-shutdown timer and safety stops are never delayed.

### Both sources at once (arbitration)

Either source can request a run. A stop is requested only when **both** have released: while the Cerbo relay is closed, the contact opening does not stop the generator, and while the contact is closed (and had been confirmed), an open Cerbo relay or the 10-minute link-lost stop does not stop it. When the last source releases, the normal minimum run and cooldown apply. A start request from either source cancels a pending stop.

### Dashboard

**Live readings** shows **Cerbo Link Status**, for example "Connected · relay CLOSED (calling)", "Connected · relay OPEN", "Connected · waiting for data", "Disconnected · never starts" or "Data stale · running, stopping in 9 min". **Auto-Start Status** also reports "Cerbo relay closed, generator running" while the Cerbo is calling.

### Test it

1. Turn on **Cerbo Link**; the status should reach "Connected · relay OPEN" within about 30 s.
2. Close the relay from the Cerbo (**Settings > Relay**, set the function temporarily to **Manual** and switch it on). With the generator stopped and the startup delay over, a start begins at once.
3. Open it: the generator stops after the minimum run and cooldown.
4. Pull the controller's WiFi or stop the Cerbo mid-run: the status shows the countdown and the generator stops after 10 minutes.

---

## Summary

✅ **Simple Integration** - Just 4 wires to connect
✅ **Full Compatibility** - Works with Victron and other systems
✅ **Maintains All Features** - Web, HA, and external control all work together
✅ **Safe Operation** - Intelligent priority handling prevents conflicts
✅ **Automatic Management** - Generator runs only when needed
✅ **No Additional Cost** - Uses existing hardware

**Total setup time: 15 minutes**
**Result: Professional energy management integration!**

---

## Support & Resources

**Victron Documentation:**
- CerboGX Manual: https://www.victronenergy.com/
- Generator Start/Stop Guide
- VenusOS configuration guides

**ESPHome Logs:**
- Access at `http://[BEVRLINK-IP]/`
- Shows all start/stop events
- Useful for debugging

**Testing:**
- Use multimeter to verify relay closures
- Check GPIO voltage (should be 3.3V normally, 0V when active)
- Monitor ESPHome logs during testing

---

**Your generator is now a smart, grid-connected power system!** 🎉

## Battery Charge Run (starter battery)

An optional automatic run that charges the generator's own starter battery (INA3221 channel 2). It uses the same automatic-start entry points as the contact, with source "Battery charge".

| Setting | Default | Range |
|---|---|---|
| **Battery Charge Run** (switch) | Off | persistent |
| **Battery Charge Start Voltage** | 12.0 V | 11.0-12.6 V |
| **Battery Charge Delay** | 10 min | 1-120 min |
| **Battery Charge Run Time** | 30 min | 10-240 min |

- The voltage must stay below the start voltage for the delay **while the generator is confirmed stopped**; a crank sag never counts and resets the timer.
- Startup delay and failed-start lockout hold the run back like any automatic start. Travel mode will block it once available.
- Below about 10.5 V, or with an invalid reading (missing, NaN, below 1 V), no start is attempted ("battery too low to start" is logged). At most one run per 6 hours (not kept across reboots).
- Stop arbitration: after the run time, if the Auto-Start Contact is confirmed closed the run is **handed over** (no stop; the contact stops it when it opens). Otherwise `auto_stop_request` is used, so Auto-Start Minimum Run and Cooldown apply (about 2 extra minutes by default). An opening contact does not cut a charge run short. A manual stop ends it.
- **Battery Charge Status** and **Auto-Start Status** show the state in Live readings; settings are in the dashboard's **Battery charge run** panel.

## Schedules, exercise run and quiet hours

**Clock.** The Bevrlink board has no RTC, so the controller gets the time from NTP (primary) and Home Assistant (second source, when connected). The clock is unknown after every reboot until the first sync. Until then the dashboard shows "Clock not set — schedules paused", and no exercise, scheduled or quiet-hours logic can start the generator. Manual starts, the Auto-Start Contact and safety stops are unaffected. "Controller Time" and "Time Source" (NTP / Home Assistant / Not set) are shown under Live readings. If Home Assistant supplies its own time zone, that replaces the configured one while connected.

**Time zone.** Edit the `timezone` substitution at the top of `esphome/predator5000-esphome.yaml` (default `"UTC"`), for example `timezone: "America/Denver"` (an IANA name or a POSIX TZ string), then reflash. Schedules and quiet hours use this local time.

**Exercise Run** (default off): "Exercise Day", "Exercise Time" and "Exercise Duration" (default 15 min). It starts with source "Exercise" and stops itself after the duration unless the Auto-Start Contact still wants the run. It is skipped if the generator already ran at least the duration within the previous 7 days. If the generator was already running when it fired, it is not stopped.

**Schedules.** Two slots, each with Enabled, Days (Every day, Weekdays, Weekends, or one weekday), Start Time, Duration and Repeat ("Repeat weekly" or "Once"). Presets keep the entity count low. A "Once" slot turns itself off after its occurrence, even if skipped. Source is "Schedule". A run may cross midnight. Slots only fire within 3 minutes after their start time and never retroactively. The Auto-Start Minimum Run and Cooldown also apply to the scheduled stop, so a short run can last a few minutes longer.

**Quiet hours.** "Quiet Hours" (default off) with a start and end time (may cross midnight; equal times mean no quiet period). Quiet hours block automatic starts from the battery charge run, schedules and exercise (skipped, not delayed). The external solar contact is **not** blocked by default because the inverter may need power. Turn on "Quiet Hours Also Block Solar Auto-Start" to defer contact starts until quiet hours end. A running generator is never stopped by quiet hours. While the clock is unknown, quiet hours count as active for battery, schedule and exercise starts.

The dashboard shows "Schedule Status" (for example "Quiet hours until 07:00") and "Next Scheduled Run" (for example "Sat 09:00 (Exercise run)").
