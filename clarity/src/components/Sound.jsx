import { useEffect, useRef, useState } from 'react'

// One optional sound. Each mount owns its audio and closes it when the block ends.
export default function Sound() {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [error, setError] = useState(false)
  const [volume, setVolume] = useState(20)
  useEffect(() => () => {
    audio.current?.context.close()
    audio.current = null
  }, [])

  async function toggle() {
    setError(false)
    try {
      if (!audio.current) {
        // Web Audio is a chain: noise -> low-pass filter -> volume -> speakers
        const context = new AudioContext()
        const gain = context.createGain()
        audio.current = { context, gain }
        const buffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate)
        const samples = buffer.getChannelData(0)
        for (let i=0; i<samples.length; i++) samples[i] = Math.random()*2-1
        const source = context.createBufferSource()
        source.buffer = buffer
        source.loop = true
        const filter = context.createBiquadFilter()
        filter.type = 'lowpass'
        filter.frequency.value = 950
        gain.gain.value = volume / 300
        source.connect(filter).connect(gain).connect(context.destination)
        source.start()
      }
      const { context } = audio.current
      if (playing) await context.suspend()
      else await context.resume()
      setPlaying(context.state === 'running')
    } catch {
      setError(true)
    }
  }

  return <div className="flex flex-wrap items-center justify-center gap-3">
    <button type="button" aria-pressed={playing} className="link" onClick={toggle}>
      {playing ? 'Mute soft noise' : 'Play soft noise'}
    </button>
    {playing && <input className="accent-pine" aria-label="Volume" type="range" value={volume}
      onChange={event=>{
        const next = Number(event.target.value)
        setVolume(next)
        const { gain, context } = audio.current
        gain.gain.setTargetAtTime(next / 300, context.currentTime, 0.03)
      }}/>}
    {error && <span role="alert">Audio unavailable. The timer still works.</span>}
  </div>
}
