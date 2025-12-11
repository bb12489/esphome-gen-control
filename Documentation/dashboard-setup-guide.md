# Self-Contained Dashboard Setup Guide

> **Applies to**: Both Bevrlink Board and Custom PCB platforms
> The dashboard works identically with both hardware options (WiFi or Ethernet).

## Overview

Your generator dashboard is **100% self-contained** and requires **no external servers**. Here's how it works:

1. ESPHome runs on your hardware (Bevrlink or Custom PCB) and provides the API
2. HTML dashboard file saved on your device (phone/computer/tablet)
3. Dashboard connects directly to ESPHome device via WiFi or Ethernet

**No internet required!** Works completely on your local network.

---

## Setup Instructions

### Step 1: Save the Dashboard

1. The HTML dashboard file is in the artifact titled "Generator Control Dashboard"
2. **Save it to your device:**
   - **Desktop/Laptop**: Right-click → Save As → `webapp/index.html`
   - **Mobile**: Copy the HTML and save using a text editor app

3. **Save location suggestions:**
   - Desktop: Create folder `Documents/Generator`
   - Mobile: Save to Files app or create bookmark

### Step 2: Configure ESPHome Device

Your ESPHome configuration already includes the web server:

```yaml
web_server:
  port: 80
  version: 2
  local: true
```

This enables the REST API that the dashboard uses.

### Step 3: First-Time Setup

1. **Find your ESPHome device IP address:**
   - Option A: Check your router's admin page (look for "generator-controller")
   - Option B: Check ESPHome logs during boot
   - Option C: Use network scanner app (Fing, Network Analyzer)

2. **Open the dashboard:**
   - Double-click `webapp/index.html`
   - Opens in your default browser

