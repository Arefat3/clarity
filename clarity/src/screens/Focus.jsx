import StudyPlan from '../components/StudyPlan.jsx'
import Sound from '../components/Sound.jsx'
import { useRef, useState } from 'react'
import { DURATIONS } from '../hooks/useFocusSession.js'

function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

function formatMinutes(ms) {
  const minutes = Math.floor(ms / 60000)
  if (minutes < 1) return 'under a minute'
  return minutes === 1 ? '1 minute' : `${minutes} minutes`
}

const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine'
const primaryButton =
  'flex items-center justify-center gap-3 rounded-full bg-pine px-8 font-semibold text-canvas ' +
  'transition-colors hover:bg-pine-dark disabled:cursor-not-allowed disabled:opacity-50 ' +
  focusRing
const outlineButton =
  'flex items-center justify-center gap-2 rounded-full border border-ink px-7 font-semibold text-ink ' +
  'transition-colors hover:bg-ink/5 ' +
  focusRing
const quietButton =
  'flex min-h-11 items-center gap-2 rounded-md px-3 text-lg text-ink/85 transition-colors hover:text-ink ' + focusRing
const headingClass = 'font-serif font-semibold text-[clamp(2.25rem,5vw,5rem)] leading-[1.05] tracking-tight text-balance text-ink'

function Countdown({ msLeft }) {
  return (
    <p
      className="text-[clamp(4.5rem,13vw,8.5rem)] leading-none font-bold tracking-tight text-ink tabular-nums"
    >
      {formatTime(Math.ceil(msLeft / 1000))}
    </p>
  )
}

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 fill-current">
      <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12.5-7.5a1 1 0 0 0 0-1.72L8.5 3.64A1 1 0 0 0 7 4.5Z" />
    </svg>
  )
}

function PencilIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 shrink-0 fill-none stroke-current" strokeWidth="1.6">
      <path d="M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8 18.5 4 20ZM14.5 6l3 3" strokeLinejoin="round" />
    </svg>
  )
}

function BreatheIcon() {
  return (
    <svg viewBox="0 0 32 24" aria-hidden="true" className="h-6 w-8 fill-none stroke-current" strokeWidth="1.6" strokeLinecap="round">
      <path d="M2 8h17a3.5 3.5 0 1 0-3.5-3.5M2 13h24a3.5 3.5 0 1 1-3.5 3.5M2 18h12" />
    </svg>
  )
}

function CheckIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={'fill-none stroke-current ' + className} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  )
}

