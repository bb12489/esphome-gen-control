// ESPHome serves this module from flash. Device data is always inserted as text.
// Standalone wiring guide (Documentation/wiring-guide.html) sets GEN_GUIDE_ONLY before loading this file.
const GUIDE_ONLY = window.GEN_GUIDE_ONLY === true;
document.title = 'ESP Gen Control';
document.documentElement.lang = 'en';
// Generator icon (same artwork as the former PWA), embedded so the page works offline.
const ICON = 'data:image/png;base64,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';
function headTag(tag, attributes) {
  const node = document.createElement(tag);
  Object.assign(node, attributes);
  document.head.append(node);
  return node;
}
if (!document.querySelector('meta[name="viewport"]')) {
  headTag('meta', {name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover'});
}
for (const link of document.querySelectorAll('link[rel~="icon"], link[rel="apple-touch-icon"]')) link.remove();
headTag('link', {rel: 'icon', type: 'image/png', href: ICON});
headTag('link', {rel: 'apple-touch-icon', href: ICON});
const themeColor = headTag('meta', {name: 'theme-color'});

// Theme: follow the system unless the viewer picks light or dark. Storage is optional.
const THEMES = ['system', 'light', 'dark'];
let theme = 'system';
try {
  const saved = localStorage.getItem('gen-theme');
  if (THEMES.includes(saved)) theme = saved;
} catch {}
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  if (theme === 'system') delete document.documentElement.dataset.theme;
  else document.documentElement.dataset.theme = theme;
  const dark = theme === 'dark' || (theme === 'system' && darkQuery.matches);
  themeColor.content = dark ? '#0c0b14' : '#f5f5fa';
  const toggle = document.getElementById('theme-toggle');
  if (toggle) {
    const label = 'Theme: ' + theme + '. Switch to ' + THEMES[(THEMES.indexOf(theme) + 1) % 3];
    toggle.setAttribute('aria-label', label);
    toggle.title = label;
    toggle.innerHTML = THEME_ICONS[theme];
  }
}
const svg = paths => '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
const THEME_ICONS = {
  system: svg('<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'),
  light: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'),
  dark: svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>')
};
const BUTTON_ICONS = {
  start: svg('<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>'),
  stop: svg('<rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/>')
};
const ENGINE_ICON = svg('<path d="M4 8h3l2-2h6l2 2h3v9h-3l-2 2H9l-2-2H4z"/><path d="M12 9.5l-1.5 3h3L12 15.5"/>').replace('width="20" height="20"', 'width="30" height="30"');
document.body.innerHTML = `
  <main>
    <header class="masthead">
      <div class="brand"><img alt="" width="40" height="40"><div><h1>ESP Gen Control</h1><p>Generator controller</p></div></div>
      <nav class="views" aria-label="Sections">
        <a href="#" data-view="dashboard">Dashboard</a>
        <a href="#wiring" data-view="wiring">Wiring guide</a>
      </nav>
      <div class="header-actions">
        <span id="connection" role="status">Connecting…</span>
        <button type="button" id="theme-toggle" class="icon-button"></button>
      </div>
    </header>
    <div id="view-dashboard">
    <section class="overview" aria-labelledby="generator-heading">
      <div class="engine" id="engine">
        <div class="status-orb" aria-hidden="true"></div>
        <div>
          <h2 id="generator-heading" class="section-title">Generator status</h2>
          <p id="status" aria-live="polite">Waiting for controller</p>
          <p id="run-summary" aria-live="polite" hidden></p>
          <p class="hero-meta"><span id="armed" class="chip" role="status" hidden></span></p>
        </div>
      </div>
      <div class="controls">
        <h2 class="section-title">Controls</h2>
        <div id="operation"></div>
        <p class="empty" id="operation-empty">Waiting for controller controls.</p>
      </div>
      <div id="feedback" role="status" aria-atomic="false"></div>
    </section>
    <section aria-labelledby="readings-heading">
      <h2 id="readings-heading" class="section-title">Live readings</h2><dl id="readings"></dl>
      <p class="empty" id="readings-empty">Waiting for telemetry.</p>
    </section>
    <section aria-labelledby="relay-heading">
      <h2 id="relay-heading" class="section-title">Relay setup</h2>
      <div id="relay"></div>
      <p id="relay-availability" class="empty">Waiting for relay settings.</p>
      <p id="relay-disconnect" class="notice" role="status" hidden></p>
    </section>
    <div class="disclosures">
      <details id="activity-panel"><summary>Activity<span id="activity-latest" class="summary-note"></span></summary><div>
        <ol id="activity-list" class="activity"></ol>
        <p class="empty" id="activity-empty">No activity reported yet.</p>
        <p class="activity-note">Last 20 events, kept in the controller's memory. The list clears when the controller restarts. Times are relative to now, not clock time.</p>
      </div></details>
      <details><summary>Maintenance</summary><div id="maintenance"></div></details>
      <details><summary>Battery charge run</summary><div id="charge"></div></details>
      <details><summary>Schedules and quiet hours</summary><div id="schedule"></div></details>
      <details><summary>Controller settings</summary><div id="settings"></div></details>
    </div>
    </div>
    <div id="view-wiring" hidden></div>
  </main>`;
const byId = id => document.getElementById(id);
document.querySelector('.brand img').src = ICON;
document.querySelector('.status-orb').innerHTML = ENGINE_ICON;
byId('theme-toggle').onclick = () => {
  theme = THEMES[(THEMES.indexOf(theme) + 1) % 3];
  try { localStorage.setItem('gen-theme', theme); } catch {}
  applyTheme();
};
darkQuery.addEventListener?.('change', applyTheme);
applyTheme();
const rows = new Map();
const pending = new Map();
const notices = new Map();
let online = false;
let watchdog;
let relayBusy = false;

function element(tag, text = '') {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

function getNotice(path, container) {
  if (!notices.has(path)) {
    const notice = element('p');
    notice.className = 'notice';
    notices.set(path, notice);
    container.append(notice);
  }
  return notices.get(path);
}

async function command(button, path, label, canSend = () => true, feedback = byId('feedback')) {
  if (!online || button.disabled || !window.confirm(label + '?')) return;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  const notice = getNotice(path.slice(0, path.lastIndexOf('/')), feedback);
  pending.set(button, controller);
  button.disabled = true;
  notice.textContent = 'Sending ' + label + '…';
  try {
    const response = await fetch(path, {method: 'POST', signal: controller.signal, redirect: 'error'});
    if (!response.ok) throw new Error(String(response.status));
    notice.textContent = label + ' requested. Check live state for confirmation.';
  } catch {
    notice.textContent = label + ' is unconfirmed. Check controller state before trying again.';
  } finally {
    clearTimeout(timeout);
    pending.delete(button);
    button.disabled = !online || !canSend();
  }
}

function createRelayRow(domain, name, path) {
  const isProfile = domain === 'select';
  const isModel = /^generator model$/i.test(name);
  const row = element('div');
  row.className = 'relay-setting';
  row.style.order = isModel ? -1 : /^relay profile$/i.test(name) ? 0 : /^run detection source$/i.test(name) ? 1 : 2;
  const output = element('span', 'Unknown');
  const label = isModel ? 'Active model ' : /^relay profile$/i.test(name) ? 'Active profile ' : isProfile ? 'Active source '
    : /time|duration|timeout/i.test(name) ? 'Active duration ' : 'Active value ';
  const active = element('p', label);
  active.className = 'active-value';
  active.setAttribute('aria-live', 'polite');
  active.append(output);
  const form = element('form');
  const input = element(isProfile ? 'select' : 'input');
  input.required = true;
  input.setAttribute('aria-label', name);
  if (!isProfile) input.type = 'number';
  else input.append(new Option(isModel ? 'Waiting for models' : /^relay profile$/i.test(name) ? 'Waiting for profiles' : 'Waiting for options', ''));
  const save = element('button', 'Apply');
  save.setAttribute('aria-label', 'Apply ' + name);
  const feedback = element('div');
  feedback.setAttribute('role', 'status');
  form.append(input, save);
  row.append(element('h3', name), active, form, feedback);
  byId('relay').append(row);

  let choices = [];
  let hasMetadata = false;
  let confirmed = null;
  let latest = {};
  let revision = 0;
  let triedDetails = false;
  const readValue = entity => {
    const value = entity.value ?? entity.state;
    if (isProfile) return choices.includes(value) ? value : null;
    if (value == null || String(value).trim() === '') return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
  };
  const refresh = () => {
    input.disabled = !online || relayBusy || !hasMetadata || confirmed === null;
    save.disabled = input.disabled || !input.checkValidity() || readValue({value: input.value}) === confirmed;
  };
  const update = (entity, metadataOnly = false) => {
    if (isProfile) {
      const options = entity.option ?? entity.options;
      if (Array.isArray(options)) {
        const next = [...new Set(options.filter(option => typeof option === 'string' && option.trim()))];
        if (JSON.stringify(next) !== JSON.stringify(choices)) {
          const draft = input.value;
          choices = next;
          input.replaceChildren(new Option(isModel ? 'Choose a model' : /^relay profile$/i.test(name) ? 'Choose a profile' : 'Choose a source', ''), ...choices.map(option => new Option(option, option)));
          input.value = choices.includes(draft) ? draft : '';
        }
        hasMetadata = choices.length > 0;
      }
    } else if (entity.min_value != null && entity.max_value != null && entity.step != null) {
      input.min = entity.min_value;
      input.max = entity.max_value;
      input.step = entity.step;
      hasMetadata = true;
    }
    if (!metadataOnly && ('value' in entity || 'state' in entity)) {
      latest = entity;
      revision++;
    }
    const next = readValue(latest);
    if (input.value === String(confirmed ?? '') || next === null) input.value = String(next ?? '');
    confirmed = next;
    if (isModel && confirmed !== null) followGeneratorModel(confirmed);
    const display = confirmed === null ? 'Unknown' : String(isProfile ? confirmed : latest.state ?? confirmed);
    if (output.textContent !== display) output.textContent = display;
    refresh();
  };
  const getState = async (signal, detail = '') => {
    const response = await fetch(path + detail, {signal, cache: 'no-store', redirect: 'error'});
    if (!response.ok) throw new Error('Read failed');
    return response.json();
  };

  input.addEventListener('input', refresh);
  form.onsubmit = async event => {
    event.preventDefault();
    if (save.disabled || !form.reportValidity()) return;
    const requested = readValue({value: input.value});
    if (requested === null || !window.confirm('Set ' + name + ' to ' + requested + '?')) return;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000);
    const notice = getNotice(path, feedback);
    const startingRevision = revision;
    byId('relay-disconnect').hidden = true;
    pending.set(save, controller);
    relayBusy = true;
    refreshRelay();
    notice.textContent = 'Waiting for controller confirmation…';
    try {
      const parameter = isProfile ? 'option' : 'value';
      const response = await fetch(path + '/set?' + parameter + '=' + encodeURIComponent(requested), {
        method: 'POST', signal: controller.signal, redirect: 'error'
      });
      if (!response.ok) {
        if (response.status >= 400 && response.status < 500) {
          notice.textContent = 'The controller rejected this change.';
          return;
        }
        throw new Error('Write unconfirmed');
      }
      // ESPHome accepts the HTTP request before its deferred action executes.
      if (confirmed !== requested || revision === startingRevision) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
      if (confirmed !== requested || revision === startingRevision) {
        const readRevision = revision;
        const entity = await getState(controller.signal);
        if (revision === readRevision) update({state: null, ...entity});
      }
      notice.textContent = confirmed === requested ? 'Change confirmed by the controller.'
        : confirmed === null ? 'The controller did not report an active value.'
        : 'The controller did not apply this change.';
    } catch {
      notice.textContent = 'Change unconfirmed. The displayed value was last reported by the controller.';
    } finally {
      clearTimeout(timeout);
      pending.delete(save);
      if (row.isConnected) {
        input.value = String(confirmed ?? '');
        relayBusy = false;
        refreshRelay();
      }
    }
  };
  return {
    refresh,
    update(entity) {
      update(entity);
      if (hasMetadata || triedDetails) return;
      triedDetails = true;
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 8000);
      pending.set(input, controller);
      const readRevision = revision;
      getState(controller.signal, '?detail=all').then(details => {
        if (row.isConnected && !hasMetadata) update(details, revision !== readRevision);
      }).catch(() => {}).finally(() => {
        clearTimeout(timeout);
        pending.delete(input);
      });
    }
  };
}

