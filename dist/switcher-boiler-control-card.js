// Switcher Boiler Control Card — https://github.com/matanmesika/switcher-boiler-control-card
// The Switcher app's Home, Schedule and History screens for a Switcher water heater in
// Home Assistant (switcher_kis). With only `entity` set, the card finds the device's own
// sensors and uses the integration's timer service. Optional scripts let your own
// automations handle runs. Schedules use the Scheduler integration; history and costs
// come from the recorder.
const CARD_VERSION = '2.0.9';
// Brand logos shipped with the card, chosen by the device's manufacturer (logo: none hides it, logo: <url> overrides).
const BRAND_LOGOS = {
  switcher: 'data:image/webp;base64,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',
};
// switcher_kis.turn_on_with_timer accepts 1–150 minutes.
const SWITCHER_TIMER_MAX = 150;
const DEFAULTS = {
  name: 'Boiler',
  dial_max: 60,
  schedule_tag: 'boiler',
  history_days: 30,
  auto_off_options: ['01:00', '01:30', '02:00', '02:30', '03:00', '04:00', '05:00', '06:00', '08:00', '12:00'],
};
/** Finds the Switcher device's own sensors next to the boiler switch (automatic setup). */
const detectSwitcher = (hass, entityId) => {
  const device = hass?.entities?.[entityId]?.device_id;
  if (!device) return {};
  const sensors = Object.values(hass.entities).filter((e) => e.device_id === device && e.entity_id.startsWith('sensor.'));
  const pick = (test) => sensors.find((e) => test(e, hass.states[e.entity_id]?.attributes ?? {}))?.entity_id;
  const found = {
    power: pick((e, a) => a.device_class === 'power' || /_power$/.test(e.entity_id)),
    current: pick((e, a) => a.device_class === 'current' || /_current$/.test(e.entity_id)),
    // Since Home Assistant 2026.12 Switcher gives the shutdown time (a timestamp) and the auto-off (minutes);
    // the older Remaining time / Auto shutdown sensors (HH:MM:SS) are still read when they are the ones there.
    remaining: pick((e) => e.translation_key === 'shutdown_time' || /_shutdown_time$/.test(e.entity_id)) ?? pick((e) => e.translation_key === 'remaining_time' || /_remaining_time$/.test(e.entity_id)),
    auto_shutdown: pick((e) => e.translation_key === 'auto_off' || /_auto_off$/.test(e.entity_id)) ?? pick((e) => e.translation_key === 'auto_shutdown' || /_auto_shutdown$/.test(e.entity_id)),
  };
  Object.keys(found).forEach((key) => found[key] === undefined && delete found[key]);
  return found;
};
/** Minutes between two HH:MM times, across midnight when needed. */
const slotMinutes = (start, stop) => {
  const [a, b] = [start, stop].map((t) => parseHms(t) / 60);
  return b > a ? b - a : b + 1440 - a;
};
const DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const DAY_LABEL = { mon: 'Mon', tue: 'Tue', wed: 'Wed', thu: 'Thu', fri: 'Fri', sat: 'Sat', sun: 'Sun' };

const pad = (n) => String(n).padStart(2, '0');
// Display format is independent of the canonical HH:mm schedule payload.
const WHEEL_ITEM = 36;
const hhmm = (value) => {
  const m = /^(\d{1,2}):(\d{2})/.exec(String(value || ''));
  return m ? [Math.min(23, Number(m[1])), Math.min(59, Number(m[2]))] : [0, 0];
};
const formatScheduleTime = (value, format) => {
  if (format !== '12h' || !value) return String(value || '').slice(0, 5);
  const [h, m] = hhmm(value);
  return `${pad(h % 12 || 12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
};
const setTimePart = (current, part, value, format) => {
  const [h, m] = hhmm(current);
  if (part === 'period') return `${pad(h % 12 + (value === 'PM' ? 12 : 0))}:${pad(m)}`;
  return part === 'hour' ? `${pad(format === '12h' ? Number(value) % 12 + (h >= 12 ? 12 : 0) : Number(value))}:${pad(m)}` : `${pad(h)}:${value}`;
};
const wheelColumn = (part, values, selected) => `<div class="wheel-col" data-part="${part}" role="listbox" aria-label="${part}" tabindex="0"><div class="wheel-pad"></div>${values.map((v, i) => `<div class="wheel-item${i === selected ? ' on' : ''}" role="option" aria-selected="${i === selected}" data-action="wheel-pick" data-wheel-value="${v}">${v}</div>`).join('')}<div class="wheel-pad"></div></div>`;
const timeWheel = (field, value, units = ['hours', 'min'], format = '24h', done = 'Done') => {
  const [h, m] = hhmm(value), twelve = format === '12h';
  const hours = Array.from({ length: twelve ? 12 : 24 }, (_, i) => pad(i + (twelve ? 1 : 0)));
  return `<div class="wheel-pop wheel-${field}${twelve ? ' twelve-hour' : ''}" role="dialog" aria-label="${field === 'start' ? 'Start' : 'End'}"><div class="time-wheel" dir="ltr" data-wheel="${field}"><div class="wheel-band"></div>${wheelColumn('hour', hours, twelve ? (h % 12 || 12) - 1 : h)}<span class="wheel-unit">${units[0]}</span>${wheelColumn('minute', Array.from({ length: 60 }, (_, i) => pad(i)), m)}<span class="wheel-unit">${units[1]}</span>${twelve ? wheelColumn('period', ['AM', 'PM'], h >= 12 ? 1 : 0) : ''}</div><div class="wheel-actions"><button type="button" class="wheel-done" data-wheel-done data-action="wheel-done">${done}</button></div></div>`;
};
// Puts each column on its selected value (after the form is drawn).
const syncWheel = (root) => {
  // Anchor the picker to the active field inside the scrolling schedule content.
  // Clamp horizontally on small cards, rather than overflowing either side.
  const pop = root?.querySelector?.('.wheel-pop');
  const anchor = root?.querySelector?.('.time-field[aria-expanded="true"]');
  if (pop?.parentElement && anchor) {
    const container = pop.offsetParent;
    if (container) {
      const parent = container.getBoundingClientRect(), field = anchor.getBoundingClientRect();
      const width = pop.offsetWidth;
      const center = field.left + field.width / 2 - parent.left - container.clientLeft + container.scrollLeft;
      pop.style.left = Math.max(0, Math.min(center - width / 2, container.clientWidth - width)) + 'px';
      if (!container.matches?.('.times, .setrow')) pop.style.top = (field.bottom - parent.top - container.clientTop + container.scrollTop) + 'px';
    }
  }
  root?.querySelectorAll?.('.wheel-col').forEach((col) => {
    const items = [...col.querySelectorAll('.wheel-item')];
    const on = items.findIndex((el) => el.classList.contains('on'));
    if (on >= 0) col.scrollTop = on * WHEEL_ITEM;
  });
};
// The value under the band of a column; marks it as selected.
const wheelValue = (col) => {
  const items = [...col.querySelectorAll('.wheel-item')];
  const i = Math.max(0, Math.min(items.length - 1, Math.round(col.scrollTop / WHEEL_ITEM)));
  items.forEach((el, j) => { el.classList.toggle('on', j === i); el.setAttribute('aria-selected', String(j === i)); });
  return items[i]?.dataset.wheelValue;
};
const validWallTime = (time) => /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time);
/** Next occurrence of a wall-clock time in Home Assistant's timezone. */
const nextScheduleDate = (start, now = new Date(), timeZone) => {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(now).filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
  const date = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  if (start <= parts.hour + ':' + parts.minute) date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};
/** Validate the requested duration rather than silently shortening a native timer. */
const scheduleDurationError = (edit, config) => {
  if (!validWallTime(edit.start) || !validWallTime(edit.stop)) return undefined;
  if (edit.start === edit.stop) return 'Start and end must be different.';
  if (!config.command_entity && !config.schedule_action && slotMinutes(edit.start, edit.stop) > SWITCHER_TIMER_MAX) return 'The built-in Switcher timer supports up to 150 minutes. Shorten the schedule or configure a custom schedule action.';
  return undefined;
};
/** Scheduler removes a single schedule after its slot ends. */
const schedulePayload = (edit, config, now = new Date(), timeZone) => {
  if (!validWallTime(edit.start) || !validWallTime(edit.stop) || scheduleDurationError(edit, config)) return undefined;
  const days = DAYS.filter((day) => edit.days.has(day));
  const once = days.length === 0;
  const action = config.command_entity ? { service: 'input_text.set_value', service_data: {
    entity_id: config.command_entity, value: `schedule:${edit.start}-${edit.stop}`,
  } } : config.schedule_action ?? { service: 'switcher_kis.turn_on_with_timer', service_data: {
    entity_id: config.entity, timer_minutes: slotMinutes(edit.start, edit.stop),
  } };
  const nextDate = once ? nextScheduleDate(edit.start, now, timeZone) : undefined;
  const previousDate = edit.item?.repeat_type === 'single' ? edit.item.start_date : undefined;
  const startDate = once ? (previousDate && previousDate > nextDate ? previousDate : nextDate) : (edit.item?.repeat_type !== 'single' ? edit.item?.start_date : undefined);
  return {
    weekdays: once || days.length === 7 ? ['daily'] : days,
    timeslots: [{ start: edit.start + ':00', stop: edit.stop + ':00', actions: [action] }],
    repeat_type: once ? 'single' : 'repeat',
    start_date: startDate ?? null,
    end_date: once || edit.item?.repeat_type === 'single' ? null : (edit.item?.end_date ?? null),
    tags: [...new Set([...(edit.item?.tags ?? []), config.schedule_tag])],
    name: edit.item?.name ?? null,
  };
};
const parseHms = (value) => {
  const match = /^(\d+):(\d{2})(?::(\d{2}))?$/.exec(String(value ?? '').trim());
  return match ? Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3] ?? 0) : undefined;
};
/** A duration sensor in seconds: HH:MM(:SS), or a number in its unit (s, min, h, d). */
const durationSeconds = (st) => {
  if (!st) return undefined;
  const hms = parseHms(st.state);
  if (hms !== undefined) return hms;
  const n = Number(st.state);
  if (!Number.isFinite(n)) return undefined;
  const unit = st.attributes?.unit_of_measurement;
  return n * (unit === 's' ? 1 : unit === 'h' ? 3600 : unit === 'd' ? 86400 : 60);
};
/** Seconds left from a time-left sensor: a shutdown time (timestamp) or a remaining time (HH:MM:SS). */
const leftSeconds = (st) => {
  if (!st) return undefined;
  if (st.attributes?.device_class === 'timestamp') {
    const at = Date.parse(st.state);
    return Number.isFinite(at) ? Math.max(0, (at - Date.now()) / 1000) : undefined;
  }
  return durationSeconds(st);
};
const clock = (seconds) => {
  const s = Math.max(0, Math.round(seconds));
  const h = Math.floor(s / 3600);
  return h ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${Math.floor(s / 60)}:${pad(s % 60)}`;
};
/** Choices for a number/input_number entity's list, from its min/max/step (at most 200). */
const numberOptions = (attributes = {}, current) => {
  const min = Number(attributes.min), max = Number(attributes.max), step = Number(attributes.step) || 1;
  const values = [];
  if (Number.isFinite(min) && Number.isFinite(max) && max >= min) {
    const count = Math.min(Math.floor((max - min) / step + 1e-9), 199);
    for (let i = 0; i <= count; i++) values.push(Number((min + i * step).toFixed(6)));
  }
  if (Number.isFinite(current) && !values.includes(current)) values.push(current);
  return values.sort((a, b) => a - b);
};
const hoursText = (seconds) => {
  if (seconds === undefined) return '—';
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  if (!h) return `${m} minutes`;
  if (!m) return h === 1 ? '1 Hour' : `${h} Hours`;
  return `${h} hours and ${m} minutes`;
};
const esc = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const isoDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

