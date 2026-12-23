import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const sessions = [
  { daysAgo: 0, minutes: 30 },
  { daysAgo: 3, minutes: 25, round: 1 },
  { daysAgo: 3, minutes: 25, completed: false },
  { daysAgo: 6, minutes: 60 },
  { daysAgo: 7, minutes: 45 },
  { daysAgo: 13, minutes: 15 },
  { daysAgo: 14, minutes: 90 },
  { daysAgo: 27, minutes: 20, round: 2 },
  { daysAgo: 28, minutes: 100 },
  { daysAgo: 55, minutes: 10 },
  { daysAgo: 56, minutes: 5 },
  { daysAgo: 83, minutes: 50 },
  { daysAgo: 84, minutes: 40 },
  { daysAgo: 167, minutes: 7 },
  { daysAgo: 168, minutes: 180 },
]
const ranges = [
  { label: '7 days', bars: 7, total: '1h 55m', change: '55m more vs. previous 7 days',
    stats: ['3', '75%', '3/7', '38m'], pomodoro: '25m', timer: '1h 30m', firstBar: 'Dec 17 · 1h · 1 completed' },
  { label: '4 weeks', bars: 4, total: '4h 45m', change: '2h 55m more vs. previous 28 days',
    stats: ['7', '88%', '7/28', '41m'], pomodoro: '45m', timer: '4h', firstBar: 'Nov 26 – Dec 2 · 20m · 1 completed' },
  { label: '12 weeks', bars: 12, total: '7h 30m', change: '6h 43m more vs. previous 84 days',
    stats: ['11', '92%', '11/84', '41m'], pomodoro: '45m', timer: '6h 45m', firstBar: 'Oct 1 – Oct 7 · 50m · 1 completed' },
]

const browser = await chromium.launch({ executablePath: process.env.CLARITY_CHROMIUM || undefined })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.clock.setFixedTime(new Date(2026, 11, 23, 12))
  await page.goto('http://127.0.0.1:4173')
  await page.evaluate(items => {
    const focus_sessions = items.map(({ daysAgo, minutes, round = null, completed = true }) => ({
      id: crypto.randomUUID(), task: 'Study', minutes, completed, seconds: completed ? minutes * 60 : 30,
      cycle_round: round, ended_at: new Date(2026, 11, 23 - daysAgo, 11).toISOString(),
    }))
    localStorage.setItem('clarity-demo-v1', JSON.stringify({ notes: [], focus_sessions }))
  }, sessions)
  await page.reload()
  await page.getByRole('button', { name: 'Analytics', exact: true }).click()

  const main = page.locator('main')
  const chart = page.getByRole('group', { name: 'Focus time by period' }).getByRole('button')
  for (const range of ranges) {
    await page.getByRole('button', { name: range.label, exact: true }).click()
    await main.getByText(range.change, { exact: true }).waitFor()
    assert.equal(await main.locator('strong').first().innerText(), range.total)
    assert.deepEqual(await page.locator('dd').allTextContents(), range.stats)
    await main.getByText('Pomodoro · ' + range.pomodoro, { exact: true }).waitFor()
    await main.getByText('Timer · ' + range.timer, { exact: true }).waitFor()
    assert.equal(await chart.count(), range.bars)
    await chart.first().click()
    await main.getByText(range.firstBar, { exact: true }).waitFor()
    for (const width of [320, 768, 1280]) {
      await page.setViewportSize({ width, height: 900 })
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
        `Overflow in ${range.label} at ${width}px`)
    }
  }
  assert.deepEqual(errors, [])
  console.log('PASS: Analytics totals, comparisons and range boundaries over 24 weeks')
} finally {
  await browser.close()
}
