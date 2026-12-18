<template>
  <div class="calendar-container rc" :lang="locale" :class="'max-size-' + maxSize.toLowerCase()">
    <div class="rc-toolbar">
      <div class="rc-nav">
        <button type="button" @click="showToday">{{ text.today }}</button>
        <button type="button" :aria-label="text.previous" @click="prev">‹</button>
        <button type="button" :aria-label="text.next" @click="next">›</button>
      </div>
      <strong class="rc-range" aria-live="polite">{{ title }}</strong>
      <button v-if="names.length" type="button" class="rc-filter" :aria-label="text.calendars"
        :title="text.calendars" @click="picker = true">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">
          <path d="M2 5h4m4 0h8M2 15h8m4 0h4"/><circle cx="8" cy="5" r="2"/><circle cx="12" cy="15" r="2"/>
        </svg>
      </button>
      <div class="rc-tabs">
        <button v-for="name in views" :key="name" type="button" :aria-pressed="view === name"
          @click="setView(name)">{{ text[name] }}</button>
      </div>
    </div>

    <div class="rc-body" @touchstart.passive="touchStart" @touchend.passive="touchEnd" @touchcancel="touch = null">
      <div v-if="view === 'month'" class="rc-month">
        <div v-for="day in days.slice(0, 7)" :key="'label' + day.valueOf()" class="rc-weekday">
          {{ formats.weekday.format(day) }}
        </div>
        <div v-for="(day, i) in days" :key="day.valueOf()" class="rc-cell"
          :class="{ 'rc-outside': !day.isSame(dateActive, 'month') }">
          <button type="button" class="rc-date" :aria-label="formats.date.format(day)"
            :aria-current="isToday(day)" @click="showOneDay(day)">{{ formats.day.format(day) }}</button>
          <button v-for="(entry, j) in groups[i].slice(0, 3)" :key="j" type="button"
            class="rc-event" :class="eventClasses(entry)" :style="eventStyle(entry)"
            :title="description(entry)" :aria-label="description(entry)" @click="selected = entry.event">
            {{ summary(entry.event) }}
          </button>
          <button v-if="groups[i].length > 3" type="button" class="rc-more"
            @click="showOneDay(day)">+{{ groups[i].length - 3 }}</button>
        </div>
      </div>

      <template v-else>
        <div v-if="view !== 'day'" class="rc-agenda">
          <section v-for="(items, i) in columns" :key="days[i].valueOf()">
            <button type="button" class="rc-agenda-day" :aria-current="isToday(days[i])"
              @click="showOneDay(days[i])">
              {{ formats.weekday.format(days[i]) }} · {{ formats.date.format(days[i]) }}
            </button>
            <button v-for="(entry, j) in items" :key="j" type="button" class="rc-event"
              :style="eventStyle({ event: entry.event })" :class="eventClasses(entry)" @click="selected = entry.event">
              <b>{{ summary(entry.event) }}</b>
              <span>{{ times(entry.event) }}</span>
            </button>
          </section>
        </div>
        <div class="rc-schedule">
          <div class="rc-head">
            <button v-for="day in days" :key="day.valueOf()" type="button" :aria-label="formats.date.format(day)"
              @click="showOneDay(day)">
              {{ formats.weekday.format(day) }}
              <span class="rc-date" :aria-current="isToday(day)">{{ formats.day.format(day) }}</span>
            </button>
          </div>
          <div ref="scroll" class="rc-scroll">
            <div class="rc-grid" :style="{ height: hours.length * 64 + 'px' }">
              <div class="rc-hours">
                <div v-for="hour in hours" :key="hour">{{ formats.time.format(new Date(2000, 0, 1, hour)) }}</div>
              </div>
              <div v-for="(items, i) in columns" :key="days[i].valueOf()" class="rc-column"
                :class="{ 'rc-today': isToday(days[i]) }">
                <button v-for="(entry, j) in items" :key="j" type="button"
                  class="rc-event single-event" :class="eventClasses(entry)" :style="eventStyle(entry)"
                  :title="description(entry)" :aria-label="description(entry)" @click="selected = entry.event">
                  <b>{{ summary(entry.event) }}</b>
                  <span>{{ times(entry.event) }}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </template>
    </div>

    <modal-detail v-if="selected" :close-label="text.close" @close="selected = null">
      <h3 slot="header">{{ summary(selected) }}</h3>
      <span slot="date">{{ times(selected, true) }}</span>
      <div slot="body">{{ selected.description }}</div>
      <span slot="location">{{ selected.location }}</span>
    </modal-detail>
    <modal-detail v-if="picker" :close-label="text.close" @close="picker = false">
      <h3 slot="header">{{ text.calendars }}</h3>
      <div slot="body">
        <label v-for="name in names" :key="name" class="rc-choice">
          <input v-model="enabledCalendars" type="checkbox" :value="name" :style="{ accentColor: calendars[name].color }">
          {{ calendars[name].displayName || name }}
        </label>
      </div>
    </modal-detail>
  </div>
</template>

<script>
import moment from 'moment'
import Modal from './Modal.vue'
import { dateRange, groupEvents, layout } from '../calendar.mjs'
import { localize } from '../locale'

const views = ['day', 'days4', 'week', 'month']

