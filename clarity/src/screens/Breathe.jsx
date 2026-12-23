import { useState } from 'react'
import { useFocusTimer } from '../hooks/useFocusTimer.js'

// End the guide on a complete breath.
const guides = [
  { label: 'Relax', name: 'Even breathing', steps: [5, 5], rounds: 6,
    hint: 'Let your belly soften. Breathe in and out gently at the same pace.' },
  { label: 'Focus', name: 'Box breathing', steps: [4, 4, 4, 4], rounds: 4,
    hint: 'Follow the four counts. Skip either hold if it feels uncomfortable.' },
  { label: 'Bedtime', name: 'Longer exhale', steps: [4, 6], rounds: 6,
    hint: 'Settle into a comfortable position. Let the out-breath last a little longer.' },
]
const cycleLength = guide => guide.steps.reduce((sum, seconds) => sum + seconds, 0)
const duration = guide => cycleLength(guide) * guide.rounds * 1000

function phaseAt(guide, elapsed) {
  const names = guide.steps.length === 2 ? ['Breathe in', 'Breathe out']
    : ['Breathe in', 'Hold gently', 'Breathe out', 'Rest']
  let offset = elapsed % cycleLength(guide)
  let step = 0
  while (offset >= guide.steps[step]) offset -= guide.steps[step++]
  const progress = offset / guide.steps[step]
  const cue = names[step]
  const fill = cue === 'Breathe in' ? progress : cue === 'Breathe out' ? 1 - progress :
    cue === 'Hold gently' ? 1 : 0
  return { cue, fill, left: Math.ceil(guide.steps[step] - offset) }
}

function Lungs({ fill }) {
  return <svg viewBox="0 0 260 260" className="w-52 sm:w-60" aria-hidden="true">
    <circle cx="130" cy="130" r="123" fill="#e7e6cd" stroke="#cdd6b6"/>
    <circle cx="130" cy="130" r="112" fill="none" stroke="#abbda0" strokeDasharray="1 6"/>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M130 52V106" stroke="#295b47" strokeWidth="10"/>
      <path d="M130 52V103" stroke="#d6e2c9" strokeWidth="4"/>
      {[1,-1].map(side => <g key={side} transform={`translate(130 0) scale(${side} 1)`}>
        <g className="lung" style={{'--width':0.8+fill*0.2,'--height':0.87+fill*0.13}}>
          <path d="M11 104C13 71 24 54 43 66C67 81 90 136 89 173C89 201 76 209 55 201L27 192C10 187 8 172 10 151Z"
            fill="#93b298" stroke="#355f49" strokeWidth="2"/>
          <path d="M16 170Q56 161 78 118Q91 148 86 180Q84 207 56 198L29 190Q18 186 16 170" fill="#799f83"/>
          <path d="M0 102Q27 114 41 138L57 171M34 129Q37 105 45 90M42 138L65 130M48 152L31 170"
            stroke="#f8f2df" strokeWidth="4"/>
          <path d="M37 108L27 94M56 133L60 116M55 165L71 172M37 163L27 154" stroke="#f8f2df" strokeWidth="2"/>
        </g>
      </g>)}
    </g>
  </svg>
}

export default function Breathe({ onBack }) {
  const [guide, setGuide] = useState(guides[0])
  const timer = useFocusTimer(duration(guide))
  const elapsed = Math.max(0, (duration(guide) - timer.msLeft) / 1000)
  const phase = phaseAt(guide, elapsed)
  const minute = duration(guide) === 60000
  const ready = minute ? 'Start 1 minute' : 'Start 64 seconds'
  const complete = minute ? 'Minute complete' : 'Practice complete'
  const cue = timer.isRunning ? phase.cue : timer.isFinished ? complete : 'Ready when you are'
  return <section className="mx-auto flex max-w-xl flex-col items-center gap-4 text-center">
    <h1 className="font-serif text-5xl font-semibold tracking-tight">Breathe</h1>
    <div role="group" aria-label="Breathing guide" className="flex rounded-full border border-ink/30 p-1">
      {guides.map(option => <button key={option.label} aria-pressed={option === guide}
        disabled={timer.isRunning && option !== guide}
        onClick={() => { if (!timer.isRunning) { setGuide(option); timer.reset(duration(option)) } }}
        className={'min-h-11 rounded-full px-3 text-sm sm:px-6 ' + (guide === option ? 'bg-pine text-canvas' : '')}>
        {option.label}
      </button>)}
    </div>
    <div>
      <h2 className="font-serif text-2xl font-semibold">{guide.name}</h2>
      <p className="text-sm">{guide.steps.join(' · ')} seconds · {guide.rounds} rounds</p>
    </div>
    <Lungs fill={timer.isRunning ? phase.fill : 0.5} />
    <div>
      <p role="status" aria-atomic="true" className="font-serif text-3xl font-semibold">{cue}</p>
      <p className="mt-1 text-sm tabular-nums">{timer.isRunning ?
        `${phase.left}s · Round ${Math.floor(elapsed / cycleLength(guide)) + 1} of ${guide.rounds}` : guide.hint}</p>
    </div>
    <div className="flex flex-wrap justify-center gap-3">
      <button className="solid" onClick={() => timer.isRunning ? timer.reset(duration(guide)) : timer.begin(duration(guide))}>
        {timer.isRunning ? 'Stop' : timer.isFinished ? 'Start again' : ready}
      </button>
      <button className="min-h-11 rounded-full border border-ink/60 px-5" onClick={onBack}>Back to Focus</button>
    </div>
    <p className="max-w-sm rounded-xl bg-canvas/85 px-3 py-2 text-sm">Keep it comfortable. Stop and breathe normally if you feel dizzy or short of breath.</p>
  </section>
}
