# Generator Dashboard Setup

The supplied firmware serves the dashboard directly from the controller. It works on both the Bevrlink board and the custom PCB over the local network, including when internet access is unavailable. Home Assistant is optional.

## Open the embedded dashboard

1. Build and upload the supplied ESPHome configuration.
2. Find the controller’s IP address in the ESPHome boot logs or your router’s client list. Look for `generator-controller`.
3. On a device connected to the controller’s network, open `http://<controller-ip>/`. For example, use `http://192.168.1.100/` if that is the assigned address.
4. Check that the dashboard shows **Connected**, the current generator status, and live readings. Bookmark the address for quick access. A router DHCP reservation can keep the address stable.

The dashboard shows the starter battery, generator output, runtime, and controller status. Use the main controls to start or stop the generator. Eco Throttle is available for a running Predator 5000. Use the maintenance controls to review service counters and reset reminders. After issuing a command, check live state to confirm the result. The theme follows the device's light or dark setting; use the button next to the connection indicator to switch between system, light, and dark. The browser remembers the choice.

## Set the generator profile

1. Keep the generator stopped and release any external start request. Find **Generator Model** under **Relay setup**.
2. Pick your generator and choose **Apply**. The controller sets the matching relay profile (and sets **Key Switch Preheat Time** to 0 for the Honda EU7000is and Yamaha EF4500iSDE), and the **Wiring guide** tab opens on that model.

   | Generator Model | Relay profile |
   | --- | --- |
   | Predator 5000 | Predator 5000 |
   | Predator 10,000 / 11,500 / 13,000 / 14,500 | Single push-button |
   | Multiquip DCA25SSIU4F, Kohler 14RESA / RDC2, WINCO ULPSS8B2W/E | Maintained two-wire |
   | Cummins Onan HGJBB-112xA, Honda EU3000is, Generac GP6500E, Champion 100165 | Momentary start and stop |
   | Honda EU7000is, Yamaha EF4500iSDE, Kubota GL11000-USA | Key switch |

   > **Only the Predator 5000 has been tested and confirmed working.** The other models are mapped from OEM manuals and installation drawings but are untested on hardware, so verify every connection with a meter and the generator's manual before running it.

   If your generator isn't listed, choose **Other (choose Relay Profile)** and select the **Relay Profile** that matches its control interface (the dashboard shows **Relay Profile** only while the model is Other). Choosing a profile by hand that differs from the model's also switches the model to Other.

   | Profile | Relay behavior |
   | --- | --- |
   | **Predator 5000** (default) | K1 across the start push button, K3 across the engine switch's RUN contacts, K2 COM/NC in series with the cut Gray kill wire (energized only while running), K4 Eco Throttle. The engine switch stays in OFF. |
   | **Maintained two-wire** | Uses K3. Its COM and NO contacts close for the run request and open to request stop. |
   | **Momentary start and stop** | Pulses K1 for start and K2 for stop, on their COM and NO contacts. The default pulse is 500 ms. |
   | **Key switch (ignition + crank)** | Works like a key switch. Energizes K2 and K3 (COM/NO ignition) and holds them while running. It then optionally energizes K4 (COM/NO) for preheat and closes K1 (COM/NO) to crank. K1 releases when running is confirmed or after **Key Switch Crank Time**. K4 stays on during cranking and releases with K1. Stop opens every relay. For the Honda EU7000is, Yamaha EF4500iSDE and Kubota GL11000; see the [wiring guide](wiring-guide.html). |
   | **Single push-button (start/stop)** | For a generator with one toggle push-button ENGINE START/STOP and an automatic choke. K1 (COM/NO) is wired across the button, and the generator's main switch stays ON. Start presses K1 for **Push-Button Press Time** and waits for confirmed running, with the normal retries and failed-start lockout. Stop presses K1 for **Push-Button Stop Press Time**. See the push-button notes below. |

