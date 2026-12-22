import { useState } from 'react'
import Header from './components/Header.jsx'
import Focus from './screens/Focus.jsx'
import Notes from './screens/Notes.jsx'
import Breathe from './screens/Breathe.jsx'
import Progress from './screens/Progress.jsx'
import Auth from './Auth.jsx'
import { cloud, clearDemo } from './storage'
import { useFocusSession } from './hooks/useFocusSession.js'
import { useRecords } from './hooks/useRecords.js'
import lake from './assets/clarity-lake.jpg'

// App draws the lake background and asks Auth who is using the app.
export default function App() {
  return <div className="relative isolate flex min-h-svh flex-col overflow-x-clip bg-canvas font-sans text-ink">
    <img src={lake} alt="" className="pointer-events-none absolute bottom-0 -z-10 h-[max(62.5vw,28rem)] w-full object-cover object-bottom" />
    <Auth>{user => <Workspace key={user.id} user={user} />}</Auth>
  </div>
}

// Workspace is the "boss" component. It remembers which screen is showing and
// owns everything that must survive switching screens: the focus session, the
// note draft and the saved records.
// A different user ID remounts the entire workspace, including drafts and timers.
function Workspace({ user }) {
  const [screen, setScreen] = useState('focus')
  const [draft, setDraft] = useState({ text: '', id: null })
  const session = useFocusSession()
  const store = useRecords(user.id, session)
  const pending = store.saving || store.blockState === 'saving'

  async function leave() {
    if (!confirm(cloud ? 'Sign out? Unsaved drafts and the current timer will be lost.' :
      'Delete all local demo notes, drafts and history and reset the timer?')) return
    try {
      if (cloud) {
        const { error } = await cloud.auth.signOut({ scope: 'local' })
        if (error) throw error
      } else {
        clearDemo()
        location.reload()
      }
    } catch { alert('Could not complete that action. Try again.') }
  }
  // Quick thought from the Focus screen: clear the input only after it is saved.
  async function saveThought() {
    if (!store.saving && session.thoughtDraft.trim() && await store.saveNote(session.thoughtDraft, 'quick')) {
      session.setThoughtDraft('')
      session.countThought()
      return true
    }
    return false
  }
  return <>
    <Header screen={screen} onNavigate={setScreen} user={user} leave={leave} pending={pending} />
    <main className="w-full flex-1 px-5 pt-[clamp(1rem,4svh,3rem)] pb-40 md:pb-[26vw] xl:pb-[16vw]">
      {store.problem && <div className="mb-4 text-center" role="alert">{store.problem}
        {!store.records && <button onClick={store.reload} className="ml-3 link">Retry</button>}</div>}
      {store.blockState === 'failed' && <div className="mb-4 text-center" role="alert">
        Study block not saved. <button className="link" onClick={store.retry}>Retry save</button>
      </div>}
      {!store.records && !store.problem && <p role="status" className="text-center">Loading your workspace…</p>}
      {store.records && <>
        {screen === 'focus' && <Focus session={{...session, saving:store.saving, blockState:store.blockState}}
          onSaveNote={saveThought} onNavigate={setScreen} />}
        {screen === 'notes' && <Notes store={store} draft={draft} setDraft={setDraft} />}
        {screen === 'progress' && <Progress rows={store.records.focus_sessions} />}
        {screen === 'breathe' && <Breathe onBack={() => setScreen('focus')} />}
      </>}
    </main>
  </>
}
