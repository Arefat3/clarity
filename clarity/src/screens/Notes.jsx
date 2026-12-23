import { useState } from 'react'

const empty = { text: '', subject: '', id: null }
const blankTask = { body: '', subject: '', goal: '5' }

export default function Notes({ store, session, draft, setDraft, planner, setPlanner,
  planDraft, setPlanDraft, onFocus }) {
  const [status, setStatus] = useState('')
  const [query, setQuery] = useState('')
  const { records: { notes, tasks }, saving, saveNote, saveTask } = store
  const original = notes.find(n => n.id === draft.id)
  const items = (planner ? tasks || [] : notes).filter(item =>
    [item.body, item.subject || 'General'].some(value => value.toLowerCase().includes(query.trim().toLowerCase())))
  const subjects = [...new Set([...(tasks || []), ...notes].map(item => item.subject || 'General'))].sort()
  const groups = subjects.map(subject => ({
    subject, rows: items.filter(item => (item.subject || 'General') === subject)
  })).filter(group => group.rows.length)
  const field = planner ? planDraft : draft
  function update(changes) {
    const write = planner ? setPlanDraft : setDraft
    write({ ...field, ...changes })
    setStatus('')
  }

  async function submit(event) {
    event.preventDefault()
    const subject = field.subject?.trim() || ''
    if (planner) {
      const body = planDraft.body.trim()
      if (!body) return
      if (await saveTask('insert', { body, subject: subject || 'General', goal: Number(planDraft.goal) })) {
        setPlanDraft(blankTask)
        setStatus('Task saved.')
        setQuery('')
      }
    } else if (draft.text.trim() && await saveNote(draft.text, 'notes', original, subject)) {
      setDraft(empty)
      setStatus(original ? 'Note updated.' : 'Note saved.')
      setQuery('')
    }
  }

  async function remove(item) {
    if (planner) {
      if (!confirm('Remove this task? Your session history will stay.')) return
      if (await saveTask('delete', item)) {
        if (session.taskId === item.id) session.setTask('')
        setStatus('Task removed.')
      }
    } else if (confirm('Delete this note?') && await saveNote(null, 'delete', item)) {
      if (draft.id === item.id) setDraft(empty)
      setStatus('Note deleted.')
    }
  }

  function choose(item) {
    if (session.task && session.task !== item.body && !confirm('Replace the current focus title?')) return
    session.selectTask(item)
    setPlanner(false)
    onFocus()
  }

  return <section className="page">
    <h1>Notes</h1>
    <div className="mx-auto flex rounded-full border border-ink/30 p-1 text-sm">
      {[false,true].map(value => <button key={String(value)} aria-pressed={planner === value}
        className={'min-h-11 rounded-full px-5 ' + (planner === value ? 'bg-pine text-canvas' : '')}
        disabled={saving} onClick={() => { setPlanner(value); setStatus(''); setQuery('') }}>
        {value ? 'Study tasks' : 'Notebook'}
      </button>)}
    </div>
    {planner && !tasks ? <p role="alert">Study tasks are unavailable. Check the connection and tasks.sql, then reload.</p> : <>
      <form className="grid gap-3 rounded-2xl border border-ink/15 bg-white/45 p-4 sm:p-5" onSubmit={submit}>
        {planner ? <label>Task name<input id="plan-name" className="field" required disabled={saving}
          placeholder="Study math" maxLength={120} value={field.body} onChange={e => update({body:e.target.value})}/></label> :
          <label>{original ? 'Edit note' : 'Write a note'}
            <textarea id="note" className="field resize-y" rows={3} maxLength={5000} disabled={saving}
              placeholder="Capture a thought…" value={draft.text} onChange={e => update({ text:e.target.value })} />
          </label>}
        <div className="flex flex-wrap items-end gap-3">
          <label className="min-w-0 flex-auto text-sm">Subject
            <input className="field" maxLength={40} list="subjects" placeholder="General" disabled={saving}
              value={field.subject || ''} onChange={e => update({subject:e.target.value})}/>
          </label>
          <datalist id="subjects">{subjects.map(s => <option key={s} value={s}/>)}</datalist>
          {planner && <label className="text-sm">Sessions
            <input className="field w-24" type="number" min="1" max="99" required disabled={saving}
              value={field.goal} onChange={e => update({goal:e.target.value})}/>
          </label>}
          <button className="solid" disabled={saving || !(planner ? field.body : draft.text).trim()}>
            {planner ? 'Save task' : original ? 'Save changes' : 'Save note'}
          </button>
          {!planner && original && <button className="link" type="button" disabled={saving}
            onClick={() => { setDraft(empty); setStatus('') }}>Cancel</button>}
        </div>
      </form>
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span role="status">{status || (planner ? 'Only completed sessions count.' : 'Saved notes grouped by subject')}</span>
        <input aria-label="Search" className="min-h-11 max-w-full rounded-full border border-ink/25 bg-canvas/90 px-4"
          type="search" placeholder="Search by text or subject" value={query} onChange={e => setQuery(e.target.value)} />
      </div>
      {!groups.length && <p>{query ? 'No matches.' : planner ? 'Add your first study task above.' : 'No notes yet.'}</p>}
      {groups.map(({subject,rows}) => <section key={subject}>
        <h2 className="mb-2 font-serif text-2xl font-semibold [overflow-wrap:anywhere]">{subject} · {rows.length}</h2>
        <ul className="grid gap-3">{rows.map(item =>
          <li key={item.id} className="min-w-0 rounded-xl border border-ink/15 bg-canvas/95 px-4 pt-4">
            <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-lg">{item.body}</p>
            {planner && <progress className="study-meter mt-3 w-full" aria-label={item.body}
              max={item.goal} value={Math.min(item.finished,item.goal)} />}
            <div className="flex flex-wrap items-center gap-x-4 text-sm">
              {planner ? <>
                <span className="mr-auto">{item.finished}/{item.goal} sessions{item.finished >= item.goal && ' · Goal reached'}</span>
                <button className="link" disabled={session.view !== 'setup' || saving} onClick={() => choose(item)}>Use in Focus</button>
              </> : <>
                <time className="mr-auto">{new Date(item.created_at).toLocaleString()}</time>
                <button className="link" disabled={saving} onClick={() => {
                  if (draft.text && !confirm('Replace your current draft?')) return
                  setDraft({text:item.body,id:item.id,subject:item.subject || ''})
                  setStatus('')
                  document.getElementById('note').focus()
                }}>Edit</button>
              </>}
              <button className="link" disabled={saving || (planner && session.taskId === item.id && session.view !== 'setup')}
                onClick={() => remove(item)}>{planner ? 'Remove' : 'Delete'}</button>
            </div>
          </li>)}</ul>
      </section>)}
    </>}
  </section>
}