const STYLE = `
  :host { --sb-accent: var(--switcher-accent, #ec6650); --sb-warm: #f6c77d; --sb-text: var(--primary-text-color); --sb-muted: var(--secondary-text-color); --sb-line: var(--divider-color); --sb-fill: color-mix(in srgb, var(--primary-text-color) 6%, transparent); }
  ha-card { overflow: hidden; padding: 0; }
  .title { font-size: 18px; font-weight: 700; }
  /* Header: a company logo tile (config: logo), the name and the state under it, like the author's other cards. Without a logo, the name stays centred. */
  .head { display: flex; align-items: center; gap: 12px; padding: 16px 18px 0; min-width: 0; }
  .head .badge { flex: none; width: 40px; height: 40px; border-radius: var(--card-badge-radius, 10px); overflow: hidden; display: none; }
  .head .badge img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .head .ttl { flex: 1; min-width: 0; display: flex; flex-direction: column; text-align: center; }
  .head .ttl b, .head .ttl small { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .head small { display: none; font-size: var(--card-sub-size, .85rem); color: var(--sb-muted); }
  .head.logo .badge { display: block; }
  .head.logo .ttl { text-align: start; }
  .head.logo .title { font-size: var(--card-title-size, 1.1rem); font-weight: var(--card-title-weight, 500); }
  .head.logo small { display: block; }
  /* Heating source (optional): a chip at the top corner, Solar or Electric; the title keeps its centre. */
  .head.has-solar { padding-inline: 18px; }
  .head.has-solar .ttl { padding-inline: 92px; }
  .head.has-solar.logo .ttl { padding-inline: 0 92px; }
  ha-card { position: relative; }
  .solar { position: absolute; top: 14px; inset-inline-end: 14px; display: inline-flex; align-items: center; gap: 4px; max-width: 120px; padding: 4px 10px 4px 8px; border: 1px solid var(--sb-line); border-radius: 999px; background: var(--sb-fill); color: var(--sb-muted); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; }
  .solar[hidden] { display: none; }
  .solar span { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .solar ha-icon { --mdc-icon-size: 16px; flex: none; }
  .solar.electric { color: var(--sb-accent); border-color: color-mix(in srgb, var(--sb-accent) 45%, transparent); background: color-mix(in srgb, var(--sb-accent) 14%, transparent); }
  .solar.open { color: var(--sb-warm); border-color: color-mix(in srgb, var(--sb-warm) 45%, transparent); background: color-mix(in srgb, var(--sb-warm) 14%, transparent); }
  .page { display: none; box-sizing: border-box; height: var(--switcher-height, 560px); padding: 8px 18px 18px; overflow: hidden; }
  .page.active { display: flex; flex-direction: column; }
  /* Only a part whose content is taller than the card scrolls; the page itself never does. */
  .page[data-page="schedule"] { position: relative; overflow-y: auto; overscroll-behavior: auto; scrollbar-width: thin; }
  .page[data-page="home"] { justify-content: center; }
  .sub-body { flex: 1 1 auto; min-height: 0; margin: 0 -18px; padding: 0 18px; overflow-y: auto; overscroll-behavior: auto; scrollbar-width: thin; }
  .sub-body.costs { overflow: hidden; display: flex; flex-direction: column; }
  .dial { position: relative; flex: none; width: min(300px, 78vw, calc(var(--switcher-height, 560px) - 250px)); aspect-ratio: 1; margin: 10px auto 0; border-radius: 50%; touch-action: none; user-select: none;
    background: radial-gradient(circle, color-mix(in srgb, var(--sb-text) 5%, transparent) 55%, color-mix(in srgb, var(--sb-text) 2%, transparent) 70%, transparent 71%); }
  .disc { position: absolute; inset: 13%; border-radius: 50%; background: color-mix(in srgb, var(--sb-text) 7%, transparent); box-shadow: inset 0 2px 10px rgba(0,0,0,.25), 0 10px 30px rgba(0,0,0,.25); }
  .dial svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
  .tick { stroke: var(--sb-muted); stroke-width: .5; opacity: .7; }
  .tick-label { fill: var(--sb-muted); font-size: 5px; text-anchor: middle; dominant-baseline: middle; }
  .arc-done { fill: none; stroke: var(--sb-accent); stroke-width: 2.2; opacity: .3; }
  .laps { fill: var(--sb-accent); font-size: 5.5px; font-weight: 700; text-anchor: middle; dominant-baseline: middle; }
  .arc { fill: none; stroke: var(--sb-accent); stroke-width: 2.2; stroke-linecap: round; filter: drop-shadow(0 0 2px var(--sb-accent)); }
  .knob { position: absolute; width: 15%; aspect-ratio: 1; margin: -7.5% 0 0 -7.5%; border-radius: 50%; display: grid; place-items: center; color: var(--sb-accent);
    background: var(--card-background-color, #fff); box-shadow: 0 0 0 2px color-mix(in srgb, var(--sb-accent) 35%, transparent), 0 0 18px color-mix(in srgb, var(--sb-accent) 55%, transparent); cursor: grab; touch-action: none; }
  .knob ha-icon { --mdc-icon-size: 22px; transition: transform .15s ease; }
  /* A bigger area to grab than the knob itself, so a drag that starts a little off the knob still turns it. */
  .knob::before { content: ''; position: absolute; inset: -55%; border-radius: 50%; }
  .power ha-icon { --mdc-icon-size: 32px; }
  .status { flex: none; margin: 14px 4px 4px; font-size: 40px; font-weight: 800; letter-spacing: .5px; }
  .status-sub { flex: none; margin: 0 4px 14px; height: 22px; line-height: 22px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: var(--sb-muted); font-size: 15px; }
  .on .status-sub { color: var(--sb-accent); font-weight: 600; }
  /* Parts of the line under the name open their entity. */
  .lnk { cursor: pointer; border-radius: 6px; padding: 0 2px; transition: background .15s, box-shadow .15s; }
  .lnk:hover { background: color-mix(in srgb, var(--sb-accent) 16%, transparent); }
  .info { display: grid; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); gap: 8px; align-items: stretch; }
  /* Each box sizes its own text from its width, so long words (Temperature) never run past the box. */
  .info > * { container-type: inline-size; min-width: 0; overflow: hidden; }
  .info .muted { font-size: clamp(8px, 14.5cqi, 12px); line-height: 1.2; }
  .info .value { font-size: clamp(11px, 24cqi, 16px); white-space: nowrap; }
  .shutdown, .limit { position: relative; display: grid; justify-items: center; align-content: center; text-align: center; gap: 2px; padding: 10px 6px; border: 1px solid var(--sb-line); border-radius: 14px; background: var(--sb-fill); cursor: pointer; }
  .shutdown ha-icon, .limit ha-icon { color: var(--sb-accent); --mdc-icon-size: 22px; }
  .shutdown select, .limit select { position: absolute; inset: 0; width: 100%; opacity: 0; cursor: pointer; }
  .limit[hidden] { display: none; }
  .shutdown select option, .limit select option { color: var(--primary-text-color); background: var(--primary-background-color); }
  .muted { color: var(--sb-muted); font-size: 15px; }
  .value { font-size: 19px; font-weight: 600; }
  .use { padding: 10px 4px; display: grid; justify-items: center; align-content: center; text-align: center; gap: 2px; cursor: pointer; border: 1px solid var(--sb-line); border-radius: 14px; }
  .use[hidden] { display: none; }
  /* Every box has its icon, in the same place and size. */
  .use ha-icon { color: var(--sb-accent); --mdc-icon-size: 22px; }
  .use { background: var(--sb-fill); }
  .nav { display: grid; grid-template-columns: repeat(3, 1fr); border-top: 1px solid var(--sb-line); background: color-mix(in srgb, var(--sb-text) 3%, transparent); }
  .nav button { display: grid; justify-items: center; gap: 4px; border: 0; color: var(--sb-muted); background: transparent; font: inherit; font-size: 14px; cursor: pointer; }
  .nav button ha-icon { --mdc-icon-size: 24px; }
  .nav button.active { background: var(--pick-bg); color: var(--pick-fg); box-shadow: var(--pick-ring); font-weight: 600; }
  .subtabs { display: grid; grid-template-columns: 1fr 1fr; margin: 4px -18px 14px; border-bottom: 1px solid var(--sb-line); }
  .subtabs button { position: relative; padding: 10px 0; border: 0; border-radius: 999px; color: var(--sb-muted); background: transparent; font: inherit; font-size: 17px; cursor: pointer; }
  .subtabs button.active { background: var(--pick-bg); color: var(--pick-fg); box-shadow: var(--pick-ring); font-weight: 600; }
  .day { margin-bottom: 12px; border-radius: 18px; background: var(--sb-fill); border: 1px solid var(--sb-line); overflow: hidden; }
  .day h4 { margin: 0; padding: 14px 16px; font-size: 16px; border-bottom: 1px solid var(--sb-line); }
  .run { display: grid; grid-template-columns: 52px 1fr; align-items: center; gap: 10px; padding: 10px 16px; }
  .run + .run { border-top: 1px solid var(--sb-line); }
  .bar { display: flex; align-items: center; gap: 8px; min-width: 0; }
  .bar span { height: 10px; min-width: 12px; border-radius: 6px; background: linear-gradient(90deg, var(--sb-accent), var(--sb-warm)); }
  .bar b { font-weight: 500; white-space: nowrap; }
  .empty { padding: 40px 10px; text-align: center; color: var(--sb-muted); }
  .range { display: grid; grid-template-columns: 1fr auto 1fr; gap: 8px; align-items: end; margin-bottom: 14px; }
  .range label { display: grid; gap: 6px; color: var(--sb-muted); font-weight: 700; }
  .range input { min-height: 44px; padding: 6px 12px; border: 1px solid var(--sb-line); border-radius: 22px; color: var(--sb-text); background: var(--sb-fill); font: inherit; color-scheme: light dark; }
  .range i { width: 22px; height: 3px; margin-bottom: 20px; background: var(--sb-line); }
  .panel { padding: 16px; border-radius: 18px; border: 1px solid var(--sb-line); background: var(--sb-fill); margin-bottom: 14px; }
  .line { display: grid; grid-template-columns: 30px 1fr; gap: 10px; align-items: start; }
  .line + .line { margin-top: 16px; }
  .line ha-icon { --mdc-icon-size: 26px; }
  .chart h4 { margin: 0 0 12px; font-size: 16px; }
  .bars { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 18px; align-items: end; height: 170px; padding: 0 6px; border-left: 1px solid var(--sb-line); border-bottom: 1px solid var(--sb-line); }
  .bars div { display: grid; justify-items: center; align-content: end; gap: 6px; height: 100%; }
  .bars em { font-style: normal; font-weight: 700; color: var(--sb-muted); font-size: 13px; }
  .bars div.now em { color: var(--sb-accent); }
  .bars span { width: 70%; min-height: 2px; border-radius: 10px 10px 0 0; background: color-mix(in srgb, var(--sb-accent) 35%, transparent); }
  .bars div.now span { background: var(--sb-accent); }
  .months { display: grid; grid-auto-flow: column; grid-auto-columns: 1fr; gap: 18px; padding: 6px 6px 0; text-align: center; color: var(--sb-muted); font-size: 13px; }
  .costs .range { margin-bottom: 10px; }
  .costs .range input { min-height: 38px; padding: 4px 10px; }
  .costs .range label { gap: 4px; }
  .costs .panel { padding: 12px 14px; margin-bottom: 10px; }
  .costs .line + .line { margin-top: 10px; }
  .costs .line ha-icon { --mdc-icon-size: 22px; }
  .costs .value { font-size: 17px; }
  .costs .muted { font-size: 13px; }
  .costs .chart { margin-bottom: 0; }
  .costs .chart h4 { margin-bottom: 8px; font-size: 15px; }
  .costs .bars { height: 104px; gap: 14px; }
  .costs .bars em { font-size: 12px; }
  .costs .months { gap: 14px; font-size: 12px; }
  .illus { display: grid; place-items: center; margin: 30px auto 10px; width: 120px; height: 120px; border-radius: 30px; color: var(--sb-accent); background: linear-gradient(160deg, color-mix(in srgb, var(--sb-accent) 22%, transparent), color-mix(in srgb, var(--sb-warm) 20%, transparent)); }
  .illus ha-icon { --mdc-icon-size: 64px; }
  .center { text-align: center; }
  .center h3 { margin: 14px 0 6px; font-size: 20px; }
  .primary { display: inline-flex; align-items: center; justify-content: center; gap: 8px; min-height: 48px; padding: 0 22px; border: 0; border-radius: 12px; color: var(--text-primary-color, #fff); background: var(--sb-accent); font: inherit; font-size: 17px; font-weight: 700; cursor: pointer; }
  .secondary { min-height: 48px; padding: 0 22px; border: 1px solid var(--sb-line); border-radius: 12px; color: var(--sb-text); background: transparent; font: inherit; font-weight: 600; cursor: pointer; }
  .sched { display: grid; grid-template-columns: 1fr auto auto; gap: 10px; align-items: center; padding: 14px 16px; margin-bottom: 10px; border-radius: 18px; border: 1px solid var(--sb-line); background: var(--sb-fill); }
  .sched strong { display: block; font-size: 19px; }
  .sched small { color: var(--sb-muted); }
  .icon-btn { width: 40px; height: 40px; border: 0; border-radius: 50%; display: grid; place-items: center; color: var(--sb-muted); background: transparent; cursor: pointer; }
  .toggle { position: relative; width: 50px; height: 30px; border: 0; border-radius: 15px; background: var(--sb-line); cursor: pointer; }
  .toggle::after { content: ''; position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; transition: transform .15s; }
  .toggle.on { background: var(--sb-accent); }
  .toggle.on::after { transform: translateX(20px); }
  .form { position:relative; display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; gap: 14px; }
  .times { position:relative; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; }
  .times label { display: grid; grid-template-columns: minmax(0, 1fr); min-width: 0; margin-inline: 8px; gap: 6px; color: var(--sb-muted); font-weight: 600; }
  .time-control { display: block; box-sizing: border-box; min-width: 0; overflow: hidden; border: 1px solid var(--sb-line); border-radius: 14px; background: var(--sb-fill); }
  .time-control:focus-within { outline: 2px solid var(--sb-accent); outline-offset: 2px; }
  .times input { display: block; box-sizing: border-box; min-width: 0; -webkit-min-logical-width: 0; max-width: 100%; width: 100%; margin: 0; min-height: 46px; padding: 6px 8px; border: 0; border-radius: 0; -webkit-appearance: none; appearance: none; color: var(--sb-text); background: transparent; font: inherit; font-size: 20px; font-weight: 700; color-scheme: light dark; text-align: center; }
  .times input::-webkit-date-and-time-value { margin: 0; min-width: 0; text-align: center; }
  .time-field { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 46px; padding: 6px 8px; color: var(--sb-text); font: inherit; font-size: 20px; font-weight: 700; font-variant-numeric: tabular-nums; cursor: pointer; }
  .time-field.active { border-color: var(--sb-accent); box-shadow: 0 0 0 1px var(--sb-accent) inset; }
  .time-field .time-icon { --mdc-icon-size: 18px; color: var(--sb-muted); }
  .times label { position: static; }
  .wheel-pop { position:absolute;top:0;left:0;box-sizing:border-box; z-index: 30; width: 230px; max-width: 100%; padding: 6px; border: 1px solid var(--sb-line); border-radius: 18px; background: color-mix(in srgb, var(--primary-background-color, #111) 94%, transparent); -webkit-backdrop-filter: blur(16px); backdrop-filter: blur(16px); box-shadow: 0 14px 40px rgba(0, 0, 0, .45); animation: wheel-pop .14s ease-out; }
  .times .wheel-pop{top:100%}.wheel-pop.twelve-hour{width:290px}.wheel-pop .wheel-col[data-part="period"]{width:42px;font-size:16px}
  @keyframes wheel-pop { from { opacity: 0;  } }
  .time-wheel { position: relative; display: flex; align-items: center; justify-content: center; gap: 2px; height: 180px; margin: 0; border-radius: 14px; overflow: hidden; }
  .wheel-band { position: absolute; left: 4px; right: 4px; top: 72px; height: 36px; border-radius: 10px; background: color-mix(in srgb, var(--sb-text) 12%, transparent); pointer-events: none; }
  .wheel-col { position: relative; height: 180px; width: 44px; overflow-y: scroll; scroll-snap-type: y mandatory; overscroll-behavior: contain; scrollbar-width: none; -webkit-overflow-scrolling: touch; -webkit-mask-image: linear-gradient(transparent, #000 30%, #000 70%, transparent); mask-image: linear-gradient(transparent, #000 30%, #000 70%, transparent); }
  .wheel-col::-webkit-scrollbar { display: none; }
  .wheel-pad { height: 72px; }
  .wheel-item { height: 36px; line-height: 36px; text-align: center; scroll-snap-align: center; color: var(--sb-text); font-size: 20px; font-variant-numeric: tabular-nums; opacity: .45; cursor: pointer; user-select: none; }
  .wheel-item.on { opacity: 1; font-weight: 700; }
  .wheel-unit { position: relative; z-index: 2; min-width: 34px; color: var(--sb-text); font-size: 14px; font-weight: 600; }
  .wheel-actions { display: flex; justify-content: center; margin-top: 12px; }
  .wheel-done { min-width: 120px; padding: 8px 22px; border: 1px solid var(--sb-line); border-radius: 12px; background: var(--sb-fill); color: var(--sb-text); font: inherit; font-weight: 600; cursor: pointer; }
  .wheel-done:hover { box-shadow: var(--card-hover); }
  .days { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 6px; }
  .days button { min-width: 0; padding-inline: 0; min-height: 42px; border: 1px solid var(--sb-line); border-radius: 21px; color: var(--sb-text); background: transparent; font: inherit; font-weight: 600; cursor: pointer; }
  .days button.on { border-color: var(--sb-accent); color: var(--text-primary-color, #fff); background: var(--sb-accent); }
  .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .add-row { display: flex; justify-content: center; margin-top: 6px; }
  /* Error message: the same tinted box as the other cards. */
  .toast { margin: 0 18px 12px; padding: 10px 12px; border-radius: 12px; background: color-mix(in srgb, var(--error-color) 12%, transparent); color: var(--error-color); font-size: 13px; }
  .toast[hidden] { display: none; }
/* Power button like the JBL card: a thin ring when off; filled with the card's accent and a glow when on. */
.power{position: absolute;left: 50%;top: 50%;width: 22%;aspect-ratio: 1;transform: translate(-50%, -50%);border-radius: 50%;display: grid;place-items: center;cursor: pointer;border:1px solid color-mix(in srgb,var(--primary-text-color) 22%,transparent);background:var(--ha-card-background,var(--card-background-color));color:var(--secondary-text-color);box-shadow:none;transition:box-shadow .16s,background .12s,color .12s,border-color .16s,transform .1s}
.power:not(:disabled):hover{color:var(--sb-accent);border-color:color-mix(in srgb,var(--sb-accent) 55%,transparent);box-shadow:0 4px 14px color-mix(in srgb,var(--sb-accent) 30%,transparent)}
.on .power{background:var(--sb-accent);border-color:var(--sb-accent);color:var(--text-primary-color,#fff);box-shadow:0 6px 20px color-mix(in srgb,var(--sb-accent) 55%,transparent)}
.on .power:not(:disabled):hover{color:var(--text-primary-color,#fff);border-color:var(--sb-accent);box-shadow:0 8px 26px color-mix(in srgb,var(--sb-accent) 70%,transparent)}
.power:not(:disabled):active{transform:translate(-50%, -50%) scale(.96)}
/* Hover, the same on every card of the author's: a soft shadow and an accent ring on what you can tap;
   the tab rows only light their background. */
.shutdown, .limit, .use, .sched, .primary, .secondary, .days button, .toggle, .icon-btn, .range input, .times input, .price.link, .nav button, .subtabs button { transition: box-shadow .2s ease, background .2s ease, border-color .2s ease, color .2s ease; }
.shutdown:hover, .limit:hover, .use:hover, .sched:hover, .range input:hover, .times input:hover, .price.link:hover { box-shadow: var(--card-hover); }
.icon-btn:hover { color: var(--sb-text); background: var(--sb-fill); }
/* Bottom tabs: rounded buttons with room around them, so the hover glow shows in full. */
.nav { gap: 6px; padding: 6px 8px; }
.nav button { border-radius: 14px; padding: 8px 0 10px; }
.price.link { cursor: pointer; border-radius: 12px; margin: -4px -6px; padding: 4px 6px; }
`;