function refreshRelay() {
  for (const row of rows.values()) row?.refresh?.();
}

// Hero extras: auto-start armed chip, run summary, and the activity log. The controller sends the
// activity log as four text sensors of "age|text" lines, newest first.
const hero = {armed: null, reason: ''};
const activity = {chunks: ['', '', '', ''], latest: ''};
function renderArmed() {
  const chip = byId('armed');
  if (hero.armed === null && !hero.reason) {
    chip.hidden = true;
    return;
  }
  const on = hero.armed !== null ? hero.armed === 'ON' : hero.reason === 'Armed';
  const reason = hero.reason && hero.reason !== 'Armed' ? hero.reason.toLowerCase() : '';
  chip.hidden = false;
  chip.dataset.tone = on ? 'ok' : 'warn';
  // Armed can carry a note: quiet hours hold back the battery, schedule and exercise runs, or the clock is not set.
  chip.textContent = on ? 'Auto-start ARMED' + (reason ? ' · ' + reason : '') : 'Auto-start off' + (reason ? ': ' + reason : '');
}
function relativeAge(code) {
  const match = /^(\d+)([mhd])$/.exec(code);
  if (!match) return 'just now';
  return match[1] + (match[2] === 'm' ? ' min' : match[2] === 'h' ? ' h' : ' d') + ' ago';
}
function renderActivity() {
  const items = [];
  for (const line of activity.chunks.join('\n').split('\n')) {
    const bar = line.indexOf('|');
    if (bar < 1) continue;
    const item = element('li');
    const when = element('span', relativeAge(line.slice(0, bar)));
    when.className = 'age';
    item.append(when, element('span', line.slice(bar + 1)));
    items.push(item);
  }
  byId('activity-list').replaceChildren(...items.slice(0, 20));
  byId('activity-empty').hidden = items.length > 0;
  byId('activity-latest').textContent = activity.latest && activity.latest !== 'No activity yet' ? activity.latest : '';
}
function clearHero() {
  hero.armed = null;
  hero.reason = '';
  activity.chunks = ['', '', '', ''];
  activity.latest = '';
  renderArmed();
  renderActivity();
  const summary = byId('run-summary');
  summary.hidden = true;
  summary.textContent = '';
}

function createTravelRow(name, path) {
  const row = element('div');
  row.className = 'travel-control';
  const toggle = element('button');
  toggle.type = 'button';
  toggle.setAttribute('role', 'switch');
  toggle.setAttribute('aria-checked', 'false');
  toggle.disabled = true;
  const text = element('span');
  text.className = 'travel-text';
  const title = element('strong', 'Travel / storage mode');
  const note = element('span', ' \u2014 blocks all automatic starts');
  text.append(title, note);
  const track = element('span');
  track.className = 'switch-track';
  track.setAttribute('aria-hidden', 'true');
  toggle.append(text, track);
  const output = element('span', '\u2014');
  const hasState = () => ['ON', 'OFF'].includes(output.textContent);
  toggle.onclick = () => {
    const enable = toggle.getAttribute('aria-checked') !== 'true';
    command(toggle, path + (enable ? '/turn_on' : '/turn_off'),
      enable ? 'Turn on travel / storage mode' : 'Turn off travel / storage mode', hasState);
  };
  row.append(toggle);
  byId('operation').append(row);
  return {output, switchButton: toggle, toggle};
}

// Schedules, exercise run and quiet hours: switches, selects, times and durations share one compact row.
const SCHEDULE_NAME = /^(exercise (run|day|time|duration)|schedule [12] (enabled|days|repeat|start time|duration)|quiet hours( also block solar auto-start)?|quiet hours (start|end))$/i;
function createScheduleRow(domain, name, path) {
  const row = element('div');
  const output = element('span', '—');
  const feedback = element('div');
  feedback.setAttribute('role', 'status');
  const group = byId('schedule');
  if (domain === 'switch') {
    let on = null;
    const button = element('button', 'Turn on');
    button.disabled = true;
    button.onclick = () => command(button, path + (on ? '/turn_off' : '/turn_on'), (on ? 'Turn off ' : 'Turn on ') + name, () => on !== null, feedback);
    row.append(element('strong', name), output, button, feedback);
    group.append(row);
    return {output, update(entity) {
      on = entity.state === 'ON' ? true : entity.state === 'OFF' ? false : null;
      output.textContent = on === null ? '—' : on ? 'On' : 'Off';
      button.textContent = on ? 'Turn off' : 'Turn on';
      if (!pending.has(button)) button.disabled = !online || on === null;
    }};
  }
  const input = element(domain === 'select' ? 'select' : 'input');
  if (domain === 'time') { input.type = 'time'; input.required = true; }
  if (domain === 'number') { input.type = 'number'; input.required = true; }
  input.setAttribute('aria-label', name);
  const save = element('button', 'Save');
  save.setAttribute('aria-label', 'Save ' + name);
  const form = element('form');
  form.append(input, save);
  form.onsubmit = event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const query = domain === 'select' ? '/set?option=' + encodeURIComponent(input.value)
      : '/set?value=' + encodeURIComponent(domain === 'time' ? input.value.slice(0, 5) + ':00' : input.value);
    command(save, path + query, 'Set ' + name + ' to ' + input.value, undefined, feedback);
  };
  row.append(element('strong', name), output, form, feedback);
  group.append(row);
  let triedOptions = false;
  const api = {output, update(entity) {
    if (domain === 'number' && entity.min_value != null) {
      input.min = entity.min_value; input.max = entity.max_value; input.step = entity.step ?? 'any';
    }
    // Select options only come with the full entity description; fetch it once.
    const options = entity.option ?? entity.options;
    if (domain === 'select' && Array.isArray(options)) {
      if (input.options.length !== options.length) input.replaceChildren(...options.map(option => new Option(option, option)));
    } else if (domain === 'select' && !triedOptions) {
      triedOptions = true;
      fetch(path + '?detail=all', {cache: 'no-store', redirect: 'error'}).then(r => r.json())
        .then(details => { if (row.isConnected) api.update({...details, state: output.textContent}); }).catch(() => {});
    }
    const value = String(entity.state ?? entity.value ?? '');
    const shown = domain === 'time' ? value.slice(0, 5) : value;
    output.textContent = shown || '—';
    const fill = domain === 'number' && entity.value != null ? String(entity.value) : shown;
    if (document.activeElement !== input && fill) input.value = fill;
  }};
  return api;
}

