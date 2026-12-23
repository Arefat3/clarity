import { useState } from 'react'
import { useFocusTimer } from './useFocusTimer.js'

export const DURATIONS = [15, 25, 45, 60]
const BREAK_MINUTES = 5
const MINUTE = 60 * 1000

export function useFocusSession() {
  const timer = useFocusTimer(25 * MINUTE)
  const [phase, setPhase] = useState('setup')
  const [task, setTask] = useState('')
  const [taskId, setTaskId] = useState(null)
  const [blockId, setBlockId] = useState(null)
  const [cycles, setCycles] = useState(false)
  const [round, setRound] = useState(1)
  const [longBreak, setLongBreak] = useState(false)
  const [plain, setPlain] = useState('25')
  const [pomodoro, setPomodoro] = useState({ focus: '25', short: '5', long: '20' })
  const minutes = Number(cycles ? pomodoro.focus : plain)
  const shortBreak = cycles ? Number(pomodoro.short) : BREAK_MINUTES
  const longRest = Number(pomodoro.long)
  const valid = (value, max) => Number.isInteger(value) && value >= 1 && value <= max
  const ready = valid(minutes, 180) && (!cycles ||
    (valid(shortBreak, 30) && valid(longRest, 60) && longRest > shortBreak))
  const [thoughtDraft, setThoughtDraft] = useState('')
  const [endedEarlyMs, setEndedEarlyMs] = useState(0)
  const [thoughts, setThoughts] = useState(0)

  const completed = phase === 'focus' && timer.isFinished
  const breakOver = phase === 'break' && timer.isFinished

  let view = phase
  if (completed || phase === 'ended') view = 'complete'
  if (breakOver) view = 'setup'

  function startFocus() {
    if (!ready) return
    setBlockId(crypto.randomUUID())
    timer.begin(minutes * MINUTE)
    setThoughts(0)
    setPhase('focus')
  }

  function endFocus() {
    // The deadline can pass between display updates.
    const remaining = timer.readRemaining()
    if (remaining === 0) {
      timer.pause()
      return
    }
    setEndedEarlyMs(Math.max(0, timer.durationMs - remaining))
    timer.reset()
    setPhase('ended')
  }

  const earnsLongBreak = cycles && completed && round === 4
  function startBreak() {
    setLongBreak(earnsLongBreak)
    if (cycles && completed) setRound(round === 4 ? 1 : round + 1)
    timer.begin((earnsLongBreak ? longRest : shortBreak) * MINUTE)
    setPhase('break')
  }

  function skipBreak() {
    timer.reset(minutes * MINUTE)
    setPhase('setup')
  }

  function finishForToday() {
    timer.reset(minutes * MINUTE)
    setTask('')
    setTaskId(null)
    setRound(1)
    setPhase('setup')
  }

  return {
    view,
    task,
    taskId,
    setTask(text) { setTask(text); setTaskId(null) },
    selectTask(item) { setTask(item.body); setTaskId(item.id) },
    minutes,
    plain, pomodoro, setPomodoro, ready,
    setMinutes: value => setPlain(String(value)),
    timer,
    breakOver,
    completed,
    focusedMs: completed ? timer.durationMs : endedEarlyMs,
    blockId, cycles, round, longBreak,
    chooseMode(next) {
      if (next === cycles) return
      setCycles(next)
      setRound(1)
    },
    breakMinutes: earnsLongBreak ? longRest : shortBreak,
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
