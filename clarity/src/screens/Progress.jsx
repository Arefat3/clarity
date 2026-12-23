import { useState } from 'react'
import Glyph from '../components/Glyph'

function encouragement(today, goal) {
  if (today.minutes >= goal) return ['You reached your goal.', 'Take a moment to enjoy it. A break is a good next step.']
  if (today.minutes) return ['You’re doing great.', `${today.finished} completed today. Another ${goal-today.minutes} minutes will get you to your goal.`]
  if (today.count) return ['You made a start.', 'If today feels busy, try a shorter timer for the next task.']
  return ['Start small today.', 'Choose one task and give it a few quiet minutes.']
}

export default function Progress({ rows, goal, setGoal, onFocus }) {
  const [filter,setFilter] = useState(null)
  const today = new Date()
  const days = Array.from({length:7}, (_,i)=>{
    const date = new Date(today)
    date.setDate(today.getDate() - 6 + i)
    const blocks = rows.filter(row => new Date(row.ended_at).toDateString() === date.toDateString())
    const done = blocks.filter(row => row.completed)
    return {date, blocks, count:blocks.length, finished:done.length,
      minutes:done.reduce((sum,row)=>sum+row.minutes,0)}
  })
  const sum = key => days.reduce((total,d)=>total+d[key],0)
  const rate = sum('count') ? Math.round(sum('finished') / sum('count') * 100) + '%' : '—'
  const [title,detail] = encouragement(days[6],goal)
  const list = filter === null ? rows.slice(0,12) : days[filter].blocks
  const percent = Math.min(100,Math.floor(days[6].minutes/goal*100))
  return <section className="page">
    <h1>Progress</h1>
    <div className="panel day-hero">
      <div className="goal-ring" style={{'--pct':percent+'%'}}>
        <div><Glyph name={percent===100?'check':'sun'} size={25}/><strong>{percent}%</strong><span>Daily goal</span></div>
      </div>
      <div>
        <span className="eyebrow"><Glyph name="spark"/>{today.toLocaleDateString('en',{weekday:'long',month:'short',day:'numeric'})}</span>
        <h2 aria-live="polite" className="mt-2 font-serif text-4xl font-semibold">{title}</h2>
        <p className="my-2">{detail}</p>
        <div className="flex flex-wrap items-center gap-2">
          <label className="text-sm">Daily target
            <select className="bubble ml-2" value={goal} onChange={event=>setGoal(Number(event.target.value))}>
              {[15,30,45,60,90,120].map(n=><option key={n} value={n}>{n} min</option>)}
            </select>
          </label>
          <button className="bubble" onClick={onFocus}>Go to Focus <Glyph name="arrow"/></button>
        </div>
      </div>
    </div>
    <div className="panel">
      <dl className="grid grid-cols-3 text-center divide-x divide-ink/15">
        {[['Today (min)',days[6].minutes],['7 days (min)',sum('minutes')],['Completion',rate]].map(([label,value])=>
          <div key={label}><dt className="text-xs sm:text-sm">{label}</dt><dd className="font-serif text-3xl font-semibold">{value}</dd></div>)}
      </dl>
      <div role="group" aria-label="Filter sessions by day" className="days">
        {days.map((d,i) => <button key={i} aria-pressed={filter===i}
          aria-label={d.date.toLocaleDateString('en',{weekday:'long'})+', '+d.minutes+' minutes'}
          onClick={()=>setFilter(filter===i?null:i)}>
          <span>{d.date.toLocaleDateString('en',{weekday:'short'})}</span>
          <span className="day-dot" style={{'--pct':Math.min(100,d.minutes/goal*100)+'%'}}><b>{d.date.getDate()}</b></span>
          <span>{d.minutes ? d.minutes+'m' : '—'}</span>
        </button>)}
      </div>
      <p className="text-center text-sm">{sum('finished')} of {sum('count')} blocks completed. Select a day to see its sessions.</p>
    </div>
    <section className="panel">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">{filter===null?'Recent sessions':days[filter].date.toLocaleDateString('en',{weekday:'long',month:'short',day:'numeric'})}</h2>
        {filter!==null && <button className="bubble" onClick={()=>setFilter(null)}>Show recent</button>}
      </div>
      {!list.length && <p className="mt-3">{filter===null ? 'Your sessions will appear here.' : 'No sessions on this day.'}</p>}
      <ul className="divide-y divide-ink/10">{list.map(row=>
        <li className="flex items-center gap-3 py-3" key={row.id}>
          <span className={'gem '+(!row.completed?'peach':'')}><Glyph name={row.completed?'check':'clock'}/></span>
          <div className="flex-1">
            <strong className="[overflow-wrap:anywhere]">{row.task || 'Focus time'}</strong>
            <p className="text-sm">{row.completed ? row.minutes+' min completed' : 'Ended early after '+ Math.floor(row.seconds/60)+'m '+row.seconds%60+'s'}
              {row.cycle_round && ' · Round '+row.cycle_round} · {new Date(row.ended_at).toLocaleString()}</p>
          </div>
        </li>)}</ul>
      {rows.length>=500 && <small>Based on loaded records. Cloud history loads the latest 500 sessions.</small>}
    </section>
  </section>
}