function Setup({ openPlan, store, session, onNavigate }) {
  const { task, setTask, minutes, setMinutes, startFocus, breakOver } = session

  function handleSubmit(event) {
    event.preventDefault()
    startFocus()
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto flex w-full max-w-190 flex-col items-center gap-6 md:gap-8">
      {breakOver && (
        <p role="status" className="text-lg text-ink/80">
          Break's over. Ready when you are.
        </p>
      )}

      <h1 className={headingClass + ' text-center sm:whitespace-nowrap'}>
        <label htmlFor="task">What will you focus on?</label>
      </h1>

      <div className="flex w-full items-center gap-3 rounded-xl border border-ink/70 bg-canvas/70 px-5 focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pine">
        <PencilIcon />
        <input
          id="task"
          value={task}
          onChange={(event) => setTask(event.target.value)}
          placeholder="Name your task (optional)"
          maxLength={120}
          autoComplete="off"
          className="min-h-16 w-full bg-transparent text-xl text-ink placeholder:text-ink/70 focus:outline-none"
        />
      </div>

      <StudyPlan openPlan={openPlan} session={session} store={store} />

      <div className="flex rounded-full border border-ink/50 p-1" role="group" aria-label="Study mode">
        {[false, true].map(cycle => <button key={String(cycle)} type="button"
          aria-pressed={session.cycles === cycle} onClick={() => session.chooseMode(cycle)}
          className={'min-h-11 rounded-full px-4 ' + (session.cycles === cycle ? 'bg-sage font-semibold' : '')}>
          {cycle ? 'Pomodoro' : 'Timer'}
        </button>)}
      </div>
      {session.cycles ? <div className="grid w-full max-w-xl gap-3 text-center">
        <p className="text-sm">Four focus rounds · Long break after round 4</p>
        <div className="grid grid-cols-3 gap-2 sm:gap-4">
          {[['focus','Focus',180],['short','Short break',30],['long','Long break',60]].map(([key,label,max]) =>
            <label key={key} className="min-w-0 text-sm font-medium">{label}
              <input type="number" min="1" max={max} step="1" required aria-label={label+' minutes'}
                value={session.pomodoro[key]} className="field text-center text-xl tabular-nums"
                onChange={e => session.setPomodoro({...session.pomodoro, [key]: e.target.value})}/>
            </label>)}
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-3 text-sm">
          <span>Durations in minutes</span>
          <button type="button" className="underline underline-offset-4"
            onClick={() => session.setPomodoro({focus:'25', short:'5', long:'20'})}>Reset to 25 / 5 / 20</button>
        </div>
      </div> : <>

      <fieldset className="grid w-full max-w-xl grid-cols-2 gap-1.5 min-[386px]:grid-cols-4 sm:gap-5">
        <legend className="sr-only">Session length</legend>
        {DURATIONS.map((m) => (
          <label key={m} className="cursor-pointer">
            <input
              type="radio"
              name="minutes"
              value={m}
              checked={minutes === m}
              onChange={() => setMinutes(m)}
              className="peer sr-only"
            />
            <span className="flex min-h-12 items-center justify-center whitespace-nowrap rounded-full border border-transparent px-1 text-base text-ink/90 tabular-nums transition-colors peer-checked:border-ink peer-checked:bg-sage peer-checked:font-semibold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-pine hover:bg-sage/50 sm:px-3 sm:text-xl">
              {m} min
            </span>
          </label>
        ))}
      </fieldset>
      <label className="-mt-3 flex items-center justify-center gap-3 text-sm">
        Custom duration
        <input aria-label="Custom minutes" type="number" min="1" max="180" step="1" required
          className="min-h-11 w-20 rounded-xl border border-ink/40 bg-canvas/80 px-2 text-center text-lg"
          value={session.plain} onChange={event => setMinutes(event.target.value)} />
        min
      </label>
      </>}
      {!session.ready && <p role="alert" className="max-w-md text-center text-sm">
        Use whole minutes from 1 to 180 for focus.
        {session.cycles && ' Short breaks can be 1–30 minutes. Long breaks must be longer, up to 60 minutes.'}
      </p>}

      <button type="submit" disabled={!session.ready} className={primaryButton + ' min-h-16 w-full text-2xl'}>
        <PlayIcon />
        {session.cycles ? 'Start round ' + session.round : 'Start focus'}
      </button>

      {session.thoughtDraft.trim() && (
        <p role="status" className="text-center text-ink/80">
          Your unsent thought is ready to edit in the next block.
        </p>
      )}

      <button type="button" onClick={() => onNavigate('breathe')} className={quietButton}>
        <BreatheIcon />
        Breathe
      </button>
    </form>
  )
}

