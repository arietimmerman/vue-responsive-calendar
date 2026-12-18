# Vue Responsive Calendar

A Vue 2 calendar with day, four-day, week and month views. On narrow screens the multi-day schedule becomes a list. Select a date to open its hourly schedule or an event to see its details.

[Live demo](https://arietimmerman.github.io/vue-responsive-calendar/examples/) · [Local example](examples/index.html)

![Week view with three color-coded calendars](screenshot.png)

## Usage

These examples describe the current source. The published npm package may be older.

Install with `npm install vue-responsive-calendar`, then register the plugin once.

```js
import Vue from 'vue'
import Calendar from 'vue-responsive-calendar'
import 'vue-responsive-calendar/dist/vue-responsive-calendar.css'

Vue.use(Calendar)
```

For plain HTML, load Vue 2 before `dist/vue-responsive-calendar.browser.js` and include `dist/vue-responsive-calendar.css`. The browser bundle registers the components automatically.

```vue
<template>
  <div style="height: 80vh">
    <responsive-calendar
      initial-view="month"
      locale="en-GB"
      :force-monday-first="true"
      :events="events"
    />
  </div>
</template>

<script>
export default {
  data () { return { events: [] } },
  mounted () {
    const start = new Date()
    start.setHours(10, 0, 0, 0)
    this.events = [{
      dateStart: start,
      dateEnd: new Date(start.getTime() + 3600000),
      summary: 'Weekly planning',
      description: 'Agree on priorities for the coming week.',
      location: 'Meeting room 2',
      styleClass: 'planning'
    }]
  }
}
</script>
```

## Updating events

Replace `this.events` after a request, call `push` or `splice`, or assign an existing property such as `this.events[0].summary`. For Vue 2 reactivity use `this.$set` when adding properties or replacing an array index. Assign a new Date when changing a time. Mutating a Date in place does not trigger a render.

Use Date objects, ISO 8601 strings or Moment values. Times display in the browser's local zone. The end is exclusive. Events spanning midnight appear on each affected day. Missing or reversed ranges are skipped. The calendar keeps layout data separate from your events.

## Options

| Prop | Default | Behavior |
| --- | --- | --- |
| `initial-view` | `week` | Choose `day`, `days4`, `week` or `month`. |
| `locale` | `en-US` | BCP 47 locale for dates, times and week start. Week start uses Intl week information where available and a regional fallback elsewhere. |
| `force-monday-first` | `false` | Override the locale's week start. |
| `i18n` | empty | Override any of `today`, `previous`, `next`, `day`, `days4`, `week`, `month`, `calendars`, `close`, `untitled`. |
| `hour-start`, `hour-end` | 0, 24 | Integer hours for the visible schedule. The month includes the entire day. |
| `initial-calendar-information` | empty | Map keys to calendar metadata, e.g. `{ team: { displayName: 'Team', color: '#3657bf' } }`. Set `calendarName: 'team'` on matching events to enable filtering. |
| `max-size` | `l` | Use `xs` or `s` to force compact agenda mode. Otherwise the layout follows the container. |

English, Dutch, German, French and Spanish interface labels are included. Other locales use English labels unless overridden with `i18n`.

In a Vue single-file component, listen with `@newDateRange="loadEvents"`. The callback receives two Moment values covering the first visible day through the end of the last visible day, including adjacent month cells. It runs on creation and whenever the visible range changes.

## Development

Use Node.js 22.13+ and a modern browser supporting native dialogs, Intl and CSS container queries.

```sh
npm ci
npx playwright install chromium
npm test
npm run dev
```

`npm run build` regenerates the tracked browser, CommonJS, CSS and demo files in `dist/`. Open `examples/index.html` to try the built demo. Set `CHROMIUM` to an existing Chromium executable to use it for the tests.
