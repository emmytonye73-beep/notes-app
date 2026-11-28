import { useEffect, useRef, useState } from 'react'
import { mediumDate } from '../lib/format'

const TITLE_MAX = 200
const BODY_MAX = 20000

export default function NoteModal({ note, onSave, onClose }) {
  const [title, setTitle] = useState(note?.title ?? '')
  const [body, setBody] = useState(note?.body ?? '')
  const [busy, setBusy] = useState(false)
  const panelRef = useRef(null)
  const titleRef = useRef(null)
  const bodyRef = useRef(null)

  const dirty = title !== (note?.title ?? '') || body !== (note?.body ?? '')
  const empty = !title.trim() && !body.trim()

  useEffect(() => {
    document.body.classList.add('overflow-hidden')
    ;(note ? bodyRef : titleRef).current?.focus()
    return () => document.body.classList.remove('overflow-hidden')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function requestClose() {
    if (busy) return
    if (dirty && !window.confirm('Discard your changes?')) return
    onClose()
  }

  async function submit(e) {
    e?.preventDefault()
    if (busy || empty) return
    setBusy(true)
    const ok = await onSave({ id: note?.id, title: title.trim(), body })
    if (!ok) setBusy(false) // on success the modal unmounts
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      requestClose()
    } else if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      e.preventDefault()
      submit()
    } else if (e.key === 'Tab') {
      // keep focus inside the dialog
      const items = panelRef.current.querySelectorAll('input, textarea, button:not([disabled])')
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  const nearLimit = body.length > BODY_MAX * 0.9

  return (
    <div
      className="fixed inset-0 z-40 flex items-end justify-center animate-fade-in sm:items-center sm:p-6"
      onKeyDown={onKeyDown}
    >
      <div className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" onClick={requestClose} aria-hidden="true" />

      <form
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={note ? 'Edit note' : 'New note'}
        onSubmit={submit}
        className="relative flex h-full w-full animate-sheet-in flex-col bg-raised sm:h-auto sm:max-h-[85vh] sm:max-w-2xl sm:rounded-2xl sm:border sm:border-line sm:shadow-2xl"
      >
        <div className="flex flex-1 flex-col gap-3 overflow-y-auto px-5 py-5 sm:px-7 sm:pt-7">
          <input
            ref={titleRef}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={TITLE_MAX}
            placeholder="Title"
            aria-label="Title"
            className="w-full bg-transparent font-display text-2xl font-semibold placeholder:text-faint focus-visible:outline-none"
          />
          <textarea
            ref={bodyRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={BODY_MAX}
            placeholder="Start writing…"
            aria-label="Note"
            className="min-h-[14rem] w-full flex-1 resize-none bg-transparent leading-relaxed placeholder:text-faint focus-visible:outline-none"
          />
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 sm:px-7">
          <p className={`min-w-0 truncate text-xs ${nearLimit ? 'text-danger' : 'text-faint'}`}>
            {nearLimit
              ? `${body.length.toLocaleString()} / ${BODY_MAX.toLocaleString()} characters`
              : note
              ? `Created ${mediumDate(note.created_at)}`
              : ''}
          </p>
          <div className="flex shrink-0 gap-2">
            <button type="button" onClick={requestClose} className="btn btn-ghost">
              Cancel
            </button>
            <button type="submit" disabled={busy || empty} title="Ctrl+Enter" className="btn btn-primary">
              {busy ? 'Saving…' : 'Save note'}
            </button>
          </div>
        </div>
      </form>
    </div>
  )
}