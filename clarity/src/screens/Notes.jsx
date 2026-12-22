// Notes (Feature 2). The list lives in App, so thoughts saved from the Focus
// screen show up here too. App passes:
//   notes      -> the saved notes, newest first
//   onSaveNote -> a function that adds one note
//   text, setText -> the unsaved draft, kept in App so it survives leaving
// Notes are kept in memory for now: a refresh clears them until they are
// saved to Supabase.

function formatWhen(timestamp) {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
}

export default function Notes({ notes, onSaveNote, text, setText }) {
  function saveNote(event) {
    event.preventDefault()
    if (!text.trim()) return
    onSaveNote(text)
    setText('')
  }

  return (
    <section className="mx-auto flex w-full max-w-190 flex-col gap-6">
      <h1 className="font-serif font-semibold text-[clamp(2.25rem,5vw,4rem)] leading-[1.05] tracking-tight text-ink">Notes</h1>

      <form onSubmit={saveNote} className="flex flex-col gap-3">
        <label htmlFor="note" className="text-lg text-ink/85">
          Write a note
        </label>
        <textarea
          id="note"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          aria-describedby="notes-retention"
          className="w-full rounded-xl border border-ink/70 bg-canvas/70 p-4 text-lg text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
        />
        <p id="notes-retention" className="text-sm text-ink/80">
          Notes and drafts stay in this tab until you refresh or close it.
        </p>
        <button
          type="submit"
          disabled={!text.trim()}
          className="min-h-12 self-start rounded-full bg-pine px-7 text-lg font-semibold text-canvas transition-colors hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
        >
          Save note
        </button>
      </form>

      {notes.length === 0 ? (
        <p className="text-ink/70">No notes yet.</p>
      ) : (
        <ul className="flex flex-col divide-y divide-ink/15 border-y border-ink/15">
          {notes.map((note) => (
            <li key={note.id} className="flex gap-4 py-4">
              <span className="min-w-14 shrink-0 whitespace-nowrap pt-0.5 text-sm text-ink/60 tabular-nums">{formatWhen(note.createdAt)}</span>
              <p className="min-w-0 flex-1 text-lg [overflow-wrap:anywhere] whitespace-pre-wrap text-ink">{note.text}</p>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