function createRow(entity, domain, name, path) {
  if ((domain === 'select' && /^(generator model|relay profile|run detection source)$/i.test(name)) ||
      (domain === 'number' && /^(relay pulse duration|key switch (crank|preheat) time|push-button (stop )?press time|remote run threshold|run confirmation timeout)$/i.test(name))) {
    return createRelayRow(domain, name, path);
  }
  if (SCHEDULE_NAME.test(name) && ['switch', 'select', 'time', 'number'].includes(domain)) {
    return createScheduleRow(domain, name, path);
  }
  const maintenance = /oil|filter|plug|carburetor|hour meter/i.test(name);
  const row = document.createElement('div');
  const output = element('span', '—');
  if (domain === 'button' || domain === 'switch') {
    // Direct relay controls bypass the generator sequence. Keep them out of the operator UI.
    if (!/^(Start Generator|Stop Generator|Eco Throttle|Travel Mode|Battery Charge Run|Cerbo Link|Reset .* Reminder|Restart Controller|Install Firmware Update)$/i.test(name)) return;
    if (domain === 'switch' && /^travel mode$/i.test(name)) return createTravelRow(name, path);
    const label = /^start generator$/i.test(name) ? 'Start generator' : /^stop generator$/i.test(name) ? 'Stop generator' : name;
    const button = element('button', domain === 'switch' ? 'Toggle' : label);
    if (domain === 'switch') button.setAttribute('aria-label', 'Toggle ' + name);
    if (/^start generator$/i.test(name)) button.insertAdjacentHTML('afterbegin', BUTTON_ICONS.start);
    if (/^stop generator$/i.test(name)) button.insertAdjacentHTML('afterbegin', BUTTON_ICONS.stop);
    const group = maintenance ? 'maintenance' : /^battery charge/i.test(name) ? 'charge' : /^(restart|cerbo link|install firmware)/i.test(name) ? 'settings' : 'operation';
    const feedback = group === 'operation' ? byId('feedback') : element('div');
    if (group !== 'operation') feedback.setAttribute('role', 'status');
    if (domain === 'switch') {
      button.disabled = true;
      const hasState = () => ['ON', 'OFF'].includes(output.textContent);
      button.onclick = () => {
        const enable = output.textContent === 'OFF';
        command(button, path + (enable ? '/turn_on' : '/turn_off'), (enable ? 'Enable ' : 'Disable ') + name, hasState);
      };
    } else {
      button.onclick = () => command(button, path + '/press', label, undefined, feedback);
    }
    row.append(button);
    if (domain === 'switch') row.append(output);
    if (/^start generator$/i.test(name)) row.className = 'start-control';
    if (/^stop generator$/i.test(name)) row.className = 'stop-control';
    if (domain === 'switch') row.className = group === 'charge' ? 'charge-control' : 'eco-control';
    if (group !== 'operation') row.append(feedback);
    byId(group).append(row);
  } else if (domain === 'number') {
    const form = document.createElement('form');
    const input = document.createElement('input');
    input.type = 'number';
    input.required = true;
    input.step = entity.step ?? 'any';
    if (entity.min_value != null) input.min = entity.min_value;
    if (entity.max_value != null) input.max = entity.max_value;
    input.setAttribute('aria-label', name);
    const save = element('button', 'Save');
    save.setAttribute('aria-label', 'Save ' + name);
    const feedback = element('div');
    feedback.setAttribute('role', 'status');
    form.onsubmit = event => {
      event.preventDefault();
      command(save, path + '/set?value=' + encodeURIComponent(input.value), 'Set ' + name + ' to ' + input.value, undefined, feedback);
    };
    form.append(input, save);
    row.append(element('strong', name), output, form, feedback);
    byId(maintenance ? 'maintenance' : /^battery charge/i.test(name) ? 'charge' : 'settings').append(row);
    return {output, input};
  } else if (domain === 'select' || domain === 'text') {
    // Other settings: Time Zone, Home Assistant Run Entity, Cerbo Broker and Portal ID.
    const isSelect = domain === 'select';
    const form = element('form');
    const input = element(isSelect ? 'select' : 'input');
    input.required = true;
    input.setAttribute('aria-label', name);
    if (!isSelect) {
      input.type = 'text';
      input.spellcheck = false;
      input.autocomplete = 'off';
      input.maxLength = Number(entity.max_length) > 0 ? Number(entity.max_length) : 255;
    }
    const save = element('button', 'Save');
    save.setAttribute('aria-label', 'Save ' + name);
    const feedback = element('div');
    feedback.setAttribute('role', 'status');
    form.onsubmit = event => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      command(save, path + '/set?' + (isSelect ? 'option' : 'value') + '=' + encodeURIComponent(value),
        'Set ' + name + ' to ' + value, undefined, feedback);
    };
    form.append(input, save);
    row.append(element('strong', name), output, form, feedback);
    byId('settings').append(row);
    let options = [];
    return {output, update: entity => {
      const list = entity.option ?? entity.options;
      if (isSelect && Array.isArray(list)) {
        const next = list.filter(option => typeof option === 'string');
        if (JSON.stringify(next) !== JSON.stringify(options)) {
          options = next;
          input.replaceChildren(...options.map(option => new Option(option, option)));
        }
      }
      const value = entity.value ?? entity.state;
      if (value == null) return;
      output.textContent = String(value) || '—';
      if (document.activeElement !== input) input.value = String(value);
    }};
  } else if (['binary_sensor', 'text_sensor', 'sensor'].includes(domain)) {
    if (domain === 'text_sensor' && name.toLowerCase() === 'generator status') return {output: byId('status')};
    if (domain === 'text_sensor' && /^run summary$/i.test(name)) {
      return {output: byId('run-summary'), apply: state => { byId('run-summary').hidden = !state; }};
    }
    if (domain === 'text_sensor' && /^auto-start armed reason$/i.test(name)) {
      return {output: element('span'), apply: state => { hero.reason = state; renderArmed(); }};
    }
    if (domain === 'binary_sensor' && /^auto-start armed$/i.test(name)) {
      return {output: element('span'), apply: state => { hero.armed = state === 'ON' || state === 'OFF' ? state : null; renderArmed(); }};
    }
    const log = domain === 'text_sensor' && /^activity (log ([1-4])|latest)$/i.exec(name);
    if (log) {
      return {output: element('span'), apply: state => {
        if (log[2]) activity.chunks[Number(log[2]) - 1] = state;
        else activity.latest = state;
        renderActivity();
      }};
    }
    if (maintenance) {
      row.append(element('strong', name), output);
      byId('maintenance').append(row);
    } else {
      const value = document.createElement('dd');
      value.append(output);
      row.className = 'reading';
      if (/^(generator output voltage|starter battery voltage|current session runtime)$/i.test(name)) {
        row.classList.add('reading-primary');
      }
      row.append(element('dt', name), value);
      byId('readings').append(row);
      // The board name also picks the wiring guide's relay labels.
      return {output, reading: domain, apply: domain === 'text_sensor' && /^relay board$/i.test(name) ? followRelayBoard : undefined};
    }
  } else return;
  return {output, switchButton: domain === 'switch' ? row.querySelector('button') : null};
}

