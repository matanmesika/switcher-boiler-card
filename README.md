# Switcher Boiler Control Card

[![HACS Custom](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=matanmesika&repository=switcher-boiler-control-card&category=plugin)
[![Release](https://img.shields.io/github/v/release/matanmesika/switcher-boiler-control-card)](https://github.com/matanmesika/switcher-boiler-control-card/releases/latest)

A Home Assistant dashboard card for a **Switcher water heater** (any boiler switch from the [Switcher integration](https://www.home-assistant.io/integrations/switcher_kis/), such as the Switcher Touch or V2). It brings the Switcher app's three screens, **Home**, **Schedule** and **History**, into your dashboard.

## Screenshots

Captured from the card with data from a real Home Assistant installation (Switcher Touch V2): sensors, run history and monthly energy. The running boiler, the 1:30 timer and the two schedules show what those screens look like.

### Home

| Off | Running | Timer over one hour |
| :---: | :---: | :---: |
| ![Home, off](https://raw.githubusercontent.com/matanmesika/switcher-boiler-control-card/main/docs/screenshots/home-off.png) | ![Home, running](https://raw.githubusercontent.com/matanmesika/switcher-boiler-control-card/main/docs/screenshots/home-on.png) | ![Home, 1:30 timer](https://raw.githubusercontent.com/matanmesika/switcher-boiler-control-card/main/docs/screenshots/home-timer.png) |

### Schedule

| Schedules | New schedule | No schedules yet |
| :---: | :---: | :---: |
| ![Schedules](https://raw.githubusercontent.com/matanmesika/switcher-boiler-control-card/main/docs/screenshots/schedule.png) | ![New schedule](https://raw.githubusercontent.com/matanmesika/switcher-boiler-control-card/main/docs/screenshots/schedule-edit.png) | ![Empty schedule page](https://raw.githubusercontent.com/matanmesika/switcher-boiler-control-card/main/docs/screenshots/schedule-empty.png) |

### History

| Runs | Electric costs |
| :---: | :---: |
| ![History](https://raw.githubusercontent.com/matanmesika/switcher-boiler-control-card/main/docs/screenshots/history.png) | ![Electric costs](https://raw.githubusercontent.com/matanmesika/switcher-boiler-control-card/main/docs/screenshots/costs.png) |

## Features

- **Timer dial, like the app.** Drag the knob to set the time. One full turn is 60 minutes, and you can keep turning for longer runs. Completed turns stay on the dial as a faint ring with a **+1h / +2h** badge, and the knob's arrow points the way you're turning. While the boiler runs, the dial shows the time left. Letting go of the knob starts the boiler for the time you set, or restarts a run with the new time.
- **Power button:** turns the boiler on for the chosen time, or off.
- **Info row:** Auto Shutdown (tap to change it on the device), Max Temperature (optional, tap to change it), water temperature, current and power. Tap any value for its history.
- **Heating source (optional):** with `solar_valve` set, a chip at the top corner says Solar or Electric while the water is heating.
- **Schedule:** choose start and end in 24-hour time: each field shows HH:MM, and tapping it opens a small dropdown under the field with an iPhone-style wheel for hours (00–23) and minutes (00–59). Tap outside to close it. There is no AM/PM on any device. New schedules have no days selected. Leave all days unselected to run once at the next start time, or select days for a weekly schedule. Add, edit, delete, and switch each one on or off.
- **History:** every run of the last 30 days, grouped by day, with a bar for its length.
- **Electric costs:** hours of use and cost for any date range, plus a month-by-month chart.
- **Fixed size:** each page has the same height and scrolls inside the card, so your dashboard doesn't jump.
- **Visual editor** for every option, and your theme's colors.

## Requirements

| What | Needed for | Notes |
| --- | --- | --- |
| [Switcher integration](https://www.home-assistant.io/integrations/switcher_kis/) (`switcher_kis`) | Everything | Built into Home Assistant. Gives the switch plus power, current, remaining time and auto shutdown sensors. |
| [Scheduler](https://github.com/nielsfaber/scheduler-component) integration (HACS) | Schedule page | The card saves schedules there, tagged `boiler`. Without it the Schedule page stays empty. |
| Recorder (on by default) | History page | Run history comes from the boiler switch's history. |
| An energy sensor with statistics | Electric costs | See [Energy and cost](#energy-and-cost). |
| A water temperature sensor | Water Temperature | Any sensor, for example a probe on the boiler. The Switcher doesn't measure it. |

## Upgrading from v1.x

Version 2.0.0 has a new repository and custom element name to coexist with the other Switcher boiler card. Back up your dashboard configuration, install this renamed repository, replace `type: custom:switcher-boiler-card` with `type: custom:switcher-boiler-control-card` for cards from this project only, and ensure the resource points to `/hacsfiles/switcher-boiler-control-card/switcher-boiler-control-card.js` (or the new manual resource path below). Remove the old resource only if it belongs to this project. Keep your existing entities, helpers, scripts and schedules unchanged.

## Installation

### HACS (recommended)

[![Open your Home Assistant instance and open a repository inside HACS.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=matanmesika&repository=switcher-boiler-control-card&category=plugin)

1. Click the button above, or in **HACS → ⋮ → Custom repositories** add `https://github.com/matanmesika/switcher-boiler-control-card` with type **Dashboard**.
2. Find **Switcher Boiler Control Card** in HACS and choose **Download**.
3. Reload the browser (on the phone app: close and reopen it).

### Manual

Copy [`dist/switcher-boiler-control-card.js`](dist/switcher-boiler-control-card.js) to `<config>/www/`, then add `/local/switcher-boiler-control-card.js` as a **JavaScript module** under **Settings → Dashboards → ⋮ → Resources**.

## Setup

### Automatic

Add the card from the dashboard editor (**Add card → Switcher Boiler Control Card**). The editor picks your Switcher switch for you. In YAML, only the switch is needed:

```yaml
type: custom:switcher-boiler-control-card
entity: switch.boiler
```

With only `entity` set, the card:

- finds the **power**, **current**, **shutdown time** and **auto-off** sensors of the same Switcher device (or the older **remaining time** and **auto shutdown** sensors);
- starts timed runs with the integration's own timer (`switcher_kis.turn_on_with_timer`, up to 150 minutes), so the Switcher turns itself off on time;
- saves each schedule so it starts the boiler with that same timer for the length of the slot (1–150 minutes; longer slots must use a custom schedule action and equal start/end times are rejected);
- turns the boiler off with `switch.turn_off`.

Add `temperature` for the water temperature, and `energy` with `cost` or `price_per_kwh` for costs.

### Manual (visual editor or YAML)

Open the card's editor to choose every sensor, timer and script yourself. Anything you set by hand always replaces what the card detects. All options are in [examples/card-full.yaml](examples/card-full.yaml):

```yaml
type: custom:switcher-boiler-control-card
entity: switch.boiler
name: Switcher Touch
temperature: sensor.boiler_water_temperature
power: sensor.boiler_power
current: sensor.boiler_current
remaining: sensor.boiler_shutdown_time
auto_shutdown: sensor.boiler_auto_off
energy: sensor.boiler_energy_monthly
cost: sensor.boiler_cost_monthly
```

### Options

| Option | Default | Description |
| --- | --- | --- |
| `entity` | **required** | The Switcher boiler switch. |
| `name` | `Boiler` | Title at the top of the card. |
| `logo` | Switcher logo (ships with the card) | A company logo shown as a 40 px tile at the left of the title, with the state under the title. For a Switcher device the card shows its own logo; `none` hides it; a local `/local/`, `/api/` or `/hacsfiles/` URL shows another logo. |
| `power` | detected | Power sensor (W). |
| `current` | detected | Current sensor (A). |
| `remaining` | detected | Shutdown-time sensor (timestamp, Home Assistant 2026.12+) or the older remaining-time sensor (`HH:MM:SS`). Used when there's no `timer`. |
| `auto_shutdown` | detected | Auto-off sensor (minutes, Home Assistant 2026.12+) or the older auto-shutdown sensor (`HH:MM:SS`). Also sets the longest timer. |
| `max_temperature` | — | Optional `input_number` or `number` entity that holds the temperature your automations turn the boiler off at. Shows a **Max Temperature** box you tap to pick a new value (choices follow the entity's min, max and step). The box is hidden without it. |
| `temperature` | — | Water temperature sensor. The box is hidden without it. |
| `solar_valve` | — | Optional solar collector valve (a `light`, `switch`, `valve`, `binary_sensor` or `input_boolean`). A chip at the top corner shows what heats the water: **Solar** while the valve is open, **Electric** while the boiler is on, nothing when neither. Tap it for the valve. The control automation can run the valve too (see below). |
| `weather` | first `weather` entity | Weather entity the solar valve follows (opens only while it says sunny or partly cloudy). |
| `energy` | — | Energy sensor in kWh with long-term statistics, e.g. a monthly utility meter. Used for the monthly chart. |
| `energy_total` | `energy` | Total energy sensor, used for the cost of a date range. |
| `cost` | — | Cost sensor. The card divides cost by energy to get the price per kWh. |
| `price_entity` | — | An `input_number` (or `number` / `sensor`) holding the price per kWh. Shown in **Electric costs**; tap it to change the price. Wins over `price_per_kwh`. |
| `price_per_kwh` | from `cost` / `energy` | Price per kWh. Overrides the calculated price. |
| `costs` | off | Tick **Calculate electricity costs** in the card editor (admin only) to set up the cost sensors: the card uses the energy meter, monthly meter, price helper and monthly cost sensor you already have, and creates only the missing ones as normal helpers on the boiler's device (energy from the power sensor, a monthly utility meter, an `Electricity - Price` helper and a cost template sensor, all named `<name> - Energy`, `<name> - Energy Monthly`, `<name> - Cost Monthly`). It fills `energy_total`, `energy`, `price_entity` and `cost`; save the card to keep them. |
| `timer` | — | A `timer` helper that your scripts start. The dial shows its time left. |
| `command_entity` | — | Optional dedicated `input_text` command helper handled by your own server-side automation. Takes precedence over run/off scripts and schedule actions. |
| `run_script` | — | Script for timed runs. Receives `minutes`. Without it the card uses `switcher_kis.turn_on_with_timer`. |
| `off_script` | — | Script for the power button when the boiler is on. Without it: `switch.turn_off`. |
| `schedule_action` | Switcher timer for the slot length | Action a schedule runs at its start time (`service` + `service_data`). |
| `schedule_tag` | `boiler` | Scheduler tag for this boiler's schedules. Use a different tag for each boiler. |
| `dial_max` | `60` | Minutes per full turn of the dial. |
| `max_minutes` | Auto Shutdown | Longest timer. Without `run_script` or `command_entity` it's at most 150 (the Switcher service limit). |
| `history_days` | `30` | Days shown on the History page. |
| `auto_off_options` | 1–12 hours | Choices in the Auto Shutdown list (`HH:MM`). |

Theme variables: `switcher-accent` (default `#ec6650`) and `switcher-height` (page height, default `560px`).

### Script-free operation and existing schedules

The basic setup does not create or require scripts. Leave `timer`, `command_entity`, `run_script`, `off_script` and `schedule_action` unset to use the Switcher device timer and direct services. The optional advanced setup below is for custom notifications, safety automations, or longer runs. Existing Scheduler entries retain their saved actions until edited and saved. Before switching an existing installation to basic mode, check the schedule actions, automation dependencies and temperature protection; do not delete scripts or helpers that are still referenced. The card does not automatically delete or migrate them.

## Timer, scripts and automation, made by the card

Open **Timer, scripts and automation** in the card editor (admin only), pick where to send on/off messages (your own phone is picked by default; **All phones** and **Home Assistant notifications** are options too), and tick **Create what is missing now**. For the boiler you chose, the card:

- uses the timer and scripts already set in the card, and creates only what is missing;
- creates a **&lt;name&gt; - Timer**, a **&lt;name&gt; - Reason** helper (why the boiler turned on or off) and, when a water temperature sensor is set, a **&lt;name&gt; - Max Temperature** helper (50°C);
- writes three scripts: **&lt;name&gt; - Run Timer** (any length, not only up to 150 minutes), **&lt;name&gt; - Turn Off**, and **&lt;name&gt; - Scheduled Run** (runs until the end of the Scheduler slot that just started, tag `schedule_tag`);
- follows the device: on a Switcher, runs of up to 150 minutes also use the Switcher's own timer, so the boiler turns itself off even when Home Assistant is down; longer runs, and any other switch, turn on plainly and the Home Assistant timer ends them;
- writes one automation, **&lt;name&gt; - Control & Safety**: it turns the boiler off when the timer or schedule ends or the water reaches the max temperature, does not heat water that is already hot, turns the boiler off when the water temperature sensor stops reporting for 2 minutes while heating, and stops a run without a timer if the device's own auto-off did not (10 minutes after it, or after 3 hours when the device has none). It sends a message when the boiler turns on and off (a title, one sentence, then the details on one line: timer, until, runtime, water temperature), and warns you when the boiler did not turn on after its timer started, or did not turn off when the automation stopped it (it tries once more first);
- with `solar_valve` set to a `valve`, `switch`, `light` or `input_boolean`, runs the solar collector valve in the same automation (then named **&lt;name&gt; - Control & Safety & Solar**): it opens the valve on a sunny day (the `weather` entity says sunny or partly cloudy, and the sun is at least 20° high) while the boiler is off, and closes it as soon as the boiler turns on, when the sun gets low, the weather turns, and after a power cut. With a water temperature sensor it also creates **&lt;name&gt; - Solar Peak Temperature** and **&lt;name&gt; - Solar Valve Closed On Drop**, and closes the valve once the water falls 1 °C below its peak since the valve opened (after 30 minutes); the valve then stays closed until the next day. A `binary_sensor` only shows in the card;
- fills `timer`, `run_script`, `off_script`, `schedule_action` and `max_temperature`; save the card to keep them.

If another automation already runs the boiler with the timer and scripts set in the card, nothing is added next to it. Running the setup again updates only what the card made itself.

## Advanced: your own scripts and automations

### Existing automation mode (no additional scripts)

If your existing Home Assistant automation already manages the boiler's timer, safety and notifications, you can use a dedicated **Text helper** as its command interface:

```yaml
type: custom:switcher-boiler-control-card
entity: switch.boiler
timer: timer.boiler_timer
command_entity: input_text.boiler_command
max_minutes: 1440
```

Configure the server-side automation first. The card calls `input_text.set_value` with one of `on`, `off`, `timer:<minutes>`, or `schedule:HH:MM-HH:MM`. An event trigger on `call_service` can receive repeated identical commands; restrict it to the dedicated helper, verify the service and validate the command and duration. A scheduled run must use the actual slot's end time, including overnight slots, and reject calls outside the slot. The automation must set the reason and start the HA timer before turning on, enforce device auto shutdown and temperature limits, cancel the timer on OFF, and send notifications from actual state transitions. Do not use the shutdown-reason helper as the command helper. The card does not execute or install that automation and does not fall back to direct device control in command mode. Existing scheduler entries must be edited and saved to replace their old actions; leave their old scripts until all consumers have migrated. The advanced setup button does not create anything when a command helper is configured.

Prefer your own? Use scripts if your own automations should handle every run, for example to send notifications, block runs when the water is already hot, or allow runs longer than 150 minutes. [examples/helpers.yaml](examples/helpers.yaml) has everything ready to paste:

| Helper | What it does |
| --- | --- |
| `timer.boiler_timer` | Counts down the run. The card's dial follows it. |
| `script.boiler_run_timer` | Turns the boiler on and starts the timer for `minutes`. Set as `run_script`. |
| `script.boiler_off` | Turns the boiler off and cancels the timer. Set as `off_script`. |
| `script.boiler_scheduled_run` | Called by a schedule. Finds the slot that just started and runs until its end time. Set it in `schedule_action`. |
| Automation *Boiler - Timer end* | Turns the boiler off when the timer finishes, and cancels the timer when the boiler is turned off some other way. |

```yaml
type: custom:switcher-boiler-control-card
entity: switch.boiler
timer: timer.boiler_timer
run_script: script.boiler_run_timer
off_script: script.boiler_off
schedule_action:
  service: script.turn_on
  service_data:
    entity_id: script.boiler_scheduled_run
    variables:
      job_source: Scheduled
```

## Energy and cost

The Switcher reports power but not energy. To create energy and cost sensors (all in [examples/helpers.yaml](examples/helpers.yaml), or as helpers in the UI):

1. **Integral** helper from the power sensor → `sensor.boiler_energy` (kWh).
2. **Utility Meter** helper on it with a monthly cycle → `sensor.boiler_energy_monthly`.
3. Set the price: an `input_number` helper in `price_entity` (you can change it from the card), a fixed `price_per_kwh`, or a template cost sensor in `cost`.

Then set `energy: sensor.boiler_energy_monthly` (and optionally `energy_total: sensor.boiler_energy`). The chart fills in as statistics build up.

## Troubleshooting

- **The dial stops at 2:30:** without `run_script` or `command_entity` the card uses the Switcher service, which accepts up to 150 minutes. Use the advanced setup for longer runs. The device still turns off after its Auto Shutdown.
- **The dial stops before you want:** the longest timer follows the device's Auto Shutdown. Raise it from the card, or set `max_minutes`.
- **The Schedule page is empty or won't save:** install the Scheduler integration and restart Home Assistant.
- **No costs:** `energy` needs a sensor with long-term statistics (`state_class: total` or `total_increasing`) and a price (`cost` or `price_per_kwh`).
- **An old version still shows after an update:** reload the browser, or close and reopen the phone app. The browser console shows the loaded version (`SWITCHER-BOILER-CONTROL-CARD v…`).

This is an unofficial project, not affiliated with Switcher.

## License

[MIT](LICENSE) © 2026 Matan Mesika

---

## עברית — בקצרה

כרטיס ל־Home Assistant לדוד חשמל של **Switcher**, עם שלושת המסכים של האפליקציה: **בית**, **תזמון** ו**היסטוריה**.

**התקנה:** HACS → Custom repositories → `https://github.com/matanmesika/switcher-boiler-control-card` (סוג Dashboard) → Download, ואז רענון הדפדפן.

**הגדרה אוטומטית:** בוחרים רק את מתג הדוד (`entity`). הכרטיס מוצא לבד את חיישני ההספק, הזרם, הזמן הנותר והכיבוי האוטומטי של אותו מכשיר. הוא מפעיל את הדוד עם הטיימר המובנה של Switcher (עד 150 דקות), כך שהדוד נכבה בזמן.

**הגדרה ידנית:** בעורך הוויזואלי בוחרים כל חיישן, טיימר וסקריפט בעצמכם: טמפרטורת מים, אנרגיה, עלות, מחיר לקוט"ש ועוד. מה שנבחר ידנית תמיד גובר על הזיהוי האוטומטי.

**החוגה:** כל סיבוב מלא הוא 60 דקות, ואפשר להמשיך לסובב. סיבובים שהושלמו נשארים כטבעת עמומה עם תווית ‎+1h / +2h. החץ מצביע לכיוון הסיבוב.

**טמפרטורה מקסימלית (אופציונלי):** בוחרים בשדה `max_temperature` ישות `input_number` או `number` שהאוטומציות שלכם מכבות לפיה את הדוד. בכרטיס תופיע קוביית **Max Temperature**, ובלחיצה עליה בוחרים ערך חדש. בלי השדה הקוביה לא מוצגת.

**נדרש:** האינטגרציה Switcher (מובנית). לדף התזמון צריך את Scheduler מ־HACS. לעלויות צריך חיישן אנרגיה עם סטטיסטיקה. דוגמאות מלאות לסקריפטים, טיימר, אוטומציה וחיישני אנרגיה ועלות נמצאות ב־[examples/helpers.yaml](examples/helpers.yaml).
