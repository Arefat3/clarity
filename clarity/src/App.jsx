import { useState } from 'react'
import { useFocusMode } from './hooks/useFocusMode.js'
import Header from './components/Header.jsx'
import Focus from './screens/Focus.jsx'
import Notes from './screens/Notes.jsx'
import Breathe from './screens/Breathe.jsx'
import Analytics from './screens/Analytics.jsx'
import Progress from './screens/Progress.jsx'
import Auth from './Auth.jsx'
import { cloud, clearDemo } from './storage'
import { useFocusSession } from './hooks/useFocusSession.js'
import { useRecords } from './hooks/useRecords.js'
import { clearStoredState, useStoredState } from './hooks/useStoredState.js'
import lake from './assets/clarity-lake.jpg'

export default function App() {
  return <div className="relative isolate flex min-h-svh flex-col overflow-x-clip bg-canvas font-sans text-ink">
    <img src={lake} alt="" className="pointer-events-none absolute bottom-0 -z-10 h-[max(62.5vw,28rem)] w-full object-cover object-bottom" />
    <Auth>{user => <Workspace key={user.id} user={user} />}</Auth>
  </div>
}

function Workspace({ user }) {
  const [screen, setScreen] = useStoredState(user.id + ':screen', 'focus')
  const [draft, setDraft] = useStoredState(user.id + ':note', { text: '', id: null })
  const [planner, setPlanner] = useStoredState(user.id + ':planner', false)
  const [planDraft, setPlanDraft] = useStoredState(user.id + ':plan', { body: '', subject: '', goal: '5' })
  const [journal, setJournal] = useStoredState(user.id + ':journal', false)
  const goalKey = 'clarity-target-' + user.id
  const [goal, setGoal] = useState(() => {
    const saved = Number(localStorage.getItem(goalKey))
    return [15,30,45,60,90,120].includes(saved) ? saved : 30
  })
  const session = useFocusSession(user.id)
  const mode = useFocusMode(session.view === 'focus')
  const store = useRecords(user.id, session)
  const selected = store.records?.tasks?.find(item => item.id === session.taskId)
  const pending = store.saving || store.blockState === 'saving'

  async function leave() {
    if (!confirm(cloud ? 'Sign out? Unsaved drafts and the current timer will be lost.' :
      'Delete local journal entries, tasks, notes, drafts, goals and history and reset the timer?')) return
    try {
      if (cloud) {
        const { error } = await cloud.auth.signOut({ scope: 'local' })
        if (error) throw error
        clearStoredState()
      } else {
        clearDemo()
        localStorage.removeItem(goalKey)
        clearStoredState()
        location.reload()
      }
    } catch { alert('Could not complete that action. Try again.') }
  }
  async function saveThought() {
    if (!store.saving && session.thoughtDraft.trim() && await store.saveNote(session.thoughtDraft, 'quick', null, selected?.subject)) {
      session.setThoughtDraft('')
      session.countThought()
      return true
    }
    return false
  }
  return <>
    {!mode.active && <Header screen={screen} onNavigate={setScreen} user={user} leave={leave} pending={pending} />}
    <main className="w-full flex-1 px-5 pt-[clamp(1rem,4svh,3rem)] pb-40 md:pb-[26vw] xl:pb-[16vw]">
      {store.problem && <div className="mb-4 text-center" role="alert">{store.problem}
        {!store.records && <button onClick={store.reload} className="ml-3 link">Retry</button>}</div>}
      {store.blockState === 'failed' && <div className="mb-4 text-center" role="alert">
        Could not confirm the save. <button className="link" onClick={store.retry}>Retry save</button>
      </div>}
      {!store.records && !store.problem && <p role="status" className="text-center">Loading your workspace…</p>}
      {store.records && <>
        {screen === 'focus' && <Focus mode={mode} store={store} openPlan={() => { setPlanner(true); setJournal(false); setScreen('notes') }} session={{...session, saving:store.saving, blockState:store.blockState, skipRetry:store.skipRetry}}
          onSaveNote={saveThought} onNavigate={setScreen} />}
        {screen === 'notes' && <Notes session={session} journal={journal} setJournal={setJournal} planner={planner} setPlanner={setPlanner} planDraft={planDraft}
          setPlanDraft={setPlanDraft} onFocus={() => setScreen('focus')} store={store} draft={draft} setDraft={setDraft} />}
        {screen === 'analytics' && <Analytics rows={store.records.focus_sessions} />}
        {screen === 'progress' && <Progress rows={store.records.focus_sessions} goal={goal}
          setGoal={n => { setGoal(n); localStorage.setItem(goalKey,String(n)) }} onFocus={()=>setScreen('focus')} />}
        {screen === 'breathe' && <Breathe onBack={() => setScreen('focus')} />}
      </>}
    </main>
  </>
}
