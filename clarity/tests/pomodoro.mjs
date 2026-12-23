import { chromium } from 'playwright'
import assert from 'node:assert/strict'

const durations = { Focus: 3, 'Short break': 1, 'Long break': 2 }
const defaults = { Focus: '25', 'Short break': '5', 'Long break': '20' }

const browser = await chromium.launch({ executablePath: process.env.CLARITY_CHROMIUM || undefined })
try {
  const page = await browser.newPage()
  page.setDefaultTimeout(15000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.clock.install({ time: new Date(2026, 11, 23, 11, 59) })
  await page.goto('http://127.0.0.1:4173')
  await page.clock.pauseAt(new Date(2026, 11, 23, 12))
  const click = name => page.getByRole('button', { name, exact: true }).click()
  const input = label => page.getByLabel(label + ' minutes', { exact: true })
  const advance = minutes => page.clock.fastForward(minutes * 60 * 1000)

  await click('Pomodoro')
  for (const [label, minutes] of Object.entries(durations)) await input(label).fill(String(minutes))
  for (let round = 1; round <= 4; round++) {
    const rest = round === 4 ? 'Long break' : 'Short break'
    await click('Start round ' + round)
    await advance(durations.Focus)
    await click(`Take a ${durations[rest]} min break`)
    await page.getByRole('heading', { name: rest, exact: true }).waitFor()
    await advance(durations[rest])
    await page.getByText("Break's over. Ready when you are.").waitFor()
  }
  await page.getByRole('button', { name: 'Start round 1', exact: true }).waitFor()

  await click('Reset to 25 / 5 / 20')
  for (const [label, minutes] of Object.entries(defaults)) {
    assert.equal(await input(label).inputValue(), minutes)
  }
  assert.deepEqual(errors, [])
  console.log('PASS: four custom Pomodoro rounds with completed breaks, restart and reset')
} finally {
  await browser.close()
}
