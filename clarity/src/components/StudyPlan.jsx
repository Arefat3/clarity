import { DURATIONS } from '../hooks/useFocusSession.js'

function suggest(rows) {
  const recent = rows.filter(row => row.cycle_round == null).slice(0, 3)
  if (recent.length < 2) return null
  const last = recent[0].minutes
  const index = DURATIONS.indexOf(last)
  if (index > 0 && recent.slice(0, 2).every(row => !row.completed)) {
    return { minutes: DURATIONS[index - 1], reason: 'Your last two timers ended early.' }
  }
  if (index >= 0 && index < DURATIONS.length - 1 && recent.length === 3 &&
      recent.every(row => row.completed && row.minutes === last)) {
    return { minutes: DURATIONS[index + 1], reason: `You finished three ${last}-minute timers in a row.` }
  }
  return null
}

export default function StudyPlan({ session, store, openPlan }) {
  const { tasks, focus_sessions } = store.records
  const tip = session.cycles ? null : suggest(focus_sessions)
  const selected = tasks?.find(t => t.id === session.taskId)
  return <div className="-mt-5 w-full text-sm">
    <div className="flex flex-wrap items-center justify-between gap-x-3">
      <span className="[overflow-wrap:anywhere]">{selected
        ? `${selected.subject} · ${selected.finished}/${selected.goal} sessions`
        : 'One-time session'}</span>
      <button type="button" className="link" onClick={openPlan}>Study tasks →</button>
    </div>
    {tip && <p className="mt-2 rounded-xl bg-sage/50 px-3 py-2 text-center">
      {tip.reason}{' '}
      {tip.minutes === session.minutes ? <span>Try {tip.minutes} minutes this time.</span> :
        <button type="button" className="link font-semibold" onClick={() => session.setMinutes(tip.minutes)}>
          Try {tip.minutes} minutes
        </button>}
    </p>}
  </div>
}
