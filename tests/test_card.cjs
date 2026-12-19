// Node unit tests for the shipped card file (no browser needed).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const elements = new Map();
class FakeElement {
  attachShadow() { this.shadowRoot = { innerHTML: '', querySelector: () => null, querySelectorAll: () => [], addEventListener() {} }; return this.shadowRoot; }
  appendChild() {} addEventListener() {} dispatchEvent(e) { (this.events ||= []).push(e); return true; }
}
const context = vm.createContext({
  HTMLElement: FakeElement, console: { info() {} }, window: {}, document: { createElement: (n) => new (elements.get(n) || FakeElement)() },
  customElements: { get: (n) => elements.get(n), define: (n, c) => elements.set(n, c) },
  CustomEvent: class { constructor(type, o) { this.type = type; Object.assign(this, o); } }, setTimeout, clearTimeout,
});
const source = fs.readFileSync(path.join(__dirname, '../dist/switcher-boiler-control-card.js'), 'utf8');
vm.runInContext(source, context);
const get = (name) => vm.runInContext(name, context);

const hass = {
  states: {
    'switch.boiler': { state: 'off', attributes: {} },
    'sensor.boiler_power': { state: '0', attributes: { device_class: 'power', unit_of_measurement: 'W' } },
    'sensor.boiler_current': { state: '0.0', attributes: { device_class: 'current', unit_of_measurement: 'A' } },
    'sensor.boiler_remaining_time': { state: '00:00:00', attributes: {} },
    'sensor.boiler_auto_shutdown': { state: '03:00:00', attributes: {} },
    'sensor.other_power': { state: '5', attributes: { device_class: 'power' } },
  },
  entities: {
    'switch.boiler': { entity_id: 'switch.boiler', device_id: 'sw', platform: 'switcher_kis' },
    'sensor.boiler_power': { entity_id: 'sensor.boiler_power', device_id: 'sw', platform: 'switcher_kis' },
    'sensor.boiler_current': { entity_id: 'sensor.boiler_current', device_id: 'sw', platform: 'switcher_kis' },
    'sensor.boiler_remaining_time': { entity_id: 'sensor.boiler_remaining_time', device_id: 'sw', platform: 'switcher_kis', translation_key: 'remaining_time' },
    'sensor.boiler_auto_shutdown': { entity_id: 'sensor.boiler_auto_shutdown', device_id: 'sw', platform: 'switcher_kis', translation_key: 'auto_shutdown' },
    'sensor.other_power': { entity_id: 'sensor.other_power', device_id: 'other', platform: 'x' },
  },
};

test('automatic setup finds the Switcher sensors on the same device only', () => {
  assert.deepEqual({ ...get('detectSwitcher')(hass, 'switch.boiler') }, {
    power: 'sensor.boiler_power', current: 'sensor.boiler_current',
    remaining: 'sensor.boiler_remaining_time', auto_shutdown: 'sensor.boiler_auto_shutdown',
  });
  assert.deepEqual({ ...get('detectSwitcher')(hass, 'switch.unknown') }, {});
});

test('manual sensors always win over detected ones', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  card._build = () => { card._built = true; }; card._renderHome = () => {}; card._loadSchedules = () => {};
  card.setConfig({ entity: 'switch.boiler', power: 'sensor.my_power' });
  card.hass = hass;
  assert.equal(card._config.power, 'sensor.my_power');
  assert.equal(card._config.current, 'sensor.boiler_current');
  assert.equal(card._config.auto_shutdown, 'sensor.boiler_auto_shutdown');
});

test('timer limit follows Auto Shutdown and the 150-minute service limit without scripts', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  card._hass = hass;
  card.setConfig({ entity: 'switch.boiler', auto_shutdown: 'sensor.boiler_auto_shutdown' });
  assert.equal(card._limit(), 150);
  card.setConfig({ entity: 'switch.boiler', auto_shutdown: 'sensor.boiler_auto_shutdown', run_script: 'script.run' });
  assert.equal(card._limit(), 180);
  card.setConfig({ entity: 'switch.boiler', max_minutes: 240, run_script: 'script.run' });
  assert.equal(card._limit(), 240);
});

test('Home Assistant 2026.12 Switcher sensors: shutdown time and auto-off are found first and read', () => {
  const h = JSON.parse(JSON.stringify(hass));
  h.states['sensor.boiler_shutdown_time'] = { state: new Date(Date.now() + 45 * 60000).toISOString(), attributes: { device_class: 'timestamp' } };
  h.states['sensor.boiler_auto_off'] = { state: '120.0', attributes: { device_class: 'duration', unit_of_measurement: 'min' } };
  h.entities['sensor.boiler_shutdown_time'] = { entity_id: 'sensor.boiler_shutdown_time', device_id: 'sw', platform: 'switcher_kis', translation_key: 'shutdown_time' };
  h.entities['sensor.boiler_auto_off'] = { entity_id: 'sensor.boiler_auto_off', device_id: 'sw', platform: 'switcher_kis', translation_key: 'auto_off' };
  const found = get('detectSwitcher')(h, 'switch.boiler');
  assert.equal(found.remaining, 'sensor.boiler_shutdown_time');
  assert.equal(found.auto_shutdown, 'sensor.boiler_auto_off');
  const left = get('leftSeconds')(h.states['sensor.boiler_shutdown_time']);
  assert.ok(left > 44 * 60 && left <= 45 * 60, `left ${left}`);
  assert.equal(get('leftSeconds')({ state: 'unknown', attributes: { device_class: 'timestamp' } }), undefined);
  assert.equal(get('durationSeconds')(h.states['sensor.boiler_auto_off']), 7200);
  assert.equal(get('durationSeconds')({ state: '01:30:00', attributes: {} }), 5400);
  const card = new (elements.get('switcher-boiler-control-card'))();
  card._hass = h;
  card.setConfig({ entity: 'switch.boiler', auto_shutdown: 'sensor.boiler_auto_off', run_script: 'script.run' });
  assert.equal(card._limit(), 120);
});