class SwitcherBoilerCard extends HTMLElement {
  static getConfigElement() { return document.createElement('switcher-boiler-control-card-editor'); }
  static getStubConfig(hass) {
    const switches = Object.keys(hass?.states || {}).filter((e) => e.startsWith('switch.'));
    const sw = switches.find((e) => hass.entities?.[e]?.platform === 'switcher_kis') ?? switches.find((e) => e.includes('boiler'));
    return { entity: sw || '', name: 'Switcher' };
  }
  setConfig(config) {
    if (!config.entity) throw new Error('entity is required');
    if (config.command_entity && !/^input_text\.[a-z0-9_]+$/.test(config.command_entity)) throw new Error('command_entity must be an input_text entity');
    if (config.logo !== undefined && config.logo !== 'none' && (typeof config.logo !== 'string' || !/^\/(?:local|api|hacsfiles)\/[^?#\s]+(?:\?[^#]*)?$/.test(config.logo))) throw new Error('logo must be a local /local/, /api/ or /hacsfiles/ URL');
    this._config = { ...DEFAULTS, ...config };
    this._page = this._page ?? 'home';
    this._sub = this._sub ?? 'history';
    this._selected = this._selected ?? 0;
    this._built = false;
  }

  set hass(hass) {
    this._hass = hass;
    if (this.style) this.style.colorScheme = hass?.themes?.darkMode ? "dark" : "light"; // lists open in HA's dark/light mode
    // Automatic setup: fill the sensors the config leaves out from the Switcher device itself.
    if (this._detectedFor !== this._config.entity && hass.entities?.[this._config.entity]) {
      this._detectedFor = this._config.entity;
      const found = detectSwitcher(hass, this._config.entity);
      Object.entries(found).forEach(([key, id]) => { if (!this._config[key]) this._config[key] = id; });
    }
    if (!this._built) this._build();
    // Home Assistant hands every card a new hass on each change anywhere in the house; draw again only when one of
    // the boiler's entities or its schedules changed (the list of what to watch is refreshed every minute).
    const now = Date.now();
    if (!this._watch || now - this._watchAt > 60000) {
      this._watch = [...new Set([...Object.values(this._config).filter((v) => typeof v === 'string' && hass.states[v]), ...Object.keys(hass.states).filter((id) => id.startsWith('switch.schedule_'))])];
      this._watchAt = now;
    }
    const prev = this._prevStates;
    this._prevStates = hass.states;
    if (prev && this._watch.every((id) => prev[id] === hass.states[id])) return;
    this._renderHome();
    const sig = Object.entries(hass.states).filter(([id]) => id.startsWith('switch.schedule_')).map(([id, s]) => id + s.state + s.last_updated).join();
    if (sig !== this._schedSig) {
      this._schedSig = sig;
      this._loadSchedules();
    }
    const state = hass.states[this._config.entity]?.state;
    if (state !== this._lastState) {
      this._lastState = state;
      this._historyLoaded = false;
      if (this._page === 'history') this._loadHistory();
    }
  }

  getCardSize() {
    return 9;
  }

  connectedCallback() {
    // The dial counts down once a second only while the boiler is on (its time left changes); when it's off nothing
    // moves, so nothing is redrawn. Changes from Home Assistant still redraw at once (set hass).
    this._tick = setInterval(() => { if (this._hass && !document.hidden && this._s(this._config.entity)?.state === 'on') this._renderHome(); }, 1000);
  }

  disconnectedCallback() {
    clearInterval(this._tick);
  }

  _s(id) {
    return id ? this._hass.states[id] : undefined;
  }

  _err(error) {
    const toast = this._root.querySelector('.toast');
    toast.textContent = error?.message ?? error?.body?.message ?? String(error);
    toast.hidden = false;
  }

  _call(domain, service, data) {
    this._root.querySelector('.toast').hidden = true;
    return this._hass.callService(domain, service, data).catch((error) => this._err(error));
  }

  _remaining() {
    const timer = this._s(this._config.timer);
    if (timer?.state === 'active' && timer.attributes.finishes_at) return (new Date(timer.attributes.finishes_at).getTime() - Date.now()) / 1000;
    const sensor = leftSeconds(this._s(this._config.remaining));
    return sensor || undefined;
  }

  _build() {
    this._built = true;
    const root = this.shadowRoot ?? this.attachShadow({ mode: 'open' });
    this._root = root;
    const ticks = [0, 15, 30, 45].map((minute) => {
      const angle = (minute / 60) * 2 * Math.PI;
      const x = (r) => (50 + r * Math.sin(angle)).toFixed(2);
      const y = (r) => (50 - r * Math.cos(angle)).toFixed(2);
      return `<line class="tick" x1="${x(36.5)}" y1="${y(36.5)}" x2="${x(34)}" y2="${y(34)}"/><text class="tick-label" x="${x(30.5)}" y="${y(30.5)}">${minute}</text>`;
    }).join('');
    root.innerHTML = `<style>${STYLE}</style>
      <ha-card>
        <div class="head"><div class="badge"><img alt=""></div><div class="ttl"><b class="title"></b><small class="head-sub"></small></div></div>
        <button class="solar" type="button" hidden><ha-icon icon="mdi:solar-power-variant"></ha-icon><span></span></button>
        <section class="page active" data-page="home">
          <div class="dial">
            <div class="disc"></div>
            <svg viewBox="0 0 100 100">${ticks}<path class="arc-done" d=""/><path class="arc" d=""/><text class="laps" x="50" y="71"></text></svg>
            <div class="knob" role="slider" aria-label="Timer minutes" aria-valuemin="0" tabindex="0"><ha-icon icon="mdi:chevron-right"></ha-icon></div>
            <button class="power" type="button" aria-label="Power"><ha-icon icon="mdi:power"></ha-icon></button>
          </div>
          <div class="status"></div>
          <div class="status-sub"></div>
          <div class="info">
            <label class="shutdown"><ha-icon icon="mdi:timer-outline"></ha-icon><span class="muted">Auto Shutdown</span><span class="value auto"></span><select aria-label="Auto Shutdown"></select></label>
            <label class="limit" hidden><ha-icon icon="mdi:thermometer-high"></ha-icon><span class="muted">Max Temperature</span><span class="value max-temp"></span><select aria-label="Max Temperature"></select></label>
            <div class="use" data-entity="temperature"><ha-icon icon="mdi:thermometer-water"></ha-icon><span class="muted">Water Temperature</span><span class="value temp"></span></div>
            <div class="use" data-entity="current"><ha-icon icon="mdi:current-ac"></ha-icon><span class="muted">Electricity use</span><span class="value amps"></span></div>
            <div class="use" data-entity="power"><ha-icon icon="mdi:flash"></ha-icon><span class="muted">Power</span><span class="value watts"></span></div>
          </div>
        </section>
        <section class="page" data-page="schedule"></section>
        <section class="page" data-page="history">
          <div class="subtabs"><button type="button" data-sub="history" class="active">History</button><button type="button" data-sub="costs">Electric costs</button></div>
          <div class="sub-body"></div>
        </section>
        <div class="toast" hidden></div>
        <nav class="nav">
          <button type="button" data-page="home" class="active"><ha-icon icon="mdi:white-balance-sunny"></ha-icon>Home</button>
          <button type="button" data-page="schedule"><ha-icon icon="mdi:calendar-blank-outline"></ha-icon>Schedule</button>
          <button type="button" data-page="history"><ha-icon icon="mdi:history"></ha-icon>History</button>
        </nav>
      </ha-card>`;
    root.querySelector('.knob').setAttribute('aria-valuemax', String(this._limit()));

    root.querySelector('.nav').addEventListener('click', (event) => {
      const page = event.target.closest('button')?.dataset.page;
      if (page) this._show(page);
    });
    root.querySelector('.subtabs').addEventListener('click', (event) => {
      const sub = event.target.closest('button')?.dataset.sub;
      if (!sub) return;
      this._sub = sub;
      root.querySelectorAll('.subtabs button').forEach((b) => b.classList.toggle('active', b.dataset.sub === sub));
      this._renderHistory();
    });
    root.querySelector('.power').addEventListener('click', () => this._power());
    root.querySelector('.solar').addEventListener('click', () => this._moreInfo(this._config.solar_valve));
    root.querySelectorAll('.use').forEach((el) => el.addEventListener('click', () => this._moreInfo(this._config[el.dataset.entity])));
    const headSub = root.querySelector('.head-sub');
    headSub.addEventListener('click', (ev) => { const id = ev.target.closest('[data-more]')?.dataset.more; if (id) this._moreInfo(id); });
    headSub.addEventListener('keydown', (ev) => { const id = ev.target.closest?.('[data-more]')?.dataset.more; if (id && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); this._moreInfo(id); } });
    root.querySelector('.shutdown select').addEventListener('change', (event) => {
      this._call('switcher_kis', 'set_auto_off', { entity_id: this._config.entity, auto_off: `${event.target.value}:00` });
    });
    root.querySelector('.limit select').addEventListener('change', (event) => {
      const entityId = this._config.max_temperature;
      if (entityId) this._call(entityId.split('.')[0], 'set_value', { entity_id: entityId, value: Number(event.target.value) });
    });
    this._dial();
  }

  _moreInfo(entityId) {
    if (entityId) this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId }, bubbles: true, composed: true }));
  }

  _show(page) {
    this._page = page;
    this._root.querySelectorAll('.page').forEach((p) => p.classList.toggle('active', p.dataset.page === page));
    this._root.querySelectorAll('.nav button').forEach((b) => b.classList.toggle('active', b.dataset.page === page));
    if (page === 'schedule') this._renderSchedules();
    if (page === 'history') {
      if (this._historyLoaded) this._renderHistory();
      else this._loadHistory();
    }
  }

  /** Drag the knob around the dial to choose the timer, as in the Switcher app. */
  /** Longest run the knob allows: max_minutes, else the device's Auto Shutdown, else 24 hours. */
  _limit() {
    if (this._config.max_minutes) {
      const limit = Number(this._config.max_minutes);
      return this._config.command_entity || this._config.run_script ? limit : Math.min(limit, SWITCHER_TIMER_MAX);
    }
    const auto = durationSeconds(this._s(this._config.auto_shutdown));
    const limit = auto ? Math.round(auto / 60) : 1440;
    // Without a run script the card uses switcher_kis.turn_on_with_timer, which stops at 150 minutes.
    return this._config.command_entity || this._config.run_script ? limit : Math.min(limit, SWITCHER_TIMER_MAX);
  }

  _dial() {
    const dial = this._root.querySelector('.dial');
    const knob = this._root.querySelector('.knob');
    const max = this._config.dial_max;
    const minutesAt = (event) => {
      const box = dial.getBoundingClientRect();
      const dx = event.clientX - (box.left + box.width / 2);
      const dy = event.clientY - (box.top + box.height / 2);
      let angle = Math.atan2(dx, -dy);
      if (angle < 0) angle += 2 * Math.PI;
      return (angle / (2 * Math.PI)) * max;
    };
    // One turn of the dial is dial_max minutes; keep turning for longer runs (like the app).
    let last = 0;
    let total = 0;
    let dragging = false;
    let startedAt = 0;
    knob.addEventListener('pointerdown', (event) => {
      dragging = true;
      this._dragging = true;
      last = minutesAt(event);
      total = this._selected;
      startedAt = this._selected;
      knob.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
    knob.addEventListener('pointermove', (event) => {
      if (!dragging) return;
      const now = minutesAt(event);
      let delta = now - last;
      if (delta > max / 2) delta -= max;
      if (delta < -max / 2) delta += max;
      last = now;
      total = Math.min(this._limit(), Math.max(0, total + delta));
      const minutes = Math.round(total);
      // The knob's arrow points the way it is being turned, like the app.
      if (minutes !== this._selected) this._dir = minutes > this._selected ? 1 : -1;
      this._selected = minutes;
      this._renderHome();
    });
    const end = () => {
      if (!dragging) return;
      dragging = false;
      this._dragging = false;
      this._dir = 1;
      // Letting go of the knob on a new time starts the boiler for that time (or restarts a run, as in the app);
      // a tap without turning changes nothing.
      if (this._selected > 0 && this._selected !== startedAt) this._run(this._selected);
      this._renderHome();
    };
    knob.addEventListener('pointerup', end);
    knob.addEventListener('pointercancel', end);
    knob.addEventListener('keydown', (event) => {
      const step = ['ArrowRight', 'ArrowUp'].includes(event.key) ? 1 : ['ArrowLeft', 'ArrowDown'].includes(event.key) ? -1 : 0;
      if (!step) return;
      event.preventDefault();
      this._selected = Math.min(this._limit(), Math.max(0, this._selected + step * 5));
      this._renderHome();
    });
  }

  _command(value) {
    return this._call('input_text', 'set_value', { entity_id: this._config.command_entity, value });
  }

  _run(minutes) {
    const { run_script: script, entity } = this._config;
    if (!Number.isInteger(minutes) || minutes < 1 || minutes > this._limit()) return;
    if (this._config.command_entity) return this._command(`timer:${minutes}`);
    if (script) return this._call('script', 'turn_on', { entity_id: script, variables: { minutes } });
    return this._call('switcher_kis', 'turn_on_with_timer', { entity_id: entity, timer_minutes: minutes });
  }

  _power() {
    const { entity, off_script: offScript } = this._config;
    if (this._s(entity)?.state === 'on') {
      this._selected = 0;
      return this._config.command_entity ? this._command('off') : offScript ? this._call('script', 'turn_on', { entity_id: offScript }) : this._call('switch', 'turn_off', { entity_id: entity });
    }
    if (this._selected > 0) return this._run(this._selected);
    if (this._config.command_entity) return this._command('on');
    return this._call('switch', 'turn_on', { entity_id: entity });
  }

  _logo() {
    const logo = this._config.logo;
    if (logo === 'none') return '';
    if (logo) return logo;
    const deviceId = this._hass?.entities?.[this._config.entity]?.device_id;
    const maker = String(this._hass?.devices?.[deviceId]?.manufacturer || '').toLowerCase();
    return Object.entries(BRAND_LOGOS).find(([brand]) => maker.includes(brand))?.[1] || '';
  }

  _renderHome() {
    const root = this._root;
    const config = this._config;
    const entity = this._s(config.entity);
    if (!root || !entity) return;
    const on = entity.state === 'on';
    root.querySelector('ha-card').classList.toggle('on', on);
    setText(root.querySelector('.title'), config.name);
    const head = root.querySelector('.head');
    const logo = this._logo();
    head.classList.toggle('logo', !!logo);
    const logoImg = head.querySelector('.badge img');
    if (logo && logoImg.getAttribute('src') !== logo) logoImg.setAttribute('src', logo);
    const remaining = on ? this._remaining() : undefined;
    // The dial shows the running timer, or the time chosen with the knob.
    const minutes = this._dragging || !on ? this._selected : remaining !== undefined ? remaining / 60 : 0;
    const turns = minutes / config.dial_max;
    const fraction = minutes > 0 && Number.isInteger(turns) ? 1 : turns % 1;
    const angle = fraction * 2 * Math.PI;
    const r = 43.5;
    const px = 50 + r * Math.sin(angle);
    const py = 50 - r * Math.cos(angle);
    const knob = root.querySelector('.knob');
    knob.style.left = `${px}%`;
    knob.style.top = `${py}%`;
    setAttr(knob, 'aria-valuenow', String(Math.round(minutes)));
    // Arrow along the dial: right at the top, down at 15, left at 30, up at 45; reversed while turning back,
    // and while a timer runs it points the way the time is going (back towards zero).
    const back = this._dragging ? this._dir === -1 : on && remaining !== undefined;
    knob.querySelector('ha-icon').style.transform = `rotate(${fraction * 360 + (back ? 180 : 0)}deg)`;
    const arc = root.querySelector('.arc');
    let d = '';
    if (fraction >= 0.999) d = `M50 ${50 - r} A${r} ${r} 0 1 1 49.99 ${50 - r}`;
    else if (fraction > 0) d = `M50 ${50 - r} A${r} ${r} 0 ${fraction > 0.5 ? 1 : 0} 1 ${px.toFixed(2)} ${py.toFixed(2)}`;
    setAttr(arc, 'd', d);
    // Turns already completed stay as a faint full ring under the current one, with a +1h / +2h badge.
    const laps = minutes > 0 ? Math.ceil(minutes / config.dial_max - 1e-9) - 1 : 0;
    setAttr(root.querySelector('.arc-done'), 'd', laps > 0 ? `M50 ${50 - r} A${r} ${r} 0 1 1 49.99 ${50 - r}` : '');
    const lapMin = laps * config.dial_max;
    setText(root.querySelector('.laps'), laps > 0 ? (lapMin % 60 === 0 ? `+${lapMin / 60}h` : `+${lapMin}m`) : '');
    setText(root.querySelector('.status'), on ? 'ON' : entity.state === 'off' ? 'OFF' : entity.state.toUpperCase());
    const autoOff = durationSeconds(this._s(config.auto_shutdown));
    let sub = '';
    if (this._dragging || (!on && this._selected > 0)) { const m = Math.round(this._selected); sub = m >= 60 ? `Timer: ${Math.floor(m / 60)}:${pad(m % 60)} hours` : `Timer: ${m} minutes`; }
    else if (on && remaining !== undefined) sub = `Time left ${clock(remaining)}`;
    else if (on) sub = 'Until auto shutdown';
    setText(root.querySelector('.status-sub'), sub);
    // Each part of the line under the name opens its own entity: the state the boiler switch, the time its sensor.
    const timerOn = this._s(config.timer)?.state === 'active';
    const subEntity = this._dragging || (!on && this._selected > 0) ? undefined : on && remaining !== undefined ? (timerOn ? config.timer : config.remaining) : on ? (config.remaining || config.auto_shutdown) : undefined;
    const link = (id, text) => id ? `<span class="lnk" role="button" tabindex="0" data-more="${esc(id)}">${esc(text)}</span>` : esc(text);
    const headHtml = [link(config.entity, on ? 'On' : entity.state === 'off' ? 'Off' : entity.state), sub && link(subEntity, sub)].filter(Boolean).join(' · ');
    const headSub = root.querySelector('.head-sub');
    if (headSub.dataset.html !== headHtml) { headSub.dataset.html = headHtml; headSub.innerHTML = headHtml; }
    const solar = solarState(this._hass, config, on);
    const solarEl = root.querySelector('.solar');
    solarEl.hidden = !solar;
    root.querySelector('.head').classList.toggle('has-solar', !!solar);
    if (solar) {
      solarEl.classList.toggle('open', solar.kind === 'solar');
      solarEl.classList.toggle('electric', solar.kind === 'electric');
      setAttr(solarEl.querySelector('ha-icon'), 'icon', solar.icon);
      setText(solarEl.querySelector('span'), solar.text);
      setAttr(solarEl, 'title', solar.title);
      setAttr(solarEl, 'aria-label', solar.title);
    }
    setText(root.querySelector('.auto'), hoursText(autoOff));
    setText(root.querySelector('.amps'), `${Number(this._s(config.current)?.state ?? 0).toFixed(1)} A`);
    const watts = Number(this._s(config.power)?.state);
    setText(root.querySelector('.watts'), Number.isFinite(watts) ? `${Math.round(watts)} W` : '—');
    root.querySelector('[data-entity="power"]').hidden = !config.power;
    const temp = Number(this._s(config.temperature)?.state);
    setText(root.querySelector('.temp'), Number.isFinite(temp) ? `${temp.toFixed(1)} °C` : '—');
    root.querySelector('[data-entity="temperature"]').hidden = !config.temperature;
    const value = autoOff !== undefined ? `${pad(Math.floor(autoOff / 3600))}:${pad(Math.floor((autoOff % 3600) / 60))}` : '';
    const select = root.querySelector('.shutdown select');
    if (select.dataset.value !== value) {
      select.dataset.value = value;
      const options = [...new Set([...config.auto_off_options, value].filter(Boolean))].sort();
      select.innerHTML = options.map((option) => `<option value="${esc(option)}"${option === value ? ' selected' : ''}>${hoursText(parseHms(option))}</option>`).join('');
    }
    // Max Temperature: a number / input_number entity that your automations use as the shutdown temperature.
    const limit = this._s(config.max_temperature);
    const limitBox = root.querySelector('.limit');
    limitBox.hidden = !config.max_temperature;
    if (config.max_temperature) {
      const maxTemp = Number(limit?.state);
      const unit = limit?.attributes?.unit_of_measurement ?? '°C';
      setText(limitBox.querySelector('.max-temp'), Number.isFinite(maxTemp) ? `${maxTemp % 1 ? maxTemp.toFixed(1) : maxTemp} ${unit}` : '—');
      const limitSelect = limitBox.querySelector('select');
      const sig = Number.isFinite(maxTemp) ? `${maxTemp}|${limit.attributes.min}|${limit.attributes.max}|${limit.attributes.step}|${unit}` : '';
      if (limitSelect.dataset.value !== sig) {
        limitSelect.dataset.value = sig;
        limitSelect.disabled = !Number.isFinite(maxTemp);
        limitSelect.innerHTML = numberOptions(limit?.attributes, Number.isFinite(maxTemp) ? maxTemp : undefined)
          .map((option) => `<option value="${option}"${option === maxTemp ? ' selected' : ''}>${option} ${esc(unit)}</option>`).join('');
      }
    }
  }

  /* ---------- Schedule (Scheduler integration) ---------- */

  async _loadSchedules() {
    if (!this._hass?.callWS) return;
    try {
      const items = await this._hass.callWS({ type: 'scheduler' });
      this._schedules = items.filter((item) => (item.tags ?? []).includes(this._config.schedule_tag));
    } catch {
      this._schedules = undefined;
    }
    if (this._page === 'schedule' && !this._editing) this._renderSchedules();
  }

  _renderSchedules() {
    const page = this._root.querySelector('[data-page="schedule"]');
    if (this._editing) return this._renderForm(page);
    if (this._schedules === undefined) {
      page.innerHTML = '<div class="empty">The Scheduler integration is needed for schedules.</div>';
      page.onclick = null;
      return;
    }
    if (this._schedules.length === 0) {
      page.innerHTML = '<div class="center"><div class="illus"><ha-icon icon="mdi:calendar-check-outline"></ha-icon></div><h3>Schedule</h3><p class="muted">Schedule offers flexibility for timing the switchers</p><button class="primary" type="button" data-add><ha-icon icon="mdi:calendar-plus"></ha-icon>Add your first Schedule</button></div>';
    } else {
      const rows = [...this._schedules].sort((a, b) => a.timeslots[0].start.localeCompare(b.timeslots[0].start)).map((item) => {
        const slot = item.timeslots[0];
        const days = item.repeat_type === 'single' ? ('Once' + (item.start_date ? ' · ' + item.start_date : '')) : item.weekdays.includes('daily') ? 'Every day' : item.weekdays.map((d) => DAY_LABEL[d] ?? d).join(', ');
        const enabled = this._s(item.entity_id)?.state !== 'off';
        return `<div class="sched" data-id="${esc(item.schedule_id)}"><div><strong>${formatScheduleTime(slot.start, this._config?.time_format)}${slot.stop ? ` – ${formatScheduleTime(slot.stop, this._config?.time_format)}` : ''}</strong><small>${esc(days)}</small></div>
          <button class="icon-btn" type="button" data-edit aria-label="Edit"><ha-icon icon="mdi:pencil-outline"></ha-icon></button>
          <button class="toggle${enabled ? ' on' : ''}" type="button" data-toggle role="switch" aria-label="On/off" aria-checked="${enabled}"></button></div>`;
      }).join('');
      page.innerHTML = `${rows}<div class="add-row"><button class="primary" type="button" data-add><ha-icon icon="mdi:calendar-plus"></ha-icon>Add Schedule</button></div>`;
    }
    page.oninput = null;
    page.onchange = null;
    page.onclick = (event) => {
      if (event.target.closest('[data-add]')) {
        this._editing = { start: '06:00', stop: '06:30', days: new Set() };
        this._renderSchedules();
        return;
      }
      const row = event.target.closest('.sched');
      const item = row && this._schedules.find((s) => s.schedule_id === row.dataset.id);
      if (!item) return;
      if (event.target.closest('[data-toggle]')) {
        const on = this._s(item.entity_id)?.state !== 'off';
        this._call('switch', on ? 'turn_off' : 'turn_on', { entity_id: item.entity_id });
        return;
      }
      if (event.target.closest('[data-edit]')) {
        const slot = item.timeslots[0];
        const days = item.repeat_type === 'single' ? new Set() : item.weekdays.includes('daily') ? new Set(DAYS) : new Set(item.weekdays.filter((d) => DAYS.includes(d)));
        this._editing = { item, start: slot.start.slice(0, 5), stop: (slot.stop ?? slot.start).slice(0, 5), days };
        this._renderSchedules();
      }
    };
  }

  _renderForm(page) {
    const edit = this._editing;
    const picker = (key, label) => `<label>${label}<button type="button" class="time-control time-field${edit.wheel === key ? ' active' : ''}" dir="ltr" data-time="${key}" aria-expanded="${edit.wheel === key}"><span class="time-text">${esc(formatScheduleTime(edit[key], this._config?.time_format))}</span><ha-icon class="time-icon" icon="mdi:clock-outline"></ha-icon></button></label>`;
    page.innerHTML = `<div class="form"><h3 class="center" style="margin:6px 0">${edit.item ? 'Edit Schedule' : 'New Schedule'}</h3>
      <div class="times">${picker('start', 'Start')}${picker('stop', 'End')}
      ${edit.wheel ? timeWheel(edit.wheel, edit[edit.wheel], undefined, this._config?.time_format) : ''}</div>
      <div class="days">${DAYS.map((d) => `<button type="button" data-day="${d}" class="${edit.days.has(d) ? 'on' : ''}" aria-pressed="${edit.days.has(d)}">${DAY_LABEL[d]}</button>`).join('')}</div>
      <div class="muted">No days selected runs once at the next start time.</div>
      ${this._config && !this._config.command_entity && !this._config.schedule_action ? '<div class="muted">Built-in Switcher timer: up to 150 minutes, no script needed.</div>' : ''}
      <div class="actions"><button class="secondary" type="button" data-cancel>Cancel</button><button class="primary" type="button" data-save>Save</button></div>
      ${edit.item ? '<div class="add-row"><button class="secondary" type="button" data-delete style="color:var(--error-color)">Delete Schedule</button></div>' : ''}</div>`;
    page.oninput = null;
    page.onchange = (event) => {
      const input = event.target;
    };
    syncWheel(page);
    const commit = () => {
      const field = edit.wheel;
      if (!field) return;
      page.querySelectorAll?.('.wheel-col').forEach(col => {
        const v = wheelValue(col);
        if (v != null) edit[field] = setTimePart(edit[field], col.dataset.part, v, this._config?.time_format);
      });
    };
    page.querySelectorAll?.('.wheel-col').forEach((col) => {
      let timer;
      col.addEventListener('scroll', () => {
        clearTimeout(timer);
        timer = setTimeout(() => {
          const field = col.closest('[data-wheel]')?.dataset.wheel, value = wheelValue(col);
          if (!col.isConnected || field !== edit.wheel) return;
          if (!['start', 'stop'].includes(field) || !/^(?:\d{2}|AM|PM)$/.test(value || '')) return;
          edit[field] = setTimePart(edit[field], col.dataset.part, value, this._config?.time_format);
          const text = page.querySelector(`[data-time="${field}"] .time-text`);
          if (text) text.textContent = formatScheduleTime(edit[field], this._config?.time_format);
        }, 90);
      }, { passive: true });
    });
    page.onclick = async (event) => {
      // A tap outside the open dropdown only closes it, like a native picker.
      if (edit.wheel && !event.target.closest('.wheel-pop, [data-time]')) { commit(); edit.wheel = undefined; this._renderForm(page); return; }
      const timeButton = event.target.closest('[data-time]');
      if (timeButton) {
        commit();
        edit.wheel = edit.wheel === timeButton.dataset.time ? undefined : timeButton.dataset.time;
        this._renderForm(page);
        return;
      }
      if (event.target.closest('[data-wheel-done]')) { commit(); edit.wheel = undefined; this._renderForm(page); return; }
      const wheelItem = event.target.closest('[data-wheel-value]');
      if (wheelItem) {
        const col = wheelItem.closest('.wheel-col');
        const index = [...col.querySelectorAll('.wheel-item')].indexOf(wheelItem);
        col.scrollTop = index * WHEEL_ITEM; commit();
        return;
      }
      const dayButton = event.target.closest('[data-day]');
      if (dayButton) {
        const day = dayButton.dataset.day;
        if (edit.days.has(day)) edit.days.delete(day);
        else edit.days.add(day);
        dayButton.classList.toggle('on', edit.days.has(day));
        dayButton.setAttribute('aria-pressed', String(edit.days.has(day)));
        return;
      }
      if (event.target.closest('[data-cancel]')) {
        this._editing = undefined;
        this._renderSchedules();
        return;
      }
      if (event.target.closest('[data-delete]')) {
        if (this._schedBusy) return;
        if (!window.confirm('Delete this schedule?')) return;
        this._schedBusy = true;
        try {
          const ok = await this._hass.callApi('POST', 'scheduler/remove', { schedule_id: edit.item.schedule_id }).then(() => true, (error) => (this._err(error), false));
          if (!ok) return;
          this._editing = undefined;
          await this._loadSchedules();
          this._renderSchedules();
        } finally {
          this._schedBusy = false;
        }
        return;
      }
      if (event.target.closest('[data-save]')) {
        if (this._schedBusy) return;
        const payload = schedulePayload(edit, this._config, new Date(), this._hass.config?.time_zone);
        if (!payload) {
          const error = scheduleDurationError(edit, this._config);
          if (error) { this._err(error); return; }
          page.querySelector?.('input[type="time"]:invalid')?.reportValidity();
          return;
        }
        const call = edit.item
          ? this._hass.callApi('POST', 'scheduler/edit', { ...payload, schedule_id: edit.item.schedule_id })
          : this._hass.callApi('POST', 'scheduler/add', payload);
        this._schedBusy = true;
        try {
          const ok = await call.then(() => true, (error) => (this._err(error), false));
          if (!ok) return;
          this._editing = undefined;
          await this._loadSchedules();
          this._renderSchedules();
        } finally {
          this._schedBusy = false;
        }
      }
    };
  }

  /* ---------- History and costs (recorder) ---------- */

  async _runsBetween(start, end) {
    const id = this._config.entity;
    const result = await this._hass.callWS({ type: 'history/history_during_period', start_time: start.toISOString(), end_time: end.toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true });
    const runs = [];
    let onAt;
    for (const row of result[id] ?? []) {
      const state = row.s ?? row.state;
      const stamp = row.lc ?? row.lu;
      const when = stamp ? new Date(stamp * 1000) : new Date(row.last_changed ?? row.last_updated);
      if (state === 'on' && !onAt) onAt = when < start ? start : when;
      else if (state !== 'on' && onAt) {
        runs.push({ start: onAt, seconds: (when - onAt) / 1000 });
        onAt = undefined;
      }
    }
    if (onAt) runs.push({ start: onAt, seconds: (Math.min(Date.now(), end.getTime()) - onAt) / 1000, running: true });
    return runs.filter((run) => run.seconds >= 30);
  }

  /** Cost per kWh: the `price_entity` helper, else `price_per_kwh`, else this month's cost divided by this month's energy. */
  _price() {
    const fromEntity = Number(this._s(this._config.price_entity)?.state);
    if (this._config.price_entity && fromEntity > 0) return fromEntity;
    if (this._config.price_per_kwh) return Number(this._config.price_per_kwh);
    const cost = Number(this._s(this._config.cost)?.state);
    const energy = Number(this._s(this._config.energy)?.state);
    return cost > 0 && energy > 0 ? cost / energy : undefined;
  }

  async _loadHistory() {
    this._historyLoaded = true;
    const body = this._root.querySelector('.sub-body');
    body.innerHTML = '<div class="empty">Loading…</div>';
    try {
      const end = new Date();
      this._runs = await this._runsBetween(new Date(end.getTime() - this._config.history_days * 864e5), end);
      if (!this._from) {
        this._until = isoDay(end);
        this._from = isoDay(new Date(end.getTime() - 6 * 864e5));
      }
      this._months = await this._monthlyCosts();
    } catch (error) {
      this._runs = this._runs ?? [];
      this._err(error);
    }
    this._renderHistory();
  }

  async _monthlyCosts() {
    const statistic = this._config.energy_total ?? this._config.energy;
    const price = this._price();
    if (!statistic || !price) return [];
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 2, 1);
    const stats = await this._hass.callWS({ type: 'recorder/statistics_during_period', start_time: start.toISOString(), statistic_ids: [statistic], period: 'month', types: ['change'] });
    const rows = stats[statistic] ?? [];
    return [0, 1, 2].map((offset) => {
      const month = new Date(now.getFullYear(), now.getMonth() - 2 + offset, 1);
      const row = rows.find((r) => {
        const d = new Date(r.start);
        return d.getMonth() === month.getMonth() && d.getFullYear() === month.getFullYear();
      });
      return { label: month.toLocaleString('en', { month: 'long' }), cost: Math.max(0, row?.change ?? 0) * price, now: offset === 2 };
    });
  }

  async _renderCosts(body) {
    const from = new Date(`${this._from}T00:00:00`);
    const until = new Date(`${this._until}T23:59:59`);
    let seconds = 0;
    let cost;
    try {
      const runs = await this._runsBetween(from, until);
      seconds = runs.reduce((sum, run) => sum + run.seconds, 0);
      const statistic = this._config.energy_total ?? this._config.energy;
      const price = this._price();
      if (statistic && price) {
        const stats = await this._hass.callWS({ type: 'recorder/statistics_during_period', start_time: from.toISOString(), end_time: until.toISOString(), statistic_ids: [statistic], period: 'hour', types: ['change'] });
        cost = (stats[statistic] ?? []).reduce((sum, row) => sum + Math.max(0, row.change ?? 0), 0) * price;
      }
    } catch (error) {
      this._err(error);
    }
    if (this._sub !== 'costs') return;
    const months = this._months ?? [];
    const max = Math.max(...months.map((m) => m.cost), 0.01);
    body.classList.add('costs');
    body.innerHTML = `<div class="range"><label>From<input type="date" data-from value="${this._from}"></label><i></i><label>Until<input type="date" data-until value="${this._until}"></label></div>
      <div class="panel"><div class="line"><ha-icon icon="mdi:clock-outline"></ha-icon><div><div class="muted">hours of consumption</div><div class="value">${hoursText(seconds)}</div></div></div>
      <div class="line"><ha-icon icon="mdi:cash-multiple"></ha-icon><div><div class="muted">Cost of electricity consumption</div><div class="value">${cost === undefined ? '—' : `${cost.toFixed(2)} ₪`}</div></div></div>
      <div class="line price${this._config.price_entity ? ' link' : ''}" data-price><ha-icon icon="mdi:tag-outline"></ha-icon><div><div class="muted">Price per kWh${this._config.price_entity ? ' · tap to change' : this._config.price_per_kwh ? ' · set in the card editor' : this._config.cost ? ' · from the cost sensor' : ''}</div><div class="value">${this._price() === undefined ? '—' : `${this._price().toFixed(4).replace(/0+$/, '').replace(/\.$/, '')} ₪`}</div></div></div></div>
      ${months.length ? `<div class="panel chart"><h4>Comparing with Previous Months</h4><div class="bars">${months.map((m) => `<div class="${m.now ? 'now' : ''}"><em>ILS ${m.cost.toFixed(2)}</em><span style="height:${Math.max(2, Math.round((m.cost / max) * 76))}px"></span></div>`).join('')}</div><div class="months">${months.map((m) => `<span>${m.label}</span>`).join('')}</div></div>` : ''}`;
    body.querySelector('[data-price].link')?.addEventListener('click', () => this._moreInfo(this._config.price_entity));
    body.onchange = (event) => {
      if (event.target.matches('[data-from]')) this._from = event.target.value;
      if (event.target.matches('[data-until]')) this._until = event.target.value;
      if (this._from && this._until) this._renderCosts(body);
    };
  }

  _renderHistory() {
    const body = this._root.querySelector('.sub-body');
    body.onchange = null;
    body.classList.remove('costs');
    if (this._sub === 'costs') {
      this._renderCosts(body);
      return;
    }
    const runs = [...(this._runs ?? [])].sort((a, b) => b.start - a.start);
    if (!runs.length) {
      body.innerHTML = `<div class="empty">No runs in the last ${this._config.history_days} days</div>`;
      return;
    }
    const longest = Math.max(...runs.map((run) => run.seconds), 60);
    const days = new Map();
    for (const run of runs) {
      const key = isoDay(run.start);
      if (!days.has(key)) days.set(key, []);
      days.get(key).push(run);
    }
    body.innerHTML = [...days.values()].map((list) => {
      const date = list[0].start;
      const head = `${pad(date.getDate())}.${pad(date.getMonth() + 1)} ${date.toLocaleDateString('en', { weekday: 'long' })}`;
      return `<div class="day"><h4>${head}</h4>${list.map((run) => `<div class="run"><span>${pad(run.start.getHours())}:${pad(run.start.getMinutes())}</span><div class="bar"><span style="width:${Math.max(4, (run.seconds / longest) * 75)}%"></span><b>${Math.round(run.seconds / 60)} Min${run.running ? ' …' : ''}</b></div></div>`).join('')}</div>`;
    }).join('');
  }
}


