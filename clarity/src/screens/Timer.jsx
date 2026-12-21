import { useState } from 'react'

// Focus timer (Feature 1).
//
// WHAT WORKS NOW: it shows 25:00 and the Start / Pause / Reset buttons
// change `isRunning` and `secondsLeft`. The clock doesn't tick yet.
//
// TODO (Partner A, Saturday): make it count down.
//   1. import { useEffect } from 'react'
//   2. Inside useEffect, when isRunning is true, start
//        const id = setInterval(() => setSecondsLeft((s) => s - 1), 1000)
//      and return () => clearInterval(id)   <- the "cleanup", stops double ticking
//   3. Stop at 0 (don't go to -1!) and show a "Time for a break" message
//   Read first: https://react.dev/learn/synchronizing-with-effects
//
// TODO (Partner A, Sunday): Focus / Break mode (25 min work, 5 min break)
// and let the user choose the lengths.

const FOCUS_MINUTES = 25

// Turns 1500 into "25:00"
function formatTime(totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function Timer() {
  const [secondsLeft, setSecondsLeft] = useState(FOCUS_MINUTES * 60)
  const [isRunning, setIsRunning] = useState(false)

  function reset() {
    setIsRunning(false)
    setSecondsLeft(FOCUS_MINUTES * 60)
  }

  return (
    <section className="bg-white rounded-2xl shadow p-8 flex flex-col items-center gap-6">
      <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700">
        Focus time
      </p>

      <p className="text-7xl md:text-8xl font-bold tabular-nums text-stone-800">
        {formatTime(secondsLeft)}
      </p>

      <div className="flex gap-3">
        <button
          onClick={() => setIsRunning(!isRunning)}
          className="bg-emerald-700 text-white font-bold px-6 py-3 rounded-xl transition hover:bg-emerald-800"
        >
          {isRunning ? 'Pause' : 'Start'}
        </button>
        <button
          onClick={reset}
          className="bg-stone-200 text-stone-800 font-bold px-6 py-3 rounded-xl transition hover:bg-stone-300"
        >
          Reset
        </button>
      </div>
    </section>
  )
}