3. Check that **Active model** and **Active profile** show your choice. The controller stores the selection across reboots. Changes require fresh stopped feedback, idle control sequences, de-energized relay outputs, and an inactive external start input. In the momentary profile, **Relay Pulse Duration** sets the start and stop pulse length from 100 to 2,000 ms. In the key switch profile, **Key Switch Crank Time** (1–15 s, default 5 s) limits each crank attempt and **Key Switch Preheat Time** (0–30 s, default 0 = no preheat) sets the K4 glow time before cranking. Take both from the generator manual. Run feedback is sampled every second, so cranking can continue up to about one second after the engine catches.
4. Check the live readings before testing control. The firmware uses INA3221 channel 1 as low-voltage run feedback and channel 2 for the starter battery check. Channel 1 must read above 10 V when running and at most 10 V when stopped. A maintained relay closure is a request to run. Verify that the dashboard reports the actual running and stopped states when testing.

### Single push-button (start/stop) notes

Because one press toggles the engine, a wrong press would stop a running generator or start a stopped one. The firmware therefore reads the Generator Output Voltage feedback (INA3221 channel 1) before every press:

- **Start:** K1 is pressed for **Push-Button Press Time** (default 1.0 s, 0.2-5 s) only while feedback is fresh and confirms stopped. It then waits up to 15 s for confirmed running. If the engine has not started, it retries after **Start Retry Delay** (up to **Start Retry Attempts** times), then sets the failed-start lockout. It never presses while feedback shows running.
- **Stop:** K1 is pressed for **Push-Button Stop Press Time** (default 1.0 s, 0.2-5 s; some generators need a long press to stop) only while feedback is fresh and confirms running. If the generator is still running after 15 s, it presses once more. If it is still running after that, the log shows "Push-button stop FAILED" and Generator Status shows "Running - Push-Button Stop Failed".
- **Stale or unknown feedback:** no press is sent, because one press cannot be known to stop rather than start. The log shows "Push-button stop NOT sent" and Generator Status shows "Push-Button Stop Not Confirmed - Feedback Unavailable". Restore the INA3221 reading, or stop the generator at its own button.
- Both press times can be changed only while the generator is stopped with every relay off, like the other relay settings.

The [CerboGX input](external-control-guide.md) on GPIO15 receives an external request. The generator profile determines how the controller’s output relays act on that request.

### Auto-start contact settings

