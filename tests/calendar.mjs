import { test, after, before } from 'node:test'
import assert from 'node:assert/strict'
import { chromium } from 'playwright'
import { pathToFileURL } from 'node:url'
import { createRequire } from 'node:module'
import moment from 'moment'
import { dateRange, groupEvents, layout } from '../src/calendar.mjs'

const require = createRequire(import.meta.url)
let browser
before(async () => { browser = await chromium.launch({ executablePath: process.env.CHROMIUM }) })
after(async () => { await browser?.close() })

test('CommonJS entry and complete month rows, including leap day and six-week months', () => {
  assert.equal(typeof require('..').install, 'function')
  const feb = dateRange(moment('2024-02-29'), 'month', 1)
  assert.equal(feb.length, 35)
  assert.equal(feb[0].format('YYYY-MM-DD'), '2024-01-29')
  assert.equal(feb[34].format('YYYY-MM-DD'), '2024-03-03')
  assert.equal(dateRange(moment('2025-03-31'), 'month', 0).length, 42)
})

test('overnight events, exclusive midnight, clipping and lane reuse without input mutation', () => {
  const days = dateRange(moment('2026-03-28'), 'days4', 1)
  const event = (dateStart, dateEnd) => Object.freeze({ dateStart, dateEnd })
  const groups = groupEvents([
    event('2026-03-28T22:00', '2026-03-29T10:00'),
    event('2026-03-29T09:00', '2026-03-29T11:00'),
    event('2026-03-29T10:00', '2026-03-29T12:00'),
    event('2026-03-29T12:00', '2026-03-30T00:00'),
    event('2026-03-29T11:00', '2026-03-29T10:00')
  ], days)
  assert.deepEqual(groups.map(items => items.length), [1, 4, 0, 0])
  const entries = layout(groups[1], 480, 960)
  assert.deepEqual(entries.map(item => item.lane), [0, 1, 0, 0])
  assert.deepEqual(entries.map(item => item.position.width), ['50%', '50%', '50%', '100%'])
  assert.equal(entries[0].position.top, '0%')
  assert.equal(entries[3].position.height, '50%')
})

test('browser plugin updates events and locale independently on two instances', async () => {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  page.setDefaultTimeout(3000)
  await page.setContent('<div id="app"><responsive-calendar :events="events" :locale="locale" :i18n="labels"></responsive-calendar><responsive-calendar initial-view="day"></responsive-calendar></div>')
  await page.addStyleTag({ path: 'dist/vue-responsive-calendar.css' })
  await page.addScriptTag({ path: 'node_modules/vue/dist/vue.min.js' })
  await page.addScriptTag({ path: 'dist/vue-responsive-calendar.browser.js' })
  await page.evaluate(() => {
    window.app = new Vue({
      el: '#app',
      data: { events: [], locale: 'en-US', labels: {} }

    })
    const dateStart = new Date()
    dateStart.setHours(10, 0, 0, 0)
    app.events = [{ dateStart, dateEnd: new Date(+dateStart + 3600000), summary: 'Added', styleClass: 'custom' }]
  })
  const first = page.locator('.rc').first()
  assert.equal(await first.locator('.single-event.custom').count(), 1)
  assert.equal(await page.locator('.rc').last().locator('.single-event').count(), 0)
  await page.evaluate(() => {
    app.events[0].summary = 'Changed'
    app.events.push({ ...app.events[0], summary: 'Overlap' })
    app.locale = 'nl-NL'
    app.labels = { month: 'Overzicht' }
  })
  assert.equal(await first.locator('.single-event').first().evaluate(el => el.style.width), '50%')
  await first.getByText('Overzicht').click()
  assert.equal(await first.locator('.rc-weekday').first().innerText(), 'ma')
  await first.getByText('Changed').click()
  await first.getByText('Sluiten').click()
  await page.evaluate(() => app.events.splice(0, 2))
  assert.equal(await first.locator('.rc-event').count(), 0)
  assert.deepEqual(errors, [])
  await page.close()
})

for (const width of [375, 1200]) {
  test('demo navigation, filtering and keyboard dialog at ' + width, async () => {
    const page = await browser.newPage({ viewport: { width, height: 800 }, locale: 'en-US' })
    page.setDefaultTimeout(3000)
    await page.goto(pathToFileURL('examples/index.html').href)
    const button = name => page.getByRole('button', { name, exact: true })
    await page.getByText('Weekly planning', { exact: true }).filter({visible:true}).first().click()
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('dialog').count(), 0)
    await button('Calendars').click()
    await page.getByLabel('Team').uncheck()
    await button('Close').click()
    assert.equal(await page.getByText('Weekly planning').count(), 0)
    await button('Month').click()
    const title = page.locator('.rc-range')
    const month = await title.innerText()
    await button('Next').click()
    assert.notEqual(await title.innerText(), month)
    await button('Previous').click()
    assert.equal(await title.innerText(), month)
    await page.locator('.rc-cell .rc-date[aria-current]').click()
    assert.equal(await page.locator('.rc-column').count(), 1)
    await button('4 days').click()
    await button('Next').click()
    await button('Today').click()
    assert.equal(await page.locator('.rc-column').count(), 4)
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width)
    await page.close()
  })
}

test('swiping updates the visible range and Today keeps the view', async () => {
  const page = await browser.newPage({ hasTouch: true })
  await page.goto(pathToFileURL('examples/index.html').href)
  const ranges = await page.evaluate(async () => {
    const calendar = document.querySelector('.rc').__vue__
    const body = document.querySelector('.rc-body')
    const ranges = []
    calendar.$on('newDateRange', (start, end) => {
      ranges.push([start.day(), end.diff(start, 'days'), start.diff(calendar.today.clone().startOf('isoWeek'), 'days')])
      start.add(100, 'days')
    })
    for (const [type, x] of [['touchstart', 300], ['touchend', 50]]) {
      const touch = new Touch({ identifier: 1, target: body, clientX: x, clientY: 100 })
      body.dispatchEvent(new TouchEvent(type, { touches: [touch], changedTouches: [touch] }))
    }
    await calendar.$nextTick()
    calendar.showToday()
    await calendar.$nextTick()
    return ranges
  })
  assert.deepEqual(ranges, [[1, 6, 7], [1, 6, 0]])
  await page.close()
})
