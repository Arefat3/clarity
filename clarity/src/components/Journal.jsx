import { useState } from 'react'
import { cloud } from '../storage'
import Glyph from './Glyph'

const ideas = [['Stretch','leaf'],['Time without my phone','box'],['A restful night','moon'],['Take a walk','sun']]
const legacy = { rest:'A restful night', move:'A walk or stretch', screen:'Phone put away', pause:'A mindful break' }
const choices = [['Done',4],['Helped',2],['No change',1],['Distracting',3]]
const blank = { reflection:'', tomorrow:'' }

function shift(day, offset) {
  const date = day ? new Date(day+'T12:00:00') : new Date()
  date.setDate(date.getDate()+offset)
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-')
}

// Retain ratings from the first journal without turning its suggestions into active habits.
function ratingsFor(row) {
  const ratings = {...row?.ratings}
  for (const [id,name] of Object.entries(legacy)) {
    if (row?.[id] && !ratings[id]) ratings[id] = {name, score:row[id]}
  }
  return ratings
}

function HabitEditor({ habits, saveHabit, saving }) {
  const [name,setName] = useState('')
  const [editing,setEditing] = useState(null)
  const [manage,setManage] = useState(false)
  const active = habits.filter(h=>!h.archived)
  const match = value=>habits.find(h=>h.name.toLowerCase()===value.trim().toLowerCase())
  const duplicate = match(name)
  const invalid = duplicate && duplicate.id!==editing?.id && (!duplicate.archived || editing)
  async function add(value) {
    const existing = editing || match(value)
    if (await saveHabit({...(existing || {id:crypto.randomUUID(),created_at:new Date().toISOString()}),
      name:value.trim(), archived:false})) {
      setName('')
      setEditing(null)
    }
  }
  return <section className="habit-editor">
    <div className="flex items-center justify-between gap-2">
      <h3 className="font-semibold">{editing ? 'Rename habit' : active.length ? 'Your habits' : 'Choose your first habit'}</h3>
      {!!habits.length && <button className="link text-sm" disabled={saving}
        onClick={()=>{setManage(!manage);setEditing(null);setName('')}}>{manage?'Close':'Manage'}</button>}
    </div>
    {!active.length && <p className="text-sm">Pick an idea or write your own. You can also just reflect.</p>}
    <form className="habit-form" onSubmit={e=>{e.preventDefault();if(name.trim() && !invalid && !saving) add(name)}}>
      <input className="field" value={name} aria-label="Habit name" maxLength={60} disabled={saving}
        placeholder="e.g. Read before bed" onChange={e=>setName(e.target.value)}/>
      <button className="solid" disabled={saving || !name.trim() || Boolean(invalid)}>
        {editing?'Rename':duplicate?.archived?'Restore':'Add habit'}</button>
    </form>
    {invalid && <p className="text-sm" role="status">That habit is already on your list.</p>}
    {!active.length && !editing && <div className="flex flex-wrap gap-2 mt-3">
      {ideas.map(([label,icon])=><button disabled={saving} key={label} className="bubble idea"
        onClick={()=>add(label)}><Glyph name={icon}/>{label}</button>)}
    </div>}
    {manage && <div className="mt-3 text-sm">
      <p>Archiving keeps your past reflections. Restore a habit whenever you like.</p>
      {habits.map(h=><div className="habit-row" key={h.id}>
        <span className="flex-1 wrap-anywhere">{h.name}</span>
        {!h.archived && <button className="link" disabled={saving} onClick={()=>{setEditing(h);setName(h.name)}}>Rename</button>}
        <button className="link" disabled={saving} onClick={async()=>{
          if(await saveHabit({...h,archived:!h.archived})){setEditing(null);setName('')}
        }}>{h.archived?'Restore':'Archive'}</button>
      </div>)}
    </div>}
  </section>
}

