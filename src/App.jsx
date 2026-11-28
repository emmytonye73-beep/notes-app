import { useAuth } from './lib/AuthContext.jsx'
import { isConfigured } from './lib/supabase'
import AuthForm from './components/AuthForm.jsx'
import Notes from './components/Notes.jsx'

export default function App() {
  const { user, loading } = useAuth()

  if (!isConfigured) {
    return (
      <main className="mx-auto mt-24 max-w-md rounded-xl border border-line bg-raised p-6">
        <h1 className="font-display text-xl font-semibold">Supabase isn't set up yet</h1>
        <p className="mt-2 text-sm leading-relaxed text-soft">
          Copy <code className="rounded bg-ink/5 px-1">.env.example</code> to{' '}
          <code className="rounded bg-ink/5 px-1">.env</code>, fill in{' '}
          <code className="rounded bg-ink/5 px-1">VITE_SUPABASE_URL</code> and{' '}
          <code className="rounded bg-ink/5 px-1">VITE_SUPABASE_ANON_KEY</code>, then restart the dev
          server. On Vercel, add both under Settings → Environment Variables and redeploy.
        </p>
      </main>
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center" role="status" aria-label="Loading">
        <div className="h-1.5 w-24 animate-pulse rounded-full bg-hl" />
      </div>
    )
  }

  return user ? <Notes /> : <AuthForm />
}