/** Write a text or an attribute only when it changes: an unchanged value is not touched, so the browser has nothing
 *  to lay out again. */
const setText = (el, text) => { if (el && el.textContent !== text) el.textContent = text; };
const setAttr = (el, name, value) => { if (el && el.getAttribute(name) !== value) el.setAttribute(name, value); };

/* ---------- Cost sensors (created from the card editor) ---------- */
// Ticking "Calculate electricity costs" in the editor makes sure the sensors behind the costs exist, and uses
// what is already there first: the energy meter, a monthly meter, a price helper and a monthly cost sensor.
// Only what is missing is created, as normal HA helpers (Settings > Devices & services > Helpers), linked to the
// boiler's device. Needs an admin user.
const currencySymbol = (hass) => {
  const code = hass?.config?.currency || 'ILS';
  try { return new Intl.NumberFormat('en', { style: 'currency', currency: code, currencyDisplay: 'narrowSymbol' }).formatToParts(0).find((p) => p.type === 'currency')?.value || code; } catch { return code; }
};

/** What the cost setup would use or create. Pure: reads hass only. */
function planCostSensors(hass, config) {
  const states = hass?.states ?? {}, entities = hass?.entities ?? {};
  const has = (id) => !!id && !!states[id];
  const device = entities[config.entity]?.device_id;
  const onDevice = (id) => !!device && entities[id]?.device_id === device;
  const unit = (id) => states[id]?.attributes?.unit_of_measurement;
  const symbol = currencySymbol(hass), code = hass?.config?.currency || 'ILS';
  const find = (test) => Object.keys(states).find(test);
  const plan = {};
  plan.energy_total = has(config.energy_total) ? { use: config.energy_total }
    : (() => { const id = find((e) => e.startsWith('sensor.') && onDevice(e) && unit(e) === 'kWh' && states[e].attributes.state_class !== 'total_increasing' && !states[e].attributes.next_reset);
      return id ? { use: id, found: true } : has(config.power) ? { create: 'integration' } : undefined; })();
  plan.energy = has(config.energy) ? { use: config.energy }
    : (() => { const id = find((e) => e.startsWith('sensor.') && onDevice(e) && unit(e) === 'kWh' && /month/.test(e) && states[e].attributes.next_reset);
      return id ? { use: id, found: true } : plan.energy_total ? { create: 'utility_meter' } : undefined; })();
  plan.price_entity = has(config.price_entity) ? { use: config.price_entity }
    : (() => { const id = find((e) => e.startsWith('input_number.') && /\/kwh$/i.test(unit(e) ?? ''));
      return id ? { use: id, found: true } : { create: 'input_number' }; })();
  plan.cost = has(config.cost) ? { use: config.cost }
    : (() => { const id = find((e) => e.startsWith('sensor.') && onDevice(e) && /cost/.test(e) && [symbol, code].includes(unit(e)));
      return id ? { use: id, found: true } : plan.energy ? { create: 'template' } : undefined; })();
  return plan;
}

