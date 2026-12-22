import { useFocusTimer } from '../hooks/useFocusTimer.js'

const GUIDE_MS = 60_000
const STEP_MS = 5_000
const focusRing = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-pine'

// The guide owns a separate clock. Leaving this screen stops the guide
// without pausing or resetting the study session in App.
export default function Breathe({ onBack }) {
  const guide = useFocusTimer(GUIDE_MS)
  const elapsed = GUIDE_MS - guide.msLeft
  const step = Math.floor(elapsed / STEP_MS)
  const breathingIn = step % 2 === 0
  const progress = (elapsed % STEP_MS) / STEP_MS
  const scale = guide.isRunning ? 0.68 + 0.32 * (breathingIn ? progress : 1 - progress) : 0.82
  const cue = guide.isRunning
    ? (breathingIn ? 'Breathe in' : 'Breathe out')
    : (guide.isFinished ? 'Minute complete' : 'Ready when you are')

  return (
    <section className="mx-auto flex w-full max-w-190 flex-col items-center gap-5 text-center">
      <h1 className="font-serif text-[clamp(2.25rem,5vw,4rem)] font-semibold leading-tight tracking-tight">
        Breathe
      </h1>
      <p className="text-lg text-ink/85">Follow the circle at a comfortable pace. Stop whenever you like.</p>
      <div className="relative grid h-48 w-48 place-items-center">
        <div
          aria-hidden="true"
          style={{ '--guide-scale': scale }}
          className="absolute inset-0 rounded-full border border-pine/40 bg-sage/80 motion-safe:scale-[var(--guide-scale)] motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-linear"
        />
        <span aria-hidden="true" className="relative text-3xl font-semibold tabular-nums">
          {Math.ceil(guide.msLeft / 1000)}s
        </span>
      </div>
      <p role="status" aria-atomic="true" className="text-2xl font-semibold">{cue}</p>
      <div className="flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={() => guide.isRunning ? guide.reset(GUIDE_MS) : guide.begin(GUIDE_MS)}
          className={'min-h-12 rounded-full bg-pine px-7 text-lg font-semibold text-canvas hover:bg-pine-dark ' + focusRing}
        >
          {guide.isRunning ? 'Stop' : guide.isFinished ? 'Start again' : 'Start 1 minute'}
        </button>
        <button
          type="button"
          onClick={onBack}
          className={'min-h-12 rounded-full border border-ink px-6 text-lg hover:bg-ink/5 ' + focusRing}
        >
          Back to Focus
        </button>
      </div>
    </section>
  )
}
