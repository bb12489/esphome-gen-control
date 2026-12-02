// ESPHome serves this module from flash. Device data is always inserted as text.
document.title = 'ESP Gen Control';
document.documentElement.lang = 'en';
if (!document.querySelector('meta[name="viewport"]')) {
  const viewport = document.createElement('meta');
  viewport.name = 'viewport';
  viewport.content = 'width=device-width, initial-scale=1';
  document.head.append(viewport);
}
document.body.innerHTML = `
  <main>
    <header class="masthead">
      <div class="brand"><span class="brand-mark" aria-hidden="true">↯</span><h1>ESP Gen Control</h1></div>
      <span id="connection" role="status">Connecting…</span>
    </header>
    <section class="overview" aria-labelledby="generator-heading">
      <div class="engine">
        <h2 id="generator-heading">Generator status</h2>
        <p id="status" aria-live="polite">Waiting for controller</p>
      </div>
      <div class="controls">
        <h2>Operating controls</h2>
        <div id="operation"></div>
        <p class="empty" id="operation-empty">Waiting for controller controls.</p>
      </div>
      <div id="feedback" role="status" aria-atomic="false"></div>
    </section>
    <section aria-labelledby="readings-heading">
      <h2 id="readings-heading">Live readings</h2><dl id="readings"></dl>
      <p class="empty" id="readings-empty">Waiting for telemetry.</p>
    </section>
    <section aria-labelledby="relay-heading">
      <h2 id="relay-heading">Relay setup</h2>
      <div id="relay"></div>
      <p id="relay-availability" class="empty">Waiting for relay settings.</p>
      <p id="relay-disconnect" class="notice" role="status" hidden></p>
    </section>
    <div class="disclosures">
      <details><summary>Maintenance</summary><div id="maintenance"></div></details>
      <details><summary>Controller settings</summary><div id="settings"></div></details>
    </div>
  </main>`;
const byId = id => document.getElementById(id);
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
  const row = element('div');
  row.className = 'relay-setting';
  row.style.order = isProfile ? 0 : 1;
  const output = element('span', 'Unknown');
  const active = element('p', isProfile ? 'Active profile ' : 'Active duration ');
  active.className = 'active-value';
  active.setAttribute('aria-live', 'polite');
  active.append(output);
  const form = element('form');
  const input = element(isProfile ? 'select' : 'input');
  input.required = true;
  input.setAttribute('aria-label', name);
  if (!isProfile) input.type = 'number';
  else input.append(new Option('Waiting for profiles', ''));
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
          input.replaceChildren(new Option('Choose a profile', ''), ...choices.map(option => new Option(option, option)));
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

function createRow(entity, domain, name, path) {
  if ((domain === 'select' && /^relay profile$/i.test(name)) ||
      (domain === 'number' && /^(relay pulse duration|key switch (crank|preheat) time)$/i.test(name))) {
    return createRelayRow(domain, name, path);
  }
  const maintenance = /oil|filter|plug|carburetor|hour meter/i.test(name);
  const row = document.createElement('div');
  const output = element('span', '—');
  if (domain === 'button' || domain === 'switch') {
    // Direct relay controls bypass the generator sequence. Keep them out of the operator UI.
    if (!/^(Start Generator|Stop Generator|Eco Throttle|Reset .* Reminder|Restart Controller)$/i.test(name)) return;
    const label = /^start generator$/i.test(name) ? 'Start generator' : /^stop generator$/i.test(name) ? 'Stop generator' : name;
    const button = element('button', label);
    const group = maintenance ? 'maintenance' : /^restart/i.test(name) ? 'settings' : 'operation';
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
    if (domain === 'switch') row.className = 'eco-control';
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
    byId(maintenance ? 'maintenance' : 'settings').append(row);
  } else if (['binary_sensor', 'text_sensor', 'sensor'].includes(domain)) {
    if (domain === 'text_sensor' && name.toLowerCase() === 'generator status') return {output: byId('status')};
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
    }
  } else return;
  return {output, switchButton: domain === 'switch' ? row.querySelector('button') : null};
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
  for (const id of ['operation', 'maintenance', 'settings', 'readings', 'relay']) byId(id).replaceChildren();
  byId('relay-availability').textContent = 'Waiting for relay settings.';
  byId('connection').textContent = 'Reconnecting…';
  byId('connection').dataset.online = 'false';
  byId('status').textContent = 'Engine state unknown';
  byId('status').dataset.tone = '';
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
  if (row.output.textContent !== String(entity.state)) row.output.textContent = entity.state;
  if (row.output === byId('status')) {
    row.output.dataset.tone = /^running$/i.test(entity.state) ? 'running'
      : /^(starting|startup delay)/i.test(entity.state) ? 'waiting' : '';
  }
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

connect();