// Splits "12.60 V" into a number and a muted unit; binary states become status chips.
function showReading(output, domain, name, state) {
  if (output.dataset.raw === state) return;
  output.dataset.raw = state;
  if (domain === 'binary_sensor' && /^(ON|OFF)$/.test(state)) {
    const on = state === 'ON';
    if (/contact/i.test(name)) {
      const contact = element('span', on ? 'Closed' : 'Open');
      contact.className = 'chip';
      if (on) contact.dataset.tone = 'ok';
      output.replaceChildren(contact);
      return;
    }
    const problem = /fail|warning|locked|triggered|low/i.test(name);
    const chip = element('span', on ? (problem ? 'Active' : 'On') : (problem ? 'Clear' : 'Off'));
    chip.className = 'chip';
    if (on) chip.dataset.tone = problem ? 'bad' : 'ok';
    output.replaceChildren(chip);
    return;
  }
  const match = /^(-?\d+(?:\.\d+)?)\s*(\S.*)?$/.exec(state);
  if (!match) {
    output.textContent = state;
    return;
  }
  const parts = [match[1]];
  if (match[2]) {
    const unit = element('span', match[2]);
    unit.className = 'unit';
    parts.push(unit);
  }
  output.replaceChildren(...parts);
}

function disconnect() {
  clearTimeout(watchdog);
  online = false;
  for (const controller of pending.values()) controller.abort();
  if (relayBusy) {
    const notice = byId('relay-disconnect');
    notice.hidden = false;
    notice.textContent = 'Connection lost before the relay change was confirmed. Check the active value after reconnecting.';
  }
  relayBusy = false;
  for (const [path, notice] of notices) {
    if (notice.parentElement !== byId('feedback')) notices.delete(path);
  }
  rows.clear();
  for (const id of ['operation', 'maintenance', 'charge', 'schedule', 'settings', 'readings', 'relay']) byId(id).replaceChildren();
  clearHero();
  byId('relay-availability').textContent = 'Waiting for relay settings.';
  byId('connection').textContent = 'Reconnecting…';
  byId('connection').dataset.online = 'false';
  byId('status').textContent = 'Engine state unknown';
  byId('engine').dataset.tone = '';
}

function updateState(event) {
  let entity;
  try {
    entity = JSON.parse(event.data);
  } catch {
    return;
  }
  const id = entity?.name_id ?? entity?.id;
  if (typeof id !== 'string') return;
  // Transitional firmware sends both name_id and the legacy domain-object_id.
  const separator = id.includes('/') ? '/' : '-';
  const split = id.indexOf(separator);
  if (split < 1) return;
  const domain = id.slice(0, split);
  const identifier = id.slice(split + 1).split('/');
  if (identifier.some(segment => !segment || segment === '.' || segment === '..')) return;
  const suffix = identifier.at(-1);
  const fallbackName = separator === '-' ? suffix.replaceAll('_', ' ') : suffix;
  const name = typeof entity.name === 'string' && entity.name ? entity.name : fallbackName;
  const path = '/' + domain + '/' + identifier.map(encodeURIComponent).join('/');
  if (!rows.has(id)) rows.set(id, createRow(entity, domain, name, path));
  const row = rows.get(id);
  if (row?.update) {
    row.update(entity);
    return;
  }
  if (!row || entity.state == null) return;
  if (row.apply) {
    row.output.textContent = String(entity.state);
    row.apply(String(entity.state));
    return;
  }
  if (row.input && entity.value != null) row.input.placeholder = String(entity.value);
  if (row.reading) {
    showReading(row.output, row.reading, name, String(entity.state));
  } else if (row.output.textContent !== String(entity.state)) {
    row.output.textContent = entity.state;
  }
  if (row.output === byId('status')) {
    byId('engine').dataset.tone = /^running$/i.test(entity.state) ? 'running'
      : /^(starting|startup delay|stopping)/i.test(entity.state) ? 'waiting'
      : /unavailable|not running/i.test(entity.state) ? 'alert' : '';
  }
  if (row.toggle) row.toggle.setAttribute('aria-checked', String(entity.state === 'ON'));
  if (row.switchButton && !pending.has(row.switchButton)) {
    row.switchButton.disabled = entity.state !== 'ON' && entity.state !== 'OFF';
  }
}

function connect() {
  const stream = new EventSource('/events');
  const reconnect = () => {
    stream.close();
    disconnect();
    setTimeout(connect, 3000);
  };
  const refreshWatchdog = () => {
    clearTimeout(watchdog);
    // ESPHome sends a heartbeat every 10 seconds, even when readings stay unchanged.
    watchdog = setTimeout(reconnect, 30000);
  };
  refreshWatchdog();
  stream.onopen = () => {
    online = true;
    byId('connection').textContent = 'Connected';
    byId('connection').dataset.online = 'true';
    byId('relay-availability').textContent = 'No relay settings reported by the controller.';
    refreshWatchdog();
  };
  stream.onerror = reconnect;
  stream.addEventListener('ping', refreshWatchdog);
  stream.addEventListener('state', event => {
    refreshWatchdog();
    updateState(event);
  });
}