/** Runs a helper's config flow and returns the entity it made (helpers add their entity a moment later). */
async function sbHelperFlow(hass, handler, data, menuStep) {
  let step = await hass.callApi('POST', 'config/config_entries/flow', { handler, show_advanced_options: false });
  if (menuStep) step = await hass.callApi('POST', `config/config_entries/flow/${step.flow_id}`, { next_step_id: menuStep });
  const done = await hass.callApi('POST', `config/config_entries/flow/${step.flow_id}`, data);
  if (done.type !== 'create_entry') {
    try { await hass.callApi('DELETE', `config/config_entries/flow/${step.flow_id}`); } catch { /* already gone */ }
    throw new Error(`${handler}: ${done.errors ? Object.values(done.errors).join(', ') : done.reason ?? done.type}`);
  }
  const entry = done.result?.entry_id ?? done.result;
  for (let i = 0; i < 20; i++) {
    const list = await hass.callWS({ type: 'config/entity_registry/list' });
    const hit = list.find((e) => e.config_entry_id === entry);
    if (hit) return hit.entity_id;
    await new Promise((r) => setTimeout(r, 500));
  }
  throw new Error(`${handler}: the helper was made but its sensor did not appear`);
}

/** Uses or creates every sensor in the plan. Returns the config fields to set and a line per sensor. */
async function ensureCostSensors(hass, config) {
  // The sensors the card finds on the Switcher device by itself count too, as they do in the card.
  config = { ...detectSwitcher(hass, config.entity), ...config };
  const plan = planCostSensors(hass, config);
  const dev = hass.devices?.[hass.entities?.[config.entity]?.device_id];
  const base = (config.name || dev?.name_by_user || dev?.name || 'Boiler').trim();
  const out = {}, log = [];
  const note = (key, label, id, how) => { out[key] = id; log.push(`${label}: ${id} (${how})`); };
  const step = plan.energy_total;
  if (step?.use) note('energy_total', 'Energy (total)', step.use, step.found ? 'found' : 'in use');
  else if (step?.create) note('energy_total', 'Energy (total)', await sbHelperFlow(hass, 'integration', { name: `${base} - Energy`, source: config.power, method: 'left', round: 3, unit_prefix: 'k', unit_time: 'h' }), 'created');
  if (plan.energy?.use) note('energy', 'Energy this month', plan.energy.use, plan.energy.found ? 'found' : 'in use');
  else if (plan.energy?.create) note('energy', 'Energy this month', await sbHelperFlow(hass, 'utility_meter', { name: `${base} - Energy Monthly`, source: out.energy_total, cycle: 'monthly', offset: 0, tariffs: [], net_consumption: false, delta_values: false, periodically_resetting: true, always_available: true }), 'created');
  if (plan.price_entity.use) {
    note('price_entity', 'Price per kWh', plan.price_entity.use, plan.price_entity.found ? 'found' : 'in use');
    const now = Number(hass.states[plan.price_entity.use]?.state), typed = Number(config.price_per_kwh);
    if (typed > 0 && now > 0 && Math.abs(now - typed) > 1e-6) log.push(`Note: the helper's price (${now}) is used, not the typed price (${typed}). Tap the price in the card to change it.`);
  }
  else {
    const made = await hass.callWS({ type: 'input_number/create', name: 'Electricity - Price', min: 0, max: 5, step: 0.0001, mode: 'box', unit_of_measurement: `${currencySymbol(hass)}/kWh`, icon: 'mdi:cash' });
    const id = `input_number.${made.id}`;
    for (let i = 0; i < 10 && !hass.states?.[id]; i++) await new Promise((r) => setTimeout(r, 300));
    if (Number(config.price_per_kwh) > 0) await hass.callService('input_number', 'set_value', { entity_id: id, value: Number(config.price_per_kwh) });
    note('price_entity', 'Price per kWh', id, 'created');
  }
  if (plan.cost?.use) note('cost', 'Cost this month', plan.cost.use, plan.cost.found ? 'found' : 'in use');
  else if (plan.cost?.create) {
    const state = `{{ (states('${out.energy}') | float(0) * states('${out.price_entity}') | float(0)) | round(2) }}`;
    const device = hass.entities?.[config.entity]?.device_id;
    note('cost', 'Cost this month', await sbHelperFlow(hass, 'template', { name: `${base} - Cost Monthly`, state, state_class: 'measurement', unit_of_measurement: currencySymbol(hass), ...(device ? { device_id: device } : {}) }, 'sensor'), 'created');
  }
  if (!out.energy_total) log.push('Energy: no power or energy sensor to count from, so costs can not be worked out yet');
  return { config: out, log };
}

// ---------- Control setup (from the editor): timer, scripts and a control & safety automation ----------
// Like the cost setup: uses what the card is already given or what exists, creates only what is missing, never a
// second automation next to one that already runs this boiler's timer. Everything it makes is a normal HA helper,
// script or automation, named after the boiler, and says it was made by this card.
const SB_MARK = 'Made by the Switcher Boiler card.';
/* Who gets the messages: the targets picked in the card, "All phones" (every phone of the Home Assistant app) or
   "Home Assistant notifications". Empty: the phone of whoever sets up the card, else Home Assistant notifications. */
const SB_ALL_PHONES = 'all_phones', SB_HA = 'persistent_notification';
const sbObjId = (id) => String(id ?? '').split('.')[1] ?? '';
const sbPhones = (hass) => {
  const ents = Object.entries(hass?.entities ?? {}).filter(([id, e]) => id.startsWith('notify.') && e?.platform === 'mobile_app').map(([id]) => id);
  return ents.length ? ents : Object.keys(hass?.services?.notify ?? {}).filter((x) => x.startsWith('mobile_app_')).map((x) => `notify.${x}`);
};
/** The phone of whoever sets up the card, through their person: a tracker on the same device, a phone with the same
    name as a tracker, or the one phone named after them. */
const sbMyPhone = (hass) => {
  const me = hass?.user?.id; if (!me) return undefined;
  const person = Object.entries(hass.states ?? {}).find(([id, st]) => id.startsWith('person.') && st?.attributes?.user_id === me)?.[1];
  const phones = Object.entries(hass.entities ?? {}).filter(([id, e]) => id.startsWith('notify.') && e?.platform === 'mobile_app');
  const trackers = [].concat(person?.attributes?.device_trackers ?? []);
  for (const tr of trackers) { const dev = hass.entities?.[tr]?.device_id; const n = dev && phones.find(([, e]) => e?.device_id === dev); if (n) return n[0]; }
  for (const tr of trackers) { const n = phones.find(([id]) => sbObjId(id) === sbObjId(tr)); if (n) return n[0]; }
  const first = String(person?.attributes?.friendly_name ?? hass.user?.name ?? '').trim().split(/\s+/)[0]?.toLowerCase();
  const named = first ? phones.filter(([, e]) => String(hass.devices?.[e?.device_id]?.name_by_user || hass.devices?.[e?.device_id]?.name || '').toLowerCase().startsWith(first)) : [];
  return named.length === 1 ? named[0][0] : undefined;
};
/** The picked targets with "All phones" spelled out; nothing picked: your phone, else Home Assistant notifications. */
const sbTargets = (hass, list) => {
  const out = [];
  for (const t of [].concat(list ?? []).filter(Boolean)) (t === SB_ALL_PHONES ? sbPhones(hass) : [t]).forEach((x) => { if (!out.includes(x)) out.push(x); });
  if (out.length) return out;
  const p = sbMyPhone(hass); return p ? [p] : [SB_HA];
};
const sbObj = (id) => String(id || '').split('.')[1] || 'boiler';
const sbBase = (hass, config) => {
  const dev = hass?.devices?.[hass?.entities?.[config.entity]?.device_id];
  return (config.name || dev?.name_by_user || dev?.name || 'Boiler').trim();
};
const SB_DUR = (secs) => `{{ '%02d:%02d:%02d' | format((${secs}) // 3600, ((${secs}) % 3600) // 60, (${secs}) % 60) }}`;

/** The solar collector valve, run by the same automation (needs a valve, switch, light or input_boolean; a
 * binary_sensor only shows in the card). It opens on a sunny day (weather sunny or partly cloudy, when a weather
 * entity is set; the sun at least 20° high) while the boiler is off, and closes as soon as the boiler turns on, so the
 * collectors do not take heat back. With a water temperature sensor it keeps the peak since the valve opened and
 * closes once the water falls 1 °C below it (after 30 minutes); after such a drop it stays closed until the next day.
 * It also closes when the sun gets low, the weather turns, and after a power cut. */
