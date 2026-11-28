import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext.jsx'
import NoteForm from './NoteForm.jsx'

const fmt = (iso) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export default function Notes() {
  const { user } = useAuth()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editing, setEditing] = useState(null) // note object, 'new', or null

  const load = useCallback(async () => {
    // RLS guarantees only the current user's rows are returned.
    const { data, error } = await supabase
      .from('notes')
      .select('id, title, body, created_at')
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setNotes(data)
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  async function save({ id, title, body }) {
    setError('')
    const { error } = id
      ? await supabase.from('notes').update({ title, body }).eq('id', id)
      : await supabase.from('notes').insert({ title, body }) // user_id defaults to auth.uid()
    if (error) { setError(error.message); return false }
    setEditing(null)
    await load()
    return true
  }

  async function remove(id) {
    if (!window.confirm('Delete this note?')) return
    setError('')
    const { error } = await supabase.from('notes').delete().eq('id', id)
    if (error) setError(error.message)
    else setNotes((n) => n.filter((x) => x.id !== id))
  }

  return (
    <div className="mx-auto max-w-2xl p-4 sm:p-6">
      <header className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-semibold">My notes</h1>
          <p className="text-sm text-slate-500">{user.email}</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setEditing('new')}
            className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            New note
          </button>
          <button
            onClick={() => supabase.auth.signOut()}
            className="rounded-md border border-slate-300 px-3 py-2 text-sm hover:bg-slate-100"
          >
            Log out
          </button>
        </div>
      </header>

      {error && <p className="mb-4 text-sm text-red-600" role="alert">{error}</p>}

      {editing && (
        <NoteForm
          note={editing === 'new' ? null : editing}
          onSave={save}
          onCancel={() => setEditing(null)}
        />
      )}

      {loading ? (
        <p className="text-slate-500">Loading…</p>
      ) : notes.length === 0 ? (
        <p className="text-slate-500">No notes yet. Create your first one.</p>
      ) : (
        <ul className="space-y-3">
          {notes.map((n) => (
            <li key={n.id} className="rounded-lg border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <h2 className="font-medium break-words">{n.title || 'Untitled'}</h2>
                <div className="flex shrink-0 gap-3 text-sm">
                  <button onClick={() => setEditing(n)} className="text-indigo-600 hover:underline">Edit</button>
                  <button onClick={() => remove(n.id)} className="text-red-600 hover:underline">Delete</button>
                </div>
              </div>
              {n.body && <p className="mt-2 whitespace-pre-wrap break-words text-slate-700">{n.body}</p>}
              <p className="mt-3 text-xs text-slate-400">Created {fmt(n.created_at)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
