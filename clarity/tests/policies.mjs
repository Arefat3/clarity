import { PGlite } from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db = new PGlite()
const a='11111111-1111-4111-8111-111111111111', b='22222222-2222-4222-8222-222222222222'
await db.exec(`create role anon;create role authenticated;create schema auth;
create table auth.users(id uuid primary key);
insert into auth.users values ('${a}'), ('${b}');
create function auth.uid() returns uuid language sql stable as $$select current_setting('app.test_user')::uuid$$;
grant usage on schema auth to authenticated;
`)
await db.exec(fs.readFileSync(new URL('../supabase/schema.sql', import.meta.url),'utf8'))
await db.exec(`set role authenticated; set app.test_user='${a}';
insert into notes(id,user_id,body) values ('${a}','${a}','example');
update notes set body='edit' where id='${a}' returning *;
insert into focus_sessions values ('${a}','${a}','joins',25,1500,true,1,now());`)
assert.equal((await db.query('select * from notes')).rows[0].body,'edit')
await assert.rejects(db.exec(`insert into focus_sessions values ('${a}','${a}','joins',25,1500,true,1,now());`),{code:'23505'})
// A plain timer has no cycle round, and every length on the start screen must save.
for(const minutes of [15,25,45,60]){
  for(const [seconds,completed] of [[minutes*60,true],[30,false]])
    await db.query('insert into focus_sessions values (gen_random_uuid(),$1,$2,$3,$4,$5,null,now())',[a,'timer',minutes,seconds,completed])
}
// Cycle rounds must be 1 to 4 and 25 minutes long.
for(const [minutes,round] of [[45,1],[25,5]])
  await assert.rejects(db.query('insert into focus_sessions values (gen_random_uuid(),$1,$2,$3,$4,true,$5,now())',[a,'cycle',minutes,minutes*60,round]),{code:'23514'})
await db.exec(`set app.test_user='${b}'`)
for(const name of ['notes','focus_sessions'])assert.equal((await db.query('select * from '+name)).rows.length,0)
assert.equal((await db.query("update notes set body='other' returning *")).rows.length,0)
assert.equal((await db.query("delete from notes returning *")).rows.length,0)
await assert.rejects(db.exec(`insert into notes(id,user_id,body) values ('${b}','${a}','wrong');`),{code:'42501'})
await assert.rejects(db.exec(`insert into focus_sessions values ('${b}','${a}','joins',25,1500,true,1,now());`),{code:'42501'})
await db.exec(`set app.test_user='${a}'`)
assert.equal((await db.query('delete from notes returning *')).rows[0].body,'edit')
await db.exec('set role anon')
for(const name of ['notes','focus_sessions'])await assert.rejects(db.query('select * from '+name),{code:'42501'})
await db.close()
console.log('PASS database rules tested on PGlite with stub auth.uid')
