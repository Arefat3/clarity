import { useEffect, useState } from 'react'

// A countdown clock. Every component that calls this hook gets its own clock:
//   - App's session uses one for focus blocks and breaks. App never leaves the
//     page, so that clock keeps running while another screen is showing.
//   - Breathe uses a second one, which ends when you leave that screen.
//
// Time source: we store the moment the block ends (endAt) and compare it with
// Date.now(). We never count ticks, because browsers slow intervals down in
// background tabs; the clock is right as soon as the next tick arrives.
export function useFocusTimer(initialMs) {
  const [durationMs, setDurationMs] = useState(initialMs) // length of the current block
  const [endAt, setEndAt] = useState(null) // a timestamp while running, else null
  const [pausedLeft, setPausedLeft] = useState(initialMs) // ms left while not running
  const [now, setNow] = useState(() => Date.now())

  const isRunning = endAt !== null
  const msLeft = isRunning ? Math.max(0, endAt - now) : pausedLeft
  const isFinished = msLeft === 0

  useEffect(() => {
    if (!isRunning) return

    function tick() {
      const t = Date.now()
      if (t >= endAt) {
        setEndAt(null) // the block is over: stop at exactly 0
        setPausedLeft(0)
      } else {
        setNow(t)
      }
    }

    tick()
    const id = setInterval(tick, 250)
    // When the student returns to the tab, update at once instead of waiting.
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [isRunning, endAt])

  // Start a new block of `ms` milliseconds right away.
  function begin(ms) {
    const t = Date.now()
    setDurationMs(ms)
    setPausedLeft(ms)
    setNow(t)
    setEndAt(t + ms)
  }

  function resume() {
    if (isRunning || isFinished) return
    const t = Date.now()
    setNow(t)
    setEndAt(t + pausedLeft)
  }

  // Button handlers need the time at the click, not the previous display tick.
  function readRemaining() {
    return isRunning ? Math.max(0, endAt - Date.now()) : pausedLeft
  }

  function pause() {
    if (!isRunning) return
    setPausedLeft(readRemaining())
    setEndAt(null)
  }

  // Stop and go back to a full block (of a new length, if given).
  function reset(ms = durationMs) {
    setEndAt(null)
    setDurationMs(ms)
    setPausedLeft(ms)
  }

  return { durationMs, msLeft, isRunning, isFinished, readRemaining, begin, resume, pause, reset }
}