const SB_SOLAR_DOMAINS = ['valve', 'switch', 'light', 'input_boolean'];
function sbSolarPart(ids) {
  const v = ids.solar_valve;
  if (!v || !SB_SOLAR_DOMAINS.includes(v.split('.')[0])) return undefined;
  const isValve = v.startsWith('valve.');
  const target = { entity_id: v };
  const open = { action: isValve ? 'valve.open_valve' : 'homeassistant.turn_on', target };
  const close = { action: isValve ? 'valve.close_valve' : 'homeassistant.turn_off', target };
  const isOpen = `(is_state('${v}', 'open') or is_state('${v}', 'on'))`;
  const peakHelper = ids.temperature && ids.solar_peak && ids.solar_drop;
  const vars = {
    valve_open: `{{ ${isOpen} }}`,
    boiler_on: `{{ is_state('${ids.entity}', 'on') }}`,
    sun_ok: "{{ state_attr('sun.sun', 'elevation') | float(0) >= 20 }}",
    weather_ok: ids.weather ? `{{ states('${ids.weather}') in ['sunny', 'partlycloudy'] }}` : '{{ true }}',
    ...(peakHelper ? {
      temp: `{{ states('${ids.temperature}') | float(-1) }}`,
      peak: `{{ states('${ids.solar_peak}') | float(0) }}`,
      open_minutes: `{{ ((now() - states['${v}'].last_changed).total_seconds() / 60) | round(0) }}`,
      dropped_today: `{% set d = as_datetime(states('${ids.solar_drop}')) %}{{ d is not none and d.date() == now().date() }}`,
    } : {}),
  };
  vars.want_open = peakHelper ? '{{ not boiler_on and sun_ok and weather_ok and not dropped_today and temp >= 0 }}' : '{{ not boiler_on and sun_ok and weather_ok }}';
  const known = { condition: 'template', value_template: `{{ states('${v}') in ['open', 'closed', 'on', 'off'] }}` };
  const triggers = [
    { trigger: 'state', entity_id: ids.entity, to: 'off', for: { minutes: 1 }, id: 'solar_check' },
    { trigger: 'numeric_state', entity_id: 'sun.sun', attribute: 'elevation', above: 20, id: 'solar_check' },
    { trigger: 'numeric_state', entity_id: 'sun.sun', attribute: 'elevation', below: 20, id: 'solar_check' },
    { trigger: 'time_pattern', minutes: '/15', id: 'solar_check' },
    { trigger: 'state', entity_id: v, from: 'unavailable', for: { minutes: 1 }, id: 'solar_check' },
    { trigger: 'homeassistant', event: 'start', id: 'solar_check' },
    ...(ids.weather ? [{ trigger: 'state', entity_id: ids.weather, for: { minutes: 20 }, id: 'solar_check' }] : []),
    // Only while the valve is open: a new peak, or the drop below it (not every reading of the sensor).
    ...(peakHelper ? [
      { trigger: 'template', value_template: `{{ ${isOpen} and is_number(states('${ids.temperature}')) and states('${ids.temperature}') | float > states('${ids.solar_peak}') | float(0) }}`, id: 'solar_temp' },
      { trigger: 'template', value_template: `{{ ${isOpen} and is_number(states('${ids.temperature}')) and (now() - states['${v}'].last_changed).total_seconds() >= 1800 and states('${ids.temperature}') | float <= states('${ids.solar_peak}') | float(0) - 1 }}`, id: 'solar_temp' },
    ] : []),
  ];
  const setPeak = { action: 'input_number.set_value', target: { entity_id: ids.solar_peak }, data: { value: '{{ temp }}' } };
  const branches = [
    ...(peakHelper ? [{ conditions: [{ condition: 'trigger', id: 'solar_temp' }, known, { condition: 'template', value_template: `{{ ${isOpen} }}` }], sequence: [{ variables: vars }, { choose: [
      { conditions: [{ condition: 'template', value_template: '{{ temp >= 0 and temp > peak }}' }], sequence: [setPeak] },
      { conditions: [{ condition: 'template', value_template: '{{ temp >= 0 and open_minutes >= 30 and temp <= peak - 1 }}' }],
        sequence: [close, { action: 'input_datetime.set_datetime', target: { entity_id: ids.solar_drop }, data: { datetime: "{{ now().strftime('%Y-%m-%d %H:%M:%S') }}" } }] },
    ] }] }] : []),
    { conditions: [{ condition: 'trigger', id: 'solar_check' }, known], sequence: [{ variables: vars }, { choose: [
      { conditions: [{ condition: 'template', value_template: '{{ valve_open and not want_open }}' }], sequence: [close] },
      { conditions: [{ condition: 'template', value_template: '{{ not valve_open and want_open }}' }], sequence: [...(peakHelper ? [setPeak] : []), open] },
    ] }] },
  ];
  return {
    triggers, branches,
    closeIfOpen: { if: [{ condition: 'template', value_template: `{{ ${isOpen} }}` }], then: [{ ...close, continue_on_error: true }] },
    description: `Runs the solar collector valve: opens it on a sunny day while the boiler is off${peakHelper ? ', closes it once the water falls 1 °C below its peak since the valve opened (it then stays closed until the next day)' : ''}, and closes it when the boiler turns on, the sun gets low or the weather turns.`,
  };
}

/** The two scripts, the scheduled-run script and the automation for one boiler. Pure.
    ids: entity, timer, reason, temperature?, max_temperature?, auto_shutdown?; opts: { notify: [], tag }. */
function buildBoilerControl(ids, base, opts = {}, isEntity = () => false) {
  const sw = { entity_id: ids.entity }, tm = { entity_id: ids.timer }, rs = { entity_id: ids.reason };
  const reason = (value) => ({ action: 'input_text.set_value', target: rs, data: { value } });
  const tag = opts.tag || 'boiler';
  const targets = [].concat(opts.notify ?? []).filter(Boolean);
  // The message title is the boiler's name, e.g. "🚿 Boiler".
  const title = `🚿 ${base}`;
  // A title, one sentence, then the details on one line ("Runtime: … · Water: …").
  const send = (sentence, details) => targets.map((t) => {
    const message = details ? `${sentence}\n${details}` : sentence;
    if (t === SB_HA) return { action: 'persistent_notification.create', data: { title, message, notification_id: `${tag}_message` }, continue_on_error: true };
    return isEntity(t)
      ? { action: 'notify.send_message', target: { entity_id: t }, data: { title, message }, continue_on_error: true }
      : { action: t, data: { title, message }, continue_on_error: true };
  });
  const hasTemp = !!(ids.temperature && ids.max_temperature);
  // A Switcher has its own timer (up to 150 minutes): runs that fit use it, so the boiler turns itself off even when
  // Home Assistant is down. Longer runs, and any other switch, turn on plainly and the Home Assistant timer ends them.
  const turnOn = (mins) => (ids.switcher
    ? { choose: [{ conditions: [{ condition: 'template', value_template: `{{ (${mins}) | int(0) <= 150 }}` }],
        sequence: [{ action: 'switcher_kis.turn_on_with_timer', target: sw, data: { timer_minutes: `{{ [1, (${mins}) | int(1)] | max }}` } }] }],
      default: [{ action: 'switch.turn_on', target: sw }] }
    : { action: 'switch.turn_on', target: sw });
  const water = ids.temperature ? `{% if is_number(states('${ids.temperature}')) %} · Water: {{ states('${ids.temperature}') | float | round(1) }}°C{% endif %}` : '';
  const run = {
    alias: `${base} - Run Timer`,
    description: `Turns ${base} on for the given minutes; the timer turns it off. ${SB_MARK}`,
    icon: 'mdi:water-boiler', mode: 'restart',
    fields: { minutes: { name: 'Minutes', required: true, default: 30, selector: { number: { min: 1, max: 1440, step: 1, unit_of_measurement: 'min' } } } },
    sequence: [
      reason('timer'),
      { action: 'timer.start', target: tm, data: { duration: SB_DUR('(minutes | int(30)) * 60') } },
      turnOn('minutes | int(30)'),
    ],
  };
  const off = {
    alias: `${base} - Turn Off`,
    description: `Turns ${base} off and stops its timer. ${SB_MARK}`,
    icon: 'mdi:water-boiler-off', mode: 'single',
    sequence: [
      reason('manual'),
      { action: 'timer.cancel', target: tm },
      { action: 'switch.turn_off', target: sw },
    ],
  };
  // Started by a Scheduler slot tagged with the card's tag: runs until that slot ends, however long it is.
  const slotEnd = `{% set fired = now().strftime('%H:%M') %}{% set ns = namespace(stop='') %}`
    + `{% for s in states.switch | selectattr('entity_id', 'match', '^switch[.]schedule_') %}`
    + `{% set tags = s.attributes.get('tags', []) %}{% set tags = [tags] if tags is string else tags %}`
    + `{% set slots = s.attributes.get('timeslots', []) %}{% set slots = slots.split(',') if slots is string else slots %}`
    + `{% if '${tag}' in tags and ns.stop == '' %}{% for slot in slots %}{% set p = (slot | string | trim).split(' - ') %}`
    + `{% if p | count == 2 and (p[0] | trim)[:5] == fired %}{% set ns.stop = p[1] | trim %}{% endif %}{% endfor %}{% endif %}{% endfor %}{{ ns.stop }}`;
  const scheduled = {
    alias: `${base} - Scheduled Run`,
    description: `Runs ${base} until the end of the Scheduler time slot (tag "${tag}") that just started. ${SB_MARK}`,
    icon: 'mdi:calendar-clock', mode: 'restart',
    sequence: [
      { variables: { stop: slotEnd } },
      { variables: { secs: "{% if stop %}{% set a = now() %}{% set b = today_at(stop) %}{% set b = b + timedelta(days=1) if b <= a else b %}{{ (as_timestamp(b) - as_timestamp(a)) | int }}{% else %}0{% endif %}" } },
      { if: [{ condition: 'template', value_template: '{{ secs | int > 0 }}' }],
        then: [reason('scheduled'), { action: 'timer.start', target: tm, data: { duration: SB_DUR('secs | int') } }, turnOn('((secs | int) + 59) // 60')],
        else: [{ stop: 'No time slot of this boiler started now' }] },
    ],
  };
  const triggers = [
    { trigger: 'state', entity_id: ids.entity, from: 'off', to: 'on', id: 'on' },
    { trigger: 'state', entity_id: ids.entity, from: 'on', to: 'off', id: 'off' },
    { trigger: 'event', event_type: 'timer.finished', event_data: { entity_id: ids.timer }, id: 'timer_done' },
  ];
  if (hasTemp) triggers.push({ trigger: 'template', value_template: `{{ is_number(states('${ids.temperature}')) and states('${ids.temperature}') | float >= states('${ids.max_temperature}') | float(50) }}`, id: 'too_hot' });
  // Safety: the water sensor stops reporting while heating, so the temperature limit can not work.
  if (ids.temperature) triggers.push({ trigger: 'state', entity_id: ids.temperature, to: ['unavailable', 'unknown'], for: '00:02:00', id: 'sensor_lost' });
  // Safety: a backup runtime limit for runs without a timer. With the device's own auto-off it waits 10 minutes past it
  // (the device's limit stays the one that works); without one it stops a run after 3 hours.
  const limitMins = ids.auto_shutdown
    ? `{{ (states('${ids.auto_shutdown}') | int(0) + 10) if states('${ids.auto_shutdown}') | int(0) > 0 else 180 }}`
    : '180';
  triggers.push({ trigger: 'state', entity_id: ids.entity, to: 'on', for: { minutes: limitMins }, id: 'runtime_limit' });
  // Safety: a run that should have started (its timer runs) but the switch stayed off, and an automatic stop the
  // switch did not follow.
  const autoOffReasons = ['timer_end', 'scheduled_end', 'too_hot', 'blocked', 'sensor_lost', 'runtime_limit'];
  triggers.push({ trigger: 'template', value_template: `{{ is_state('${ids.entity}', 'off') and is_state('${ids.timer}', 'active') }}`, for: '00:00:45', id: 'failed_on' });
  triggers.push({ trigger: 'template', value_template: `{{ is_state('${ids.entity}', 'on') and states('${ids.reason}') in ['${autoOffReasons.join("', '")}'] }}`, for: '00:01:00', id: 'failed_off' });
  const stopTimer = { if: [{ condition: 'state', entity_id: ids.timer, state: 'active' }], then: [{ action: 'timer.cancel', target: tm }] };
  const solar = sbSolarPart(ids);
  if (solar) triggers.push(...solar.triggers);
  const until = `{{ as_timestamp(state_attr('${ids.timer}', 'finishes_at')) | timestamp_custom('%H:%M') }}`;
  const onBranch = [
    ...(solar ? [solar.closeIfOpen] : []),
    { delay: '00:00:02' },
    { condition: 'state', entity_id: ids.entity, state: 'on' },
    { choose: [
      ...(hasTemp ? [{ conditions: [{ condition: 'template', value_template: `{{ is_number(states('${ids.temperature}')) and states('${ids.temperature}') | float >= states('${ids.max_temperature}') | float(50) }}` }],
        sequence: [reason('blocked'), stopTimer, { action: 'switch.turn_off', target: sw }] }] : []),
      { conditions: [{ condition: 'state', entity_id: ids.timer, state: 'active' }, { condition: 'state', entity_id: ids.reason, state: 'scheduled' }],
        sequence: send(`${base} turned on by its schedule.`, `Until: ${until}${water}`) },
      { conditions: [{ condition: 'state', entity_id: ids.timer, state: 'active' }],
        sequence: [reason('timer'), ...send(`${base} turned on.`, `Timer: {{ state_attr('${ids.timer}', 'duration') }} · Until: ${until}${water}`)] },
    ], default: [reason('manual'), ...send(`${base} was turned on by hand.`, water ? water.replace(' · ', '') : '')] },
  ];
  const runtime = "{% set s = (as_timestamp(trigger.to_state.last_changed) - as_timestamp(trigger.from_state.last_changed)) | int(0) %}{% set m = s // 60 %}{{ (m // 60 ~ ' h ' if m >= 60 else '') ~ (m % 60) ~ ' min' }}";
  const offMsg = (reasonValue, sentence) => ({ conditions: [{ condition: 'template', value_template: `{{ why == '${reasonValue}' }}` }], sequence: send(sentence, `Runtime: {{ runtime }}${water}`) });
  const autoOff = ids.auto_shutdown ? [{
    conditions: [{ condition: 'template', value_template: `{{ why in ['manual', 'timer', 'scheduled'] and (states('${ids.auto_shutdown}') | float(0)) > 0 and (as_timestamp(trigger.to_state.last_changed) - as_timestamp(trigger.from_state.last_changed)) >= (states('${ids.auto_shutdown}') | float(0)) * 60 - 90 }}` }],
    sequence: send(`${base} turned itself off at its auto-off limit.`, `Runtime: {{ runtime }}${water}`),
  }] : [];
  const offBranch = [
    // Ended by the device's own timer a moment before the Home Assistant timer: that is still the timer's end.
    { variables: { why: `{% set r = states('${ids.reason}') %}{% set f = state_attr('${ids.timer}', 'finishes_at') %}{% if r in ['timer', 'scheduled'] and f and (as_timestamp(f) - as_timestamp(now())) <= 90 %}{{ r ~ '_end' if r == 'scheduled' else 'timer_end' }}{% else %}{{ r }}{% endif %}`, runtime } },
    stopTimer,
    ...(targets.length ? [{ choose: [
      offMsg('timer_end', `${base} turned off: its timer finished.`),
      offMsg('scheduled_end', `${base} turned off: its schedule finished.`),
      ...(hasTemp ? [offMsg('too_hot', `${base} turned off: the water reached {{ states('${ids.max_temperature}') | int(50) }}°C.`),
        { conditions: [{ condition: 'template', value_template: "{{ why == 'blocked' }}" }], sequence: send(`${base} was not heated: the water was already hot.`, water.replace(' · ', '')) }] : []),
      ...(ids.temperature ? [offMsg('sensor_lost', `${base} turned off: its temperature sensor stopped reporting.`)] : []),
      offMsg('runtime_limit', `${base} turned off: it ran past its runtime limit.`),
      ...autoOff,
      offMsg('timer', `${base} was turned off before its timer finished.`),
      offMsg('scheduled', `${base} was turned off before its schedule ended.`),
    ], default: send(`${base} was turned off.`, `Runtime: {{ runtime }}${water}`) }] : []),
    reason('idle'),
  ];
  const automation = {
    alias: `${base} - Control & Safety${solar ? ' & Solar' : ''}`,
    description: `Turns ${base} off when its timer or schedule ends${hasTemp ? ' or the water is hot enough' : ''}${ids.temperature ? ', when its temperature sensor stops reporting' : ''}, and past a backup runtime limit; warns when it did not turn on or off${targets.length ? ', and tells ' + targets.join(', ') + ' when it turns on and off' : ''}.${solar ? ' ' + solar.description : ''} ${SB_MARK}`,
    mode: 'queued', max: 10,
    triggers,
    conditions: [],
    actions: [{ choose: [
      { conditions: [{ condition: 'trigger', id: 'on' }], sequence: onBranch },
      { conditions: [{ condition: 'trigger', id: 'timer_done' }, { condition: 'state', entity_id: ids.entity, state: 'on' }],
        sequence: [{ if: [{ condition: 'state', entity_id: ids.reason, state: 'scheduled' }], then: [reason('scheduled_end')], else: [reason('timer_end')] }, { action: 'switch.turn_off', target: sw }] },
      ...(hasTemp ? [{ conditions: [{ condition: 'trigger', id: 'too_hot' }, { condition: 'state', entity_id: ids.entity, state: 'on' }],
        sequence: [reason('too_hot'), stopTimer, { action: 'switch.turn_off', target: sw }] }] : []),
      ...(ids.temperature ? [{ conditions: [{ condition: 'trigger', id: 'sensor_lost' }, { condition: 'state', entity_id: ids.entity, state: 'on' }],
        sequence: [reason('sensor_lost'), stopTimer, { action: 'switch.turn_off', target: sw }] }] : []),
      { conditions: [{ condition: 'trigger', id: 'runtime_limit' }, { condition: 'state', entity_id: ids.entity, state: 'on' }, { condition: 'state', entity_id: ids.timer, state: 'idle' }],
        sequence: [reason('runtime_limit'), { action: 'switch.turn_off', target: sw }] },
      { conditions: [{ condition: 'trigger', id: 'failed_on' }, { condition: 'state', entity_id: ids.entity, state: 'off' }],
        sequence: [stopTimer, reason('idle'), ...send(`${base} did not turn on.`, 'Check the switch and its connection.')] },
      { conditions: [{ condition: 'trigger', id: 'failed_off' }, { condition: 'state', entity_id: ids.entity, state: 'on' }],
        sequence: [{ action: 'switch.turn_off', target: sw, continue_on_error: true },
          { wait_template: `{{ is_state('${ids.entity}', 'off') }}`, timeout: '00:00:30', continue_on_timeout: true },
          { if: [{ condition: 'state', entity_id: ids.entity, state: 'on' }], then: send(`${base} did not turn off. Turn it off by hand now.`, `Reason: {{ states('${ids.reason}') | replace('_', ' ') }}`) }] },
      { conditions: [{ condition: 'trigger', id: 'off' }], sequence: offBranch },
      ...(solar ? solar.branches : []),
    ] }],
  };
  return { run, off, scheduled, automation, scheduleAction: { service: 'script.turn_on', service_data: { entity_id: `script.${opts.scheduledId}` } } };
}

