import { createClient } from '@supabase/supabase-js'

// The only file that reads and writes saved data. There are two modes:
//   cloud -> both settings exist in .env.local: use Supabase (Auth + Postgres)
//   demo  -> no settings: use this browser's localStorage
// The rest of the app calls load() and write() and works the same in both.
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
export const cloud = url && key ? createClient(url, key) : null
// True when only one of the two settings was filled in (a setup mistake).
export const partialConfig = Boolean(url) !== Boolean(key)
const localKey = 'clarity-demo-v1'
const tables = ['notes', 'focus_sessions']

function readDemo() {
  const raw = localStorage.getItem(localKey)
  const data = raw ? JSON.parse(raw) : { notes: [], focus_sessions: [] }
  if (!tables.every(table => Array.isArray(data[table]))) throw Error('Unreadable data')
  return data
}

// Get all saved rows of one user, newest first.
export async function load(owner) {
  if (!cloud) return readDemo()
  const result = {}
  for (const table of tables) {
    const order = table === 'notes' ? 'created_at' : 'ended_at'
    const { data, error } = await cloud.from(table).select('*').eq('user_id', owner)
      .order(order, { ascending: false }).limit(500)
    if (error) throw error
    result[table] = data
  }
  return result
}

// Save one change. action is 'insert', 'update' or 'delete'.
// The same UUID travels with every retry, including when a response was lost.
export async function write(owner, table, action, row) {
  if (!cloud) {
    const data = readDemo()
    const rows = data[table]
    const index = rows.findIndex(item => item.id === row.id) // -1 means not found
    if (action === 'insert') {
      if (index !== -1) return rows[index] // already saved by an earlier try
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

  // Cloud mode. match() limits a query to one row of this user. The database
  // policies in supabase/schema.sql check the owner again on their side.
  const ref = cloud.from(table)
  const match = query => query.eq('user_id', owner).eq('id', row.id)
  if (action === 'delete') {
    const { error } = await match(ref.delete())
    if (error) throw error
    return row
  }
  const mutation = action === 'insert'
    ? ref.insert({ ...row, user_id: owner })
    : match(ref.update({ body: row.body }))
  const { data, error } = await mutation.select().single()
  // 23505 = this ID already exists, so an earlier try did reach the database.
  // Fetch that row instead of reporting an error or adding a duplicate.
  if (error?.code === '23505' && action === 'insert') {
    const existing = await match(cloud.from(table).select('*')).single()
    if (!existing.error && (table !== 'notes' || existing.data.body === row.body)) return existing.data
  }
  if (error) throw error
  return data
}

export function clearDemo() {
  if (!cloud) localStorage.removeItem(localKey)
}
