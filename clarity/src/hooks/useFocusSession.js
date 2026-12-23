import { useFocusTimer } from './useFocusTimer.js'
import { useStoredState } from './useStoredState.js'

export const DURATIONS = [15, 25, 45, 60]
const BREAK_MINUTES = 5
const MINUTE = 60 * 1000

export function useFocusSession(owner) {
  const key = name => `${owner}:session:${name}`
  const timer = useFocusTimer(25 * MINUTE, key('timer'))
  const [phase, setPhase] = useStoredState(key('phase'), 'setup')
  const [task, setTask] = useStoredState(key('task'), '')
  const [taskId, setTaskId] = useStoredState(key('taskId'), null)
  const [blockId, setBlockId] = useStoredState(key('blockId'), null)
  const [cycles, setCycles] = useStoredState(key('cycles'), false)
  const [round, setRound] = useStoredState(key('round'), 1)
  const [longBreak, setLongBreak] = useStoredState(key('longBreak'), false)
  const [plain, setPlain] = useStoredState(key('plain'), '25')
  const [pomodoro, setPomodoro] = useStoredState(key('pomodoro'), { focus: '25', short: '5', long: '20' })
  const minutes = Number(cycles ? pomodoro.focus : plain)
  const shortBreak = cycles ? Number(pomodoro.short) : BREAK_MINUTES
  const longRest = Number(pomodoro.long)
  const valid = (value, max) => Number.isInteger(value) && value >= 1 && value <= max
  const ready = valid(minutes, 180) && (!cycles ||
    (valid(shortBreak, 30) && valid(longRest, 60) && longRest > shortBreak))
  const [thoughtDraft, setThoughtDraft] = useStoredState(key('thoughtDraft'), '')
  const [endedEarlyMs, setEndedEarlyMs] = useStoredState(key('endedEarlyMs'), 0)
  const [thoughts, setThoughts] = useStoredState(key('thoughts'), 0)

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