/** Uses or creates the timer, helpers, scripts and the automation. Returns the config fields to set and a line each. */
async function ensureBoilerControl(hass, config) {
  if (config.command_entity) return { config: {}, log: ['Command helper configured; use your existing automation. No scripts or automation were created.'] };
  // The sensors the card finds on the Switcher device by itself count too, as they do in the card.
  config = { ...detectSwitcher(hass, config.entity), ...config };
  const base = sbBase(hass, config), obj = sbObj(config.entity);
  const states = hass.states ?? {};
  const out = {}, log = [];
  const ours = async (kind, id) => { try { const c = await hass.callApi('GET', `config/${kind}/config/${id}`); return String(c.description || '').includes(SB_MARK) ? c : null; } catch { return undefined; } };
  const waitFor = async (id) => { for (let i = 0; i < 20 && !hass.states?.[id]; i++) await new Promise((r) => setTimeout(r, 300)); return id; };
  // Already run by another automation (it uses this boiler's timer)? Then nothing is added next to it.
  if (config.timer && states[config.timer]) {
    const rel = await hass.callWS({ type: 'search/related', item_type: 'entity', item_id: config.timer }).catch(() => ({}));
    const others = [];
    for (const a of rel.automation ?? []) { const cfg = await hass.callApi('GET', `config/automation/config/${states[a]?.attributes?.id}`).catch(() => null); if (!cfg || !String(cfg.description || '').includes(SB_MARK)) others.push(states[a]?.attributes?.friendly_name || a); }
    if (others.length && config.run_script && config.off_script) {
      log.push(`Already set up: ${others.join(', ')} runs this boiler with ${config.timer}, ${config.run_script} and ${config.off_script}. Nothing was added.`);
      return { config: {}, log };
    }
  }
  // Timer
  if (config.timer && states[config.timer]) { out.timer = config.timer; log.push(`Timer: ${config.timer} (in use)`); }
  else { const made = await hass.callWS({ type: 'timer/create', name: `${base} - Timer`, icon: 'mdi:timer-outline', restore: true }); out.timer = await waitFor(`timer.${made.id}`); log.push(`Timer: ${out.timer} (created)`); }
  // Why it turned on or off, for the messages and the timer/schedule ends.
  let reasonEntity = Object.keys(states).find((e) => e.startsWith('input_text.') && [`${base} reason`, `${base} - Reason`].includes(states[e].attributes.friendly_name));
  if (reasonEntity) log.push(`Reason helper: ${reasonEntity} (found)`);
  else { const made = await hass.callWS({ type: 'input_text/create', name: `${base} - Reason`, max: 32, icon: 'mdi:information-outline' }); reasonEntity = await waitFor(`input_text.${made.id}`); log.push(`Reason helper: ${reasonEntity} (created)`); }
  // Max temperature, when the card knows the water temperature.
  if (config.temperature && !config.max_temperature) {
    const made = await hass.callWS({ type: 'input_number/create', name: `${base} - Max Temperature`, min: 30, max: 80, step: 1, initial: 50, mode: 'slider', unit_of_measurement: '°C', icon: 'mdi:thermometer-high' });
    out.max_temperature = await waitFor(`input_number.${made.id}`); log.push(`Max temperature: ${out.max_temperature} (created, 50°C)`);
  }
  const ids = { entity: config.entity, timer: out.timer, reason: reasonEntity, temperature: config.temperature, max_temperature: out.max_temperature ?? config.max_temperature, auto_shutdown: config.auto_shutdown,
    switcher: hass.entities?.[config.entity]?.platform === 'switcher_kis' };
  // Solar collector valve: the weather entity (the one set in the card, else the first one) and, with a water
  // temperature sensor, a peak temperature and a "closed on drop" helper.
  if (config.solar_valve && SB_SOLAR_DOMAINS.includes(config.solar_valve.split('.')[0])) {
    ids.solar_valve = config.solar_valve;
    ids.weather = config.weather && states[config.weather] ? config.weather : Object.keys(states).find((e) => e.startsWith('weather.'));
    if (ids.weather) log.push(`Weather: ${ids.weather} (${config.weather ? 'in use' : 'found'})`);
    if (config.temperature) {
      const find = (domain, names) => Object.keys(states).find((e) => e.startsWith(`${domain}.`) && names.includes(states[e].attributes.friendly_name));
      ids.solar_peak = find('input_number', [`${base} Solar Peak Temperature`, `${base} - Solar Peak Temperature`]);
      if (ids.solar_peak) log.push(`Solar peak: ${ids.solar_peak} (found)`);
      else { const made = await hass.callWS({ type: 'input_number/create', name: `${base} - Solar Peak Temperature`, min: 0, max: 100, step: 0.1, mode: 'box', unit_of_measurement: '°C', icon: 'mdi:solar-power-variant' }); ids.solar_peak = await waitFor(`input_number.${made.id}`); log.push(`Solar peak: ${ids.solar_peak} (created)`); }
      ids.solar_drop = find('input_datetime', [`${base} Solar Valve Closed On Drop`, `${base} - Solar Valve Closed On Drop`]);
      if (ids.solar_drop) log.push(`Solar closed on drop: ${ids.solar_drop} (found)`);
      else { const made = await hass.callWS({ type: 'input_datetime/create', name: `${base} - Solar Valve Closed On Drop`, has_date: true, has_time: true, icon: 'mdi:solar-power-variant-outline' }); ids.solar_drop = await waitFor(`input_datetime.${made.id}`); log.push(`Solar closed on drop: ${ids.solar_drop} (created)`); }
    }
  }
  const sid = { run: `${obj}_run_timer_card`, off: `${obj}_off_card`, scheduled: `${obj}_scheduled_run_card` };
  const notify = [].concat(config.control?.notify ?? []).filter(Boolean).length ? config.control.notify : sbTargets(hass, []);
  out.control = { ...(config.control ?? {}), notify };
  const built = buildBoilerControl(ids, base, { notify: sbTargets(hass, notify), tag: config.schedule_tag || 'boiler', scheduledId: sid.scheduled }, (t) => !!hass.states[t]);
  // Scripts: the card's own are written (again); scripts picked in the editor stay as they are.
  for (const [key, field, script] of [['run', 'run_script', built.run], ['off', 'off_script', built.off], ['scheduled', null, built.scheduled]]) {
    if (field && config[field] && states[config[field]] && !(await ours('script', sbObj(config[field])))) { log.push(`${script.alias}: ${config[field]} (in use)`); continue; }
    const had = await ours('script', sid[key]);
    await hass.callApi('POST', `config/script/config/${sid[key]}`, script);
    const id = await waitFor(`script.${sid[key]}`);
    if (field) out[field] = id;
    log.push(`${script.alias}: ${id} (${had ? 'updated' : 'created'})`);
  }
  out.schedule_action = built.scheduleAction;
  // Automation
  const aid = `switcher_boiler_card_${obj}`;
  const had = await ours('automation', aid);
  await hass.callApi('POST', `config/automation/config/${aid}`, built.automation);
  let ent;
  for (let i = 0; i < 20 && !ent; i++) { ent = Object.keys(hass.states).find((e) => e.startsWith('automation.') && hass.states[e].attributes?.id === aid); if (!ent) await new Promise((r) => setTimeout(r, 300)); }
  log.push(`${built.automation.alias}: ${ent ?? aid} (${had ? 'updated' : 'created'})`);
  return { config: out, log };
}

/** Heating source chip (optional, needs solar_valve): Solar while the solar collector valve is open,
 * Electric while the boiler switch is on, hidden when neither heats the water. */
function solarState(hass, config, boilerOn) {
  if (!config.solar_valve) return undefined;
  const state = hass.states[config.solar_valve]?.state;
  if (['on', 'open', 'opening'].includes(state)) return { kind: 'solar', text: 'Solar', icon: 'mdi:solar-power-variant', title: 'Heating from the sun' };
  if (boilerOn) return { kind: 'electric', text: 'Electric', icon: 'mdi:flash', title: 'Heating with electricity' };
  return undefined;
}

const SB_ENT = (domain) => ({ entity: { domain } });
const SB_SCHEMA = [
  { name: 'entity', required: true, selector: SB_ENT('switch') },
  { name: 'name', selector: { text: {} } },
  { name: 'logo', selector: { text: {} } },
  { type: 'grid', name: '', schema: [
    { name: 'temperature', selector: SB_ENT('sensor') },
    { name: 'current', selector: SB_ENT('sensor') },
    { name: 'power', selector: SB_ENT('sensor') },
    { name: 'remaining', selector: SB_ENT('sensor') },
    { name: 'auto_shutdown', selector: SB_ENT('sensor') },
    { name: 'max_temperature', selector: SB_ENT(['input_number', 'number']) },
    { name: 'energy', selector: SB_ENT('sensor') },
    { name: 'energy_total', selector: SB_ENT('sensor') },
    { name: 'solar_valve', selector: SB_ENT(['light', 'switch', 'valve', 'binary_sensor', 'input_boolean']) },
    { name: 'weather', selector: SB_ENT('weather') },
  ] },
  { type: 'grid', name: '', schema: [
    { name: 'timer', selector: SB_ENT('timer') },
    { name: 'command_entity', selector: SB_ENT('input_text') },
    { name: 'run_script', selector: SB_ENT('script') },
    { name: 'off_script', selector: SB_ENT('script') },
    { name: 'time_format', selector: { select: { mode: 'dropdown', options: [{ value: '24h', label: '24h' }, { value: '12h', label: '12h (AM/PM)' }] } } },
    { name: 'schedule_tag', selector: { text: {} } },
    // One price for the cost: a number typed here, or the price helper below (it wins when both are set).
    { name: 'price_per_kwh', selector: { number: { min: 0, step: 0.0001, mode: 'box' } } },
    { name: 'dial_max', selector: { number: { min: 10, max: 180, step: 5, mode: 'box', unit_of_measurement: 'min' } } },
    { name: 'max_minutes', selector: { number: { min: 5, max: 1440, step: 5, mode: 'box', unit_of_measurement: 'min' } } },
    { name: 'history_days', selector: { number: { min: 1, max: 90, step: 1, mode: 'box' } } },
  ] },
  { name: 'costs', selector: { boolean: {} } },
  { type: 'grid', name: '', schema: [
    { name: 'price_entity', selector: SB_ENT('input_number') },
    { name: 'cost', selector: SB_ENT('sensor') },
  ] },
];
/** Where messages can go: the notify entities and the notify services of this Home Assistant. */
const sbNotifyTargets = (hass) => [
  { value: SB_ALL_PHONES, label: 'All phones (Home Assistant app)' },
  { value: SB_HA, label: 'Home Assistant notifications' },
  ...Object.keys(hass?.states ?? {}).filter((id) => id.startsWith('notify.')).map((id) => ({ value: id, label: hass.states[id].attributes.friendly_name || id })),
  ...Object.keys(hass?.services?.notify ?? {}).filter((x) => !['send_message', 'persistent_notification', 'notify'].includes(x)).map((x) => ({ value: `notify.${x}`, label: `notify.${x}` })),
];
const sbSchema = (hass) => [...SB_SCHEMA,
  { type: 'expandable', name: 'control', title: 'Timer, scripts and automation', icon: 'mdi:script-text-play-outline', schema: [
    { name: 'notify', selector: { select: { multiple: true, mode: 'dropdown', custom_value: true, options: sbNotifyTargets(hass) } } },
    { name: 'make', selector: { boolean: {} } },
  ] },
];
const SB_LABELS = { time_format: 'Schedule clock format', entity: 'Boiler switch', name: 'Name', logo: 'Logo (optional, local URL)', temperature: 'Water temperature sensor', current: 'Current sensor (A)', power: 'Power sensor (W)', remaining: 'Shutdown time / remaining time sensor', auto_shutdown: 'Auto-off sensor', max_temperature: 'Max temperature (input_number / number)', energy: 'Energy sensor (monthly)', energy_total: 'Energy sensor (total)', solar_valve: 'Solar collector valve (optional: shows Solar or Electric; the automation opens it on sunny days)', weather: 'Weather (for the solar valve; default: the first one)', cost: 'Cost sensor', timer: 'Timer', command_entity: 'Automation command helper (optional; replaces script actions)', run_script: 'Run script (optional; leave empty for built-in timer)', off_script: 'Off script (optional; leave empty for direct switch control)', schedule_tag: 'Schedule tag', price_entity: 'Price per kWh helper (input_number, editable from the card)', price_per_kwh: 'Price per kWh', dial_max: 'Minutes per dial turn', max_minutes: 'Longest timer (default: Auto Shutdown)', history_days: 'History days', costs: 'Calculate electricity costs (creates the missing cost sensors)', control: 'Timer, scripts and automation', notify: 'Send on/off messages to (optional)', make: 'Create what is missing now: timer, run and off scripts, scheduled run, control & safety automation' };
class SwitcherBoilerCardEditor extends HTMLElement {
  setConfig(config) { this._config = { ...config }; this._render(); }
  set hass(hass) { this._hass = hass; if (this.style) this.style.colorScheme = hass?.themes?.darkMode ? "dark" : "light"; this._render(); }
  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => SB_LABELS[s.name] || s.name;
      this._form.addEventListener('value-changed', (ev) => {
        const value = { ...ev.detail.value };
        Object.keys(value).forEach(k => { if (value[k] === '' || value[k] === undefined || value[k] === null) delete value[k]; });
        const turnedOn = value.costs === true && this._config.costs !== true;
        const make = value.control?.make === true && !this._busy;
        if (value.control) {
          const c = Object.fromEntries(Object.entries(value.control).filter(([k, x]) => k !== 'make' && !(Array.isArray(x) ? !x.length : x === '' || x == null)));
          if (Object.keys(c).length) value.control = c; else delete value.control;
        }
        this._config = { ...this._config, ...value };
        Object.keys(this._config).forEach(k => { if (k in SB_LABELS && !(k in value)) delete this._config[k]; });
        this._changed();
        if (turnedOn) this._setupCosts();
        if (make) this._setupControl();
      });
      this.appendChild(this._form);
      this._status = document.createElement('div');
      this._status.style.cssText = 'margin-top:12px;font-size:13px;line-height:1.5;color:var(--secondary-text-color);white-space:pre-line';
      this.appendChild(this._status);
    }
    // Home Assistant sends the editor a new hass on every state change; give the form a new schema or data only when
    // it really changed, so the form isn't rebuilt (and a field being typed in doesn't lose focus) several times a second.
    const setIf = (key, value) => { const json = JSON.stringify(value); if (this._form[`__${key}`] !== json) { this._form[`__${key}`] = json; this._form[key] = value; } };
    this._form.hass = this._hass;
    setIf('schema', sbSchema(this._hass));
    setIf('data', { time_format: '24h', ...this._config, control: { ...(this._config.control ?? {}), make: false } });
  }
  _changed() { this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true })); }
  /** "Create what is missing now": the timer, the scripts and the control & safety automation for this boiler. */
  async _setupControl() {
    if (this._busy) return;
    if (!this._hass?.user?.is_admin) { this._status.textContent = 'Only an admin can create scripts and automations.'; this._render(); return; }
    if (!this._config.entity) { this._status.textContent = 'Pick the boiler switch first.'; this._render(); return; }
    this._busy = true;
    this._status.textContent = 'Setting up the timer, scripts and automation…';
    try {
      const { config, log } = await ensureBoilerControl(this._hass, this._config);
      this._config = { ...this._config, ...config };
      this._changed();
      this._status.textContent = `${log.join('\n')}${Object.keys(config).length ? '\nSave the card to keep these.' : ''}`;
    } catch (error) {
      this._status.textContent = `Could not set them up: ${error?.message ?? error}`;
    }
    this._busy = false;
    this._render();
  }
  /** Ticking "Calculate electricity costs": use the sensors that exist and create the missing ones. */
  async _setupCosts() {
    if (this._busy) return;
    if (!this._hass?.user?.is_admin) { this._status.textContent = 'Only an admin can create the cost sensors.'; return; }
    this._busy = true;
    this._status.textContent = 'Setting up the cost sensors…';
    try {
      const { config, log } = await ensureCostSensors(this._hass, this._config);
      this._config = { ...this._config, ...config };
      // The price now lives in the helper (editable from the card), so the typed price is not needed.
      if (config.price_entity) delete this._config.price_per_kwh;
      this._changed();
      this._render();
      this._status.textContent = `${log.join('\n')}\nSave the card to keep these.`;
    } catch (error) {
      this._status.textContent = `Could not set up the cost sensors: ${error?.message ?? error}`;
    }
    this._busy = false;
  }
}
if (!customElements.get('switcher-boiler-control-card-editor')) customElements.define('switcher-boiler-control-card-editor', SwitcherBoilerCardEditor);