// ---------------------------------------------------------------------------
// Wiring guide. Model data comes from Documentation/wiring-profiles.json on GitHub,
// with a built-in copy for offline use. It only renders text; it never sends commands.
// ---------------------------------------------------------------------------
const WIRING_URL = 'https://raw.githubusercontent.com/bb12489/esphome-gen-control/main/Documentation/wiring-profiles.json';
const WIRING_CACHE = 'gen-wiring-profiles';
// Firmware relay roles. Wiring steps name a role; each board maps roles to its own relay labels and pins.
const RELAY_ROLES = ['K1', 'K2', 'K3', 'K4'];
// Used when the profile data has no board list (older data files).
const DEFAULT_BOARD = {
  name: 'Bevrlink ESP32-C6 4-Channel', status: '', context: '', source: '', firmware: '',
  relays: [['K1', 'GPIO10'], ['K2', 'GPIO11'], ['K3', 'GPIO22'], ['K4', 'GPIO23']].map(([label, gpio]) => ({label, gpio, role: label}))
};
const WIRE_COLORS = {
  Black: '#23262a', White: '#f4f4f6', Green: '#298253', Yellow: '#f2ce46', Red: '#cf3e3b',
  Blue: '#316db3', Brown: '#835536', Grey: '#a1a6aa', Orange: '#e07b2a', Purple: '#7d4bc4', Pink: '#e57ab4'
};
/* wiring-data:begin — generated by scripts/embed_wiring_data.py; edit Documentation/wiring-profiles.json */
const WIRING_FALLBACK = {"schema":1,"updated":"2026-12-02","issues":"https://github.com/bb12489/esphome-gen-control/issues/new","beforeConnecting":["Isolate generator power and disable automatic starts. Confirm the exact controller revision, terminal markings, contact ratings and de-energized continuity with the board disconnected. COM is common; NO is open and NC closed when the coil is de-energized. Colors alone cannot identify a terminal.","Use the board's relay contacts for control. Confirm a run-only signal for run detection: a board opto input (IN1) fed by the generator's 12 V DC output, a Home Assistant entity, a Cerbo GX, or a sensor on the I2C pins. Keep generator AC off the board. Confirm run detection, stop behavior and manual control before enabling automatic requests."],"boards":[{"name":"Olimex ESP32-C6-EVB","status":"Recommended · not yet tested with a generator","context":"Four 5 V relays with COM, NO and NC terminals, 8–50 V DC input, USB-C. Four opto-isolated inputs take 5–30 V DC: wire the generator's 12 V DC output to IN1 for run detection (Run Detection Source \"Board input (IN1)\"), and the auto-start contact to IN4 in series with 12 V (battery + → contact → IN4+, IN4− → battery −). The inputs are isolated, so a signal that switches to ground works too (battery + → IN+, signal → IN−).","firmware":"olimex-esp32-c6-evb.yaml","source":"https://github.com/OLIMEX/ESP32-C6-EVB","relays":[{"label":"REL1","gpio":"GPIO10","role":"K1"},{"label":"REL2","gpio":"GPIO11","role":"K2"},{"label":"REL3","gpio":"GPIO22","role":"K3"},{"label":"REL4","gpio":"GPIO23","role":"K4"}]},{"name":"Waveshare ESP32-S3-Relay-6CH","status":"Recommended · not yet tested with a generator","context":"Six optocoupler-isolated relays with COM, NO and NC terminals, 7–36 V input, USB-C, DIN-rail case. The firmware uses CH1–CH4; leave CH5 and CH6 unwired. The board has no inputs: the auto-start contact goes to header pin GPIO15 and GND, and run detection needs Home Assistant, a Cerbo GX or a sensor on the header (GPIO6 SDA, GPIO7 SCL). Header pins are 3.3 V logic and not isolated.","firmware":"waveshare-s3-relay-6ch.yaml","source":"https://docs.waveshare.com/ESP32-S3-Relay-6CH","relays":[{"label":"CH1","gpio":"GPIO1","role":"K1"},{"label":"CH2","gpio":"GPIO2","role":"K2"},{"label":"CH3","gpio":"GPIO41","role":"K3"},{"label":"CH4","gpio":"GPIO42","role":"K4"},{"label":"CH5","gpio":"GPIO45"},{"label":"CH6","gpio":"GPIO46"}]},{"name":"ESP32-C5-EVB","status":"Supported · not yet tested · check the relay order","context":"C5 version of the C6-EVB design: four 5 V relays with COM, NO and NC terminals, 4.5–40 V DC input, USB-C, 2.4 and 5 GHz WiFi. Opto inputs as on the C6-EVB: generator 12 V DC output to IN1 for run detection, auto-start contact to IN4 in series with 12 V. Never wire a signal that can be on at power-up to IN2 (a boot pin on the C5). The seller's documents disagree on relay numbering: before wiring the generator, press Start with nothing connected and check that the relay marked R1 clicks first (K1), then confirm the others with a meter.","firmware":"esp32-c5-evb.yaml","relays":[{"label":"R1","gpio":"GPIO9","role":"K1"},{"label":"R2","gpio":"GPIO10","role":"K2"},{"label":"R3","gpio":"GPIO0","role":"K3"},{"label":"R4","gpio":"GPIO26","role":"K4"}]},{"name":"Bevrlink ESP32-C6 4-Channel","status":"Reference board · tested with the Predator 5000 · currently out of stock","context":"Four SRD-12VDC-SL-C relays with COM, NO and NC screw terminals, powered from the generator's 12 V starter battery. Same pin layout as the Olimex ESP32-C6-EVB. The INA3221 connects to GPIO6 (SDA) and GPIO7 (SCL), and the auto-start contact to GPIO15.","firmware":"bevrlink-c6-4ch.yaml","relays":[{"label":"K1","gpio":"GPIO10","role":"K1"},{"label":"K2","gpio":"GPIO11","role":"K2"},{"label":"K3","gpio":"GPIO22","role":"K3"},{"label":"K4","gpio":"GPIO23","role":"K4"}]}],"models":[{"name":"Predator 5000","status":"Tested · default relay profile","context":"Leave the engine switch in OFF: the controller then owns the run and kill circuits, and turning the switch to RUN bypasses it for manual use. Confirm each terminal with a meter before connecting.","source":"https://github.com/bb12489/esphome-gen-control#installation","steps":[{"relay":"K1","contact":"NO","a":"Start button · red/white","b":"Start button · black","note":"Connect across the existing start push button (Red/White and Black). The firmware pulses K1 twice during start.","colors":["Red/White","Black"]},{"relay":"K2","contact":"NC","a":"Gray wire · engine-switch end (terminal 6)","b":"Gray wire · harness end","note":"Cut the Gray kill wire near the engine switch and run it through K2: switch end to COM, harness end to NC. With the engine switch in OFF, the NC contact keeps the engine killed whenever K2 is off, including when the controller has no power. K2 is energized only while running.","colors":["Grey","Grey"]},{"relay":"K3","contact":"NO","a":"Engine switch · terminal 1 (Red)","b":"Engine switch · terminal 2 (Red/White)","note":"K3 closes the run circuit in parallel with the switch's RUN contacts. Leave the engine switch in OFF.","colors":["Red","Red/White"]},{"relay":"K4","contact":"NO","a":"Eco switch · side A","b":"Eco switch · side B","note":"Optional. Identify both sides of the Eco switch on your unit; harness colors are undocumented."}]},{"name":"Multiquip DCA25SSIU4F","status":"OEM-documented contact · installation untested","context":"60 Hz, rev. 13. Maintained two-wire candidate. Confirm preheat plus detection fits the firmware’s 15-second window.","source":"https://service.multiquip.com/pdfs/DCA25SSIU4F-60-hz-rev-13-ops-manual.pdf#page=54","steps":[{"relay":"K3","contact":"NO","a":"Remote-start contact · side A","b":"Remote-start contact · side B","note":"K3 closes this isolated contact pair to request a run. Opening it releases the request. Keep the other relays disconnected."}]},{"name":"Kohler 14RESA / RDC2","status":"OEM-documented contact · installation untested","context":"Maintained two-wire candidate in AUTO. Verify unloaded cooldown and the transfer-switch arrangement.","source":"https://resources.kohler.com/power/kohler/residential/pdf/tp6804.pdf#page=24","steps":[{"relay":"K3","contact":"NO","a":"Remote switch · terminal 3","b":"Remote switch · terminal 4","note":"K3 closes this isolated contact pair to request a run. Opening it releases the request. Keep the other relays disconnected."}]},{"name":"WINCO ULPSS8B2W/E","status":"Manufacturer guidance · installation untested","context":"Maintained two-wire candidate. Verify the terminal marking and release/cooldown behavior against the exact schematic.","source":"https://www.wincogen.com/product/support-for-model-ulpss8b2we/","steps":[{"relay":"K3","contact":"NO","a":"Start · 22/23 designation","b":"Battery negative · terminal 1","note":"K3 closes this isolated contact pair to request a run. Opening it releases the request. Keep the other relays disconnected."}]},{"name":"Maintained two-wire","status":"Firmware preset · generic interface","context":"For an OEM controller that starts with a sustained dry-contact closure and stops when it opens. Identify the exact remote input and verify preheat and cooldown timing.","source":"https://github.com/bb12489/esphome-gen-control/blob/HEAD/Documentation/dashboard-setup-guide.md","steps":[{"relay":"K3","contact":"NO","a":"OEM remote input · side A","b":"OEM remote input · side B","note":"K3 closes this isolated contact pair to request a run. Opening it releases the request. Keep the other relays disconnected."}]},{"name":"Momentary start and stop","status":"Firmware preset · generic interface","context":"For a controller with independent momentary inputs. Identify both contact pairs from its manual. Confirm both accept the same pulse duration (100–2,000 ms).","source":"https://github.com/bb12489/esphome-gen-control/blob/HEAD/Documentation/dashboard-setup-guide.md","steps":[{"relay":"K1","contact":"NO","a":"OEM start input · side A","b":"OEM start input · side B","note":"K1 pulses the start input. Use the manufacturer’s specified contact pair."},{"relay":"K2","contact":"NO","a":"OEM stop input · side A","b":"OEM stop input · side B","note":"K2 pulses the stop input. Verify de-energized COM/NO continuity on your board."}]},{"name":"Single push-button start/stop","status":"Firmware preset · generic interface","context":"For a generator with one push-button ENGINE START/STOP that toggles the engine and starts with an automatic choke. The controller presses the button like a person would, so leave the generator's main switch ON. One press starts only when the engine is stopped, and stops only when it is running, so the firmware presses only when run feedback is fresh and confirms the state. Check how long the generator needs to be held to stop.","source":"https://github.com/bb12489/esphome-gen-control/blob/HEAD/Documentation/dashboard-setup-guide.md","steps":[{"relay":"K1","contact":"NO","a":"Push button · side A","b":"Push button · side B","note":"K1 closes in parallel with the existing push button for Push-Button Press Time to start and Push-Button Stop Press Time to stop. Identify both sides of the button with a meter and confirm the contact is low-voltage and isolated from the relay. Keep the other relays disconnected."}]},{"name":"Predator 10,000 / 11,500 / 13,000 / 14,500","status":"Vendor description only · unverified · pre-order · hardware-untested","context":"Based only on the public description of Generator Upgrade Supply's kit for these models (pre-order, shipping February 2027): the generator has a single push-button ENGINE START/STOP with a built-in auto choke, and the kit plugs in behind that button and presses it with the generator's main switch left ON. No wiring diagram, terminal numbers or harness colors have been checked. Do not connect anything until you have identified the button contacts on your own unit.","source":"https://github.com/bb12489/esphome-gen-control/blob/HEAD/Documentation/dashboard-setup-guide.md","steps":[{"relay":"K1","contact":"NO","a":"ENGINE START/STOP button · side A","b":"ENGINE START/STOP button · side B","note":"Unverified. Use the Single push-button profile and leave the main switch ON. The contact pair, its voltage and the required stop hold time are not confirmed. Add isolated run-only DC feedback for channel 1. If the kit's plug fits your unit, the pair behind the button is the one to find."}]},{"name":"Cummins Onan HGJBB-112xA","status":"Third-party installation drawing · momentary contact mapping · pulse timing unverified · hardware-untested","context":"Separate momentary start and stop inputs on the P2 remote connector. Leave the local switch in REMOTE (center). Our momentary preset pulses at most 2,000 ms, so confirm the set starts within that time, and add an isolated DC run-feedback signal.","source":"https://www.cummins.com/sites/default/files/rv-manuals/A031C172.pdf#page=40","steps":[{"relay":"K1","contact":"NO","a":"P2 pin A · common","b":"P2 pin C · start","note":"Pulses start. Onan cranks the starter, which powers the generator electronics. Jumper pin A to both K1 COM and K2 COM."},{"relay":"K2","contact":"NO","a":"P2 pin A · common","b":"P2 pin B · stop","note":"Pulses stop. Shorts ignition to ground like the local switch. Pin F is unused."}]},{"name":"Honda EU3000is","status":"Third-party installation drawing · momentary contact mapping · pulse timing unverified · hardware-untested","context":"Separate crank and ignition-stop circuits. Leave the combination switch ON. The generator's 12 V DC output receptacle can serve as run feedback; verify its polarity, DC range and transients before connecting it to the run-detection input.","source":"https://cdn.powerequipment.honda.com/pe/pdf/manuals/31ZT7601.pdf#page=65","steps":[{"relay":"K1","contact":"NO","a":"ST · starter","b":"BAT+ · start supply","note":"Pulses the crank circuit, in parallel with the combination switch START position. Release must follow confirmed run; verify the pulse length.","colors":["Black/White","White"]},{"relay":"K2","contact":"NO","a":"E · earth","b":"IG · ignition","note":"Grounds ignition to stop, like the switch OFF position. Our stop pulse is at most 2,000 ms; confirm the engine stops within that time.","colors":["Green","Black"]}],"harness":[{"terminal":"ST · starter","color":"Black/White"},{"terminal":"BAT+ · start supply","color":"White"},{"terminal":"E · earth","color":"Green"},{"terminal":"IG · ignition stop","color":"Black"}]},{"name":"Generac GP6500E","status":"Third-party installation drawing · momentary contact mapping · pulse timing unverified · hardware-untested","context":"Key-switch crank and ignition stop (2017 harness). Fuse the ground lead with a 10 A fuse. Add an isolated DC run-feedback signal; never connect generator AC to the board.","source":"https://github.com/bb12489/esphome-gen-control/blob/HEAD/Documentation/generator-profile-review.md","steps":[{"relay":"K1","contact":"NO","a":"E · ground (10 A fuse)","b":"ST · start","note":"Pulses ST to ground, in parallel with the switch START position. This model has no start relay, so check the contact rating against starter-circuit current.","colors":["Green/Yellow","Black/White"]},{"relay":"K2","contact":"NO","a":"E · ground (10 A fuse)","b":"IG · ignition coil","note":"Grounds ignition to stop. The source drawing labels this wire “Bl”; confirm black versus blue on your harness.","colors":["Green/Yellow",""]}],"harness":[{"terminal":"BAT · fused supply","color":"White"},{"terminal":"ST · start","color":"Black/White"},{"terminal":"E · ground","color":"Green/Yellow"}]},{"name":"Champion 100165","status":"Third-party installation drawing · momentary contact mapping · pulse timing unverified · hardware-untested","context":"Stopping must ground two circuits at once, so K2 drives two external 12 V pilot relays (5–20 A). Using pilot relays keeps this compatible with the momentary preset. Driving K2 and K4 directly would need a firmware change.","source":"https://www.championpowerequipment.com/wp-content/uploads/2021/05/100165-EPL-english.pdf#page=10","steps":[{"relay":"K1","contact":"NO","a":"2 · battery ground","b":"1 · start relay","note":"Pulses the start relay to ground. Champion references start and stop to battery ground.","colors":["Green/Yellow","Black/White"]},{"relay":"K2","contact":"NO","a":"BAT · fused B+ (1 A)","b":"Pilot relay coils 86 (85 to ground)","note":"Energizes both pilot relays. Their 30/87 contacts tie terminal 2 ground to 3 (ignition coil, black) and to 6 (fuel solenoid, blue), in parallel with the combination switch.","colors":["Red",""]}],"harness":[{"terminal":"BAT · fused supply","color":"Red"},{"terminal":"1 · start relay","color":"Black/White"},{"terminal":"2 · ground","color":"Green/Yellow"},{"terminal":"3 · ignition coil","color":"Black"},{"terminal":"6 · fuel solenoid (code L)","color":"Blue"}]},{"name":"Honda EU7000is","status":"Third-party installation drawing · key-switch contact mapping · sequence timing unverified · hardware-untested","context":"Maintained ignition plus momentary start. Our K3 holds ignition and K1 cranks until run is confirmed. Set Key Switch Preheat Time to 0. The profile also energizes K2; leave it disconnected. PL (green/blue) goes to ground when running and must be inverted to DC for run detection.","source":"https://publications.powerequipment.honda.com/details/61Z37000E6","steps":[{"relay":"K3","contact":"NO","a":"MAIN SW","b":"MAIN SW 2","note":"Maintained ignition. Restores the original MAIN SW jumper only while K3 is energized, so the generator cannot run with the board off. Add a bypass switch across this pair if you want manual operation.","colors":["White/Blue","Brown/Blue"]},{"relay":"K1","contact":"NO","a":"GND","b":"PUSH SW2 · push switch","note":"Momentary start, in place of pressing the start button. Leave the combination switch ON.","colors":["Green","White/Green"]}],"harness":[{"terminal":"GND","color":"Green"},{"terminal":"PUSH SW2 · push switch","color":"White/Green"},{"terminal":"PL (REM) · pilot lamp","color":"Green/Blue"},{"terminal":"MAIN SW","color":"White/Blue"},{"terminal":"MAIN SW 2","color":"Brown/Blue"}]},{"name":"Yamaha EF4500iSDE","status":"Third-party installation drawing · key-switch contact mapping · sequence timing unverified · hardware-untested","context":"Maintained run with coordinated shutdown relays (the source sheet also references EF6300iSDE). Leave the generator switch OFF. The key switch profile holds K2 and K3 while running and cranks K1 until run is confirmed. Set Key Switch Preheat Time to 0. Verify a conditioned run-only DC signal for run detection.","source":"https://github.com/bb12489/esphome-gen-control/blob/HEAD/Documentation/generator-profile-review.md","steps":[{"relay":"K3","contact":"NO","a":"B+ · supply","b":"ON · run","note":"Maintained run supply. Replaces an external pilot relay (30/87, B+ to ON).","colors":["Red","Red/Black"]},{"relay":"K1","contact":"NO","a":"B+ · supply","b":"ST · starter","note":"Crank pulse, in parallel with the switch START position.","colors":["Red","Red/White"]},{"relay":"K2","contact":"NO","a":"B+ · supply","b":"Shutdown pilot relay coils 85 (86 to ground)","note":"Energized while running, so the two shutdown relays open their NC contacts on the fuel shut-off solenoid and magneto shutdown leads. If the board loses power, they close and stop the engine.","colors":["Red",""]}],"harness":[{"terminal":"B+ · supply","color":"Red"},{"terminal":"ST · starter","color":"Red/White"},{"terminal":"ON · run","color":"Red/Black"},{"terminal":"Gnd · ground","color":"Green/Yellow"}]},{"name":"Kubota GL11000-USA","status":"Third-party installation drawing · key-switch contact mapping · sequence timing unverified · hardware-untested","context":"Glow plug, crank and ignition circuits, operated through the machine's own relays. All three relay commons share terminal 30 (fused B+, red) through a 10 A fuse. Set Key Switch Preheat Time and Crank Time from the OEM manual. The profile also energizes K2; leave it disconnected.","source":"https://github.com/bb12489/esphome-gen-control/blob/HEAD/Documentation/generator-profile-review.md","steps":[{"relay":"K3","contact":"NO","a":"30 · fused B+ (10 A)","b":"AC · ignition circuit","note":"Maintained ignition, energized first and held while running.","colors":["Red","Red/White"]},{"relay":"K4","contact":"NO","a":"30 · fused B+ (10 A)","b":"19 · glow-plug relay","note":"The firmware holds K4 through preheat and cranking. Verify the allowed total glow time for this engine.","colors":["Red","Yellow/Green"]},{"relay":"K1","contact":"NO","a":"30 · fused B+ (10 A)","b":"50 · starter relay","note":"Bounded crank, released on confirmed run.","colors":["Red","Black/Red"]}],"harness":[{"terminal":"30 · fused supply","color":"Red"},{"terminal":"19 · glow-plug relay","color":"Yellow/Green"},{"terminal":"50 · starter relay","color":"Black/Red"},{"terminal":"AC · ignition circuit (terminal label)","color":"Red/White"}]}]};
/* wiring-data:end */

