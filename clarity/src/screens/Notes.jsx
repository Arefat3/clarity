import { useState } from 'react'
import { cloud } from '../storage'

export default function Notes({ store, draft, setDraft }) {
  const [status, setStatus] = useState('')
  const { records: { notes }, saving, saveNote } = store
  const original = notes.find(n => n.id === draft.id)
  const reset = () => setDraft({ text: '', id: null })

  async function submit(event) {
    event.preventDefault()
    if (!draft.text.trim()) return
    if (await saveNote(draft.text, 'notes', original)) {
      reset()
      setStatus(original ? 'Note updated.' : 'Note saved.')
    }
  }
  async function remove(note) {
    if (confirm('Delete this note?') && await saveNote(null, 'delete', note)) {
      if (draft.id === note.id) reset()
      setStatus('Note deleted.')
    }
  }
  return <section className="page">
    <h1>Notes</h1>
    <form className="grid gap-3" onSubmit={submit}>
      <label htmlFor="note">{original ? 'Edit note' : 'Write a note'}</label>
      <textarea id="note" className="field" rows={3} maxLength={5000} disabled={saving}
        value={draft.text} onChange={e => {setDraft({...draft,text:e.target.value});setStatus('')}} />
      <small>{cloud ? 'Saved to your account. Drafts clear on refresh.' : 'Saved in this browser. Drafts clear on refresh.'}</small>
      <div className="flex items-center gap-4">
        <button className="solid" disabled={saving || !draft.text.trim()}>{original ? 'Save changes' : 'Save note'}</button>
        {original && <button className="link" type="button" disabled={saving} onClick={reset}>Cancel</button>}
        <span role="status">{status}</span>
      </div>
    </form>
    {!notes.length && <p>No notes yet.</p>}
    <ul className="divide-y divide-ink/20">{notes.map(note =>
      <li key={note.id} className="py-3">
        <p className="whitespace-pre-wrap [overflow-wrap:anywhere] text-lg">{note.body}</p>
        <div className="flex flex-wrap items-center gap-4 text-sm">
          <time className="mr-auto">{new Date(note.created_at).toLocaleString()}</time>
          <button className="link" disabled={saving} onClick={()=>{
            if (draft.text && !confirm('Replace your current draft?')) return
            setDraft({text:note.body,id:note.id});setStatus('');document.getElementById('note').focus()
          }}>Edit</button>
          <button className="link" disabled={saving} onClick={()=>remove(note)}>Delete</button>
        </div>
      </li>)}</ul>
  </section>
}
