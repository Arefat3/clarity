import { useCallback, useEffect, useRef, useState } from 'react'
import { load, write } from '../storage'

// Everything the app has saved: notes and finished focus blocks.
// Rule: write to storage first, then update the screen. A note only appears
// in the list after storage confirmed it.
export function useRecords(owner, session) {
  const [records, setRecords] = useState(null) // null until loading is done
  const [problem, setProblem] = useState('') // error message to show, if any
  const [saving, setSaving] = useState(false) // true while a note is being saved
  const [blockState, setBlockState] = useState('') // '', 'saving', 'saved' or 'failed'
  const [reload, setReload] = useState(0) // adding 1 makes the effect below load again
  // Refs remember a value without redrawing the screen.
  const pending = useRef({}) // new notes that may need a retry with the same ID
  const lastBlock = useRef(null) // the last block sent, so it is recorded only once

  // Load saved data when the workspace opens. "active" ignores an answer that
  // arrives after the user has already left.
  useEffect(() => {
    let active = true
    setProblem('')
    load(owner).then(data => { if (active) setRecords(data) })
      .catch(() => { if (active) setProblem('Could not load your study data.') })
    return () => { active = false }
  }, [owner, reload])

  // Repeat a confirmed change in the copy React shows on screen.
  function change(table, action, row) {
    setRecords(current => {
      const rows = current[table]
      const next = action === 'update' ? rows.map(item => item.id === row.id ? row : item)
        : rows.filter(item => item.id !== row.id)
      if (action === 'insert') next.unshift(row)
      return { ...current, [table]: next }
    })
  }

  // One function for all three note changes. Returns true if it was saved.
  //   no original           -> insert a new note
  //   original + text       -> update that note
  //   original + null text  -> delete that note
  async function saveNote(body, source, original) {
    if (saving) return false
    const action = !original ? 'insert' : body === null ? 'delete' : 'update'
    let row = original
    if (action === 'insert') {
      // Same text as a failed try? Reuse that row and its ID.
      const prior = pending.current[source]
      row = prior?.body === body.trim() ? prior :
        { id: crypto.randomUUID(), body: body.trim(), created_at: new Date().toISOString() }
      pending.current[source] = row
    } else if (action === 'update') row = { ...original, body: body.trim() }
    setSaving(true)
    setProblem('')
    try {
      const saved = await write(owner, 'notes', action, row)
      change('notes', action, saved)
      delete pending.current[source]
      return true
    } catch {
      setProblem('Note change unconfirmed. Check your connection and retry.')
      return false
    } finally { setSaving(false) }
  }

  const saveBlock = useCallback(async row => {
    setBlockState('saving')
    try {
      const saved = await write(owner, 'focus_sessions', 'insert', row)
      change('focus_sessions', 'insert', saved)
      setBlockState('saved')
    } catch { setBlockState('failed') }
  }, [owner])

  // Runs even if the student is looking at Notes when the clock expires.
  const { view, blockId, task, minutes, focusedMs, completed, cycles, round } = session
  useEffect(() => {
    if (view !== 'complete' || lastBlock.current?.id === blockId) return
    lastBlock.current = {
      id: blockId, task: task.trim(), minutes, completed,
      seconds: Math.floor(focusedMs / 1000), cycle_round: cycles ? round : null,
      ended_at: new Date().toISOString()
    }
    saveBlock(lastBlock.current)
  }, [view, blockId, task, minutes, focusedMs, completed, cycles, round, saveBlock])

  return { records, problem, saving, saveNote, blockState,
    retry: () => saveBlock(lastBlock.current), reload: () => setReload(n => n + 1) }
}