Under **Controller settings**, three numbers shape how the GPIO15 contact (for example an inverter relay) starts and stops the generator: **Auto-Start Contact Steady Time** (default 10 s, 0–120 s), **Auto-Start Minimum Run** (default 20 min, 0 = off) and **Auto-Start Cooldown** (default 2 min, 0 = off). **Live readings** shows **Auto-Start Contact** (Open or Closed) and **Auto-Start Status**, for example “Contact closed, starting in 7 s”, “Running, minimum run 12 min left” or “Cooling down, stopping in 90 s”. Manual **Stop generator**, the auto-shutdown timer and safety stops are never delayed. Details are in the [external control guide](external-control-guide.md#hardware-wiring).

### Run summary and auto-start indicator

Under the big status, the dashboard shows a **Run Summary** line and an auto-start chip.

- **Run Summary** says who started the generator and how long it has run, for example “Started by external contact · running 38 min”, “Started manually · running 1.2 h” or “Found already running · running 12 min” (the controller did not start it, for example after a controller reboot). When stopped it shows “Stopped · last run 1.2 h (manual stop)”, with the reason (manual stop, auto-shutdown, external contact, start failed or stopped on its own). While stopping it shows “Stopping”. The run time is kept in controller memory and restarts from zero if the controller reboots while the generator runs.
- **Dashboard and Home Assistant starts both show “manually”.** ESPHome does not tell the controller where a button press came from.
- **Auto-start chip**: “Auto-start ARMED” means an automatic start could happen now. Otherwise it reads “Auto-start off: startup delay”, “…: travel mode”, “…: lockout 12 min” or “…: feedback lost”. These are the **Auto-Start Armed** and **Auto-Start Armed Reason** entities.

### Travel / storage mode

The **Travel / storage mode — blocks all automatic starts** switch sits next to the start and stop buttons (entity **Travel Mode**, off by default and remembered across reboots). While it is on, no automatic source can start the generator: the auto-start contact, the Cerbo link, the battery charge run, schedules and the exercise run. A held contact is noted in the activity log and ignored. It does not block **Start generator** on the dashboard or in Home Assistant, and it does not stop a generator that is already running (an open contact still stops a generator that the contact started). Turning it on drops any contact countdown. Turning it off with the contact still closed restarts the steady time, then the generator starts by the normal rules (startup delay, fresh stopped feedback, failed-start lockout). Switch it on before storing or transporting the generator with the controller powered.

### Activity

The collapsible **Activity** panel lists the last 20 events, newest first, with times such as “12 min ago”: start requested (with its source), start confirmed (with the attempt number), start failed and the lockout, stop requested (with its reason), stop confirmed, travel mode on or off, output feedback lost or restored, and low battery warnings. The log lives in the controller's memory and **clears when the controller restarts**. Times are shown relative to now. The controller also stores the real time with each event once its clock is set. In Home Assistant the same data is in **Activity Latest** and **Activity Log 1** to **4** (diagnostic entities, five lines each).

### Run detection source

Every start and stop is confirmed against a "generator running" signal. **Run Detection Source** (under **Relay setup**) chooses where that signal comes from:

| Source | Use it when | Setup |
|---|---|---|
| **Local sensor** (default) | You have an INA3221 on the I2C pins. | Nothing to set. |
| **Board input (IN1)** | Your board has opto inputs (Olimex C6-EVB, ESP32-C5-EVB) and the generator has a 12 V DC output, or any signal that is on only while it runs. | Wire it to IN1 (5–30 V DC, isolated). |
| **Home Assistant (numeric)** | Home Assistant already sees the generator's output, from any inverter (Victron, Sol-Ark, EG4 and others), a CT clamp or a smart plug. | Set **Home Assistant Run Entity** to that entity, and set **Remote Run Threshold**. |
| **Home Assistant (on/off)** | You have a Home Assistant `binary_sensor` that is on while the generator runs. | Set **Home Assistant Run Entity** to that `binary_sensor`. |
| **Cerbo GX (MQTT)** | The generator feeds a Victron inverter's AC input. | Set the Cerbo settings, including **Cerbo VE.Bus Instance**. |

**Choose the right signal.** AC input **voltage** or **frequency** is best, because it's present as soon as the generator produces power, with or without load. Avoid **watts**: a running generator with no load, or one the inverter hasn't accepted yet, reads about 0 W and would look stopped. **Remote Run Threshold** decides what counts as running, for example `90` for volts or `40` for hertz.

**Set the entity.** Under **Controller settings**, enter the entity ID in **Home Assistant Run Entity** (for example `sensor.victron_ac_input_voltage`, or `binary_sensor.generator_running` for the on/off source) and choose **Save**, then **Restart Controller**: the controller subscribes to the entity when it starts. In your own build, the `ha_run_entity` substitution sets the default.

If your inverter only reports a text status (such as "Generator") or uses different units, create a template binary sensor in Home Assistant and use the on/off source:

```yaml
# Home Assistant configuration.yaml
template:
  - binary_sensor:
      - name: "Generator running"
        unique_id: generator_running
        # Use whichever line fits your inverter's entities:
        state: "{{ states('sensor.YOUR_AC_INPUT_VOLTAGE') | float(0) > 90 }}"
        # state: "{{ is_state('sensor.YOUR_INVERTER_AC_SOURCE', 'Generator') }}"
        availability: "{{ states('sensor.YOUR_AC_INPUT_VOLTAGE') not in ['unknown', 'unavailable'] }}"
```

**Cerbo GX source.** The Cerbo package reads `N/<portalId>/vebus/<instance>/Ac/ActiveIn/L1/V`, the inverter's AC input voltage. Set **Cerbo VE.Bus Instance** under **Controller settings** to the inverter's VRM instance (Cerbo: **Settings > Device list >** your Multi or Quattro **> Device > VRM instance**; often `276`). Turn on **Cerbo Link**, then select **Cerbo GX (MQTT)**. This topic isn't verified on a live Cerbo yet, so check **Run Detection Status** after setup.

**How remote sources behave.**
- **Confirmation time:** starts and stops wait up to **Run Confirmation Timeout** (default 90 s) for confirmation. This allows for Home Assistant's polling and for the inverter's acceptance delay; a Victron often waits 30–60 s before accepting a generator. With the local sensor, this setting is ignored.
- **Lost data:** if Home Assistant disconnects, or Cerbo data is more than 90 s old, run feedback becomes unknown. Starts and setting changes are blocked, but a running generator is never stopped because of it.
- **Key switch profile:** confirmation arrives late, so it cranks for the full **Key Switch Crank Time** instead of stopping as soon as the engine catches. Keep that time short.
- **Single push-button profile:** not allowed with a remote source. A late confirmation could press the toggle button again and stop a running generator.
- **Changing the source:** allowed only while the generator is stopped and idle. **Run Detection Status** in **Live readings** shows the active source, its value and its state, for example "Home Assistant · 236.4 · running".

### Cerbo Link

Under **Controller settings**, the **Cerbo Link** switch (default off) makes the controller follow the Victron Cerbo GX generator relay over WiFi instead of, or in addition to, the GPIO15 contact. **Live readings** shows **Cerbo Link Status**, for example “Connected · relay CLOSED (calling)”, and **Auto-Start Status** reports “Cerbo relay closed, generator running” while the Cerbo is calling. The broker address, Portal ID and relay number are set in the firmware, not the dashboard. Setup, fail-safe rules and arbitration with the contact are in the [external control guide](external-control-guide.md#cerbo-over-wifi-mqtt-no-2-wire-cable).

### Kohler 14RESA with RDC2

This is an untested configuration example for the **Maintained two-wire** profile. Kohler documents a remote switch across terminals 3 and 4 on the **14RESA with the RDC2 controller**. In AUTO mode, closing and holding the circuit requests a start and continued operation, and opening it requests a stop. That is the contact behavior of this profile. [Kohler operation manual TP-6804, §2.4.3](https://resources.kohler.com/power/kohler/residential/pdf/tp6804.pdf#page=24) · [§2.4.9](https://resources.kohler.com/power/kohler/residential/pdf/tp6804.pdf#page=26)

Kohler specifies at least two minutes of unloaded operation for cooldown when using the remote switch and describes separate transfer-switch behavior, including the RXT interface. Have a qualified installer verify the exact unit, transfer-switch arrangement, contact ratings, and a suitable low-voltage run feedback source before connecting a controller. Keep generator AC off the INA3221 inputs. The Predator installation diagrams apply to the Predator 5000. [Kohler operation manual TP-6804, §2.4](https://resources.kohler.com/power/kohler/residential/pdf/tp6804.pdf#page=24)

## Schedules, exercise run and quiet hours

**Clock.** The supported boards have no RTC, so the controller gets the time from NTP (primary) and Home Assistant (second source, when connected). The clock is unknown after every reboot until the first sync. Until then the dashboard shows "Clock not set — schedules paused", and no exercise, scheduled or quiet-hours logic can start the generator. Manual starts, the Auto-Start Contact and safety stops are unaffected. "Controller Time" and "Time Source" (NTP / Home Assistant / Not set) are shown under Live readings. If Home Assistant supplies its own time zone, that replaces the configured one while connected.

**Time zone.** Choose it with **Time Zone** under **Controller settings** (for example "US Mountain"); it applies immediately. "Build default" uses the `timezone` substitution, `"UTC"` unless your own build sets another (an IANA name such as `America/Denver` or a POSIX TZ string). Schedules and quiet hours use this local time.

**Exercise Run** (default off): "Exercise Day", "Exercise Time" and "Exercise Duration" (default 15 min). It starts with source "exercise run" and stops itself after the duration unless the Auto-Start Contact still wants the run. It is skipped if the generator already ran at least the duration within the previous 7 days. If the generator was already running when it fired, it is not stopped.

**Schedules.** Two slots, each with Enabled, Days (Every day, Weekdays, Weekends, or one weekday), Start Time, Duration and Repeat ("Repeat weekly" or "Once"). Presets keep the entity count low. A "Once" slot turns itself off after its occurrence, even if skipped. Source is "schedule". A run may cross midnight. Slots only fire within 3 minutes after their start time and never retroactively. The Auto-Start Minimum Run and Cooldown also apply to the scheduled stop, so a short run can last a few minutes longer.

**Quiet hours.** "Quiet Hours" (default off) with a start and end time (may cross midnight; equal times mean no quiet period). Quiet hours block automatic starts from the battery charge run, schedules and exercise (skipped, not delayed). The external solar contact is **not** blocked by default because the inverter may need power. Turn on "Quiet Hours Also Block Solar Auto-Start" to defer contact starts until quiet hours end. A running generator is never stopped by quiet hours. While the clock is unknown, schedules and the exercise run never start, and the battery charge run is held back too if **Quiet Hours** is switched on (it cannot tell whether it is quiet). Quiet hours never block the contact or Cerbo link while the clock is unknown.

**Auto-Start Armed Reason** (the chip under the status) says "Quiet hours until 07:00" or "Clock not set — schedules paused" as a note while the contact is still armed. **Travel mode** also blocks schedules and the exercise run (the occurrence is skipped and logged). The dashboard shows "Schedule Status" (for example "Quiet hours until 07:00") and "Next Scheduled Run" (for example "Sat 09:00 (Exercise run)").

When several sources want the generator at once, it stops only after all of them have released; see [Several sources at once](external-control-guide.md#several-sources-at-once-arbitration).

## Troubleshooting

- If the controller page fails to load, verify the current IP address, controller power, and network access. Check ESPHome logs for its connection status.
- If the embedded dashboard shows **Reconnecting…**, check the controller’s network connection. The browser reconnects to the live state stream when the controller becomes reachable again.
- If an embedded page still shows the older interface, confirm that the controller is running firmware built with the supplied dashboard assets, then reload the page.

## Updating the dashboard

The ESPHome configuration embeds the JavaScript and CSS from `esphome/ui/`. Recompile and upload the firmware after editing these files.

The **Wiring guide** tab reads generator profiles from [`wiring-profiles.json`](wiring-profiles.json). When the guide opens, your browser fetches the latest copy from the repository's `main` branch on GitHub. It checks the data and caches it, so profile changes appear without a firmware update. If GitHub can't be reached, the guide shows the last synced copy or the one built into the firmware, and the status line says which. The controller itself never contacts GitHub. After editing the JSON, run `python3 scripts/embed_wiring_data.py` so the next firmware build includes the update. The embedded dashboard receives state from `/events` and sends commands to same-origin ESPHome HTTP endpoints.

Keep the controller on a trusted network. The supplied web server configuration allows browser access from devices that can reach it. For remote access, use a VPN or Home Assistant and keep the controller’s HTTP port off the public internet.

### Battery charge run

The **Battery charge run** panel holds the switch and the start voltage, delay and run time settings. **Battery Charge Status** shows e.g. "Battery low (11.8 V), run in 7 min", "Charging, 22 min left" or "Held back by 6 h limit". See the [external control guide](external-control-guide.md#battery-charge-run-starter-battery).