function Running({ mode, session, onSaveNote }) {
  const { task, timer, endFocus } = session
  const { thoughtDraft: thought, setThoughtDraft: setThought } = session
  const [saved, setSaved] = useState(false)

  const dialog = useRef(null)
  const [ending, setEnding] = useState(false)
  function ask(shouldEnd) {
    setEnding(shouldEnd)
    dialog.current.showModal()
  }

  const progress = 1 - timer.msLeft / timer.durationMs

  async function saveThought(event) {
    event.preventDefault()
    if (!thought.trim()) return
    setSaved(await onSaveNote())
  }

  return (
    <div className="mx-auto flex w-full max-w-190 flex-col items-center gap-6 text-center">
      <h1 className="max-w-full font-serif font-semibold text-[clamp(2rem,4.5vw,4rem)] leading-[1.05] tracking-tight [overflow-wrap:anywhere] text-ink">{task.trim() || 'Focus time'}</h1>

      {session.cycles && <p>Round {session.round} of 4</p>}
      <Countdown msLeft={timer.msLeft} />

      <div
        role="progressbar"
        aria-label="Block progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
        className="h-2 w-full overflow-hidden rounded-full bg-sage/80"
      >
        <div className="h-full rounded-full bg-pine motion-safe:transition-[width] motion-safe:duration-300" style={{ width: `${progress * 100}%` }} />
      </div>

      <div className="flex w-full max-w-xs justify-center gap-3">
        <button onClick={timer.isRunning ? timer.pause : timer.resume} className={primaryButton + ' min-h-12 min-w-0 flex-1 text-lg'}>
          {timer.isRunning ? 'Pause' : 'Resume'}
        </button>
        <button onClick={() => mode.active ? ask(true) : endFocus()} className={outlineButton + ' min-h-12 min-w-0 flex-1 text-lg'}>
          End
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-6">
        <Sound />
        <button className="link" onClick={() => mode.active ? ask(false) : mode.enter()}>
          {mode.active ? 'Leave focus mode' : 'Enter focus mode'}
        </button>
      </div>
      {mode.active && !mode.fullscreen && <p role="status" className="text-sm">Focus mode is on in this tab.</p>}
      <dialog ref={dialog} className="m-auto max-w-[90vw] rounded-2xl bg-canvas p-6 text-ink backdrop:bg-ink/40"
        aria-labelledby="exit-question">
        <h2 id="exit-question" className="font-serif text-2xl">{ending ? 'End this session early?' : 'Leave focus mode?'}</h2>
        <p className="my-3">{ending ? 'This session will not count toward your goal.' : 'Your timer will keep its current state.'}</p>
        <div className="flex flex-wrap justify-center gap-4">
          <button className="solid" onClick={() => dialog.current.close()}>Stay focused</button>
          <button className="link" onClick={() => {
            dialog.current.close()
            mode.leave()
            if (ending) endFocus()
          }}>{ending ? 'End session' : 'Leave mode'}</button>
        </div>
      </dialog>
      <form onSubmit={saveThought} className="mt-2 flex w-full min-w-0 flex-col gap-2 text-left">
        <label htmlFor="thought" className="font-semibold text-ink">
          Save a thought for later
        </label>
        <div className="flex flex-col gap-2 rounded-xl border border-ink/70 bg-canvas/70 p-1.5 min-[440px]:flex-row min-[440px]:items-center focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-pine">
          <input
            id="thought" disabled={session.saving} maxLength={5000}
            value={thought}
            onChange={(event) => {
              setThought(event.target.value)
              setSaved(false)
            }}
            placeholder="Something on your mind?"
            autoComplete="off"
            className="min-h-11 w-full min-w-0 bg-transparent px-2 text-lg text-ink placeholder:text-ink/70 focus:outline-none"
          />
          <button
            type="submit"
            disabled={session.saving || !thought.trim()}
            className="min-h-11 shrink-0 rounded-lg bg-pine px-4 font-semibold text-canvas transition-colors hover:bg-pine-dark disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
          >
            Save to Notes
          </button>
        </div>
        <p role="status" className="min-h-6 text-ink/75">
          {saved ? 'Saved to Notes.' : ''}
        </p>
      </form>
    </div>
  )
}

