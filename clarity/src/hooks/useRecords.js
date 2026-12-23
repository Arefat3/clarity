import { useCallback, useEffect, useRef, useState } from 'react'
import { load, write } from '../storage'

export function useRecords(owner, session) {
  const [records, setRecords] = useState(null)
  const [problem, setProblem] = useState('')
  const [saving, setSaving] = useState(false)
  const [block, setBlock] = useState(null)
  const [reload, setReload] = useState(0)
  const pending = useRef({})
  const lastBlock = useRef(null)

  useEffect(() => {
    let active = true
    setProblem('')
    load(owner).then(data => { if (active) setRecords(data) })
      .catch(() => { if (active) setProblem('Could not load your study data.') })
    return () => { active = false }
  }, [owner, reload])

  function change(table, action, row) {
    setRecords(current => {
      const rows = current[table]
      const next = action === 'update' ? rows.map(item => item.id === row.id ? row : item)
        : rows.filter(item => item.id !== row.id)
      if (action === 'insert') next.unshift(row)
      const result = { ...current, [table]: next }
      if (table === 'focus_sessions' && row.completed && row.task_id && !rows.some(s => s.id === row.id)) {
        result.tasks = current.tasks?.map(item => item.id === row.task_id
          ? { ...item, finished: item.finished + 1 } : item) ?? null
      }
      return result
    })
  }

  async function saveNote(body, source, original, subject = '') {
    if (saving) return false
    const action = !original ? 'insert' : body === null ? 'delete' : 'update'
    let row = original
    if (action === 'insert') {
      // Reuse the ID if the original response was lost.
      const prior = pending.current[source]
      row = prior?.body === body.trim() && (prior.subject || '') === subject ? prior :
        { id: crypto.randomUUID(), body: body.trim(), ...(subject && { subject }), created_at: new Date().toISOString() }
      pending.current[source] = row
    } else if (action === 'update') row = { ...original, body: body.trim(), ...(subject || original.subject ? { subject } : {}) }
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

  async function saveTask(action, task) {
    if (saving) return false
    let row = task
    if (action === 'insert') {
      const prior = pending.current.task
      row = prior && prior.body === task.body && prior.goal === task.goal && prior.subject === task.subject
        ? prior : { ...task, id: crypto.randomUUID(), created_at: new Date().toISOString() }
      pending.current.task = row
    }
    setSaving(true)
    setProblem('')
    try {
      const saved = await write(owner, 'tasks', action, row)
      change('tasks', action, { ...saved, finished: 0 })
      if (action === 'insert') delete pending.current.task
      return true
    } catch {
      setProblem('Task change unconfirmed. Check your connection and retry.')
      return false
    } finally { setSaving(false) }
  }

  const saveBlock = useCallback(async row => {
    setBlock({ id: row.id, status: 'saving' })
    try {
      const saved = await write(owner, 'focus_sessions', 'insert', row)
      change('focus_sessions', 'insert', saved)
      setBlock({ id: row.id, status: 'saved' })
    } catch { setBlock({ id: row.id, status: 'failed' }) }
  }, [owner])

  const { view, blockId, taskId, task, minutes, focusedMs, completed, cycles, round } = session
  useEffect(() => {
    if (view !== 'complete' || lastBlock.current?.id === blockId) return
    lastBlock.current = {
      id: blockId, ...(taskId && { task_id: taskId }), task: task.trim(), minutes, completed,
      seconds: Math.floor(focusedMs / 1000), cycle_round: cycles ? round : null,
      ended_at: new Date().toISOString()
    }
    saveBlock(lastBlock.current)
  }, [view, blockId, taskId, task, minutes, focusedMs, completed, cycles, round, saveBlock])

  const currentState = block?.id === blockId ? block.status : ''
  function skipRetry() {
    if (currentState === 'failed') setBlock({ id: blockId, status: 'skipped' })
  }

  return { records, problem, saving, saveNote, saveTask, blockState: currentState, skipRetry,
    retry: () => saveBlock(lastBlock.current), reload: () => setReload(n => n + 1) }
}
