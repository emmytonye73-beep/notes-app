import { useAuth } from './lib/AuthContext.jsx'
import { isConfigured } from './lib/supabase'
import AuthForm from './components/AuthForm.jsx'
import Notes from './components/Notes.jsx'

export default function App() {
  const { user, loading } = useAuth()

  if (!isConfigured) {
    return (
      <div className="mx-auto max-w-md p-6 mt-16 rounded-lg border border-amber-300 bg-amber-50 text-amber-900">
        <h1 className="font-semibold mb-1">Supabase isn't configured</h1>
        <p className="text-sm">
          Copy <code>.env.example</code> to <code>.env</code>, fill in
          <code> VITE_SUPABASE_URL</code> and <code>VITE_SUPABASE_ANON_KEY</code>,
          then restart the dev server.
        </p>
      </div>
    )
  }

  if (loading) {
    return <p className="p-6 text-center text-slate-500">Loading…</p>
  }

  return user ? <Notes /> : <AuthForm />
}
