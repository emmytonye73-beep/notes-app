import { useState } from 'react'
import { supabase } from '../lib/supabase'
import { friendlyError } from '../lib/errors'
import ThemeToggle from './ThemeToggle.jsx'

export default function AuthForm() {
  const [mode, setMode] = useState('login') // 'login' | 'signup'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const signup = mode === 'signup'

  async function handleSubmit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setInfo('')

    if (signup) {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setError(friendlyError(error))
      else if (!data.session) {
        // Email confirmation is enabled in the Supabase project.
        setInfo('Account created. Confirm your email with the link we sent, then log in.')
        setMode('login')
        setPassword('')
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(friendlyError(error))
    }
    setBusy(false)
  }

  function switchMode() {
    setMode(signup ? 'login' : 'signup')
    setError('')
    setInfo('')
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-sm flex-col justify-center px-5 py-10">
      <div className="flex items-center justify-between">
        <span className="rounded-sm bg-hl px-1.5 font-display text-lg font-semibold text-[#14171F]">Notes</span>
        <ThemeToggle />
      </div>

      <h1 className="mt-10 font-display text-3xl font-semibold leading-tight">
        {signup ? 'Create your account' : 'Welcome back'}
      </h1>
      <p className="mt-2 text-sm text-soft">
        {signup ? 'Your notes are private. Only you can read them.' : 'Log in to see your notes.'}
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field"
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={signup ? 8 : undefined}
              autoComplete={signup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-describedby={signup ? 'password-hint' : undefined}
              className="field pr-16"
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              aria-pressed={showPassword}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-xs text-soft hover:bg-ink/5 hover:text-ink"
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>
          {signup && (
            <p id="password-hint" className="mt-1.5 text-xs text-faint">
              Use at least 8 characters.
            </p>
          )}
        </div>

        {error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        {info && (
          <p role="status" className="rounded-lg border border-line bg-raised px-3 py-2 text-sm">
            {info}
          </p>
        )}

        <button type="submit" disabled={busy} className="btn btn-primary w-full py-2.5">
          {busy ? (signup ? 'Creating account…' : 'Logging in…') : signup ? 'Create account' : 'Log in'}
        </button>
      </form>

      <p className="mt-6 text-sm text-soft">
        {signup ? 'Already have an account?' : 'New here?'}{' '}
        <button type="button" onClick={switchMode} className="font-medium text-ink underline underline-offset-4">
          {signup ? 'Log in' : 'Create an account'}
        </button>
      </p>
    </main>
  )
}