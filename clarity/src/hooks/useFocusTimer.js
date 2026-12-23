import { useEffect, useState } from 'react'

// Deadlines prevent drift when background tabs throttle intervals.
export function useFocusTimer(initialMs) {
  const [durationMs, setDurationMs] = useState(initialMs)
  const [endAt, setEndAt] = useState(null)
  const [pausedLeft, setPausedLeft] = useState(initialMs)
  const [now, setNow] = useState(() => Date.now())

  const isRunning = endAt !== null
  const msLeft = isRunning ? Math.max(0, endAt - now) : pausedLeft
  const isFinished = msLeft === 0

  useEffect(() => {
    if (!isRunning) return

    function tick() {
      const t = Date.now()
      if (t >= endAt) {
        setEndAt(null)
        setPausedLeft(0)
      } else {
        setNow(t)
      }
    }

    tick()
    const id = setInterval(tick, 250)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(id)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [isRunning, endAt])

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

  function readRemaining() {
    return isRunning ? Math.max(0, endAt - Date.now()) : pausedLeft
  }

  function pause() {
    if (!isRunning) return
    setPausedLeft(readRemaining())
    setEndAt(null)
  }

  function reset(ms = durationMs) {
    setEndAt(null)
    setDurationMs(ms)
    setPausedLeft(ms)
  }

  return { durationMs, msLeft, isRunning, isFinished, readRemaining, begin, resume, pause, reset }
}