// Returns a cleaned copy of untrusted profile data, or null if anything is malformed.
function checkWiring(data) {
  const text = (value, max, optional = false) => {
    if (optional && (value === undefined || value === '')) return '';
    if (typeof value !== 'string' || value.length > max || (!optional && !value.trim())) throw new Error('text');
    return value;
  };
  const link = (value, optional = false) => {
    if (optional && (value === undefined || value === '')) return '';
    const url = new URL(text(value, 600));
    if (url.protocol !== 'https:') throw new Error('url');
    return url.href;
  };
  const list = (value, max, optional = false) => {
    if (optional && value === undefined) return [];
    if (!Array.isArray(value) || value.length > max) throw new Error('list');
    return value;
  };
  try {
    if (!data || data.schema !== 1) return null;
    const models = list(data.models, 200).map(model => ({
      name: text(model.name, 120),
      status: text(model.status, 240),
      context: text(model.context, 2000),
      source: link(model.source),
      oem: link(model.oem, true),
      steps: list(model.steps, 8).map(step => {
        if (!RELAY_ROLES.includes(step.relay) || !['NO', 'NC'].includes(step.contact)) throw new Error('relay');
        const colors = list(step.colors, 2, true).map(color => text(color, 40, true));
        return {
          relay: step.relay, contact: step.contact,
          a: text(step.a, 200), b: text(step.b, 200), note: text(step.note, 1200),
          colors: [colors[0] || '', colors[1] || '']
        };
      }),
      harness: list(model.harness, 24, true).map(item => ({terminal: text(item.terminal, 160), color: text(item.color, 40)}))
    }));
    if (!models.length) return null;
    const boards = list(data.boards, 40, true).map(board => {
      const relays = list(board.relays, 16).map(relay => {
        const role = relay.role === undefined ? '' : relay.role;
        if (role && !RELAY_ROLES.includes(role)) throw new Error('role');
        return {label: text(relay.label, 20), gpio: text(relay.gpio, 20, true), role};
      });
      const roles = relays.map(relay => relay.role).filter(Boolean);
      if (new Set(roles).size !== roles.length) throw new Error('role');
      return {
        name: text(board.name, 120), status: text(board.status, 240, true), context: text(board.context, 2000, true),
        source: link(board.source, true), firmware: text(board.firmware, 120, true), relays
      };
    });
    const issues = link(data.issues);
    if (!issues.startsWith('https://github.com/')) return null;
    return {
      schema: 1,
      updated: /^\d{4}-\d{2}-\d{2}$/.test(data.updated) ? data.updated : '',
      issues,
      beforeConnecting: list(data.beforeConnecting, 6, true).map(item => text(item, 1500)),
      boards: boards.length ? boards : [DEFAULT_BOARD],
      models
    };
  } catch {
    return null;
  }
}