if (!customElements.get('switcher-boiler-control-card')) {
  customElements.define('switcher-boiler-control-card', SwitcherBoilerCard);
  console.info(`%c SWITCHER-BOILER-CONTROL-CARD %c v${CARD_VERSION} `, 'color:#fff;background:#ec6650;font-weight:700;border-radius:4px 0 0 4px', 'color:#ec6650;font-weight:700');
  window.customCards = window.customCards || [];
  window.customCards.push({ type: 'switcher-boiler-control-card', name: 'Switcher Boiler Control Card', description: 'Home, Schedule and History screens of the Switcher app for a Switcher water heater', preview: true, documentationURL: 'https://github.com/matanmesika/switcher-boiler-control-card' });
}
/* ---- Shared look (hover glow, labels that fit) ---- */
(() => {
  const TAG = 'switcher-boiler-control-card';
  // Hover: anything you can tap gets a soft shadow and a ring in the card's own accent; tabs too.
  const CSS = `
    /* The shared design rules of these cards (one template for all of them):
       hover: --card-hover (a glow in the card's colour, a ring and a light fill); keyboard focus: the same ring;
       selected (a chosen tab, mode, option or day): --pick-bg / --pick-fg / --pick-ring, a light tint and ring in the card's colour;
       header: the logo 40px with --card-badge-radius corners, the title --card-title-size / --card-title-weight, the line under it --card-sub-size. */
    /* The logo in the header opens the device's page in Settings. */
    :is(.head, header) .badge { cursor: pointer; transition: box-shadow .2s ease; }
    /* The header logo and the device picture stay tappable but do not light up under the mouse. */
    /* An icon keeps its place while it loads, so the text beside it never gets narrower afterwards. */
    ha-icon:not([hidden]) { min-width: var(--mdc-icon-size, 24px); min-height: var(--mdc-icon-size, 24px); }
    :host { --card-glow: 0 4px 14px color-mix(in srgb, var(--sb-accent) 30%, transparent), 0 0 0 1px color-mix(in srgb, var(--sb-accent) 45%, transparent); --card-hover: var(--card-glow), inset 0 0 0 999px color-mix(in srgb, var(--primary-text-color) 6%, transparent); --pick-bg: color-mix(in srgb, var(--sb-accent) 20%, transparent); --pick-fg: color-mix(in srgb, var(--sb-accent) 65%, var(--primary-text-color)); --pick-ring: inset 0 0 0 1px color-mix(in srgb, var(--sb-accent) 45%, transparent); --card-title-size: 1.1rem; --card-title-weight: 500; --card-sub-size: .85rem; --card-badge-radius: 10px; }
    :where(button, [role="button"], [role="tab"], select, a[href]) { -webkit-tap-highlight-color: transparent; transition: box-shadow .2s ease, background-color .2s ease, border-color .2s ease; }
    :where(button, [role="button"], [role="tab"], select, a[href]):not(:disabled):not([disabled]):not(:where(.badge, .pic)):hover { box-shadow: var(--card-hover); }
    /* Keyboard focus: the same ring on every card. */
    :where(button, [role="button"], [role="tab"], select, input, summary, a[href]):focus-visible { outline: 2px solid var(--primary-color); outline-offset: 2px; }
  `;
  let sheet;
  const style = () => {
    if (!sheet && typeof CSSStyleSheet === 'function' && 'replaceSync' in CSSStyleSheet.prototype) {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
    }
    return sheet;
  };
  // Labels that would be cut with "…" shrink instead (down to 75%). Labels of the same kind in the same place
  // (every title in a tile, every value in a wide row, every tab name) share one size, so they never differ,
  // and that size only goes down while the card keeps its width, so changing values don't make it jump.
  const STATE = /^(off|on|link|active|armed|running|ok|warn|danger|more|end|hidden)$/;
  const kind = (el) => {
    const own = [...el.classList].filter((c) => !STATE.test(c)).sort().join('.');
    const box = el.parentElement?.closest('[class]');
    const where = box ? [...box.classList].filter((c) => !STATE.test(c)).sort().join('.') : '';
    // Labels share a size within one section (tab) of a card, not across sections.
    return `${el.closest('[data-section]')?.dataset.section ?? ''}|${el.localName}.${own}<${box?.localName ?? ''}.${where}`;
  };
  // Whether an element is a label that can be cut with "…" is looked up once per element.
  const LABEL = new WeakMap();
  const isLabel = (el) => {
    let v = LABEL.get(el);
    if (v === undefined) { v = getComputedStyle(el).textOverflow === 'ellipsis'; LABEL.set(el, v); }
    return v;
  };
  // s: { sizes, bases, outliers } per card. Only groups that are new or have a label cut are measured again,
  // so a redraw that changes a few values costs one layout, not a few per group.
  const fit = (root, s) => {
    const groups = new Map();
    for (const el of root.querySelectorAll('*')) {
      if (el.style.fontSize && el.dataset.fit === undefined) continue;
      if (!isLabel(el) || !el.clientWidth) continue; // the cached style check first: only labels are measured
      const key = kind(el);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(el);
    }
    // 1) Writes only: a new label in a group that already has its size takes it straight away.
    for (const [key, els] of groups) {
      const size = s.sizes.get(key), base = s.bases.get(key);
      if (size === undefined || base === undefined) continue;
      for (const el of els) if (el.dataset.fit === undefined) { el.style.fontSize = size < base ? `${size}px` : ''; el.dataset.fit = ''; }
    }
    // 2) Reads only: which groups are new, or have a label that is cut now (other than one too long at any size).
    const todo = [...groups].filter(([key, els]) => !s.sizes.has(key)
      || els.some((el) => el.scrollWidth > el.clientWidth && !s.outliers.get(key)?.has(el.textContent)));
    // 3) Only those are fitted again.
    for (const [key, els] of todo) {
      els.forEach((el) => { el.style.fontSize = ''; });
      const base = parseFloat(getComputedStyle(els[0]).fontSize);
      let size = Math.min(s.sizes.get(key) ?? base, base);
      const set = () => els.forEach((el) => { el.style.fontSize = size < base ? `${size}px` : ''; el.dataset.fit = ''; });
      // A label too long to fit even at the smallest size is cut with "…" instead, and doesn't make the others smaller.
      const keep = size;
      size = base * 0.75; set();
      const fitting = els.filter((el) => el.scrollWidth <= el.clientWidth);
      s.outliers.set(key, new Set(els.filter((el) => !fitting.includes(el)).map((el) => el.textContent)));
      size = keep; set();
      while (fitting.some((el) => el.scrollWidth > el.clientWidth) && size > base * 0.75) { size -= 0.5; set(); }
      s.sizes.set(key, size); s.bases.set(key, base);
    }
  };
  // A link to this card (…?card=<tag>, and &entity=<id> when the page has more than one) scrolls to it and
  // makes it glow once; the dashboard's pop-ups use it to jump to a device's own page.
  const focus = (card) => {
    const q = new URLSearchParams(location.search);
    if (q.get('card') !== TAG) return;
    const want = q.get('entity');
    if (want && card._config?.entity !== want) return;
    setTimeout(() => {
      if (!card.isConnected) return;
      card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Cards above it can still be loading and grow, which pushes this one away: keep it in the middle while the
      // page settles (about 3 seconds), and stop as soon as the user scrolls, taps or types.
      let held = true;
      const release = () => { held = false; };
      for (const ev of ['wheel', 'touchstart', 'pointerdown', 'keydown']) addEventListener(ev, release, { once: true, passive: true });
      for (const t of [700, 1300, 2000, 3000]) setTimeout(() => {
        if (!held || !card.isConnected) return;
        const r = card.getBoundingClientRect();
        if (Math.abs(r.top + r.height / 2 - innerHeight / 2) > 80) card.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, t);
      const ring = 'color-mix(in srgb, var(--primary-color) 70%, transparent)';
      card.animate([{ boxShadow: '0 0 0 0 transparent' }, { boxShadow: `0 0 0 3px ${ring}`, offset: 0.25 }, { boxShadow: `0 0 0 3px ${ring}`, offset: 0.7 }, { boxShadow: '0 0 0 0 transparent' }], { duration: 2200, easing: 'ease-out' });
      q.delete('card'); q.delete('entity');
      history.replaceState(history.state, '', `${location.pathname}${q.toString() ? `?${q}` : ''}${location.hash}`);
    }, 450);
  };
  // Tapping the logo in the header opens the device's page in Settings (its integration, entities and logs).
  const deviceOf = (card) => {
    const direct = card._dev?.id ?? card._device?.id;
    if (direct) return direct;
    const entities = (card._hass ?? card.hass)?.entities ?? {};
    const ids = [];
    const take = (v) => { if (typeof v === 'string' && /^[a-z_]+\.[a-z0-9_]+$/.test(v) && !ids.includes(v)) ids.push(v); };
    for (const src of [card._entity, card._config?.entity, card._config, card._c, card._roles, card._map, card._entities]) {
      if (src && typeof src === 'object') Object.values(src).forEach(take); else take(src);
    }
    return ids.map((id) => entities[id]?.device_id).find(Boolean);
  };
  const openDevice = (card, ev) => {
    const badge = ev.composedPath().find((el) => el instanceof Element && el.classList.contains('badge') && el.closest('.head, header'));
    // A card can name its own page (the Raspberry Pi card opens the hardware page); otherwise the device's page.
    const id = badge && !card._logoPath && deviceOf(card);
    const path = badge && (card._logoPath ?? (id ? `/config/devices/device/${id}` : undefined));
    if (!path) return;
    ev.stopPropagation();
    history.pushState(null, '', path);
    window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } }));
  };
  const setup = (card) => {
    const root = card.shadowRoot;
    if (!root || card.__shared) return !!card.__shared;
    card.__shared = true;
    const s = style();
    if (s && !root.adoptedStyleSheets.includes(s)) root.adoptedStyleSheets = [...root.adoptedStyleSheets, s];
    // New text is fitted before the browser draws it, so a label never shows big and then shrinks.
    // A new card width (the dashboard laying itself out while it loads, a turned phone) starts the sizes over
    // straight away, also before the browser draws, and so does the font finishing loading.
    const sizes = { sizes: new Map(), bases: new Map(), outliers: new Map() };
    const later = () => { sizes.sizes.clear(); sizes.bases.clear(); sizes.outliers.clear(); fit(root, sizes); };
    // The second look, a frame later, catches an icon or font that finished loading; it only measures what changed.
    let next = 0;
    card.__sharedObs = [new MutationObserver(() => { fit(root, sizes); cancelAnimationFrame(next); next = requestAnimationFrame(() => fit(root, sizes)); }), new ResizeObserver(later)];
    card.__sharedObs[0].observe(root, { childList: true, subtree: true, characterData: true });
    card.__sharedObs[1].observe(card);
    later();
    document.fonts?.ready?.then(() => { if (card.isConnected) later(); });
    card.__focus = () => focus(card);
    window.addEventListener('location-changed', card.__focus);
    focus(card);
    if (!root.__deviceLink) { root.__deviceLink = true; root.addEventListener('click', (ev) => openDevice(card, ev)); }
    return true;
  };
  const patch = (C) => {
    if (!C || C.prototype.__sharedLook) return;
    C.prototype.__sharedLook = true;
    const connected = C.prototype.connectedCallback;
    const disconnected = C.prototype.disconnectedCallback;
    C.prototype.connectedCallback = function (...args) {
      const result = connected?.apply(this, args);
      if (!setup(this)) requestAnimationFrame(() => setup(this));
      return result;
    };
    C.prototype.disconnectedCallback = function (...args) {
      this.__sharedObs?.forEach((o) => o.disconnect());
      if (this.__focus) window.removeEventListener('location-changed', this.__focus);
      this.__shared = false;
      return disconnected?.apply(this, args);
    };
    // A card whose shadow root is made after it's attached (on the first hass) is picked up here.
    const hassDesc = Object.getOwnPropertyDescriptor(C.prototype, 'hass');
    if (hassDesc?.set) {
      Object.defineProperty(C.prototype, 'hass', {
        ...hassDesc,
        set(value) { hassDesc.set.call(this, value); if (!this.__shared && this.isConnected) setup(this); },
      });
    }
  };
  if (customElements.get(TAG)) patch(customElements.get(TAG));
  else customElements.whenDefined(TAG).then(() => patch(customElements.get(TAG)));
})();
/* ---- end shared look ---- */