3. **Enter device IP:**
   - You'll see a configuration panel
   - Enter your ESP device IP (e.g., `192.168.1.100`)
   - Click "Save & Connect"
   - IP is saved in browser (don't need to enter again)

### Step 4: Verify Connection

Once connected, you should see:
- ✅ Connection status shows "Connected" (green)
- ✅ Battery voltage displays current reading
- ✅ All sensors update every 2 seconds
- ✅ Status badge shows current state

If you see "Disconnected":
- Double-check IP address is correct
- Verify ESP device is powered on
- Ensure you're on the same WiFi network
- Check firewall isn't blocking connection

---

## Features

### Dark Mode Design
- Easy on the eyes, especially at night
- High contrast for visibility
- Smooth gradient backgrounds
- Animated status indicators

### Real-Time Monitoring
- Battery health gauge
- Voltage, current, power readings
- Runtime statistics
- Oil change countdown
- Connection status

### Controls
- Start/Stop generator
- Emergency stop
- Toggle eco mode
- Adjust settings
- Reset maintenance timers

### Smart Alerts
- Low battery warnings
- Oil change reminders
- Failed start notifications
- Auto-updating status

---

## Using the Dashboard

### On Desktop/Laptop

1. **Bookmark it:**
   - Open dashboard
   - Press `Ctrl+D` (Windows) or `Cmd+D` (Mac)
   - Name it "Generator Control"

2. **Create desktop shortcut:**
   - Right-click `webapp/index.html`
   - "Create Shortcut" / "Make Alias"
   - Move to desktop

### On Mobile (Phone/Tablet)

1. **iOS (iPhone/iPad):**
   - Open dashboard in Safari
   - Tap Share button
   - "Add to Home Screen"
   - Acts like a native app!

2. **Android:**
   - Open dashboard in Chrome
   - Tap menu (⋮)
   - "Add to Home screen"
   - Creates app icon

### On Both

**The dashboard remembers:**
- Your device IP address
- No need to re-enter each time
- Just open and it connects automatically

---

## How It Works

### ESPHome REST API

ESPHome exposes all sensors and controls via HTTP:

**Reading sensors:**
```
GET http://[IP]/sensor/battery_voltage
Response: {"value": 12.6, "state": "12.6"}
```

**Pressing buttons:**
```
POST http://[IP]/button/start_generator/press
Response: {"status": "ok"}
```

**The dashboard uses these APIs** to:
- Fetch sensor data every 2 seconds
- Send commands when you press buttons
- Update settings in real-time

### Fully Self-Contained

**What's included in the HTML file:**
- All CSS styling (no external stylesheets)
- All JavaScript code (no external libraries)
- All icons and graphics (emoji/Unicode)
- Complete functionality

**What's NOT needed:**
- ❌ Internet connection
- ❌ External web server
- ❌ Cloud services
- ❌ Additional software
- ❌ Home Assistant (optional, but not required)

**Only requirement:**
- ✅ ESPHome device on same WiFi network
- ✅ Modern web browser

---

## Advanced Tips

### Multiple Devices

Want to control from multiple devices?

1. Save dashboard on all devices
2. Each enters same IP address
3. All control the same generator
4. Updates sync across all devices

### Static IP (Recommended)

Prevent IP address from changing:

**Option A: Router DHCP Reservation**
1. Log into router admin
2. Find generator device MAC address
3. Assign static IP (e.g., `192.168.1.100`)
4. Device always gets same IP

**Option B: ESPHome Static IP**

Add to your `wifi:` section:

```yaml
wifi:
  ssid: !secret wifi_ssid
  password: !secret wifi_password
  manual_ip:
    static_ip: 192.168.1.100
    gateway: 192.168.1.1
    subnet: 255.255.255.0
```

### Password Protection

Add authentication to ESPHome:

```yaml
web_server:
  port: 80
  auth:
    username: admin
    password: !secret web_password
```

Then dashboard will prompt for login.

### Custom Styling

The dashboard is just HTML/CSS/JavaScript!

**To customize:**
1. Open `webapp/index.html` in text editor
2. Find the `<style>` section
3. Change colors, fonts, layouts
4. Save and refresh browser

**Example - Change background gradient:**
```css
body {
    background: linear-gradient(135deg, #your-color 0%, #your-color2 100%);
}
```

---

## Troubleshooting

### Dashboard Won't Connect

**Problem:** Shows "Disconnected" status

**Solutions:**
1. Verify IP address correct (check router)
2. Ping device: `ping 192.168.1.100`
3. Check ESP device powered on (LED lit)
4. Ensure on same WiFi network
5. Try accessing `http://[IP]` directly in browser
6. Check browser console for errors (F12)

### Data Not Updating

**Problem:** Sensors show "--" or old data

**Solutions:**
1. Check connection status (should be green)
2. Verify ESPHome device online
3. Refresh browser (F5)
4. Clear browser cache
5. Check ESPHome logs for errors

### Buttons Don't Work

**Problem:** Clicking buttons does nothing

**Solutions:**
1. Check browser console for errors
2. Verify API endpoints in ESPHome
3. Ensure entities named correctly in YAML
4. Try ESPHome's built-in web interface first
5. Check button entity IDs match

### Mobile Display Issues

**Problem:** Layout looks broken on phone

**Solutions:**
1. Dashboard is responsive, but try:
2. Rotate to landscape orientation
3. Use latest browser version
4. Clear browser cache
5. Try different browser (Chrome/Safari)

---

## Comparison: Dashboard vs ESPHome Native UI

| Feature | Custom Dashboard | ESPHome Native |
|---------|-----------------|----------------|
| **Appearance** | Dark mode, modern design | Basic light theme |
| **Layout** | Organized cards, gauges | Simple list |
| **Mobile** | Optimized, touch-friendly | Functional but basic |
| **Customization** | Fully customizable | Limited |
| **Setup** | Save HTML file | Auto-available |
| **Updates** | Auto-refresh (2s) | Manual refresh |
| **Alerts** | Smart notifications | None |
| **Settings** | Visual controls | Input boxes |

**Both work great!** Use:
- **Custom Dashboard**: Primary control interface
- **Native UI**: Backup/debugging

---

## Optional: Home Assistant Integration

While the dashboard is standalone, you can ALSO use Home Assistant:

```yaml
# In Home Assistant:
# All ESPHome entities auto-discovered
# Create Lovelace dashboard
# Set up automations
# Add voice control
# View history graphs
```

Dashboard and Home Assistant work **together**:
- Dashboard for quick manual control
- Home Assistant for automation & history

---

## Security Notes

### On Local Network

**Dashboard is as secure as your WiFi:**
- Anyone on your WiFi can access dashboard
- Use strong WiFi password
- Consider guest network for visitors
- Enable ESPHome auth for extra security

### Remote Access

**To access from outside home:**

⚠️ **Not recommended for beginners**

If you must:
1. Use VPN (WireGuard, Tailscale)
2. Never expose ESP directly to internet
3. Use Home Assistant Cloud (if using HA)
4. Enable authentication

**Easiest:** Just use it on local network

---

## Updating the Dashboard

When new features are added:

1. **Save new HTML file** (overwrites old one)
2. **Refresh browser** (Ctrl+R / Cmd+R)
3. **IP address preserved** (stored in browser)
4. Done!

Your settings and configuration persist.

---

## Summary

✅ **Self-contained** - No external dependencies
✅ **Dark mode** - Easy on the eyes
✅ **Fast** - Updates every 2 seconds
✅ **Mobile-friendly** - Works on all devices
✅ **Secure** - Runs on local network only
✅ **Free** - No subscriptions or cloud services
✅ **Offline** - No internet required

**Total setup time: 5 minutes**

Save HTML → Enter IP → Done!

---

## Support

**If you get stuck:**
1. Check ESPHome logs via USB
2. Access native web UI at `http://[IP]`
3. Verify all sensors showing in native UI
4. Check browser console (F12) for errors
5. Review ESPHome configuration

**Common issues are usually:**
- Wrong IP address
- Firewall blocking connection
- ESPHome device offline
- Wrong entity names in YAML

Most problems solved by:
1. Reboot ESP device
2. Clear browser cache
3. Re-enter IP address
4. Check WiFi connection

---

**Enjoy your professional generator control system!** 🎉

