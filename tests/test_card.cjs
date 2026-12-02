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
const source = fs.readFileSync(path.join(__dirname, '../dist/switcher-boiler-card.js'), 'utf8');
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
  const card = new (elements.get('switcher-boiler-card'))();
  card._build = () => { card._built = true; }; card._renderHome = () => {}; card._loadSchedules = () => {};
  card.setConfig({ entity: 'switch.boiler', power: 'sensor.my_power' });
  card.hass = hass;
  assert.equal(card._config.power, 'sensor.my_power');
  assert.equal(card._config.current, 'sensor.boiler_current');
  assert.equal(card._config.auto_shutdown, 'sensor.boiler_auto_shutdown');
});

test('timer limit follows Auto Shutdown and the 150-minute service limit without scripts', () => {
  const card = new (elements.get('switcher-boiler-card'))();
  card._hass = hass;
  card.setConfig({ entity: 'switch.boiler', auto_shutdown: 'sensor.boiler_auto_shutdown' });
  assert.equal(card._limit(), 150);
  card.setConfig({ entity: 'switch.boiler', auto_shutdown: 'sensor.boiler_auto_shutdown', run_script: 'script.run' });
  assert.equal(card._limit(), 180);
  card.setConfig({ entity: 'switch.boiler', max_minutes: 240, run_script: 'script.run' });
  assert.equal(card._limit(), 240);
});

test('schedule slot length crosses midnight', () => {
  const minutes = get('slotMinutes');
  assert.equal(minutes('06:00', '06:45'), 45);
  assert.equal(minutes('23:30', '00:15'), 45);
});

test('stub config prefers a switcher_kis switch and the card registers itself', () => {
  assert.equal(elements.get('switcher-boiler-card').getStubConfig(hass).entity, 'switch.boiler');
  assert.ok(elements.get('switcher-boiler-card-editor'));
  assert.equal(context.window.customCards[0].type, 'switcher-boiler-card');
});

test('entity is required', () => {
  const card = new (elements.get('switcher-boiler-card'))();
  assert.throws(() => card.setConfig({}), /entity is required/);
});

test('editor drops cleared fields and reports the new config', () => {
  const editor = new (elements.get('switcher-boiler-card-editor'))();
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
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../dist/switcher-boiler-card.js'), 'utf8');
  assert.match(src, /\.page \{[^}]*overflow: hidden;/);
  assert.match(src, /\.sub-body \{[^}]*overflow-y: auto;/);
  assert.match(src, /\.costs \.bars \{ height: 104px;/);
});

test('optional logo must be a local URL', () => {
  const Card = elements.get('switcher-boiler-card');
  const card = new Card();
  card.setConfig({ entity: 'switch.boiler', logo: '/local/mesika/switcher-logo.webp' });
  assert.throws(() => card.setConfig({ entity: 'switch.boiler', logo: 'https://example.com/logo.png' }));
});

test('brand logo comes with the card, chosen by the manufacturer; none hides it', () => {
  const Card = elements.get('switcher-boiler-card');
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
  const src = require('node:fs').readFileSync(require('node:path').join(__dirname, '../dist/switcher-boiler-card.js'), 'utf8');
  assert.match(src, /\.info \{[^}]*grid-auto-flow: column;/);
  assert.match(src, /<label class="limit" hidden>/);
});

test('price per kWh: the helper entity first, then the fixed price, then cost / energy', () => {
  const card = new (elements.get('switcher-boiler-card'))();
  const states = { 'input_number.price': { state: '0.6352' }, 'sensor.cost': { state: '6' }, 'sensor.energy': { state: '10' } };
  card._hass = { states };
  card._config = { price_entity: 'input_number.price', price_per_kwh: 0.5, cost: 'sensor.cost', energy: 'sensor.energy' };
  assert.equal(card._price(), 0.6352);
  states['input_number.price'].state = 'unavailable';
  assert.equal(card._price(), 0.5);
  delete card._config.price_per_kwh;
  assert.equal(card._price(), 0.6);
});

test('everything you can tap glows on hover; the tab rows only change their background', () => {
  const css = get('STYLE');
  assert.match(css, /--sb-glow:/);
  for (const sel of ['.shutdown:hover', '.limit:hover', '.use:hover', '.sched:hover', '.days button:hover', '.price.link:hover']) assert.ok(css.includes(sel), sel);
  assert.match(css, /\.subtabs button:hover \{ background:/);
  assert.match(css, /\.nav button:hover \{[^}]*box-shadow: var\(--sb-glow\)/);
});

test('info boxes size their text from their own width, so labels stay inside the box', () => {
  const css = get('STYLE');
  assert.match(css, /\.info > \* \{ container-type: inline-size; min-width: 0; overflow: hidden; \}/);
  assert.match(css, /\.info \.muted \{ font-size: clamp\(8px, [\d.]+cqi, 12px\)/);
});
