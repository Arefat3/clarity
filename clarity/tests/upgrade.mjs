import { PGlite } from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'

const read = path => fs.readFileSync(new URL(path, import.meta.url), 'utf8')
const tasks = read('../supabase/tasks.sql')
const durations = read('../supabase/durations.sql')
const owner = '11111111-1111-4111-8111-111111111111'
const other = '22222222-2222-4222-8222-222222222222'

async function createDatabase(schema) {
  const db = new PGlite()
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    insert into auth.users values ('${owner}'), ('${other}');
    create function auth.uid() returns uuid language sql stable
      as $$select current_setting('app.test_user')::uuid$$;
    grant usage on schema auth to authenticated;`)
  await db.exec(schema)
  return db
}

const addSession = (db, minutes, round) => db.query(
  `insert into focus_sessions(id,user_id,task,minutes,seconds,completed,cycle_round,ended_at)
   values (gen_random_uuid(),$1,'Study',$2,$3,true,$4,now())`, [owner, minutes, minutes * 60, round])

async function readSessions(db) {
  return (await db.query('select id,minutes,seconds,cycle_round from focus_sessions order by id')).rows
}

async function readRules(db) {
  const { rows } = await db.query(`select pg_get_constraintdef(oid) as rule from pg_constraint
    where conrelid = 'public.focus_sessions'::regclass order by 1`)
  return rows.map(row => row.rule)
}

const upgraded = await createDatabase(read('./fixtures/original-schema.sql'))
await upgraded.query("insert into notes(id,user_id,body) values ($1,$1,'Existing note')", [owner])
for (const [minutes, round] of [[15, null], [25, 1], [60, null]]) await addSession(upgraded, minutes, round)
await assert.rejects(addSession(upgraded, 37, null), { code: '23514' })

const before = await readSessions(upgraded)
await upgraded.exec(tasks)
await upgraded.exec(durations)
assert.deepEqual(await readSessions(upgraded), before)
assert.deepEqual((await upgraded.query('select body,subject from notes')).rows, [{ body: 'Existing note', subject: '' }])

const fresh = await createDatabase(read('../supabase/schema.sql'))
await fresh.exec(tasks)
assert.deepEqual(await readRules(upgraded), await readRules(fresh))

for (const db of [upgraded, fresh]) {
  const rules = await readRules(db)
  await assert.rejects(db.exec(durations), { code: 'P0002' })
  await db.exec('rollback')
  assert.deepEqual(await readRules(db), rules)
}

await upgraded.exec(`set role authenticated; set app.test_user = '${owner}'`)
for (const [minutes, round] of [[1, null], [37, null], [180, null], [2, 4], [50, 2]]) {
  await addSession(upgraded, minutes, round)
}
for (const [minutes, round] of [[0, null], [181, null], [25, 0], [25, 5]]) {
  await assert.rejects(addSession(upgraded, minutes, round), { code: '23514' })
}
await upgraded.exec(`set app.test_user = '${other}'`)
for (const table of ['notes', 'focus_sessions', 'tasks', 'study_plan']) {
  assert.equal((await upgraded.query(`select * from ${table}`)).rows.length, 0)
}

await upgraded.close()
await fresh.close()
console.log('PASS: database upgrade keeps rows, matches a new install and rejects repeat runs')
