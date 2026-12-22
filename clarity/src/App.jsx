import { useState } from 'react'
import Header from './components/Header.jsx'
import Focus from './screens/Focus.jsx'
import Notes from './screens/Notes.jsx'
import Breathe from './screens/Breathe.jsx'
import { useFocusSession } from './hooks/useFocusSession.js'
import lake from './assets/clarity-lake.jpg'

// App is the "boss" component. It remembers which screen is showing and
// owns the state that must survive switching screens: the focus session
// and the notes. A screen is removed from the page when you leave it, so
// any state kept inside a screen would be lost.
export default function App() {
  // screen can be 'focus', 'notes' or 'breathe'
  const [screen, setScreen] = useState('focus')

  const session = useFocusSession()

  // Notes live here so a quick thought saved during a focus block and the
  // Notes screen share one list. Kept in memory only for now: they are lost
  // on refresh until they are saved to Supabase.
  const [notes, setNotes] = useState([])
  // The unsaved text in the Notes box, so leaving that screen doesn't lose it.
  const [noteDraft, setNoteDraft] = useState('')

  function addNote(text) {
    const note = { id: crypto.randomUUID(), text: text.trim(), createdAt: Date.now() }
    setNotes((current) => [note, ...current])
  }

  return (
    <div className="relative isolate flex min-h-svh flex-col overflow-x-clip bg-canvas font-sans text-ink">
      {/* Decorative lake: full width at the bottom, behind everything,
          ignored by screen readers, the mouse and the Tab key. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[max(62.5vw,28rem)] select-none"
      >
        <img src={lake} alt="" className="h-full w-full object-cover object-bottom" />
      </div>

      <Header screen={screen} onNavigate={setScreen} />

      {/* The bottom padding keeps the controls in the clear sky above the
          lake. The page grows (and scrolls) on short screens instead of
          covering the scenery or shrinking the controls. */}
      <main className="w-full flex-1 px-5 pt-[clamp(1.5rem,7svh,4.5rem)] pb-40 md:pb-[26vw] xl:pb-[16vw]">
        {screen === 'focus' && (
          <Focus session={session} onSaveNote={addNote} onNavigate={setScreen} />
        )}
        {screen === 'notes' && (
          <Notes notes={notes} onSaveNote={addNote} text={noteDraft} setText={setNoteDraft} />
        )}
        {screen === 'breathe' && <Breathe onBack={() => setScreen('focus')} />}
      </main>
    </div>
  )
}
