<template>
  <div id="app">
    <responsive-calendar :events="events" :initial-calendar-information="calendars"
      :locale="locale" :force-monday-first="true"/>
  </div>
</template>

<script>
import moment from 'moment'

export default {
  data () {
    const events = []
    const calendars = {
      team: { displayName: 'Team', color: '#4063d8' },
      studio: { displayName: 'Studio', color: '#008679' },
      personal: { displayName: 'Personal', color: '#c05a22' }
    }
    const week = moment().startOf('isoWeek')
    function add (day, hour, duration, calendarName, summary, location) {
      const start = week.clone().add(day, 'days').add(hour, 'hours')
      events.push({
        dateStart: start.toDate(), dateEnd: start.add(duration, 'minutes').toDate(),
        calendarName, summary, location
      })
    }
    for (let i = -28; i <= 28; i += 7) {
      add(i, 9, 60, 'team', 'Weekly planning', 'Meeting room 2')
      add(i, 11, 120, 'studio', 'Prototype review', 'Studio')
      add(i + 1, 10, 90, 'studio', 'Design workshop', 'Studio')
      add(i + 1, 14, 60, 'team', 'Client call', 'Online')
      add(i + 2, 8, 60, 'personal', 'Morning swim', 'City pool')
      add(i + 2, 11, 120, 'studio', 'Photography', 'Studio')
      add(i + 2, 12, 60, 'team', 'Lunch', 'Café')
      add(i + 3, 9, 120, 'team', 'Roadmap', 'Meeting room 1')
      add(i + 3, 15, 90, 'studio', 'Portfolio review', 'Studio')
      add(i + 4, 10, 60, 'team', 'Retrospective', 'Online')
      add(i + 5, 11, 120, 'personal', 'Brunch', 'Market square')
      add(i + 6, 9, 90, 'personal', 'Trail run', 'Park')
    }
    return { events, calendars, locale: navigator.language }
  }
}
</script>
