import Glyph from '../components/Glyph'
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
  const [metric,setMetric] = useState('minutes')
  const max = Math.max(1, ...buckets.map(b => b[metric]))
  const best = buckets.reduce((top,b) => b.minutes>top.minutes ? b : top)
  const share = minutes ? Math.round(100 * pomodoro / minutes) : 0
  const delta = minutes - previous
  const rate = attempts ? Math.round(completed / attempts * 100) + '%' : '—'
  const comparison = delta ? time(Math.abs(delta)) + (delta > 0 ? ' more' : ' less') : 'Same time'
  return <section className="page">
    <h1>Analytics</h1>
    <div role="group" aria-label="Time period" className="chipset">
      {ranges.map(option => <button key={option.label} aria-pressed={range === option}
        className={'min-h-11 rounded-full px-3 sm:px-5 ' + (range === option ? 'bg-pine text-canvas' : '')}
        onClick={() => { setRange(option); setPicked(null) }}>{option.label}</button>)}
    </div>
    <section className="panel report">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div><h2 className="eyebrow"><Glyph name="chart"/>Completed focus time</h2>
          <strong className="font-serif text-4xl">{time(minutes)}</strong></div>
        <p className="comparison">{rows.length >= 500 ? 'Based on loaded history' :
          previous || minutes ? comparison + ' vs. previous ' + length + ' days' : 'No completed time in either period'}</p>
      </div>
      <div className="flex flex-wrap gap-2 mt-4 text-sm" role="group" aria-label="Chart metric">
        {['minutes','count'].map(key => <button className="bubble" aria-pressed={metric===key} key={key}
          onClick={()=>setMetric(key)}>{key==='minutes'?'Minutes':'Blocks'}</button>)}
      </div>
      <div className="mt-5 flex gap-1 border-b border-ink/15 pb-2" role="group" aria-label="Focus time by period">
        {buckets.map((b,i) => <button key={b.start.getTime()} aria-pressed={b === selected}
          aria-label={b.dates + ', ' + b[metric] + (metric==='minutes'?' minutes':' completed blocks')} onClick={() => setPicked(i)}
          className="flex min-w-0 flex-1 flex-col items-center justify-end gap-2 rounded-lg pt-2 text-xs hover:bg-sage/40">
          <span className="flex h-32 w-3/4 max-w-12 items-end rounded-full bg-ink/5">
            <span key={metric+range.label} className={'bar-fill '+(b===selected?'selected':'')}
              style={{height: b[metric] ? Math.max(3,100*b[metric]/max) + '%' : 0}}/>
          </span>
          <span className={(range.count === 12 ? 'max-sm:text-[10px] ' : '') +
            (b === selected ? 'font-bold underline underline-offset-4' : '')}>{range.count === 12
              ? <><span className="hidden sm:inline">W</span>{i+1}</> : b.label}</span>
        </button>)}
      </div>
      <p className="mt-3 text-center text-sm font-semibold" role="status">{selected.dates} · {time(selected.minutes)} · {selected.count} completed</p>
    </section>
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {[['Sessions',completed],['Completion',rate],['Active days',active + '/' + length],
        ['Avg. session',completed ? time(Math.round(minutes/completed)) : '—']].map(([label,value],i) =>
        <div key={label} className="stat-tile">
          <span className="gem"><Glyph name={['check','target','calendar','clock'][i]}/></span>
          <dt className="text-sm">{label}</dt><dd className="text-2xl font-semibold">{value}</dd>
        </div>)}
    </dl>
    <div className="grid gap-4 md:grid-cols-2">
      <section className="panel flex items-center gap-4">
        <div className="mode-ring" style={{'--pct':share+'%'}} aria-hidden="true"><b>{minutes ? share+'%' : '—'}</b></div>
        <div><h2 className="section-title mb-2">Study modes</h2>
          {minutes ? <div className="mode-key"><p>Pomodoro · {time(pomodoro)}</p><p>Timer · {time(minutes-pomodoro)}</p></div> :
            <p>Complete a timer or Pomodoro round to see your breakdown.</p>}
        </div>
      </section>
      <section className="panel insight">
        <p className="eyebrow"><Glyph name="spark"/>A closer look</p>
        <h2 className="section-title my-2">{!minutes ? 'Find your rhythm' : range.step===1 ? 'Your biggest day' : 'Your biggest week'}</h2>
        {minutes ? <button className="text-left font-semibold underline underline-offset-4" onClick={()=>{
          setPicked(buckets.indexOf(best))
          setMetric('minutes')
          document.querySelector('.report').scrollIntoView({block:'center'})
        }}>{best.dates} · {time(best.minutes)} ↗</button> : <p>Start with a short session to see your first pattern.</p>}
        <p className="text-sm mt-2">{attempts-completed} ended early. Early endings affect completion only. Breaks are excluded.</p>
      </section>
    </div>
  </section>
}
