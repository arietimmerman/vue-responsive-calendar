# Vue Responsive Calendar

[![npm version](https://img.shields.io/npm/v/vue-responsive-calendar)](https://www.npmjs.com/package/vue-responsive-calendar)
[![Monthly npm downloads](https://img.shields.io/npm/dm/vue-responsive-calendar)](https://www.npmjs.com/package/vue-responsive-calendar)
[![Vue 2](https://img.shields.io/badge/Vue-2-42b883)](https://v2.vuejs.org/)
[![MIT license](https://img.shields.io/npm/l/vue-responsive-calendar)](https://opensource.org/license/mit)

Show a day, four days, a week, or a full month in a Vue 2 app. On narrow screens, the week and four-day views switch to a chronological agenda so event names stay readable.

**[Try the live demo](https://arietimmerman.github.io/vue-responsive-calendar/examples/)** · [Quick start](#quick-start) · [Event data](#event-data) · [Props](#props) · [Development](#development)

[![Week view with overlapping events and separate colors for team, studio, and personal calendars](screenshot.png)](https://arietimmerman.github.io/vue-responsive-calendar/examples/)

Select **Month** in the demo, then choose a date to see its hourly schedule. Select an event for details, or use the filter beside the view controls to hide a calendar. On touch screens, swipe left or right to move between dates.

## Quick start

> **Version note** — The [npm release 1.1.9](https://www.npmjs.com/package/vue-responsive-calendar/v/1.1.9) predates month view, localization, and live event updates. The example below uses the [GitHub revision that added these features](https://github.com/arietimmerman/vue-responsive-calendar/pull/5).

In an existing Vue 2 project, install the pinned build. It includes the compiled component and stylesheet.

```sh
npm install https://github.com/arietimmerman/vue-responsive-calendar/archive/69a69201ab5189be3c181c296250e01b1e9b69ee.tar.gz
```

Save this as `App.vue`. The calendar fills its parent, so give the wrapper a height. The example creates a meeting for today at 10 a.m. in your local time zone.

```vue
<template>
  <div style="height: 80vh">
    <responsive-calendar
      initial-view="month"
      locale="en-GB"
      :events="events"
      :initial-calendar-information="calendars"
    />
  </div>
</template>

<script>
import { ResponsiveCalendar } from 'vue-responsive-calendar'
import 'vue-responsive-calendar/dist/vue-responsive-calendar.css'

export default {
  components: { ResponsiveCalendar },
  data () {
    const start = new Date()
    start.setHours(10, 0, 0, 0)
    return {
      calendars: {
        team: { displayName: 'Team', color: '#3657bf' }
      },
      events: [{
        summary: 'Weekly planning',
        dateStart: start,
        dateEnd: new Date(start.getTime() + 60 * 60 * 1000),
        calendarName: 'team',
        location: 'Meeting room 2',
        description: 'Agree on priorities for the coming week.'
      }]
    }
  }
}
</script>
```

<details>
<summary>Global registration and plain HTML</summary>

To register both `responsive-calendar` and `responsive-calendar-modal` throughout your app, use the plugin in your entry file. You can then omit the local component registration above.

```js
import Vue from 'vue'
import Calendar from 'vue-responsive-calendar'
import 'vue-responsive-calendar/dist/vue-responsive-calendar.css'

Vue.use(Calendar)
```

For plain HTML, load the full Vue 2 browser build before [the browser bundle](dist/vue-responsive-calendar.browser.js) and link [the stylesheet](dist/vue-responsive-calendar.css). The bundle registers both components automatically when `window.Vue` is available. See the [standalone dialog example](examples/modal-only.html).

</details>

## Event data

| Field | Required | Purpose |
| --- | --- | --- |
| `dateStart`, `dateEnd` | Yes | Start and exclusive end as Date objects, ISO 8601 strings, or Moment values. |
| `summary` | No | Event title. Defaults to the localized equivalent of “Untitled”. |
| `description`, `location` | No | Details shown when someone opens the event. |
| `calendarName` | No | Matches a key in `initial-calendar-information` for color and filtering. |
| `styleClass` | No | CSS class for custom event styling. |

Times display in the browser’s local time zone. An overnight event appears on each day it occupies. An event ending at midnight stops on the preceding day. The calendar skips missing, zero-length, and reversed ranges.

### Update events after loading

Replace `this.events` when a request finishes. Vue 2 also tracks `push`, `splice`, and changes to existing event properties. These examples apply to the component above.

```js
this.events[0].summary = 'Sprint planning'
this.events[0].dateEnd = new Date(this.events[0].dateStart.getTime() + 90 * 60 * 1000)
this.$set(this.events, 0, { ...this.events[0], location: 'Online' })
```

Assign a new Date when changing a time. Vue 2 cannot detect an in-place call such as `date.setHours(11)`. Use `this.$set` for new properties or array index replacements.

### Load the visible range

In a single-file component, add `@newDateRange="loadEvents"` to `<responsive-calendar>`. The calendar calls `loadEvents(start, end)` on creation and whenever the visible range changes. Both arguments are Moment values in local time.

The range runs from the start of the first visible day through the end of the last. Month view includes adjacent dates that complete the first and last weeks. When querying your API, include events that start before the range and continue into it.

## Props

| Prop | Default | Behavior |
| --- | --- | --- |
| `events` | `[]` | Array of [calendar events](#event-data). |
| `initial-view` | `week` | Start in `day`, `days4`, `week`, or `month`. |
| `locale` | `en-US` | BCP 47 locale for dates, times, labels, and week start. Uses a regional fallback when Intl week information is unavailable. |
| `force-monday-first` | `false` | Start weeks on Monday regardless of locale. |
| `i18n` | empty | Override individual [interface labels](#localization). |
| `hour-start`, `hour-end` | `0`, `24` | Integer start and end hours for the schedule. Month view includes the full day. |
| `initial-calendar-information` | empty | Map calendar names to `displayName` and `color`. Events without a matching key remain visible when filtering. |
| `max-size` | `l` | Use `xs` or `s` to force compact agenda mode for multi-day schedules. Otherwise the layout follows the container. |

### Localization

English, Dutch, German, French, and Spanish labels are included. Other locales use English labels by default. Override just the words you need while keeping localized dates and times.

```vue
<responsive-calendar
  locale="nl-NL"
  :i18n="{ today: 'Vandaag', calendars: 'Teams' }"
  :events="events"
/>
```

Available keys are `today`, `previous`, `next`, `day`, `days4`, `week`, `month`, `calendars`, `close`, and `untitled`.

## Development

This component targets Vue 2. The demo uses Vue 2.7.16. Use Node.js 22.13+ and a modern browser with native dialogs, Intl, and CSS container queries.

```sh
git clone https://github.com/arietimmerman/vue-responsive-calendar.git
cd vue-responsive-calendar
npm ci
npx playwright install chromium
npm test
npm run dev
```

- `npm test` rebuilds the bundles and runs the [calendar and Chromium tests](tests/calendar.mjs). Set `CHROMIUM` to an existing browser executable to skip the Playwright download.
- `npm run dev` opens the [demo](src/demo/App.vue) with live updates.
- `npm run build` regenerates the tracked browser, CommonJS, CSS, and demo files in `dist/`. Open [examples/index.html](examples/index.html) locally to check the built demo.

## License

[MIT](https://opensource.org/license/mit) · Arie Timmerman
