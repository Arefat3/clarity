import { useEffect, useState } from 'react'

export function useFocusMode(running) {
  const [quiet, setQuiet] = useState(false)
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    function sync() { setFullscreen(Boolean(document.fullscreenElement)) }
    document.addEventListener('fullscreenchange', sync)
    return () => document.removeEventListener('fullscreenchange', sync)
  }, [])

  useEffect(() => {
    if (!running) setQuiet(false)
    if (!quiet) return
    return () => {
      if (document.fullscreenElement === document.documentElement) {
        document.exitFullscreen().catch(() => {})
      }
    }
  }, [running, quiet])

  async function enter() {
    setQuiet(true)
    try { await document.documentElement.requestFullscreen() }
    catch { setFullscreen(false) }
  }

  return { active: quiet && running, fullscreen, enter, leave: () => setQuiet(false) }
}
