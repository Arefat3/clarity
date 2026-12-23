import { useEffect, useState } from 'react'
import { cloud, partialConfig } from './storage'
import { clearStoredState } from './hooks/useStoredState.js'

export default function Auth({ children }) {
  const [user, setUser] = useState(cloud ? undefined : { id: 'demo' })
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [join, setJoin] = useState(false)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!cloud) return
    const { data } = cloud.auth.onAuthStateChange((event, session) => {
      // Clear drafts before the sign-in screen appears, even if the server request fails.
      if (event === 'SIGNED_OUT') {
        clearStoredState()
        setMessage('')
      }
      setUser(session?.user ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  async function submit(event) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    const credentials = { email: fields.get('email').trim(), password: fields.get('password') }
    if (join && credentials.password !== fields.get('confirmation')) {
      setMessage('Passwords do not match.')
      return
    }
    setBusy(true)
    setMessage('')
    try {
      const { data, error } = join ? await cloud.auth.signUp(credentials)
        : await cloud.auth.signInWithPassword(credentials)
      if (error) throw error
      if (!data.session) setMessage('Check your inbox for a confirmation link, then sign in.')
    } catch (error) {
      setMessage(error.message || 'Please try again.')
    } finally {
      setBusy(false)
    }
  }
  if (partialConfig) return <p>Configure both Supabase variables or remove both for the local demo.</p>
  if (user === undefined) return <p className="p-10">Opening Clarity…</p>
  if (user) return children(user)
  return <main className="mx-auto w-full max-w-md px-6 pt-[clamp(1.5rem,10svh,8rem)] pb-40 md:pb-[26vw] xl:pb-[16vw]">
    <h1 className="font-serif text-5xl font-semibold">Clarity</h1>
    <form onSubmit={submit} className="my-8 grid gap-4">
      <h2 className="text-xl">{join ? 'Create your study space' : 'Sign in to your study space'}</h2>
      <label>Email<input name="email" className="field" autoComplete="email" type="email" required /></label>
      <label>Password<input name="password" className="field" type={visible ? 'text' : 'password'} autoComplete={join?'new-password':'current-password'} minLength={6} required /></label>
      {join && <label>Confirm password<input name="confirmation" className="field" type={visible ? 'text' : 'password'} autoComplete="new-password" minLength={6} required /></label>}
      <label className="flex min-h-11 w-fit items-center gap-2 text-sm">
        <input type="checkbox" className="size-4 accent-pine" checked={visible} onChange={event => setVisible(event.target.checked)} />
        {join ? 'Show passwords' : 'Show password'}
      </label>
      <button className="solid" disabled={busy}>{busy ? 'Please wait…' : join ? 'Create account' : 'Sign in'}</button>
      <button type="button" className="link" disabled={busy} onClick={()=>{setJoin(!join);setVisible(false);setMessage('')}}>{join ? 'Back to sign in' : 'Create an account'}</button>
      <p role="status">{message}</p>
    </form>
  </main>
}