export default {
  name: 'ResponsiveCalendar',
  components: { 'modal-detail': Modal },
  props: {
    forceMondayFirst: Boolean,
    initialCalendarInformation: Object,
    events: { type: Array, default: () => [] },
    i18n: Object,
    locale: { type: String, default: 'en-US' },
    maxSize: { type: String, default: 'l' },
    hourStart: { type: Number, default: 0 },
    hourEnd: { type: Number, default: 24 },
    initialView: { type: String, default: 'week', validator: value => views.includes(value) }
  },
  data () {
    return {
      views,
      view: this.initialView,
      dateActive: moment().startOf('day'),
      today: moment(),
      enabledCalendars: Object.keys(this.initialCalendarInformation || {}),
      selected: null,
      picker: false,
      touch: null
    }
  },
  computed: {
    calendars () { return this.initialCalendarInformation || {} },
    names () { return Object.keys(this.calendars) },
    formats () { return localize(this.locale, this.i18n) },
    text () { return this.formats.text },
    days () {
      return dateRange(this.dateActive, this.view, this.forceMondayFirst ? 1 : this.formats.firstDay)
    },
    fromDate () { return this.days[0] },
    toDate () { return this.days[this.days.length - 1].clone().endOf('day') },
    title () {
      if (this.view === 'month') return this.formats.month.format(this.dateActive)
      const format = this.formats.date
      if (this.view === 'day') return format.format(this.fromDate)
      if (format.formatRange) return format.formatRange(this.fromDate, this.toDate)
      return format.format(this.fromDate) + ' – ' + format.format(this.toDate)
    },
    hours () {
      const start = Math.max(0, Math.min(23, Math.floor(this.hourStart)))
      const end = Math.min(24, Math.max(start + 1, Math.ceil(this.hourEnd)))
      return Array.from({ length: end - start }, (_, i) => start + i)
    },
    visibleEvents () {
      return this.events.filter(event => event &&
        (!this.names.includes(event.calendarName) || this.enabledCalendars.includes(event.calendarName)))
    },
    groups () { return groupEvents(this.visibleEvents, this.days) },
    columns () {
      const min = this.hours[0] * 60
      return this.groups.map(items => layout(items, min, min + this.hours.length * 60))
    },
    rangeKey () { return this.fromDate.valueOf() + '/' + this.toDate.valueOf() }
  },
  watch: {
    rangeKey: {
      immediate: true,
      handler () { this.$emit('newDateRange', this.fromDate.clone(), this.toDate.clone()) }
    },
    names (next, previous) {
      this.enabledCalendars = next.filter(name => !previous.includes(name) || this.enabledCalendars.includes(name))
    },
    visibleEvents (events) {
      if (!events.includes(this.selected)) this.selected = null
    },
    view () { this.$nextTick(() => this.setScrollTop()) }
  },
  mounted () {
    this.setScrollTop()
    this.refreshToday()
  },
  beforeDestroy () { clearTimeout(this.midnight) },
  methods: {
    refreshToday () {
      this.today = moment()
      this.midnight = setTimeout(this.refreshToday, this.today.clone().add(1, 'day').startOf('day').diff(this.today))
    },
    isToday (day) { return day.isSame(this.today, 'day') ? 'date' : null },
    setScrollTop (value = Math.max(0, 7 - this.hours[0]) * 64) {
      if (this.$refs.scroll) this.$refs.scroll.scrollTop = value
    },
    summary (event) { return event.summary || (event.item && event.item.summary) || this.text.untitled },
    times (event, includeDate = false) {
      const start = moment(event.dateStart).local()
      const end = moment(event.dateEnd).local()
      const overnight = !start.isSame(end, 'day')
      const date = value => this.formats.date.format(value) + ' '
      return (includeDate || overnight ? date(start) : '') + this.formats.time.format(start) +
        ' – ' + (overnight ? date(end) : '') + this.formats.time.format(end)
    },
    description ({ event }) { return this.summary(event) + ', ' + this.times(event, true) },
    eventClasses ({ event }) { return [event.calendarName, event.styleClass] },
    eventStyle ({ event, position }) {
      const calendar = this.calendars[event.calendarName]
      return { '--rc-color': calendar && calendar.color, ...event.style, ...position }
    },
    setView (view) { this.view = view },
    showOneDay (day) {
      if (day) this.dateActive = moment(day).startOf('day')
      this.view = 'day'
    },
    showWeek () { this.view = 'week' },
    showFourDay () { this.view = 'days4' },
    showMonth () { this.view = 'month' },
    showToday () { this.dateActive = moment().startOf('day') },
    move (direction) {
      this.dateActive = this.view === 'month'
        ? this.dateActive.clone().add(direction, 'month')
        : this.dateActive.clone().add(direction * this.days.length, 'days')
    },
    prev () { this.move(-1) },
    next () { this.move(1) },
    touchStart (e) { this.touch = e.touches.length === 1 ? e.touches[0] : null },
    touchEnd (e) {
      if (!this.touch) return
      const dx = e.changedTouches[0].clientX - this.touch.clientX
      const dy = e.changedTouches[0].clientY - this.touch.clientY
      this.touch = null
      if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 4)) this.move(dx > 0 ? -1 : 1)
    }
  }
}
</script>

<style src="../calendar.css"></style>