export default function Journal({store}) {
  const today = shift(null,0)
  const {records,saving,saveEntry,journalDrafts,setJournalDrafts} = store
  // Reopen an unsaved day so a restored draft is visible.
  const [day,setDay] = useState(()=>journalDrafts[today] ? today :
    Object.keys(journalDrafts).filter(key=>journalDrafts[key]).sort().at(-1) || today)
  const [weekEnd,setWeekEnd] = useState(day<shift(today,-6) ? day : today)
  const [message,setMessage] = useState('')
  const entries = records.journal_entries
  const habits = records.journal_habits
  if (!entries || !habits) return <p className="panel" role="status">Journal unavailable. Check the connection and journal setup in the README. Your other tools are still available.</p>
  const saved = entries.find(e=>e.id===day)
  const entry = journalDrafts[day] || saved || {...blank,id:day}
  const ratings = ratingsFor(entry)
  const active = habits.filter(h=>!h.archived).sort((a,b)=>a.created_at.localeCompare(b.created_at))
  const visible = new Map(active.map(h=>[h.id,h.name]))
  for (const [id,r] of Object.entries(ratings)) visible.set(id,r.name)
  const week = Array.from({length:7},(_,i)=>shift(weekEnd,i-6))
  const totals = new Map()
  for (const key of week) {
    const row = entries.find(e=>e.id===key)
    for (const [id,r] of Object.entries(ratingsFor(row))) {
      const item = totals.get(id) || {count:0,helped:0,rated:0}
      item.name = habits.find(h=>h.id===id)?.name || r.name
      if(r.score) item.count++
      if(r.score===2) item.helped++
      if(r.score && r.score!==4) item.rated++
      totals.set(id,item)
    }
  }
  const hasContent = entry.reflection.trim() || entry.tomorrow.trim() || Object.keys(ratings).length
  function edit(changes) {
    setMessage('')
    setJournalDrafts(prev=>({...prev,[day]:{...entry,...changes}}))
  }
  function mark(id,name,changes) {
    const next = {...ratings,[id]:{name,...ratings[id],...changes}}
    if(!next[id].score && !next[id].note) delete next[id]
    edit({ratings:next,rest:0,move:0,screen:0,pause:0})
  }
  async function save(remove) {
    if(remove && !confirm('Delete this day’s entry? Your habit list will stay.')) return
    if(await saveEntry(entry,remove)) setMessage(remove?'Entry deleted.':'Entry saved.')
  }
  function choose(next) {
    if(next && next<=today && next>='0001-01-01'){
      if(!week.includes(next)) setWeekEnd(next)
      setDay(next)
      setMessage('')
    }
  }
  return <div className="split-layout journal">
    <section className="panel grid content-start gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="section-title">{day===today?'Today’s check-in':'Daily check-in'}</h2>
        <input type="date" aria-label="Journal date" className="bubble" value={day} disabled={saving}
          min="0001-01-01" max={today} onChange={e=>choose(e.target.value)}/>
      </div>
      <HabitEditor habits={habits} saving={saving} saveHabit={store.saveHabit}/>
      {!!visible.size && <p className="text-sm">Mark what you did or how it felt. Tap again to clear.</p>}
      {[...visible].map(([id,name])=>{
        const rating = ratings[id]
        return <fieldset key={id} disabled={saving} className="habit-card">
          <legend className="flex items-center gap-2 font-semibold wrap-anywhere">
            <Glyph name={rating?.score?'check':'leaf'}/>{name}
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {choices.map(([label,score])=><button key={score} className="bubble" data-score={score}
              aria-pressed={rating?.score===score} onClick={()=>mark(id,name,{score:rating?.score===score?0:score})}>{label}</button>)}
          </div>
          <input className="habit-note" aria-label={'Reflection on '+name} placeholder="What did you notice? (optional)"
            value={rating?.note || ''} maxLength={250} onChange={e=>mark(id,name,{note:e.target.value})}/>
        </fieldset>
      })}
      <label className="text-sm font-semibold">A moment from today
        <textarea className="field font-normal" rows={3} maxLength={1500} value={entry.reflection} disabled={saving}
          placeholder="What felt good, difficult or worth remembering?" onChange={e=>edit({reflection:e.target.value})}/>
      </label>
      <label className="text-sm font-semibold">Something to try tomorrow
        <textarea className="field font-normal" rows={2} maxLength={500} value={entry.tomorrow} disabled={saving}
          placeholder="One small idea, if you have one…" onChange={e=>edit({tomorrow:e.target.value})}/>
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <button className="solid" disabled={saving || !hasContent || !journalDrafts[day]} onClick={()=>save(false)}>Save entry</button>
        {saved && <button className="link" disabled={saving} onClick={()=>save(true)}>Delete entry</button>}
        <span className="text-sm" role="status">{message || (journalDrafts[day]?'Unsaved':'')}</span>
      </div>
      <p className="text-xs">{cloud?'Habit changes save to your account.':'Local demo · Anyone sharing this browser profile can read entries.'} Unsaved reflections stay in this tab until you save or sign out.</p>
    </section>
    <aside className="panel self-start">
      <p className="eyebrow"><Glyph name="calendar"/>Seven days ending {weekEnd.slice(5)}</p>
      <h2 className="section-title my-3">Your week</h2>
      <div className="week-strip">{week.map(key=>{
        const logged = entries.some(e=>e.id===key)
        return <button key={key} aria-label={key+(logged?', saved':'')} disabled={saving} aria-pressed={key===day}
          onClick={()=>choose(key)} data-logged={logged}>
          <span>{new Date(key+'T12:00:00').toLocaleDateString('en',{weekday:'narrow'})}</span>{Number(key.slice(-2))}
        </button>
      })}</div>
      <div className="flex justify-between text-sm">
        <button className="link" disabled={saving} onClick={()=>choose(shift(weekEnd,-7))}>Earlier</button>
        <button className="link" disabled={saving || day===today} onClick={()=>choose(today)}>Today</button>
        <button className="link" disabled={saving || weekEnd===today} onClick={()=>choose(shift(weekEnd,7)>today?today:shift(weekEnd,7))}>Later</button>
      </div>
      <div className="week-summary">
        <p className="eyebrow"><Glyph name="spark"/>What helped</p>
        {!totals.size ? <p className="mt-2">Save a habit check-in to see your patterns here. Skipped days stay out of the totals.</p> :
          <p className="mt-2">Only days you rated count toward helpfulness. “Done” simply records the habit.</p>}
        {[...totals].map(([id,item])=><div className="mt-4" key={id}>
          <b className="wrap-anywhere">{item.name}</b>
          <div className="flex flex-wrap justify-between gap-1">
            <span>{item.count} {item.count===1?'day':'days'} logged</span>
            {item.rated>0 && <span>Helped <b>{item.helped}/{item.rated}</b></span>}
          </div>
          {item.rated>0 && <progress className="study-meter w-full" aria-label={item.name} max={item.rated} value={item.helped}/>}
        </div>)}
      </div>
    </aside>
  </div>
}
