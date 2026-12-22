import { useState } from 'react'
import { useFocusTimer } from './useFocusTimer.js'

export const DURATIONS = [15, 25, 45, 60] // minutes offered on the start screen
const BREAK_MINUTES = 5
const MINUTE = 60 * 1000

// One study session from start to finish: the task, the chosen length, the
// timer, and which step the student is on. Workspace calls this hook, so the
// session survives switching to Notes or Breathe and back.
//
// phase is what the student last chose:
//   'setup' -> choosing a task and length
//   'focus' -> a focus block was started
//   'ended' -> the student pressed End before the time was up
//   'break' -> a break was started
// We don't store "the block finished": the timer already knows that, so we
// read it from the timer instead of keeping two copies that could disagree.
export function useFocusSession() {
  const timer = useFocusTimer(25 * MINUTE)
  const [phase, setPhase] = useState('setup')
  const [task, setTask] = useState('')
  const [blockId, setBlockId] = useState(null)
  const [cycles, setCycles] = useState(false)
  const [round, setRound] = useState(1)
  const [longBreak, setLongBreak] = useState(false)
  const [minutes, setMinutes] = useState(25)
  // Keep the unsent thought when Running unmounts (navigation or expiry).
  const [thoughtDraft, setThoughtDraft] = useState('')
  const [endedEarlyMs, setEndedEarlyMs] = useState(0)
  const [thoughts, setThoughts] = useState(0) // quick notes saved during this block

  const completed = phase === 'focus' && timer.isFinished
  const breakOver = phase === 'break' && timer.isFinished

  // Which screen to show now.
  let view = phase
  if (completed || phase === 'ended') view = 'complete'
  if (breakOver) view = 'setup'

  function startFocus() {
    setBlockId(crypto.randomUUID())
    timer.begin(minutes * MINUTE)
    setThoughts(0)
    setPhase('focus')
  }

  function endFocus() {
    // A click can fall between the last display tick and the deadline.
    const remaining = timer.readRemaining()
    if (remaining === 0) {
      timer.pause() // settle a just-expired countdown as a normal completion
      return
    }
    // Never below 0, even if the computer's clock was moved back meanwhile.
    setEndedEarlyMs(Math.max(0, timer.durationMs - remaining))
    timer.reset()
    setPhase('ended')
  }

  const earnsLongBreak = cycles && completed && round === 4
  function startBreak() {
    setLongBreak(earnsLongBreak)
    if (cycles && completed) setRound(round === 4 ? 1 : round + 1)
    timer.begin((earnsLongBreak ? 20 : BREAK_MINUTES) * MINUTE)
    setPhase('break')
  }

  // Back to the start screen, keeping the task for the next block.
  function skipBreak() {
    timer.reset(minutes * MINUTE)
    setPhase('setup')
  }

  // Back to the start screen with a clean slate.
  function finishForToday() {
    timer.reset(minutes * MINUTE)
    setTask('')
    setRound(1)
    setPhase('setup')
  }

  return {
    view,
    task,
    setTask,
    minutes,
    setMinutes,
    timer,
    breakOver,
    completed,
    // How long the student actually focused in the block that just ended.
    focusedMs: completed ? timer.durationMs : endedEarlyMs,
    blockId, cycles, round, longBreak,
    chooseMode(next) {
      if (next === cycles) return
      setCycles(next)
      setRound(1)
      setMinutes(25)
    },
    breakMinutes: earnsLongBreak ? 20 : BREAK_MINUTES,
    thoughtDraft,
    setThoughtDraft,
    thoughts,
    countThought: () => setThoughts((n) => n + 1),
    startFocus,
    endFocus,
    startBreak,
    skipBreak,
    finishForToday,
  }
}