function Complete({ selected, session, onNavigate, onSaveNote }) {
  const canLeave = session.blockState === 'saved' || session.blockState === 'skipped'
  function confirmSkip() {
    if (confirm('Stop retrying? This block may be missing from Progress. You cannot retry it later.')) {
      session.skipRetry()
    }
  }

  const { task, completed, focusedMs, thoughts, breakMinutes, startBreak, finishForToday } = session

  return (
    <div className="mx-auto flex w-full max-w-190 flex-col items-center gap-6 text-center">
      <span className="flex h-20 w-20 items-center justify-center rounded-full bg-sage text-ink">
        <CheckIcon className="h-10 w-10" />
      </span>

      <h1 className={headingClass}>
        {completed ? 'Session complete' : 'Session ended'}
      </h1>

      <p className="max-w-full text-xl [overflow-wrap:anywhere] text-ink/90">
        {task.trim() ? `${task.trim()} · ` : ''}
        {formatMinutes(focusedMs)}
      </p>

      {selected && <p className="rounded-full bg-sage px-4 py-2 text-sm">
        {selected.finished}/{selected.goal} sessions{selected.finished >= selected.goal && ' · Goal reached'}
      </p>}
      {session.thoughtDraft.trim() && (
        <section aria-label="Unsent thought" className="flex w-full flex-col items-center gap-2">
          <p className="max-w-full [overflow-wrap:anywhere]">Unsent thought: {session.thoughtDraft}</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              className={outlineButton + ' min-h-11'}
              onClick={onSaveNote} disabled={session.saving}
            >
              Save to Notes
            </button>
            <button disabled={session.saving} className={quietButton} onClick={() => session.setThoughtDraft('')}>Discard draft</button>
          </div>
        </section>
      )}

      {thoughts > 0 && (
        <button onClick={() => onNavigate('notes')} className={quietButton + ' underline underline-offset-4'}>
          {thoughts === 1 ? '1 thought saved to Notes' : `${thoughts} thoughts saved to Notes`}
          <span aria-hidden="true">→</span>
        </button>
      )}

      {session.blockState === 'failed' ? (
        <button type="button" className={quietButton} onClick={confirmSkip}>
          Continue without retrying
        </button>
      ) : (
        <p role="status">{session.blockState === 'saved' ? 'Recorded in Progress' :
          session.blockState === 'skipped' ? 'Save unconfirmed. Check Progress after reloading.' : 'Saving…'}</p>
      )}
      <fieldset disabled={session.saving || !canLeave} className="mt-2 grid w-full gap-4 sm:grid-cols-[1.4fr_1fr]">
        <button onClick={startBreak} className={primaryButton + ' min-h-14 text-xl'}>
          Take a {breakMinutes} min break
        </button>
        <button onClick={finishForToday} className={outlineButton + ' min-h-14 text-xl'}>
          Finish for today
        </button>
      </fieldset>
    </div>
  )
}

function Break({ session, onNavigate }) {
  const { task, timer, skipBreak } = session

  return (
    <div className="mx-auto flex w-full max-w-190 flex-col items-center gap-6 text-center">
      <h1 className={headingClass}>{session.longBreak ? 'Long break' : 'Short break'}</h1>
      <Countdown msLeft={timer.msLeft} />
      <p className="text-xl text-ink/90">Stand up, stretch, or look outside.</p>

      <div className="flex flex-wrap items-center justify-center gap-4">
        <button onClick={() => onNavigate('breathe')} className={outlineButton + ' min-h-12 text-lg'}>
          <BreatheIcon />
          Breathe for a minute
        </button>
        <button onClick={skipBreak} className={quietButton + ' font-semibold'}>
          Skip break
        </button>
      </div>

      {task.trim() && (
        <p className="max-w-full text-lg [overflow-wrap:anywhere] text-ink/85">
          Up next <span aria-hidden="true">·</span> {task.trim()}
        </p>
      )}
    </div>
  )
}

export default function Focus({ mode, openPlan, store, session, onSaveNote, onNavigate }) {
  switch (session.view) {
    case 'focus':
      return <Running mode={mode} session={session} onSaveNote={onSaveNote} />
    case 'complete':
      return <Complete selected={store.records.tasks?.find(item => item.id === session.taskId)} session={session} onNavigate={onNavigate} onSaveNote={onSaveNote} />
    case 'break':
      return <Break session={session} onNavigate={onNavigate} />
    default:
      return <Setup openPlan={openPlan} store={store} session={session} onNavigate={onNavigate} />
  }
}
