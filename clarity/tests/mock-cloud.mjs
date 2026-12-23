import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CLARITY_CHROMIUM})
try {
 const p=await browser.newPage()
 p.setDefaultTimeout(15000)
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 const user={id:'11111111-1111-4111-8111-111111111111',email:'demo@example.org',aud:'authenticated',role:'authenticated'}
 const notes=[]
 const sessions=[]
 const tasks=[]
 const entries=[]
 const habits=[]
 let signups=0
 let rejectBlock=false
 let loseResponse=true
 let fail=true
 let releaseLogout
 const logoutHeld=new Promise(resolve=>{releaseLogout=resolve})
 await p.route('https://example.supabase.co/**',async route=>{
   const req=route.request(),url=req.url(),method=req.method()
   const reply=(json,status=200)=>route.fulfill({json,status})
   if(method==='OPTIONS')return reply({})
   if(url.includes('/token'))return reply({user,expires_in:3600,token_type:'bearer',access_token:'mock',refresh_token:'test'})
   if(url.includes('/signup')){signups++;return reply(user)}
   if(url.includes('/logout')){await logoutHeld;return reply({})}
   if(url.includes('/user'))return reply(user)
   if(url.includes('focus_sessions') && method==='POST'){
      if(rejectBlock)return reply({message:'storage unavailable'},400)
      const row=req.postDataJSON()
      if(sessions.some(saved=>saved.id===row.id))return reply({message:'duplicate key',code:'23505'},409)
      sessions.push(row)
      // The row was stored, but the browser never hears back.
      if(loseResponse){loseResponse=false;return route.abort()}
      return reply(row,201)
   }
   if(url.includes('focus_sessions'))return reply(url.includes('&id=eq.')?sessions.find(row=>url.includes(row.id)):sessions)
   if(url.includes('/journal_habits')){
     if(method==='POST'){
       const row=req.postDataJSON()
       assert.equal(row.user_id,user.id)
       habits.splice(0,1,row)
       return reply(row,201)
     }
     return reply(habits)
   }
   if(url.includes('/journal_entries')){
     if(method==='POST'){
       const row=req.postDataJSON()
       assert.equal(row.user_id,user.id)
       assert.equal(new URL(url).searchParams.get('on_conflict'),'user_id,id')
       entries.splice(0,1,row)
       return reply(row,201)
     }
     if (!entries.length) return reply([])
     if (new URL(url).searchParams.get('id') === 'lt.2020-01-01') {
       return reply([{ ...entries[0],id:'2019-12-31',reflection:'Older entry' }])
     }
     const history = Array.from({length:499},(_,i)=>({...entries[0],
       id:new Date(Date.UTC(2020,0,499-i)).toISOString().slice(0,10)}))
     return reply([...entries,...history])
   }
   if(url.includes('/study_plan'))return reply(tasks.map(t=>({...t,finished:0})))
   if(url.includes('/tasks')){
     if(method==='POST'){
       const row=req.postDataJSON()
       assert.equal(row.user_id,user.id)
       tasks.push(row)
       return reply(row,201)
     }
     return reply(tasks)
   }
   if(url.includes('notes') && method==='POST'){
      if(fail){fail=false;return reply({message:'save failure',code:'mock'},400)}
      const row=req.postDataJSON()
      assert.equal(row.user_id,user.id)
      notes.push(row)
      return reply(row,201)
   }
   if(url.includes('notes'))return reply(notes)
   return reply({},404)
 })
 await p.goto('http://127.0.0.1:4183')
 const click=name=>p.getByRole('button',{name,exact:true}).first().click()
 const password=p.locator('[name=password]'),confirmation=p.locator('[name=confirmation]')
 assert.equal(await confirmation.count(),0)
 await click('Create an account')
 await p.locator('[name=email]').fill(user.email)
 await password.fill('test-value')
 await confirmation.fill('test-typo')
 await p.getByLabel('Show passwords').check()
 for(const input of [password,confirmation])assert.equal(await input.getAttribute('type'),'text')
 await click('Create account')
 await p.getByText('Passwords do not match.').waitFor()
 assert.equal(signups,0)
 await confirmation.fill('test-value')
 await click('Create account')
 await p.getByText('Check your inbox',{exact:false}).waitFor()
 assert.equal(signups,1)
 await p.setViewportSize({width:320,height:700})
 assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 await p.setViewportSize({width:1280,height:720})
 await click('Back to sign in')
 assert.equal(await confirmation.count(),0)
 assert.equal(await password.getAttribute('type'),'password')
 await p.locator('[name=email]').fill(user.email)
 await p.locator('[name=password]').fill('test-value')
 await click('Sign in')
 await click('Study tasks →')
 await p.locator('#plan-name').fill('Review lecture')
 await click('Save task')
 await click('Use in Focus')
 assert.equal(tasks[0].goal,5)
 await click('Notes')
 await click('Journal')
 await click('Take a walk')
 await click('Helped')
 await p.locator('textarea').first().fill('A walk helped.')
 await click('Save entry')
 await p.getByText('Entry saved.').waitFor()
 await p.reload()
 await click('Journal')
 assert.equal(await p.locator('textarea').first().inputValue(),'A walk helped.')
 assert.equal(await p.getByRole('button',{name:'Helped',exact:true}).getAttribute('aria-pressed'),'true')
 await p.getByLabel('Journal date').fill('2019-12-31')
 assert.equal(await p.locator('textarea').first().inputValue(),'Older entry')
 await click('Study tasks')
 await click('Use in Focus')
 await click('Notes')
 await click('Notebook')
 await p.locator('#note').fill('retry me')
 await click('Save note')
 await p.getByRole('alert').waitFor()
 assert.equal(await p.locator('#note').inputValue(),'retry me')
 await click('Save note')
 await p.locator('li p').getByText('retry me').or(p.getByText('retry me',{exact:true})).first().waitFor()
 await click('Focus')
 await click('Start focus')
 await click('End')
 await click('Retry save')
 await p.getByText('Recorded in Progress').waitFor()
 assert.equal(sessions.length,1)
 assert.equal(sessions[0].task_id,tasks[0].id)

 // An outage must not trap a student on the summary or create fake progress.
 await click('Finish for today')
 rejectBlock=true
 await click('Start focus')
 await click('End')
 await click('Retry save')
 await p.getByRole('button',{name:'Continue without retrying'}).waitFor()
 p.once('dialog',d=>d.dismiss())
 await click('Continue without retrying')
 assert.equal(await p.getByRole('button',{name:'Finish for today'}).isDisabled(),true)
 p.once('dialog',d=>d.accept())
 await click('Continue without retrying')
 await click('Take a 5 min break')
 await click('Skip break')
 await click('Progress')
 await p.getByText('0 of 1 blocks completed',{exact:false}).waitFor()
 await click('Focus')
 rejectBlock=false
 await click('Start focus')
 await click('End')
 await p.getByText('Recorded in Progress').waitFor()
 assert.equal(sessions.length,2)
 await p.reload()
 await click('Progress')
 await p.getByText('0 of 2 blocks completed',{exact:false}).waitFor()
 await click('Notes')
 await p.getByText('retry me',{exact:true}).waitFor()
 p.on('dialog',d=>d.accept())
 await click('Journal')
 await p.locator('textarea').first().fill('private reflection')
 await p.reload()
 assert.equal(await p.locator('textarea').first().inputValue(),'private reflection')
 await click('Notebook')
 await p.locator('#note').fill('private draft')
 await click('Sign out')
 await p.locator('[name=email]').waitFor()
 assert.equal(notes.length,1)
 assert.equal(await p.locator('#note').count(),0)
 // Drafts must be gone before the server answers the sign-out request.
 assert.deepEqual(await p.evaluate(()=>Object.keys(sessionStorage).filter(key=>key.startsWith('clarity-tab:'))),[])
 releaseLogout()
 await p.locator('[name=email]').fill(user.email)
 await password.fill('test-value')
 await click('Sign in')
 await p.getByText('What will you focus on?').waitFor()
 await click('Notes')
 assert.equal(await p.locator('#note').inputValue(),'')
 await click('Journal')
 assert.equal(await p.locator('textarea').first().inputValue(),'A walk helped.')
 assert.deepEqual(errors,[])
 console.log('PASS: mocked Supabase login, save error, retry, lost response, outage recovery, reload and logout')
}finally{await browser.close()}