test('schedule slot length crosses midnight', () => {
  const minutes = get('slotMinutes');
  assert.equal(minutes('06:00', '06:45'), 45);
  assert.equal(minutes('23:30', '00:15'), 45);
});

test('schedule time validation uses 24-hour wall times', () => {
  for (const valid of ['00:00', '07:05', '23:59']) assert.equal(get('validWallTime')(valid), true);
  for (const invalid of ['24:00', '12:60', '1:00', '06:00 PM', '']) assert.equal(get('validWallTime')(invalid), false);
});

test('no selected days makes one run at the next local start', () => {
  const payload = get('schedulePayload');
  const now = new Date('2026-12-15T18:30:00Z');
  const config = { entity: 'switch.boiler', schedule_tag: 'boiler' };
  const edit = { start: '21:00', stop: '21:45', days: new Set() };
  const p = JSON.parse(JSON.stringify(payload(edit, config, now, 'Asia/Jerusalem')));
  assert.equal(p.repeat_type, 'single');
  assert.equal(p.start_date, '2026-12-15');
  assert.deepEqual(p.weekdays, ['daily']);
  assert.equal(p.timeslots[0].start, '21:00:00');
  assert.equal(p.timeslots[0].actions[0].service_data.timer_minutes, 45);
  assert.equal(payload({ ...edit, start: '20:00' }, config, now, 'Asia/Jerusalem').start_date, '2026-12-16');
  assert.equal(payload({ ...edit, start: '23:59', stop: '00:30' }, config, new Date('2026-12-15T21:58:00Z'), 'Asia/Jerusalem').start_date, '2026-12-15');
  assert.equal(payload({ ...edit, start: '00:00', stop: '00:30' }, config, new Date('2026-12-15T22:01:00Z'), 'Asia/Jerusalem').start_date, '2026-12-17');
  assert.equal(payload({ ...edit, start: '25:00' }, config, now, 'Asia/Jerusalem'), undefined);
});

test('native schedules reject impossible durations instead of silently truncating them', () => {
  const payload = get('schedulePayload');
  const edit = { start: '22:00', stop: '00:30', days: new Set() };
  const cfg = { entity: 'switch.boiler', schedule_tag: 'boiler' };
  assert.equal(payload(edit, cfg).timeslots[0].actions[0].service_data.timer_minutes, 150);
  assert.equal(payload({ ...edit, stop: '00:31' }, cfg), undefined);
  assert.equal(payload({ ...edit, stop: '22:00' }, cfg), undefined);
  const action = { service: 'script.turn_on', service_data: { entity_id: 'script.custom_schedule' } };
  assert.deepEqual(JSON.parse(JSON.stringify(payload({ ...edit, stop: '01:00' }, { ...cfg, schedule_action: action }).timeslots[0].actions[0])), action);
});
test('native manual run and off use device services without scripts', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  card.setConfig({ entity: 'switch.boiler' });
  const calls = [];
  card._call = (...args) => calls.push(args);
  card._s = () => ({ state: 'on' });
  card._run(35);
  card._power();
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ['switcher_kis', 'turn_on_with_timer', { entity_id: 'switch.boiler', timer_minutes: 35 }],
    ['switch', 'turn_off', { entity_id: 'switch.boiler' }]
  ]);
});
test('selected days repeat and editing preserves schedule tags and dates', () => {
  const payload = get('schedulePayload');
  const config = { entity: 'switch.boiler', schedule_tag: 'boiler' };
  const edit = { start: '23:30', stop: '00:15', days: new Set(['sun', 'mon']),
    item: { repeat_type: 'repeat', start_date: '2026-12-20', end_date: '2027-01-20', tags: ['other', 'boiler'], name: 'Night' } };
  const p = JSON.parse(JSON.stringify(payload(edit, config, new Date(), 'Asia/Jerusalem')));
  assert.equal(p.repeat_type, 'repeat');
  assert.deepEqual(p.weekdays, ['mon', 'sun']);
  assert.deepEqual(p.tags, ['other', 'boiler']);
  assert.equal(p.start_date, '2026-12-20');
  assert.equal(p.end_date, '2027-01-20');
  assert.equal(p.timeslots[0].actions[0].service_data.timer_minutes, 45);
});

