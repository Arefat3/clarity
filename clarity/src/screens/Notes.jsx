import { useState } from 'react'

// Notes / journal (Feature 2).
//
// WHAT WORKS NOW: you can type in the box and the app remembers the text
// (that's a "controlled input": value + onChange).
//
// TODO (Partner B, Sunday):
//   1. Make "Save note" add the text to the `notes` list and clear the box
//      (hint: setNotes([...notes, newNote]))
//   2. Show the notes under the box with notes.map(...)
//   3. Bonus: save to localStorage so notes survive a page refresh
//      (localStorage.setItem('notes', JSON.stringify(notes)))
export default function Notes() {
  const [text, setText] = useState('')
  const [notes, setNotes] = useState([])

  function saveNote() {
    // TODO: add `text` to notes here
    console.log('Saving:', text)
  }

  return (
    <section className="bg-white rounded-2xl shadow p-6 flex flex-col gap-4">
      <h2 className="text-2xl font-bold text-stone-800">📝 Notes</h2>

      <textarea
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="What's on your mind? Write it down so it stops taking up space in your head."
        rows={4}
        className="w-full rounded-xl border-2 border-stone-200 p-3 focus:border-emerald-600 focus:outline-none"
      />

      <button
        onClick={saveNote}
        className="self-start bg-emerald-700 text-white font-bold px-5 py-2 rounded-xl transition hover:bg-emerald-800"
      >
        Save note
      </button>

      <p className="text-stone-500">You have {notes.length} saved notes.</p>
    </section>
  )
}