const wiring = {data: null, origin: '', syncedAt: 0, syncing: false, model: 0, step: 0, built: false, error: '',
  preferred: '', touched: false, board: 0, preferredBoard: '', boardTouched: false};

// The guide uses the relay labels of the controller's board until the user picks another one.
function followRelayBoard(name) {
  if (wiring.preferredBoard === name) return;
  wiring.preferredBoard = name;
  wiring.boardTouched = false;
  if (wiring.built) renderWiring();
}

// The guide opens on the controller's Generator Model until the user picks another one.
function followGeneratorModel(name) {
  if (wiring.preferred === name) return;
  wiring.preferred = name;
  wiring.touched = false;
  if (wiring.built) renderWiring();
}

function loadWiringData() {
  const builtIn = checkWiring(WIRING_FALLBACK);
  let cached = null;
  try {
    const saved = JSON.parse(localStorage.getItem(WIRING_CACHE) || 'null');
    const data = checkWiring(saved?.data);
    if (data && Number.isFinite(saved.at)) cached = {data, at: saved.at};
  } catch {}
  // Prefer the synced copy unless newer firmware ships newer built-in data.
  if (cached && (!builtIn || cached.data.updated >= builtIn.updated)) {
    Object.assign(wiring, {data: cached.data, origin: 'cache', syncedAt: cached.at});
  } else if (builtIn) {
    Object.assign(wiring, {data: builtIn, origin: 'built-in', syncedAt: 0});
  }
}

async function syncWiring() {
  if (wiring.syncing) return;
  wiring.syncing = true;
  wiring.error = '';
  renderSyncStatus();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const response = await fetch(WIRING_URL, {cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: controller.signal});
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const body = await response.text();
    if (body.length > 512 * 1024) throw new Error('too large');
    const data = checkWiring(JSON.parse(body));
    if (!data) throw new Error('invalid');
    const name = wiring.data?.models[wiring.model]?.name;
    Object.assign(wiring, {data, origin: 'github', syncedAt: Date.now()});
    try { localStorage.setItem(WIRING_CACHE, JSON.stringify({at: wiring.syncedAt, data})); } catch {}
    const keep = data.models.findIndex(model => model.name === name);
    if (keep !== wiring.model) Object.assign(wiring, {model: Math.max(0, keep), step: 0});
    wiring.step = Math.min(wiring.step, Math.max(0, data.models[wiring.model].steps.length - 1));
    renderWiring();
  } catch (error) {
    const message = String(error?.message || '');
    wiring.error = message === 'invalid' ? 'GitHub returned profile data this version cannot read.'
      : message === 'HTTP 404' ? 'The profile file was not found on GitHub.'
      : message.startsWith('HTTP') ? 'GitHub returned an error (' + message.slice(5) + ').'
      : 'GitHub could not be reached.';
  } finally {
    clearTimeout(timeout);
    wiring.syncing = false;
    renderSyncStatus();
  }
}

function openWiringGuide() {
  if (!wiring.built) {
    wiring.built = true;
    loadWiringData();
    buildWiringView();
    renderWiring();
    syncWiring();
  }
}

function outboundLink(text, href) {
  const anchor = element('a', text);
  anchor.href = href;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  return anchor;
}

function wireSwatch(color) {
  const swatch = element('i');
  swatch.className = 'swatch';
  swatch.setAttribute('aria-hidden', 'true');
  const [base, stripe] = color.split('/');
  if (WIRE_COLORS[base]) {
    swatch.style.background = WIRE_COLORS[stripe]
      ? 'repeating-linear-gradient(115deg,' + WIRE_COLORS[base] + ' 0 9px,' + WIRE_COLORS[stripe] + ' 9px 14px)'
      : WIRE_COLORS[base];
  } else {
    swatch.dataset.unknown = 'true';
  }
  return swatch;
}

function buildWiringView() {
  const view = byId('view-wiring');
  view.innerHTML = `
    <section class="guide-intro" aria-labelledby="wiring-heading">
      <div class="guide-head">
        <div>
          <h2 id="wiring-heading" class="section-title">Wiring guide</h2>
          <p class="guide-lede">Wire your relay board to a supported generator, one relay at a time.</p>
        </div>
        <div class="sync">
          <p id="sync-status" role="status"></p>
          <button type="button" id="sync-now">Check for updates</button>
        </div>
      </div>
      <div class="guide-pickers">
        <div>
          <label class="field-label" for="guide-model">Generator or relay interface</label>
          <select id="guide-model"></select>
        </div>
        <div>
          <label class="field-label" for="guide-board">Relay board</label>
          <select id="guide-board"></select>
        </div>
      </div>
      <p id="guide-board-info" class="hint"></p>
    </section>
    <section aria-labelledby="guide-title">
      <span id="guide-status" class="badge"></span>
      <h2 id="guide-title" class="guide-title"></h2>
      <p id="guide-context" class="guide-context"></p>
      <p class="guide-links" id="guide-links"></p>
      <div id="guide-map"></div>
      <div id="guide-step" aria-live="polite"></div>
      <nav class="step-nav" aria-label="Relay steps">
        <span id="guide-position"></span>
        <button type="button" id="guide-prev">Previous</button>
        <button type="button" id="guide-next">Next relay</button>
      </nav>
      <div id="guide-harness"></div>
    </section>
    <div class="disclosures guide-more">
      <details open><summary>Before connecting</summary><div id="guide-before"></div></details>
      <details id="guide-propose"><summary>Propose a wiring profile</summary><div>
        <p class="hint">Describe one generator and board combination. The draft opens as a GitHub issue for you to review, attach connector photos or a bench-test record, and submit.</p>
        <form id="proposal" class="proposal">
          <label>Generator model and revision<input required maxlength="120" name="model"></label>
          <label>Relay board and revision<input required maxlength="120" name="board"></label>
          <label>Sequence or firmware preset<input required maxlength="150" name="sequence" placeholder="For example, key switch (ignition + crank)"></label>
          <label>Source manual or drawing URL<input required type="url" pattern="https://.+" maxlength="450" name="source"></label>
          <label class="wide">Relay connections and functions<textarea required maxlength="900" name="wires" rows="4" placeholder="One wire per line: relay, COM/NO/NC, generator terminal, wire color and function"></textarea></label>
          <label class="wide">Run feedback, timing and test results<textarea required maxlength="700" name="evidence" rows="3" placeholder="Include unverified details, measured start/stop times and the behavior with power removed."></textarea></label>
          <label>Verification<select name="verification"><option>Documented only</option><option>Bench tested with simulated inputs</option><option>Tested on the named generator</option></select></label>
          <div class="proposal-actions"><button>Prepare GitHub issue</button></div>
        </form>
        <div id="draft"></div>
      </div></details>
    </div>`;
  byId('guide-model').onchange = event => {
    wiring.model = event.target.selectedIndex;
    wiring.step = 0;
    wiring.touched = true;
    renderWiring();
  };
  byId('guide-board').onchange = event => {
    wiring.board = event.target.selectedIndex;
    wiring.boardTouched = true;
    renderWiring();
  };
  byId('guide-prev').onclick = () => { wiring.step--; renderWiring(); };
  byId('guide-next').onclick = () => { wiring.step++; renderWiring(); };
  byId('sync-now').onclick = syncWiring;
  const form = byId('proposal');
  form.oninput = () => byId('draft').replaceChildren();
  form.onsubmit = event => {
    event.preventDefault();
    const v = Object.fromEntries(new FormData(form));
    const body = ['Generator: ' + v.model, 'Board: ' + v.board, 'Sequence: ' + v.sequence, 'Source: ' + v.source,
      'Relay wiring\n' + v.wires, 'Feedback and evidence\n' + v.evidence, 'Verification: ' + v.verification].join('\n\n');
    const preview = element('pre', body);
    const target = (wiring.data?.issues || 'https://github.com/bb12489/esphome-gen-control/issues/new') + '?' +
      new URLSearchParams({title: 'Wiring profile: ' + v.model, body});
    const action = outboundLink('Review and submit on GitHub ↗', target);
    action.className = 'button-link';
    byId('draft').replaceChildren(preview, action);
  };
}

