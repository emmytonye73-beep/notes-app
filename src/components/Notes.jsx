import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext.jsx'
import { friendlyError } from '../lib/errors'
import { useToast } from './Toast.jsx'
import NoteRow from './NoteRow.jsx'
import NoteModal from './NoteModal.jsx'
import ThemeToggle from './ThemeToggle.jsx'

const COLUMNS = 'id, title, body, created_at'

export default function Notes() {
  const { user } = useAuth()
  const toast = useToast()
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null) // null | 'new' | note
  const searchRef = useRef(null)

  const load = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    // RLS guarantees only the current user's rows come back.
    const { data, error } = await supabase
      .from('notes')
      .select(COLUMNS)
      .order('created_at', { ascending: false })
    if (error) setLoadError(friendlyError(error))
    else setNotes(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // "/" focuses search, "n" starts a new note (when not typing).
  useEffect(() => {
    function onKey(e) {
      const t = e.target
      const typing =
        t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))
      if (typing || editing || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === '/') {
        e.preventDefault()
        searchRef.current?.focus()
      } else if (e.key === 'n') {
        e.preventDefault()
        setEditing('new')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [editing])

  async function save({ id, title, body }) {
    // user_id, id and created_at are set by the database, never by the client.
    const req = id
      ? supabase.from('notes').update({ title, body }).eq('id', id)
      : supabase.from('notes').insert({ title, body })
    const { data, error } = await req.select(COLUMNS).single()
    if (error) {
      toast(friendlyError(error), 'error')
      return false
    }
    setNotes((prev) => (id ? prev.map((n) => (n.id === id ? data : n)) : [data, ...prev]))
    setEditing(null)
    toast('Note saved')
    return true
  }

  async function remove(id) {
    const { error } = await supabase.from('notes').delete().eq('id', id)
    if (error) {
      toast(friendlyError(error), 'error')
      return false
    }
    setNotes((prev) => prev.filter((n) => n.id !== id))
    toast('Note deleted')
    return true
  }

  async function copyId(id) {
    try {
      await navigator.clipboard.writeText(id)
      toast('ID copied')
    } catch {
      toast("Couldn't copy the ID. Copy it from the Supabase table instead.", 'error')
    }
  }

  const q = query.trim().toLowerCase()
  const visible = useMemo(
    () =>
      q ? notes.filter((n) => n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q)) : notes,
    [notes, q]
  )

  const countText = loading
    ? ''
    : q
    ? `${visible.length} of ${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`
    : `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center justify-between px-4 sm:px-6">
          <span className="rounded-sm bg-hl px-1.5 font-display text-lg font-semibold text-[#14171F]">Notes</span>
          <div className="flex items-center gap-1">
            <span className="hidden max-w-[14rem] truncate text-sm text-faint sm:block">{user.email}</span>
            <ThemeToggle />
            <button type="button" onClick={() => supabase.auth.signOut()} className="btn btn-ghost">
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pb-24 pt-6 sm:px-6">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <svg
              aria-hidden="true"
              viewBox="0 0 20 20"
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-faint"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <circle cx="9" cy="9" r="5.5" />
              <path d="M13.5 13.5 17 17" />
            </svg>
            <input
              ref={searchRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setQuery('')
                  e.currentTarget.blur()
                }
              }}
              placeholder="Search notes"
              aria-label="Search notes"
              className="field pl-9 pr-9 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('')
                  searchRef.current?.focus()
                }}
                aria-label="Clear search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-faint hover:bg-ink/5 hover:text-ink"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            )}
          </div>
          <button type="button" onClick={() => setEditing('new')} className="btn btn-primary shrink-0">
            <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="M10 4v12M4 10h12" />
            </svg>
            New note
          </button>
        </div>

        <p className="mt-5 min-h-[1.25rem] text-sm text-faint" aria-live="polite">
          {countText}
        </p>

        {loadError ? (
          <div role="alert" className="mt-4 rounded-xl border border-line bg-raised p-5">
            <p className="text-danger">{loadError}</p>
            <button type="button" onClick={load} className="btn btn-outline mt-3">
              Try again
            </button>
          </div>
        ) : loading ? (
          <ul aria-hidden="true" className="mt-2 animate-pulse">
            {[0, 1, 2, 3].map((i) => (
              <li key={i} className="border-b border-line py-4 last:border-b-0">
                <div className="h-5 w-2/5 rounded bg-ink/10" />
                <div className="mt-2.5 h-4 w-4/5 rounded bg-ink/5" />
              </li>
            ))}
          </ul>
        ) : notes.length === 0 ? (
          <div className="mt-16 flex flex-col items-center text-center">
            <svg aria-hidden="true" viewBox="0 0 48 48" className="h-12 w-12 text-faint" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <rect x="10" y="6" width="28" height="36" rx="3" />
              <path d="M17 16h14M17 23h14M17 30h8" />
            </svg>
            <h2 className="mt-4 font-display text-xl font-semibold">No notes yet</h2>
            <p className="mt-1 max-w-xs text-sm text-soft">Write your first note. Only you can see what you save here.</p>
            <button type="button" onClick={() => setEditing('new')} className="btn btn-primary mt-5">
              Write a note
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="mt-16 text-center">
            <h2 className="font-display text-xl font-semibold">No matches</h2>
            <p className="mt-1 text-sm text-soft">Nothing in your notes matches “{query.trim()}”.</p>
            <button type="button" onClick={() => setQuery('')} className="btn btn-outline mt-5">
              Clear search
            </button>
          </div>
        ) : (
          <ul className="mt-1">
            {visible.map((n) => (
              <NoteRow
                key={n.id}
                note={n}
                query={query}
                onOpen={setEditing}
                onDelete={remove}
                onCopyId={copyId}
              />
            ))}
          </ul>
        )}
      </main>

      {editing && (
        <NoteModal
          key={editing === 'new' ? 'new' : editing.id}
          note={editing === 'new' ? null : editing}
          onSave={save}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  )
}