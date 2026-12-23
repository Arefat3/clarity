import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const cloud = url && key ? createClient(url, key) : null
export const partialConfig = Boolean(url) !== Boolean(key)
const localKey = 'clarity-demo-v1'
const tables = ['notes', 'focus_sessions', 'tasks', 'journal_entries', 'journal_habits']

function readDemo() {
  const raw = localStorage.getItem(localKey)
  const data = raw ? JSON.parse(raw) : { notes: [], focus_sessions: [] }
  if (data.tasks === undefined) data.tasks = []
  data.journal_entries ??= []
  data.journal_habits ??= []
  if (!tables.every(table => Array.isArray(data[table]))) throw Error('Unreadable data')
  return data
}

export async function load(owner) {
  if (!cloud) {
    const data = readDemo()
    for (const item of data.tasks) {
      item.finished = data.focus_sessions.filter(s => s.completed && s.task_id === item.id).length
    }
    return data
  }
  const result = {}
  for (const table of tables) {
    const order = table.startsWith('journal_') ? 'id' : table === 'focus_sessions' ? 'ended_at' : 'created_at'
    const { data, error } = await cloud.from(table === 'tasks' ? 'study_plan' : table).select('*').eq('user_id', owner)
      .order(order, { ascending: false }).limit(500)
    // Never present an older saved date as an empty journal entry.
    if (table.startsWith('journal_') && !error) {
      let page = data
      while (page.length === 500) {
        const older = await cloud.from(table).select('*').eq('user_id', owner)
          .lt('id', page.at(-1).id).order('id', { ascending:false }).limit(500)
        if (older.error) { result[table] = null; break }
        page = older.data
        data.push(...page)
      }
      if (result[table] === null) continue
    }
    if (error && ['tasks', 'journal_entries', 'journal_habits'].includes(table)) {
      result[table] = null
      continue
    }
    if (error) throw error
    result[table] = data
  }
  return result
}

export async function write(owner, table, action, row) {
  if (!cloud) {
    const data = readDemo()
    const rows = data[table]
    const index = rows.findIndex(item => item.id === row.id)
    if (action === 'upsert') {
      if (index === -1) rows.unshift(row)
      else rows[index] = row
    } else if (action === 'insert') {
      if (index !== -1) return rows[index]
      rows.unshift(row)
    } else if (action === 'delete') {
      if (index !== -1) rows.splice(index, 1)
    } else {
      if (index === -1) throw Error('Missing note')
      rows[index] = row
    }
    localStorage.setItem(localKey, JSON.stringify(data))
    return row
  }

  const ref = cloud.from(table)
  const match = query => query.eq('user_id', owner).eq('id', row.id)
  if (action === 'delete') {
    const { error } = await match(ref.delete())
    if (error) throw error
    return row
  }
  if (table.startsWith('journal_')) {
    const { data, error } = await ref.upsert({ ...row, user_id: owner }, { onConflict: 'user_id,id' }).select().single()
    if (error) throw error
    return data
  }
  const mutation = action === 'insert'
    ? ref.insert({ ...row, user_id: owner })
    : match(ref.update({ body: row.body, subject: row.subject }))
  const { data, error } = await mutation.select().single()
  // A lost response can make a retry hit the unique constraint.
  if (error?.code === '23505' && action === 'insert') {
    const existing = await match(cloud.from(table).select('*')).single()
    if (!existing.error && (table === 'focus_sessions' || existing.data.body === row.body)) return existing.data
  }
  if (error) throw error
  return data
}

export function clearDemo() {
  if (!cloud) localStorage.removeItem(localKey)
}