test('schedule times use a 24-hour wheel and new schedules start with every day unselected', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  const page = {};
  card._root = { querySelector: () => page };
  card._schedules = [];
  card._renderSchedules();
  page.onclick({ target: { closest: (selector) => selector === '[data-add]' ? {} : null } });
  assert.equal(card._editing.days.size, 0);
  assert.equal((page.innerHTML.match(/class="time-control time-field"/g) || []).length, 2);
  assert.equal((page.innerHTML.match(/aria-pressed="false"/g) || []).length, 7);
  assert.doesNotMatch(page.innerHTML, /type="time"|AM|PM|<select/);
  assert.doesNotMatch(page.innerHTML, /time-wheel/);
  // Tapping Start opens the wheel: hours 00-23 and minutes 00-59, the current value selected.
  card._editing.start = '18:05';
  const open = (field) => page.onclick({ target: { closest: (sel) => sel === '[data-time]' ? { dataset: { time: field } } : null } });
  open('start');
  assert.equal(card._editing.wheel, 'start');
  assert.match(page.innerHTML, /data-time="start" aria-expanded="true"/);
  // The wheel opens beneath the active field and includes Done.
  assert.match(page.innerHTML, /class="wheel-pop wheel-start"/);
  assert.match(page.innerHTML, /<span class="wheel-unit">hours<\/span>[^]*<span class="wheel-unit">min<\/span>/);
  assert.doesNotMatch(page.innerHTML, /wheel-backdrop/); assert.match(page.innerHTML, /class="wheel-done"/);
  // A tap outside the dropdown closes it.
  page.onclick({ target: { closest: () => null } });
  assert.equal(card._editing.wheel, undefined);
  open('start');
  const hours = page.innerHTML.split('data-part="hour"')[1].split('data-part="minute"')[0];
  const minutes = page.innerHTML.split('data-part="minute"')[1];
  assert.equal((hours.match(/class="wheel-item/g) || []).length, 24);
  assert.equal((minutes.match(/class="wheel-item/g) || []).length, 60);
  assert.match(hours, /class="wheel-item on"[^>]*data-wheel-value="18"/);
  assert.match(minutes, /class="wheel-item on"[^>]*data-wheel-value="05"/);
  assert.match(hours, /data-wheel-value="00"/);
  assert.match(hours, /data-wheel-value="23"/);
  open('start');
  assert.equal(card._editing.wheel, undefined);
  assert.doesNotMatch(page.innerHTML, /time-wheel/);
});

test('the wheel reads the value under the band and keeps the other part', () => {
  const items = Array.from({ length: 24 }, (_, i) => ({ dataset: { wheelValue: String(i).padStart(2, '0') }, classList: { on: false, toggle(_, v) { this.on = v; } }, setAttribute() {} }));
  const col = { scrollTop: 21 * 36 + 10, querySelectorAll: () => items };
  assert.equal(get('wheelValue')(col), '21');
  assert.equal(items[21].classList.on, true);
  col.scrollTop = 99999;
  assert.equal(get('wheelValue')(col), '23');
  assert.equal(get('setTimePart')('06:30', 'hour', '21'), '21:30');
  assert.equal(get('setTimePart')('06:30', 'minute', '45'), '06:45');
  assert.deepEqual(Array.from(get('hhmm')('23:59')), [23, 59]);
});

test('stub config prefers a switcher_kis switch and the card registers itself', () => {
  assert.equal(elements.get('switcher-boiler-control-card').getStubConfig(hass).entity, 'switch.boiler');
  assert.ok(elements.get('switcher-boiler-control-card-editor'));
  assert.equal(context.window.customCards[0].type, 'switcher-boiler-control-card');
});

test('entity is required', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  assert.throws(() => card.setConfig({}), /entity is required/);
});

test('editor drops cleared fields and reports the new config', () => {
  const editor = new (elements.get('switcher-boiler-control-card-editor'))();
  editor._render = () => {};
  editor.setConfig({ entity: 'switch.boiler', power: 'sensor.boiler_power' });
  editor._config = { entity: 'switch.boiler', power: 'sensor.boiler_power' };
  assert.equal(typeof get('SB_SCHEMA').length, 'number');
  const names = JSON.stringify(get('SB_SCHEMA'));
  for (const key of ['entity', 'temperature', 'current', 'power', 'remaining', 'auto_shutdown', 'max_temperature', 'energy', 'price_per_kwh', 'timer', 'run_script', 'off_script', 'max_minutes']) {
    assert.match(names, new RegExp(`"name":"${key}"`), key);
  }
});

test('only overflowing sections scroll; the home page never does and costs stay compact', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../dist/switcher-boiler-control-card.js'), 'utf8');
  assert.match(src, /\.page \{[^}]*overflow: hidden;/);
  assert.match(src, /\.sub-body \{[^}]*overflow-y: auto;/);
  assert.match(src, /\.costs \.bars \{ height: 104px;/);
});

test('optional logo must be a local URL', () => {
  const Card = elements.get('switcher-boiler-control-card');
  const card = new Card();
  card.setConfig({ entity: 'switch.boiler', logo: '/local/mesika/switcher-logo.webp' });
  assert.throws(() => card.setConfig({ entity: 'switch.boiler', logo: 'https://example.com/logo.png' }));
});

test('brand logo comes with the card, chosen by the manufacturer; none hides it', () => {
  const Card = elements.get('switcher-boiler-control-card');
  const card = new Card();
  card.setConfig({ entity: 'switch.boiler' });
  card._hass = { states: {}, entities: { 'switch.boiler': { device_id: 'd1' } }, devices: { d1: { manufacturer: 'Switcher' } } };
  assert.match(card._logo(), /^data:image\/webp;base64,/);
  card._hass.devices.d1.manufacturer = 'Other'; assert.equal(card._logo(), '');
  card.setConfig({ entity: 'switch.boiler', logo: 'none' }); card._hass.devices.d1.manufacturer = 'Switcher'; assert.equal(card._logo(), '');
});

test('Max Temperature choices come from the entity min/max/step and keep the current value', () => {
  const options = get('numberOptions');
  assert.deepEqual([...options({ min: 40, max: 45, step: 1 }, 42)], [40, 41, 42, 43, 44, 45]);
  assert.deepEqual([...options({ min: 40, max: 42, step: 1 }, 41.5)], [40, 41, 41.5, 42]);
  assert.deepEqual([...options({ min: 30, max: 75, step: 0.5 })].length, 91);
  assert.equal(options({ min: 0, max: 1000, step: 1 }).length, 200);
  assert.deepEqual([...options({}, 50)], [50]);
});

test('the info row fits however many boxes are shown', () => {
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../dist/switcher-boiler-control-card.js'), 'utf8');
  assert.match(src, /\.info \{[^}]*grid-auto-flow: column;/);
  assert.match(src, /<label class="limit" hidden>/);
});

test('price per kWh: the helper entity first, then the fixed price, then cost / energy', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  const states = { 'input_number.price': { state: '0.6352' }, 'sensor.cost': { state: '6' }, 'sensor.energy': { state: '10' } };
  card._hass = { states };
  card._config = { price_entity: 'input_number.price', price_per_kwh: 0.5, cost: 'sensor.cost', energy: 'sensor.energy' };
  assert.equal(card._price(), 0.6352);
  states['input_number.price'].state = 'unavailable';
  assert.equal(card._price(), 0.5);
  delete card._config.price_per_kwh;
  assert.equal(card._price(), 0.6);
});

test('everything you can tap uses the shared hover (glow and light fill), like the other cards', () => {
  const css = get('STYLE');
  // Labels and boxes that are not buttons take the same hover value as the buttons.
  for (const sel of ['.shutdown:hover', '.limit:hover', '.use:hover', '.sched:hover', '.price.link:hover']) assert.ok(css.includes(sel), sel);
  assert.match(css, /\.price\.link:hover \{ box-shadow: var\(--card-hover\); \}/);
  // No card-only tab hover: the tabs use the shared one.
  assert.doesNotMatch(css, /\.nav button:hover/);
  assert.doesNotMatch(css, /\.subtabs button:hover/);
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'dist', 'switcher-boiler-control-card.js'), 'utf8');
  assert.match(src, /--card-hover: var\(--card-glow\), inset 0 0 0 999px/);
  assert.match(src, /:focus-visible \{ outline: 2px solid var\(--primary-color\); outline-offset: 2px; \}/);
});

test('info boxes size their text from their own width, so labels stay inside the box', () => {
  const css = get('STYLE');
  assert.match(css, /\.info > \* \{ container-type: inline-size; min-width: 0; overflow: hidden; \}/);
  assert.match(css, /\.info \.muted \{ font-size: clamp\(8px, [\d.]+cqi, 12px\)/);
});

test('cost setup uses the sensors that exist and creates only the missing ones', async () => {
  const ensure = get('ensureCostSensors'), plan = get('planCostSensors');
  const calls = [];
  let n = 0;
  const reg = [];
  const fake = {
    config: { currency: 'ILS' }, user: { is_admin: true },
    devices: { sw: { name: 'Switcher Touch' } },
    states: { ...hass.states },
    entities: { ...hass.entities },
    callApi: async (method, url, body) => {
      calls.push([method, url, body]);
      if (url === 'config/config_entries/flow') return { flow_id: `f${++n}`, type: 'form' };
      if (body?.next_step_id) return { flow_id: url.split('/').pop(), type: 'form' };
      const entry = `e-${body.name}`;
      reg.push({ config_entry_id: entry, entity_id: `sensor.${body.name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}` });
      return { type: 'create_entry', result: { entry_id: entry } };
    },
    callWS: async (msg) => {
      calls.push([msg.type, msg]);
      if (msg.type === 'config/entity_registry/list') return reg;
      if (msg.type === 'input_number/create') { fake.states['input_number.electricity_price'] = { state: '0', attributes: {} }; return { id: 'electricity_price' }; }
      return {};
    },
    callService: async (...a) => { calls.push(['service', ...a]); },
  };
  // Nothing there yet: energy from the power sensor, then monthly, price helper and cost are all created.
  const r = await ensure(fake, { entity: 'switch.boiler', power: 'sensor.boiler_power', price_per_kwh: 0.5895 });
  assert.deepEqual({ ...r.config }, {
    energy_total: 'sensor.switcher_touch_energy', energy: 'sensor.switcher_touch_energy_monthly',
    price_entity: 'input_number.electricity_price', cost: 'sensor.switcher_touch_cost_monthly',
  });
  const tpl = calls.find((c) => c[2]?.name === 'Switcher Touch - Cost Monthly')[2];
  assert.equal(tpl.unit_of_measurement, '₪');
  assert.equal(tpl.device_id, 'sw');
  assert.match(tpl.state, /states\('sensor\.switcher_touch_energy_monthly'\).*states\('input_number\.electricity_price'\)/);
  assert.ok(calls.some((c) => c[0] === 'service' && c[3].value === 0.5895));
  // Everything already there: nothing is created.
  fake.states['sensor.boiler_cost'] = { state: '2.5', attributes: { unit_of_measurement: '₪' } };
  fake.entities['sensor.boiler_cost'] = { entity_id: 'sensor.boiler_cost', device_id: 'sw' };
  fake.states['input_number.electricity_price'] = { state: '0.5895', attributes: { unit_of_measurement: '₪/kWh' } };
  fake.states['sensor.e'] = { state: '1', attributes: { unit_of_measurement: 'kWh' } };
  fake.states['sensor.m'] = { state: '1', attributes: { unit_of_measurement: 'kWh' } };
  const p = plan(fake, { entity: 'switch.boiler', energy_total: 'sensor.e', energy: 'sensor.m' });
  assert.deepEqual(JSON.parse(JSON.stringify(p)), {
    energy_total: { use: 'sensor.e' }, energy: { use: 'sensor.m' },
    price_entity: { use: 'input_number.electricity_price', found: true }, cost: { use: 'sensor.boiler_cost', found: true },
  });
  calls.length = 0;
  await ensure(fake, { entity: 'switch.boiler', energy_total: 'sensor.e', energy: 'sensor.m' });
  assert.ok(!calls.some((c) => c[0] === 'POST' || c[0] === 'input_number/create'));
});

test('editor offers the cost option and the entities it fills', () => {
  const schema = JSON.stringify(get('SB_SCHEMA'));
  for (const k of ['"costs"', '"price_entity"', '"cost"']) assert.ok(schema.includes(k), k);
});

test('the once-a-second tick redraws only while the boiler is on, and only what changed', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  let draws = 0;
  card._renderHome = () => { draws++; };
  card._config = { entity: 'switch.boiler' };
  card._hass = hass;
  const ticks = [];
  const realSet = context.setInterval;
  context.setInterval = (fn) => { ticks.push(fn); return 1; };
  context.document.hidden = false;
  context.requestAnimationFrame = () => 0;
  card.connectedCallback();
  context.setInterval = realSet;
  ticks[0]();
  assert.equal(draws, 0, 'off: nothing moves, nothing is drawn');
  card._hass = { ...hass, states: { ...hass.states, 'switch.boiler': { state: 'on', attributes: {} } } };
  ticks[0]();
  assert.equal(draws, 1, 'on: the countdown is drawn');
  const setText = get('setText');
  const el = { _t: 'a', get textContent() { return this._t; }, set textContent(v) { this.writes = (this.writes || 0) + 1; this._t = v; } };
  setText(el, 'a'); setText(el, 'b');
  assert.equal(el.writes, 1, 'an unchanged text is not written');
});

test('control setup: scripts and automation follow the chosen boiler and sensors', () => {
  const build = get('buildBoilerControl');
  const ids = { entity: 'switch.my_heater', timer: 'timer.my_heater_timer', reason: 'input_text.my_heater_reason', temperature: 'sensor.water', max_temperature: 'input_number.max', auto_shutdown: 'sensor.auto' };
  const r = build(ids, 'Heater', { notify: ['notify.phone', 'notify.mobile_app_b'], tag: 'heater', scheduledId: 'my_heater_scheduled_run_card' }, (t) => t === 'notify.phone');
  const json = JSON.stringify(r);
  assert.ok(!/boiler_switcher|thr316/.test(json), 'nothing of another boiler');
  assert.deepEqual([...r.run.sequence.map((s) => s.action)], ['input_text.set_value', 'timer.start', 'switch.turn_on']);
  assert.equal(r.run.sequence[2].target.entity_id, 'switch.my_heater');
  assert.deepEqual([...r.off.sequence.map((s) => s.action)], ['input_text.set_value', 'timer.cancel', 'switch.turn_off']);
  assert.match(r.scheduled.sequence[0].variables.stop, /'heater' in tags/);
  assert.equal(r.scheduleAction.service_data.entity_id, 'script.my_heater_scheduled_run_card');
  assert.deepEqual([...r.automation.triggers.map((t) => t.id)], ['on', 'off', 'timer_done', 'too_hot', 'sensor_lost', 'runtime_limit', 'failed_on', 'failed_off']);
  assert.equal(r.automation.alias, 'Heater - Control & Safety');
  assert.match(json, /notify\.send_message.*notify\.phone/);
  assert.match(json, /"action":"notify\.mobile_app_b"/);
  // Messages: a sentence, then the details on one line.
  const msgs = [...json.matchAll(/"message":"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`));
  assert.ok(msgs.length > 5 && msgs.every((m) => m.split('\n').length <= 2));
  // No temperature sensor: no safety trigger; no targets: no messages.
  const r2 = build({ ...ids, temperature: undefined, max_temperature: undefined }, 'Heater', {});
  assert.deepEqual([...r2.automation.triggers.map((t) => t.id)], ['on', 'off', 'timer_done', 'runtime_limit', 'failed_on', 'failed_off']);
  assert.ok(!JSON.stringify(r2).includes('notify'));
});

test('control setup adds nothing next to an automation that already runs the timer', async () => {
  const ensure = get('ensureBoilerControl');
  const posted = [];
  const fake = {
    user: { is_admin: true }, devices: {}, entities: {},
    states: { 'switch.b': { state: 'off', attributes: {} }, 'timer.b': { state: 'idle', attributes: {} }, 'script.run': { state: 'off', attributes: {} }, 'script.off': { state: 'off', attributes: {} },
      'automation.mine': { state: 'on', attributes: { id: '1', friendly_name: 'Boiler - Control & Safety' } } },
    callWS: async (m) => (m.type === 'search/related' ? { automation: ['automation.mine'] } : {}),
    callApi: async (method, url, body) => { if (method === 'POST') posted.push(url); if (url === 'config/automation/config/1') return { description: 'my own' }; throw new Error('not found'); },
  };
  const r = await ensure(fake, { entity: 'switch.b', timer: 'timer.b', run_script: 'script.run', off_script: 'script.off' });
  assert.deepEqual({ ...r.config }, {});
  assert.equal(posted.length, 0);
  assert.match(r.log[0], /Already set up: Boiler - Control & Safety/);
});

test('control setup on a new boiler creates the timer, helpers, scripts and automation and links them', async () => {
  const ensure = get('ensureBoilerControl');
  const posted = {};
  const fake = {
    user: { is_admin: true }, devices: { d: { name: 'Heater' } }, entities: { 'switch.h': { entity_id: 'switch.h', device_id: 'd' } },
    states: { 'switch.h': { state: 'off', attributes: {} }, 'sensor.t': { state: '30', attributes: {} } },
    callWS: async (m) => {
      const id = { 'timer/create': 'heater_timer', 'input_text/create': 'heater_reason', 'input_number/create': 'heater_max_temperature' }[m.type];
      if (id) { fake.states[`${m.type.split('/')[0]}.${id}`] = { state: '', attributes: { friendly_name: m.name } }; return { id }; }
      return {};
    },
    callApi: async (method, url, body) => {
      if (method === 'GET') throw new Error('not found');
      posted[url] = body;
      const [, kind, , id] = url.split('/');
      fake.states[`${kind}.${id}`] = { state: 'off', attributes: { id } };
      return {};
    },
  };
  const r = await ensure(fake, { entity: 'switch.h', temperature: 'sensor.t', control: { notify: ['notify.p'] } });
  assert.deepEqual(JSON.parse(JSON.stringify({ ...r.config, schedule_action: undefined })), {
    timer: 'timer.heater_timer', max_temperature: 'input_number.heater_max_temperature',
    run_script: 'script.h_run_timer_card', off_script: 'script.h_off_card',
    control: { notify: ['notify.p'] },
  });
  assert.equal(r.config.schedule_action.service_data.entity_id, 'script.h_scheduled_run_card');
  assert.deepEqual(Object.keys(posted).sort(), ['config/automation/config/switcher_boiler_card_h', 'config/script/config/h_off_card', 'config/script/config/h_run_timer_card', 'config/script/config/h_scheduled_run_card']);
  assert.equal(posted['config/automation/config/switcher_boiler_card_h'].alias, 'Heater - Control & Safety');
});

test('setup also uses the sensors the card finds on the Switcher device by itself', async () => {
  const ensure = get('ensureBoilerControl');
  const posted = {};
  const fake = {
    user: { is_admin: true }, devices: { d: { name: 'Heater' } },
    entities: { 'switch.h': { entity_id: 'switch.h', device_id: 'd' }, 'sensor.h_auto_off': { entity_id: 'sensor.h_auto_off', device_id: 'd', translation_key: 'auto_off' }, 'sensor.h_power': { entity_id: 'sensor.h_power', device_id: 'd' } },
    states: { 'switch.h': { state: 'off', attributes: {} }, 'sensor.h_auto_off': { state: '120', attributes: {} }, 'sensor.h_power': { state: '0', attributes: { device_class: 'power' } } },
    callWS: async (m) => {
      const id = { 'timer/create': 'heater_timer', 'input_text/create': 'heater_reason' }[m.type];
      if (id) { fake.states[`${m.type.split('/')[0]}.${id}`] = { state: '', attributes: { friendly_name: m.name } }; return { id }; }
      return {};
    },
    callApi: async (method, url, body) => { if (method === 'GET') throw new Error('not found'); posted[url] = body; const [, kind, , id] = url.split('/'); fake.states[`${kind}.${id}`] = { state: 'off', attributes: { id } }; return {}; },
  };
  await ensure(fake, { entity: 'switch.h', control: { notify: ['notify.p'] } });
  assert.match(JSON.stringify(posted['config/automation/config/switcher_boiler_card_h']), /sensor\.h_auto_off/);
  // The cost setup sees the detected power sensor too.
  const plan = get('planCostSensors');
  const cfg = { ...get('detectSwitcher')(fake, 'switch.h'), entity: 'switch.h' };
  assert.equal(cfg.power, 'sensor.h_power');
  assert.deepEqual({ ...plan(fake, cfg).energy_total }, { create: 'integration' });
});

test('messages are titled with the boiler name', () => {
  const r = get('buildBoilerControl')({ entity: 'switch.h', timer: 'timer.t', reason: 'input_text.r' }, 'Switcher Touch', { notify: ['notify.p'] });
  const titles = new Set([...JSON.stringify(r).matchAll(/"title":"([^"]*)"/g)].map((m) => m[1]));
  assert.deepEqual([...titles], ['🚿 Switcher Touch']);
});

test('scripts follow the device: a Switcher uses its own timer up to 150 minutes, other switches turn on plainly', () => {
  const build = get('buildBoilerControl');
  const ids = { entity: 'switch.h', timer: 'timer.t', reason: 'input_text.r' };
  const sw = build({ ...ids, switcher: true }, 'Boiler', {});
  const run = JSON.stringify(sw.run), sched = JSON.stringify(sw.scheduled);
  assert.match(run, /switcher_kis\.turn_on_with_timer/);
  assert.match(run, /<= 150/);
  assert.match(run, /"default":\[\{"action":"switch\.turn_on"/);
  assert.match(sched, /switcher_kis\.turn_on_with_timer/);
  const plain = build(ids, 'Boiler', {});
  assert.ok(!JSON.stringify(plain).includes('switcher_kis'));
  assert.match(JSON.stringify(plain.run), /"action":"switch\.turn_on"/);
  // A run the device ends a moment before the HA timer still counts as the timer's end.
  assert.match(JSON.stringify(sw.automation), /<= 90 %\}/);
});

test('safety: sensor lost, backup runtime limit and failed on/off follow the chosen boiler', () => {
  const build = get('buildBoilerControl');
  const ids = { entity: 'switch.h', timer: 'timer.t', reason: 'input_text.r', temperature: 'sensor.w', max_temperature: 'input_number.m', auto_shutdown: 'sensor.auto' };
  const r = build(ids, 'Heater', { notify: ['notify.p'] }, () => true);
  const trig = Object.fromEntries(r.automation.triggers.map((t) => [t.id, t]));
  assert.equal(trig.sensor_lost.entity_id, 'sensor.w');
  assert.deepEqual([...trig.sensor_lost.to], ['unavailable', 'unknown']);
  // The device's own auto-off stays the limit; the backup waits 10 minutes past it, or 3 hours without one.
  assert.match(trig.runtime_limit.for.minutes, /states\('sensor\.auto'\) \| int\(0\) \+ 10/);
  assert.equal(build({ ...ids, auto_shutdown: undefined }, 'Heater', {}).automation.triggers.find((t) => t.id === 'runtime_limit').for.minutes, '180');
  assert.match(trig.failed_on.value_template, /is_state\('switch\.h', 'off'\) and is_state\('timer\.t', 'active'\)/);
  assert.match(trig.failed_off.value_template, /states\('input_text\.r'\) in \['timer_end'/);
  const branches = r.automation.actions[0].choose;
  const by = (id) => branches.find((b) => b.conditions[0].id === id);
  // Sensor lost: stops the run; backup limit only for runs without a timer.
  assert.deepEqual([...by('sensor_lost').sequence.map((s) => s.action || (s.if ? 'if' : ''))], ['input_text.set_value', 'if', 'switch.turn_off']);
  assert.ok(by('runtime_limit').conditions.some((c) => c.entity_id === 'timer.t' && c.state === 'idle'));
  // Failed off: tries again, then warns only if it is still on.
  const off = by('failed_off').sequence;
  assert.equal(off[0].action, 'switch.turn_off');
  assert.equal(off[2].then[0].action, 'notify.send_message');
  const json = JSON.stringify(r);
  assert.match(json, /Heater did not turn on\./);
  assert.match(json, /Heater turned off: its temperature sensor stopped reporting\./);
  assert.match(json, /Heater turned off: it ran past its runtime limit\./);
  // No temperature sensor: no sensor-lost safety.
  const r2 = build({ ...ids, temperature: undefined, max_temperature: undefined }, 'Heater', { notify: ['notify.p'] });
  assert.ok(!r2.automation.triggers.some((t) => t.id === 'sensor_lost'));
  assert.ok(!JSON.stringify(r2).includes('sensor stopped reporting'));
});

test('letting go of the knob on a new time starts the boiler; a tap without turning does nothing', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  const on = {};
  const knob = { addEventListener: (type, fn) => { on[type] = fn; }, setPointerCapture() {} };
  const dial = { getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 200 }) };
  card._root = { querySelector: (sel) => (sel === '.dial' ? dial : sel === '.knob' ? knob : null) };
  card._config = { entity: 'switch.boiler', dial_max: 60 };
  card._hass = hass;
  card._renderHome = () => {};
  const runs = [];
  card._run = (minutes) => runs.push(minutes);
  card._selected = 0;
  card._dial();
  const at = (x, y) => ({ clientX: x, clientY: y, pointerId: 1, preventDefault() {} });
  // A tap on the knob at 12 o'clock: no change, nothing starts.
  on.pointerdown(at(100, 0)); on.pointerup();
  assert.deepEqual(runs, []);
  // Turn a quarter (15 minutes) and let go: the boiler starts for 15 minutes, though it was off.
  on.pointerdown(at(100, 0)); on.pointermove(at(200, 100)); on.pointerup();
  assert.equal(hass.states['switch.boiler'].state, 'off');
  assert.deepEqual(runs, [15]);
  // Back to zero and let go: nothing starts.
  on.pointerdown(at(200, 100)); on.pointermove(at(100, 0)); on.pointerup();
  assert.deepEqual(runs, [15]);
});

test('heating source chip: Solar while the solar valve is open, Electric while the boiler is on, hidden otherwise', () => {
  const src = get('solarState');
  const st = (valve) => ({ states: { 'light.solar': { state: valve, attributes: {} } } });
  const cfg = { solar_valve: 'light.solar' };
  assert.equal(src(st('on'), { entity: 'switch.boiler' }, true), undefined);
  assert.equal(src(st('on'), cfg, false).text, 'Solar');
  assert.equal(src(st('on'), cfg, true).text, 'Solar');
  assert.equal(src(st('off'), cfg, true).text, 'Electric');
  assert.equal(src(st('off'), cfg, false), undefined);
  assert.equal(src(st('unavailable'), cfg, false), undefined);
  assert.equal(src({ states: { 'valve.solar': { state: 'open', attributes: {} } } }, { solar_valve: 'valve.solar' }, false).kind, 'solar');
});

test('the solar collector valve is run by the same automation', () => {
  const build = get('buildBoilerControl');
  const ids = { entity: 'switch.b', timer: 'timer.b', reason: 'input_text.b', temperature: 'sensor.t', max_temperature: 'input_number.m',
    solar_valve: 'valve.s', weather: 'weather.home', solar_peak: 'input_number.peak', solar_drop: 'input_datetime.drop' };
  const a = build(ids, 'Boiler', { notify: ['notify.p'] }).automation;
  assert.equal(a.alias, 'Boiler - Control & Safety & Solar');
  const t = JSON.stringify(a);
  for (const x of ['valve.open_valve', 'valve.close_valve', 'input_number.peak', 'input_datetime.drop', 'weather.home', 'solar_temp', 'solar_check']) assert.ok(t.includes(x), x);
  const on = a.actions[0].choose.find((c) => c.conditions[0].id === 'on');
  assert.ok(JSON.stringify(on.sequence[0]).includes('valve.close_valve'));
  // The temperature triggers fire only while the valve is open, not on every reading.
  assert.ok(!a.triggers.some((tr) => tr.trigger === 'state' && tr.entity_id === 'sensor.t' && tr.id === 'solar_temp'));
  // A switch valve without a temperature sensor: no peak helpers, turn_on / turn_off.
  const b = build({ ...ids, solar_valve: 'switch.s', temperature: undefined, solar_peak: undefined, solar_drop: undefined, weather: undefined }, 'Boiler', {}).automation;
  const u = JSON.stringify(b);
  assert.ok(u.includes('homeassistant.turn_on') && !u.includes('solar_temp') && !u.includes('weather.'));
  // A binary_sensor only shows in the card.
  assert.equal(build({ ...ids, solar_valve: 'binary_sensor.s' }, 'Boiler', {}).automation.alias, 'Boiler - Control & Safety');
});

test('schedule time columns constrain native inputs to their own cells', () => {
  const styles = get('STYLE');
  assert.match(styles, /\.times \{[^}]*gap: 12px/);
  assert.match(styles, /\.times label \{[^}]*min-width: 0/);
  assert.match(styles, /\.times label \{[^}]*margin-inline: 8px/);
  assert.match(styles, /\.time-control \{[^}]*overflow: hidden/);
});


test('option attributes and units are HTML escaped', () => {
  assert.ok(source.includes('value="${esc(option)}"'));
  assert.ok(source.includes('${option} ${esc(unit)}</option>'));
  assert.equal(get('esc')('"><img src=x>'), '&quot;&gt;&lt;img src=x&gt;');
});

test('existing catalog card and editor are not overwritten or patched', () => {
  class OtherCard extends FakeElement {}
  class OtherEditor extends FakeElement {}
  const oldCard = new Map([['switcher-boiler-card', OtherCard], ['switcher-boiler-card-editor', OtherEditor]]);
  const ctx = vm.createContext({ HTMLElement: FakeElement, console: {info() {}}, window: {}, document: {}, customElements: { get: n => oldCard.get(n), define: (n,c) => oldCard.set(n,c) }, setTimeout, clearTimeout });
  vm.runInContext(source, ctx);
  assert.equal(oldCard.get('switcher-boiler-card'), OtherCard);
  assert.equal(oldCard.get('switcher-boiler-card-editor'), OtherEditor);
  assert.equal(Object.hasOwn(OtherCard.prototype, 'hass'), false);
  assert.ok(oldCard.has('switcher-boiler-control-card'));
  assert.ok(oldCard.has('switcher-boiler-control-card-editor'));
});


test('command helper routes every action to the automation and permits long timers', () => {
  const card = new (elements.get('switcher-boiler-control-card'))();
  card._hass = hass;
  card.setConfig({ entity: 'switch.boiler', command_entity: 'input_text.boiler_command', max_minutes: 1440 });
  const calls = [];
  card._call = (...args) => calls.push(args);
  card._s = () => ({state:'off'});
  card._selected = 0;
  card._power();
  card._run(240);
  card._run(0);
  card._run(1441);
  card._run(1.5);
  card._s = () => ({state:'on'});
  card._power();
  assert.equal(card._limit(),1440);
  assert.deepEqual(JSON.parse(JSON.stringify(calls)), [
    ['input_text','set_value',{entity_id:'input_text.boiler_command',value:'on'}],
    ['input_text','set_value',{entity_id:'input_text.boiler_command',value:'timer:240'}],
    ['input_text','set_value',{entity_id:'input_text.boiler_command',value:'off'}],
  ]);
  assert.throws(() => card.setConfig({entity:'switch.boiler',command_entity:'switch.invalid'}));
});
test('command schedules carry exact wall-clock slot and preserve repeating/one-time semantics', () => {
  const p = get('schedulePayload')({start:'22:00',stop:'02:30',days:new Set(['sun'])},
    {entity:'switch.boiler',command_entity:'input_text.boiler_command',schedule_tag:'boiler'});
  assert.deepEqual(JSON.parse(JSON.stringify(p.timeslots[0].actions)), [{
    service:'input_text.set_value',service_data:{entity_id:'input_text.boiler_command',value:'schedule:22:00-02:30'}
  }]);
  assert.equal(p.repeat_type,'repeat');
  assert.equal(get('schedulePayload')({start:'22:00',stop:'22:00',days:new Set()},
    {entity:'switch.boiler',command_entity:'input_text.boiler_command',schedule_tag:'boiler'}),undefined);
});
test('command helper setup does not add or modify automations or scripts', async () => {
  const result = await get('ensureBoilerControl')({}, {command_entity:'input_text.boiler_command'});
  assert.deepEqual(JSON.parse(JSON.stringify(result.config)), {});
});


test('12-hour display and wheel preserve canonical 24-hour schedule values', () => {
  const format = get('formatScheduleTime'), part = get('setTimePart'), wheel = get('timeWheel');
  assert.equal(format('00:05', '12h'), '12:05 AM');
  assert.equal(format('12:05', '12h'), '12:05 PM');
  assert.equal(format('23:59', '12h'), '11:59 PM');
  assert.equal(format('18:05', '24h'), '18:05');
  assert.equal(part('18:05', 'hour', '12', '12h'), '12:05');
  assert.equal(part('18:05', 'period', 'AM', '12h'), '06:05');
  assert.equal(part('00:05', 'period', 'PM', '12h'), '12:05');
  assert.equal(part('12:05', 'minute', '42', '12h'), '12:42');
  const html = wheel('start', '18:05', undefined, '12h');
  assert.match(html, /data-part="period"/);
  assert.match(html, /aria-selected="true"[^>]*data-wheel-value="PM"/);
  assert.doesNotMatch(wheel('start', '18:05'), /data-part="period"/);
});

test('clock is flush below the active time button and follows its scroll container', () => {
  const sync = get('syncWheel');
  const container = {clientWidth: 300, clientLeft: 1, clientTop: 1, scrollLeft: 0, scrollTop: 0,
    getBoundingClientRect: () => ({left: 10, top: 20})};
  const pop = {parentElement: container, offsetParent: container, offsetWidth: 230, style: {}};
  const anchor = {getBoundingClientRect: () => ({left: 30, width: 100, bottom: 100 - container.scrollTop})};
  const root = {querySelector: s => s === '.wheel-pop' ? pop : anchor, querySelectorAll: () => []};
  sync(root);
  assert.equal(pop.style.top, '79px');
  assert.equal(pop.style.left, '0px');
  container.scrollTop = 45;
  sync(root);
  assert.equal(pop.style.top, '79px');
  anchor.getBoundingClientRect = () => ({left: 210, width: 100, bottom: 55});
  sync(root);
  assert.equal(pop.style.left, '70px');
});
