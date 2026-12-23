import { useState } from 'react'
import { useFocusTimer } from '../hooks/useFocusTimer.js'
import Lungs, { Airway } from '../components/Lungs'
import Glyph from '../components/Glyph'

const guides = [
  { label:'Relax', icon:'waves', name:'Even breathing', steps:[5,5], rounds:6,
    how:'Breathe gently in through your nose and out through your mouth. Match the two counts without forcing either breath.',
    benefit:'A steady rhythm can help you settle after a busy stretch of studying.' },
  { label:'Focus', icon:'box', name:'Box breathing', steps:[4,4,4,4], rounds:4,
    how:'Breathe in, pause, breathe out, then pause again. Each phase lasts four seconds. Choose Relax if holds feel uncomfortable.',
    benefit:'Following four equal counts gives your attention a simple task before you begin studying.' },
  { label:'Bedtime', icon:'moon', name:'Longer exhale', steps:[4,6], rounds:6,
    how:'Relax your shoulders. Inhale gently through your nose and release the breath slowly through your mouth.',
    benefit:'The longer out-breath can help you slow down as part of a bedtime routine.' },
  { label:'Belly', icon:'leaf', name:'Belly breathing', steps:[3,5], rounds:8,
    how:'Rest a hand on your belly. Feel it rise as you inhale through the nose and fall as you exhale through the mouth.',
    benefit:'The movement of your hand helps you notice your diaphragm working and relax your shoulders.' },
  { label:'Slow', icon:'wind', name:'Pursed-lip breathing', steps:[2,4], rounds:10,
    how:'Inhale gently through your nose. Purse your lips as if cooling tea and breathe out slowly. Avoid blowing hard.',
    benefit:'The narrow opening helps you pace the out-breath and slow your breathing.' },
  { label:'Count', icon:'spark', name:'Mindful counting', steps:[], rounds:0,
    how:'Breathe naturally. Silently count each exhale from one to ten, then begin again. If you lose count, return to one.',
    benefit:'Counting gives you a place to return your attention when your mind wanders.' }
]

function phaseAt(guide, elapsed) {
  if (!guide.steps.length) return {cue:'Breathe naturally', route:'Count each exhale', fill:0.5}
  const names = guide.steps.length === 2 ? ['Breathe in','Breathe out'] : ['Breathe in','Hold gently','Breathe out','Rest']
  const cycle = guide.steps.reduce((sum,n)=>sum+n,0)
  let offset = elapsed % cycle
  let step = 0
  while (offset >= guide.steps[step]) offset -= guide.steps[step++]
  const fraction = offset / guide.steps[step]
  const cue = names[step]
  const inhale = cue === 'Breathe in'
  const exhale = cue === 'Breathe out'
  const fill = inhale ? fraction : exhale ? 1-fraction : step === 1 ? 1 : 0
  const route = inhale ? 'Through your nose' : exhale ? (guide.label === 'Slow' ? 'Through pursed lips' : 'Through your mouth') :
    step === 1 ? 'Pause after inhaling' : 'Pause after exhaling'
  return {cue, route, fill, left:Math.ceil(guide.steps[step]-offset), round:Math.floor(elapsed/cycle)+1,
    direction:inhale ? 'in' : exhale ? 'out' : null}
}

export default function Breathe({ onBack }) {
  const [guide,setGuide] = useState(guides[0])
  const timer = useFocusTimer(60000)
  const duration = guide.steps.reduce((sum,n)=>sum+n,0)*guide.rounds || 60
  const elapsed = Math.max(0,duration-timer.msLeft/1000)
  const running = timer.isRunning
  const phase = phaseAt(guide,elapsed)
  const cue = running ? phase.cue : timer.isFinished ? (duration === 60 ? 'Minute complete':'Practice complete') : 'Ready when you are'
  const route = running ? phase.route : timer.isFinished ? 'Return to your natural breath' :
    guide.steps.length ? 'Nose in · Mouth out' : 'At your own pace'
  return <section className="page">
    <h1>Breathe</h1>
    <div className="guide-grid" role="group" aria-label="Breathing guide">
      {guides.map(g => <button key={g.label} className="bubble" aria-pressed={g===guide}
        disabled={running && g!==guide} onClick={()=>{if(!running){setGuide(g);timer.reset(60000)}}}>
        <Glyph name={g.icon}/>{g.label}
      </button>)}
    </div>
    <div className="practice panel">
      <div className="flex flex-col items-center justify-center gap-3 text-center">
        <Lungs fill={running ? phase.fill : 0.5} direction={running && phase.direction} progress={running ? elapsed/duration : 0}/>
        <div role="status" aria-atomic="true">
          <h2 className="section-title">{cue}</h2>
          <div className="airway">{running && phase.direction && <Airway inhale={phase.direction==='in'}/>}{route}</div>
        </div>
        {running && <div className="text-sm tabular-nums">{phase.left ? phase.left+'s · Round '+ phase.round+' of '+guide.rounds : Math.ceil(timer.msLeft/1000)+'s left'}</div>}
        <button className="solid min-w-40" onClick={()=> running ? timer.reset(duration*1000) : timer.begin(duration*1000)}>
          {running ? 'Stop' : timer.isFinished ? 'Start again' : duration===60 ? 'Start 1 minute':'Start 64 seconds'}
        </button>
      </div>
      <div className="guide-text" key={guide.label}>
        <p className="eyebrow"><Glyph name={guide.icon}/>{guide.label} · {duration} seconds</p>
        <h2 className="font-serif text-4xl font-semibold mt-2">{guide.name}</h2>
        <div className="flex gap-2 my-4">
          {guide.steps.map((n,i) => <div key={i} className="step-tile"><b>{n}s</b>
            {guide.steps.length===2 ? ['In','Out'][i] : ['In','Hold','Out','Rest'][i]}</div>)}
        </div>
        <p>{guide.how}</p>
        <h3 className="mt-5 mb-1 font-semibold">How it can help</h3>
        <p>{guide.benefit}</p>
        <p className="mt-5 border-t border-ink/15 pt-3 text-sm">Follow your own comfort. Stop and breathe normally if you feel dizzy or short of breath.</p>
      </div>
    </div>
    <button className="link mx-auto" onClick={onBack}>Back to Focus</button>
  </section>
}
