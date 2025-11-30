#include "esphome.h"

// Dashboard HTML served directly from ESP32
const char DASHBOARD_HTML[] PROGMEM = R"rawliteral(
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Generator Control</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
            min-height: 100vh;
            padding: 15px;
            color: #e2e8f0;
        }
        .container { max-width: 1400px; margin: 0 auto; }
        .header {
            background: rgba(30, 41, 59, 0.8);
            backdrop-filter: blur(10px);
            padding: 20px;
            border-radius: 15px;
            margin-bottom: 20px;
            border: 1px solid rgba(148, 163, 184, 0.1);
        }
        .header h1 { color: #60a5fa; font-size: 24px; margin-bottom: 10px; }
        .status-badge {
            padding: 6px 14px;
            border-radius: 20px;
            font-weight: 600;
            font-size: 13px;
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        .status-badge.running { background: #10b981; color: white; }
        .status-badge.stopped { background: #475569; color: #e2e8f0; }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
        }
        .card {
            background: rgba(30, 41, 59, 0.6);
            backdrop-filter: blur(10px);
            border-radius: 15px;
            padding: 22px;
            border: 1px solid rgba(148, 163, 184, 0.1);
        }
        .card h2 { color: #60a5fa; font-size: 17px; margin-bottom: 18px; }
        .metric { margin-bottom: 18px; }
        .metric-label {
            color: #94a3b8;
            font-size: 11px;
            margin-bottom: 6px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
        }
        .metric-value {
            color: #f1f5f9;
            font-size: 28px;
            font-weight: 700;
        }
        .metric-unit { font-size: 16px; color: #94a3b8; }
        button {
            width: 100%;
            padding: 14px;
            border: none;
            border-radius: 10px;
            font-size: 15px;
            font-weight: 600;
            cursor: pointer;
            margin-bottom: 10px;
            color: white;
        }
        button:hover { transform: translateY(-1px); }
        .btn-primary { background: linear-gradient(135deg, #10b981, #059669); }
        .btn-danger { background: linear-gradient(135deg, #ef4444, #dc2626); }
        .btn-secondary { background: rgba(71, 85, 105, 0.8); }
        .gauge {
            position: relative;
            width: 180px;
            height: 180px;
            margin: 15px auto;
        }
        .gauge-value {
            position: absolute;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 32px;
            font-weight: 700;
            color: #f1f5f9;
        }
        .info-grid {
            display: grid;
            grid-template-columns: repeat(2, 1fr);
            gap: 12px;
        }
        .info-item {
            background: rgba(15, 23, 42, 0.5);
            padding: 14px;
            border-radius: 10px;
        }
        .info-item-label {
            font-size: 11px;
            color: #94a3b8;
            margin-bottom: 6px;
            text-transform: uppercase;
        }
        .info-item-value {
            font-size: 20px;
            font-weight: 700;
            color: #f1f5f9;
        }
        @media (max-width: 768px) {
            .grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>⚡ Predator 5000 Generator</h1>
            <span class="status-badge stopped" id="status">Offline</span>
            <span style="font-size: 12px; color: #64748b; margin-left: 15px;">
                Updated: <span id="time">--:--:--</span>
            </span>
        </div>
        
        <div class="grid">
            <!-- Controls -->
            <div class="card">
                <h2>🎮 Control Panel</h2>
                <button class="btn-primary" onclick="call('button/start_generator/press')">▶️ Start</button>
                <button class="btn-danger" onclick="call('button/stop_generator/press')">⏹️ Stop</button>
                <button class="btn-secondary" onclick="call('switch/eco_throttle/toggle')">🍃 Eco Mode</button>
            </div>
            
            <!-- Battery -->
            <div class="card">
                <h2>🔋 Battery Health</h2>
                <div class="gauge">
                    <svg viewBox="0 0 200 200">
                        <circle cx="100" cy="100" r="80" fill="none" stroke="rgba(71,85,105,0.3)" stroke-width="10"/>
                        <circle cx="100" cy="100" r="80" fill="none" stroke="#10b981" stroke-width="10" 
                                id="gauge" stroke-dasharray="502.65" stroke-dashoffset="502.65" 
                                transform="rotate(-90 100 100)" stroke-linecap="round"/>
                    </svg>
                    <div class="gauge-value"><span id="battPct">--</span>%</div>
                </div>
                <div class="metric">
                    <div class="metric-label">Battery Voltage</div>
                    <div class="metric-value">
                        <span id="battV">--</span> <span class="metric-unit">V</span>
                    </div>
                </div>
            </div>
            
            <!-- Runtime -->
            <div class="card">
                <h2>⏱️ Runtime Stats</h2>
                <div class="metric">
                    <div class="metric-label">Total Hours</div>
                    <div class="metric-value">
                        <span id="totalHrs">--</span> <span class="metric-unit">hrs</span>
                    </div>
                </div>
                <div class="metric">
                    <div class="metric-label">Current Session</div>
                    <div class="metric-value">
                        <span id="sessionHrs">--</span> <span class="metric-unit">hrs</span>
                    </div>
                </div>
                <div class="metric">
                    <div class="metric-label">Until Oil Change</div>
                    <div class="metric-value" style="font-size: 22px;">
                        <span id="oilHrs">--</span> <span class="metric-unit">hrs</span>
                    </div>
                </div>
            </div>
            
            <!-- Output -->
            <div class="card">
                <h2>⚡ Generator Output</h2>
                <div class="info-grid">
                    <div class="info-item">
                        <div class="info-item-label">DC Voltage</div>
                        <div class="info-item-value"><span id="dcV">--</span> V</div>
                    </div>
                    <div class="info-item">
                        <div class="info-item-label">DC Current</div>
                        <div class="info-item-value"><span id="dcA">--</span> A</div>
                    </div>
                    <div class="info-item">
                        <div class="info-item-label">DC Power</div>
                        <div class="info-item-value"><span id="dcW">--</span> W</div>
                    </div>
                    <div class="info-item">
                        <div class="info-item-label">Status</div>
                        <div class="info-item-value" style="font-size: 14px;" id="genStat">--</div>
                    </div>
                </div>
            </div>
        </div>
    </div>
    
    <script>
        async function get(path) {
            try {
                const r = await fetch('/' + path);
                const d = await r.json();
                return parseFloat(d.state) || d.state || 0;
            } catch(e) { return null; }
        }
        
        async function call(path) {
            await fetch('/' + path, {method: 'POST'});
            setTimeout(update, 500);
        }
        
        async function update() {
            const battV = await get('sensor/battery_voltage');
            const battH = await get('sensor/battery_health');
            const dcV = await get('sensor/generator_dc_voltage');
            const dcA = await get('sensor/generator_dc_current');
            const dcW = await get('sensor/generator_dc_power');
            const totalH = await get('sensor/generator_hour_meter');
            const sessionH = await get('sensor/current_session_runtime');
            const oilH = await get('sensor/hours_until_oil_change');
            const running = await get('binary_sensor/generator_running');
            const stat = await get('text_sensor/generator_status');
            
            document.getElementById('battV').textContent = battV ? battV.toFixed(2) : '--';
            document.getElementById('battPct').textContent = battH ? Math.round(battH) : '--';
            document.getElementById('dcV').textContent = dcV ? dcV.toFixed(1) : '--';
            document.getElementById('dcA').textContent = dcA ? dcA.toFixed(1) : '--';
            document.getElementById('dcW').textContent = dcW ? Math.round(dcW) : '--';
            document.getElementById('totalHrs').textContent = totalH ? totalH.toFixed(1) : '--';
            document.getElementById('sessionHrs').textContent = sessionH ? sessionH.toFixed(2) : '--';
            document.getElementById('oilHrs').textContent = oilH ? oilH.toFixed(1) : '--';
            document.getElementById('genStat').textContent = stat || '--';
            
            const statusBadge = document.getElementById('status');
            if (running === 'ON' || running === 1) {
                statusBadge.className = 'status-badge running';
                statusBadge.textContent = 'Running';
            } else {
                statusBadge.className = 'status-badge stopped';
                statusBadge.textContent = 'Stopped';
            }
            
            if (battH) {
                const circ = 502.65;
                const offset = circ - (battH / 100) * circ;
                document.getElementById('gauge').style.strokeDashoffset = offset;
            }
            
            document.getElementById('time').textContent = new Date().toLocaleTimeString();
        }
        
        update();
        setInterval(update, 2000);
    </script>
</body>
</html>
)rawliteral";

class DashboardServer : public Component {
 public:
  void setup() override {
    auto *server = esphome::web_server_base::get_web_server_base();
    if (server == nullptr) {
      ESP_LOGE("dashboard", "Web server base not available");
      return;
    }
    
    server->get_server()->on("/dashboard", HTTP_GET, [](AsyncWebServerRequest *request) {
      request->send_P(200, "text/html", DASHBOARD_HTML);
    });
    
    ESP_LOGI("dashboard", "Custom dashboard available at /dashboard");
  }
};
