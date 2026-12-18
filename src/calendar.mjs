import moment from 'moment'

export function dateRange (date, view, firstDay) {
  const start = date.clone().startOf('day')
  if (view === 'month') start.startOf('month')
  if (view === 'week' || view === 'month') {
    start.subtract((start.day() - firstDay + 7) % 7, 'days')
  }
  const count = view === 'month'
    ? Math.ceil((date.clone().endOf('month').diff(start, 'days') + 1) / 7) * 7
    : { day: 1, days4: 4, week: 7 }[view]
  return Array.from({ length: count }, (_, i) => start.clone().add(i, 'days'))
}

function minutes (time) {
  return time.hours() * 60 + time.minutes() + time.seconds() / 60
}

// Work in local calendar days. An event ending at midnight belongs to the previous day.
export function groupEvents (events, days) {
  const groups = days.map(() => [])
  const first = days[0]
  const limit = days[days.length - 1].clone().add(1, 'day')
  for (const event of events) {
    if (!event || event.dateStart == null || event.dateEnd == null) continue
    const start = moment(event.dateStart).local()
    const end = moment(event.dateEnd).local()
    if (!(start < end && start < limit && end > first)) continue
    const index = Math.max(0, start.clone().startOf('day').diff(first, 'days'))
    for (let i = index; i < days.length && days[i] < end; i++) {
      const day = days[i]
      groups[i].push({
        event, start, end,
        from: start < day ? 0 : minutes(start),
        to: end.isSame(day, 'day') ? minutes(end) : 1440
      })
    }
  }
  return groups.map(items => items.sort((a, b) => a.start - b.start || b.end - a.end))
}

// Assign the first free lane, sharing width only within a connected overlap group.
export function layout (items, min, max) {
  const visible = []
  let ends = []
  let groupStart = 0
  function finishGroup () {
    const width = 100 / ends.length
    for (let i = groupStart; i < visible.length; i++) {
      const item = visible[i]
      item.position = {
        left: item.lane * width + '%',
        width: width + '%',
        top: 100 * (item.from - min) / (max - min) + '%',
        height: 100 * (item.to - item.from) / (max - min) + '%'
      }
    }
    groupStart = visible.length
    ends = []
  }
  for (const item of items) {
    const from = Math.max(item.from, min)
    const to = Math.min(item.to, max)
    if (to <= from) continue
    if (ends.length && ends.every(end => end <= from)) finishGroup()
    let lane = ends.findIndex(end => end <= from)
    if (lane === -1) lane = ends.length
    ends[lane] = to
    visible.push({ ...item, lane, from, to })
  }
  if (ends.length) finishGroup()
  return visible
}
