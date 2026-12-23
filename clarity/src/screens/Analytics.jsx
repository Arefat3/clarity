import { useState } from 'react'

const ranges = [
  { label: '7 days', count: 7, step: 1 },
  { label: '4 weeks', count: 4, step: 7 },
  { label: '12 weeks', count: 12, step: 7 },
]
const dateLabel = date => date.toLocaleDateString('en', { month: 'short', day: 'numeric' })
const time = n => n < 60 ? n + 'm' : Math.floor(n / 60) + 'h' + (n % 60 ? ' ' + n % 60 + 'm' : '')

// Local dates keep daylight saving changes within the correct day.
function summarize(rows, range) {
  const today = new Date()
  const day = offset => new Date(today.getFullYear(), today.getMonth(), today.getDate() + offset)
  const length = range.count * range.step
  const buckets = Array.from({length: range.count}, (_, i) => {
    const offset = 1 - length + i * range.step
    const start = day(offset)
    const end = day(offset + range.step)
    const label = range.step === 1 ? start.toLocaleDateString('en', {weekday:'short'}) : 'W' + (i + 1)
    const dates = dateLabel(start) + (range.step === 1 ? '' : ' – ' + dateLabel(day(offset + 6)))
    return { start, end, label, dates, minutes: 0, count: 0 }
  })
  const previousStart = day(1 - 2 * length)
  const active = new Set()
  let minutes = 0, previous = 0, attempts = 0, completed = 0, pomodoro = 0
  for (const row of rows) {
    const date = new Date(row.ended_at)
    if (date < buckets[0].start) {
      if (date >= previousStart && row.completed) previous += row.minutes
      continue
    }
    const bucket = buckets.find(b => date >= b.start && date < b.end)
    if (!bucket) continue
    attempts++
    if (!row.completed) continue
    bucket.count++
    bucket.minutes += row.minutes
    minutes += row.minutes
    completed++
    active.add(date.toDateString())
    if (row.cycle_round != null) pomodoro += row.minutes
  }
  return { buckets, minutes, previous, attempts, completed, active: active.size, pomodoro, length }
}

export default function Analytics({ rows }) {
  const [range, setRange] = useState(ranges[0])
  const [picked, setPicked] = useState(null)
  const { buckets, minutes, previous, attempts, completed, active, pomodoro, length } = summarize(rows, range)
  const selected = buckets[picked] ?? buckets.at(-1)
  const max = Math.max(1, ...buckets.map(b => b.minutes))
  const delta = minutes - previous
  const rate = attempts ? Math.round(completed / attempts * 100) + '%' : '—'
  const comparison = delta ? time(Math.abs(delta)) + (delta > 0 ? ' more' : ' less') : 'Same time'
  return <section className="page">
    <h1>Analytics</h1>
    <div role="group" aria-label="Time period" className="mx-auto flex rounded-full border border-ink/25 p-1 text-sm">
      {ranges.map(option => <button key={option.label} aria-pressed={range === option}
        className={'min-h-11 rounded-full px-3 sm:px-5 ' + (range === option ? 'bg-pine text-canvas' : '')}
        onClick={() => { setRange(option); setPicked(null) }}>{option.label}</button>)}
    </div>
    <section className="rounded-3xl border border-ink/15 bg-canvas/95 p-4 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><h2 className="text-sm">Completed focus time</h2>
          <strong className="font-serif text-4xl">{time(minutes)}</strong></div>
        <p className="text-sm">{rows.length >= 500 ? 'Based on loaded history' :
          previous || minutes ? comparison + ' vs. previous ' + length + ' days' : 'No completed time in either period'}</p>
      </div>
      <div className="mt-5 flex gap-1 border-b border-ink/15 pb-2" role="group" aria-label="Focus time by period">
        {buckets.map((b,i) => <button key={b.start.getTime()} aria-pressed={b === selected}
          aria-label={b.dates + ', ' + b.minutes + ' minutes'} onClick={() => setPicked(i)}
          className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-lg pt-2 text-xs hover:bg-sage/40">
          <span className="flex h-28 w-3/4 max-w-12 items-end rounded-md bg-ink/5">
            <span className={'w-full rounded-md ' + (b === selected ? 'bg-pine' : 'bg-[#85a188]')}
              style={{height: b.minutes ? Math.max(3,100*b.minutes/max) + '%' : 0}}/>
          </span>
          <span className={(range.count === 12 ? 'max-sm:text-[10px] ' : '') +
            (b === selected ? 'font-bold underline underline-offset-4' : '')}>{range.count === 12
              ? <><span className="hidden sm:inline">W</span>{i+1}</> : b.label}</span>
        </button>)}
      </div>
      <p className="mt-3 text-center text-sm" role="status">{selected.dates} · {time(selected.minutes)} · {selected.count} completed</p>
    </section>
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {[['Sessions',completed],['Completion',rate],['Active days',active + '/' + length],
        ['Avg. session',completed ? time(Math.round(minutes/completed)) : '—']].map(([label,value]) =>
        <div key={label} className="rounded-2xl border border-ink/15 bg-canvas/95 p-3 text-center">
          <dt className="text-sm">{label}</dt><dd className="text-2xl font-semibold">{value}</dd>
        </div>)}
    </dl>
    <section className="rounded-2xl border border-ink/15 bg-canvas/95 p-5">
      <h2 className="font-serif text-2xl font-semibold">Study modes</h2>
      {minutes > 0 ? <>
        <div className="my-3 h-2 overflow-hidden rounded-full bg-[#a4b89c]">
          <div className="h-full bg-pine" style={{width: 100*pomodoro/minutes + '%'}}/>
        </div>
        <div className="flex flex-wrap justify-between gap-2 text-sm">
          <span>Pomodoro · {time(pomodoro)}</span><span>Timer · {time(minutes-pomodoro)}</span>
        </div>
      </> : <p className="mt-2">Complete a timer or Pomodoro round to see your breakdown.</p>}
      <p className="mt-3 text-sm">{attempts - completed} ended early. Early endings affect completion only. Breaks are excluded.</p>
    </section>
  </section>
}
