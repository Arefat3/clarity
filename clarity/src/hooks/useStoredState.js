import { useEffect, useState } from 'react'

const prefix = 'clarity-tab:'

function read(key, initial) {
  try {
    const saved = key && sessionStorage.getItem(prefix + key)
    return saved ? JSON.parse(saved) : initial
  } catch { return initial }
}

// Tab storage survives a refresh without sharing one running timer between tabs.
export function useStoredState(key, initial) {
  const [value, setValue] = useState(() => read(key, initial))
  useEffect(() => {
    if (!key) return
    try { sessionStorage.setItem(prefix + key, JSON.stringify(value)) } catch { /* Recovery is optional. */ }
  }, [key, value])
  return [value, setValue]
}

export function clearStoredState() {
  for (const key of Object.keys(sessionStorage)) {
    if (key.startsWith(prefix)) sessionStorage.removeItem(key)
  }
}
