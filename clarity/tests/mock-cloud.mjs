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
 let signups=0
 let rejectBlock=false
 let loseResponse=true
 let fail=true
 await p.route('https://example.supabase.co/**',async route=>{
   const req=route.request(),url=req.url(),method=req.method()
   const reply=(json,status=200)=>route.fulfill({json,status})
   if(method==='OPTIONS')return reply({})
   if(url.includes('/token'))return reply({user,expires_in:3600,token_type:'bearer',access_token:'mock',refresh_token:'test'})
   if(url.includes('/signup')){signups++;return reply(user)}
   if(url.includes('/logout'))return reply({})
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
   if(url.includes('focus_sessions'))return reply(url.includes('&id=eq.')?sessions[0]:sessions)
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
 await click('Sign out')
 await p.locator('[name=email]').waitFor()
 assert.equal(notes.length,1)
 assert.equal(await p.locator('#note').count(),0)
 await p.locator('[name=email]').fill(user.email)
 await password.fill('test-value')
 await click('Sign in')
 await p.getByText('What will you focus on?').waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS: mocked Supabase login, save error, retry, lost response, outage recovery, reload and logout')
}finally{await browser.close()}
