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
await db.exec(fs.readFileSync(new URL('../supabase/tasks.sql', import.meta.url),'utf8'))
await db.exec(fs.readFileSync(new URL('../supabase/journal.sql',import.meta.url),'utf8'))
await db.exec(`set role authenticated; set app.test_user='${a}';
insert into journal_habits(user_id,id,name) values ('${a}','${a}','Stretch');
insert into journal_entries(user_id,id,rest) values ('${a}',current_date,2);
insert into journal_entries(user_id,id,rest) values ('${a}',current_date,1)
on conflict(user_id,id) do update set rest=excluded.rest;
insert into tasks(id,user_id,body,subject,goal) values ('${a}','${a}','Read','Math',5);
insert into notes(id,user_id,body) values ('${a}','${a}','example');
update notes set body='edit' where id='${a}' returning *;
insert into focus_sessions values ('${a}','${a}','joins',25,1500,true,1,now(),'${a}');`)
assert.equal((await db.query('select finished from study_plan')).rows[0].finished,1)
assert.equal((await db.query('select * from notes')).rows[0].body,'edit')
await assert.rejects(db.exec(`insert into focus_sessions values ('${a}','${a}','joins',25,1500,true,1,now());`),{code:'23505'})
// A plain timer has no cycle round, and every length on the start screen must save.
for(const minutes of [1,15,25,37,45,60,180]){
  for(const [seconds,completed] of [[minutes*60,true],[30,false]])
    await db.query('insert into focus_sessions values (gen_random_uuid(),$1,$2,$3,$4,$5,null,now())',[a,'timer',minutes,seconds,completed])
}
await db.query("insert into focus_sessions values (gen_random_uuid(),$1,'pomodoro',37,2220,true,2,now())",[a])
for(const [minutes,round] of [[0,1],[181,1],[25,0],[25,5]])
  await assert.rejects(db.query('insert into focus_sessions values (gen_random_uuid(),$1,$2,$3,$4,true,$5,now())',[a,'cycle',minutes,minutes*60,round]),{code:'23514'})
await db.exec(`set app.test_user='${b}'`)
for(const name of ['notes','focus_sessions','tasks','study_plan','journal_entries','journal_habits'])assert.equal((await db.query('select * from '+name)).rows.length,0)
await assert.rejects(db.exec(`insert into focus_sessions values (gen_random_uuid(),'${b}','other',25,1500,true,1,now(),'${a}');`),{code:'42501'})
assert.equal((await db.query('delete from tasks returning *')).rows.length,0)
await assert.rejects(db.exec(`insert into tasks(id,user_id,body,subject,goal) values ('${b}','${a}','wrong','Math',5);`),{code:'42501'})
assert.equal((await db.query("update notes set body='other' returning *")).rows.length,0)
assert.equal((await db.query("delete from notes returning *")).rows.length,0)
await assert.rejects(db.exec(`insert into notes(id,user_id,body) values ('${b}','${a}','wrong');`),{code:'42501'})
await assert.rejects(db.exec(`insert into focus_sessions values ('${b}','${a}','joins',25,1500,true,1,now());`),{code:'42501'})
assert.equal((await db.query('update journal_habits set archived=true returning *')).rows.length,0)
await assert.rejects(db.exec(`insert into journal_habits(user_id,id,name) values ('${a}','${b}','Test');`),{code:'42501'})
assert.equal((await db.query('delete from journal_entries returning *')).rows.length,0)
assert.equal((await db.query('update journal_entries set rest=3 returning *')).rows.length,0)
await assert.rejects(db.exec(`insert into journal_entries(user_id,id) values ('${a}',current_date-1)`),{code:'42501'})
await db.exec(`insert into journal_entries(user_id,id) values ('${b}',current_date)`)
await db.exec(`set app.test_user='${a}'`)
assert.deepEqual((await db.query('delete from journal_entries returning rest')).rows,[{rest:1}])
assert.equal((await db.query('delete from tasks returning *')).rows[0].goal,5)
assert.equal((await db.query('delete from notes returning *')).rows[0].body,'edit')
await db.exec('set role anon')
for(const name of ['notes','focus_sessions','tasks','study_plan','journal_entries','journal_habits'])await assert.rejects(db.query('select * from '+name),{code:'42501'})
await db.close()
console.log('PASS database rules tested on PGlite with stub auth.uid')