function renderSyncStatus() {
  const status = byId('sync-status');
  if (!status) return;
  const updated = wiring.data?.updated ? 'Profiles updated ' + wiring.data.updated : 'Profiles';
  let text;
  if (wiring.syncing) text = 'Checking GitHub for updates…';
  else if (!wiring.data) text = 'No wiring profiles available.';
  else if (wiring.origin === 'github') text = updated + ' · synced from GitHub just now';
  else if (wiring.origin === 'cache') text = updated + ' · last synced ' + new Date(wiring.syncedAt).toLocaleString();
  else text = updated + ' · built-in copy';
  if (wiring.error && !wiring.syncing && wiring.data) {
    text = wiring.error + ' Showing the ' + (wiring.origin === 'built-in' ? 'built-in' : 'last synced') + ' copy (' +
      (wiring.data.updated ? 'updated ' + wiring.data.updated : 'undated') + ').';
  }
  status.textContent = text;
  status.dataset.tone = wiring.error && !wiring.syncing ? 'warn' : wiring.origin === 'github' ? 'ok' : '';
  byId('sync-now').disabled = wiring.syncing;
}

function renderWiring() {
  renderSyncStatus();
  const data = wiring.data;
  const select = byId('guide-model');
  if (!data) return;
  const names = data.models.map(model => model.name);
  const preferred = wiring.touched ? -1 : names.indexOf(wiring.preferred);
  if (preferred >= 0 && preferred !== wiring.model) Object.assign(wiring, {model: preferred, step: 0});
  if ([...select.options].map(option => option.text).join('\n') !== names.join('\n')) {
    select.replaceChildren(...names.map(name => new Option(name)));
  }
  select.selectedIndex = wiring.model;
  const model = data.models[wiring.model];

  const boardNames = data.boards.map(board => board.name);
  const preferredBoard = wiring.boardTouched ? -1 : boardNames.indexOf(wiring.preferredBoard);
  if (preferredBoard >= 0) wiring.board = preferredBoard;
  wiring.board = Math.min(wiring.board, boardNames.length - 1);
  const boardSelect = byId('guide-board');
  if ([...boardSelect.options].map(option => option.text).join('\n') !== boardNames.join('\n')) {
    boardSelect.replaceChildren(...boardNames.map(name => new Option(name)));
  }
  boardSelect.selectedIndex = wiring.board;
  const board = data.boards[wiring.board];
  const relayFor = role => board.relays.find(relay => relay.role === role);
  const relayName = role => relayFor(role)?.label ?? role;
  const boardInfo = [board.status, board.context].filter(Boolean).join(' · ');
  const renamed = RELAY_ROLES.filter(role => relayFor(role) && relayFor(role).label !== role);
  const roleNote = renamed.length
    ? ' Steps and notes use the firmware relay names: ' + renamed.map(role => role + ' = ' + relayName(role)).join(', ') + '.'
    : '';
  const boardLine = byId('guide-board-info');
  boardLine.replaceChildren(boardInfo + roleNote);
  if (board.firmware) boardLine.append(' Firmware: ', element('code', 'esphome/' + board.firmware), '.');
  if (board.source) boardLine.append(' ', outboundLink('Board documentation ↗', board.source));
  const steps = model.steps;
  wiring.step = Math.min(Math.max(wiring.step, 0), Math.max(steps.length - 1, 0));
  const step = steps[wiring.step];

  byId('guide-status').textContent = model.status;
  byId('guide-status').dataset.tone = /untested|unverified|candidate/i.test(model.status) ? 'warn' : 'ok';
  byId('guide-title').textContent = model.name;
  byId('guide-context').textContent = model.context;
  const links = [outboundLink('Source drawing or manual ↗', model.source)];
  if (model.oem) links.push(outboundLink('Compare OEM schematic ↗', model.oem));
  byId('guide-links').replaceChildren(...links.flatMap((anchor, index) => index ? [' · ', anchor] : [anchor]));

  // Relay overview: which generator terminals each board relay connects.
  const map = byId('guide-map');
  map.replaceChildren();
  if (steps.length > 1) {
    map.append(element('h3', 'Relay overview'));
    const list = element('ol');
    list.className = 'relay-map';
    steps.forEach((item, index) => {
      const button = element('button');
      button.type = 'button';
      const relayTag = element('b', relayName(item.relay));
      button.append(relayTag, element('span', item.a + ' ↔ ' + item.b));
      if (index === wiring.step) button.setAttribute('aria-current', 'step');
      button.onclick = () => { wiring.step = index; renderWiring(); };
      const li = element('li');
      li.append(button);
      list.append(li);
    });
    map.append(list);
    const unused = board.relays.filter(relay => !steps.some(item => item.relay === relay.role)).map(relay => relay.label);
    if (unused.length) map.append(element('p', 'Leave these relays unwired: ' + unused.join(', ') + '.'));
  }

  const view = byId('guide-step');
  view.replaceChildren();
  if (step) {
    const card = element('div');
    card.className = 'relay-step';
    const head = element('div');
    head.className = 'relay-head';
    const relay = relayFor(step.relay);
    const chip = element('span', relayName(step.relay));
    chip.className = 'relay-chip';
    const title = element('div');
    const label = relay
      ? 'Relay ' + relay.label + (relay.gpio ? ' · ' + relay.gpio : '') + (relay.label !== step.relay ? ' · firmware ' + step.relay : '')
      : 'Relay ' + step.relay + ' · not available on this board';
    title.append(element('strong', label));
    head.append(chip, title);
    card.append(head);
    for (const [index, terminal, target] of [[0, 'COM', step.a], [1, step.contact, step.b]]) {
      const row = element('div');
      row.className = 'wire-row';
      const pin = element('span', terminal);
      pin.className = 'pin';
      const color = step.colors[index];
      const wire = element('div');
      wire.className = 'wire';
      const line = wireSwatch(color || '');
      line.className = 'wire-line';
      wire.append(line, element('span', color || 'Color unspecified'));
      const end = element('span', target);
      end.className = 'terminal';
      row.append(pin, wire, end);
      card.append(row);
    }
    card.append(element('p', step.note));
    view.append(card);
  } else {
    view.append(element('p', 'Review the linked drawing. This model has no qualified wiring procedure for the current presets.'));
  }
  byId('guide-position').textContent = step ? 'Relay ' + (wiring.step + 1) + ' of ' + steps.length : '';
  byId('guide-prev').disabled = wiring.step === 0;
  byId('guide-next').disabled = wiring.step + 1 >= steps.length;
  byId('guide-prev').parentElement.hidden = steps.length < 2;

  const harness = byId('guide-harness');
  harness.replaceChildren();
  if (model.harness.length) {
    harness.append(element('h3', 'Generator-side harness colors'));
    const list = element('ul');
    list.className = 'harness-list';
    for (const item of model.harness) {
      const li = element('li');
      li.append(wireSwatch(item.color), element('span', item.terminal), element('small', item.color));
      list.append(li);
    }
    harness.append(list);
  }
  byId('guide-before').replaceChildren(...data.beforeConnecting.map(paragraph => element('p', paragraph)));
}

// Views: the dashboard, and the wiring guide (#wiring), which never touches the controller.
function route() {
  const wiring = GUIDE_ONLY || location.hash === '#wiring';
  byId('view-dashboard').hidden = wiring;
  byId('view-wiring').hidden = !wiring;
  for (const link of document.querySelectorAll('.views a')) {
    if (link.dataset.view === (wiring ? 'wiring' : 'dashboard')) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = wiring ? 'Wiring guide · ESP Gen Control' : 'ESP Gen Control';
  if (wiring) openWiringGuide();
}
window.addEventListener('hashchange', route);
if (GUIDE_ONLY) {
  document.querySelector('.views').hidden = true;
  byId('connection').hidden = true;
  document.querySelector('.brand p').textContent = 'Wiring guide';
} else {
  connect();
}
route();
