import { useState } from 'react'
import Highlight from './Highlight.jsx'
import { formatDate, fullDate } from '../lib/format'

// When searching, show the text around the first match so the highlight is visible.
function preview(body, query) {
  const q = query.trim().toLowerCase()
  if (!q) return body
  const at = body.toLowerCase().indexOf(q)
  if (at < 90) return body
  return '…' + body.slice(Math.max(0, at - 40)).trimStart()
}

export default function NoteRow({ note, query, onOpen, onDelete, onCopyId }) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  async function confirmDelete() {
    setBusy(true)
    const ok = await onDelete(note.id)
    if (!ok) {
      setBusy(false)
      setConfirming(false)
    }
  }

  return (
    <li className="group border-b border-line last:border-b-0">
      <div className="-mx-3 flex flex-col gap-1 rounded-xl px-3 py-4 transition-colors focus-within:bg-raised hover:bg-raised sm:flex-row sm:items-start sm:gap-4">
        <button type="button" onClick={() => onOpen(note)} className="min-w-0 flex-1 rounded-md text-left">
          <h2
            className={`truncate font-display text-lg font-semibold leading-snug ${
              note.title ? '' : 'text-faint'
            }`}
          >
            {note.title ? <Highlight text={note.title} query={query} /> : 'Untitled'}
          </h2>
          {note.body && (
            <p className="mt-1 line-clamp-2 break-words text-[15px] leading-relaxed text-soft">
              <Highlight text={preview(note.body, query)} query={query} />
            </p>
          )}
        </button>

        <div className="flex shrink-0 items-center justify-between sm:flex-col sm:items-end sm:justify-start sm:gap-1.5">
          <time
            dateTime={note.created_at}
            title={fullDate(note.created_at)}
            className="text-xs tabular-nums text-faint"
          >
            {formatDate(note.created_at)}
          </time>

          {confirming ? (
            <div className="flex items-center gap-1 text-xs">
              <button
                type="button"
                onClick={confirmDelete}
                disabled={busy}
                className="rounded-md bg-danger px-2 py-1.5 font-medium text-paper disabled:opacity-60"
              >
                {busy ? 'Deleting…' : 'Yes, delete'}
              </button>
              <button
                type="button"
                onClick={() => setConfirming(false)}
                disabled={busy}
                className="rounded-md px-2 py-1.5 text-soft hover:bg-ink/5"
              >
                Keep
              </button>
            </div>
          ) : (
            <div className="flex gap-1 text-xs sm:opacity-0 sm:transition-opacity sm:focus-within:opacity-100 sm:group-hover:opacity-100">
              <button
                type="button"
                onClick={() => onCopyId(note.id)}
                className="rounded-md px-2 py-1.5 text-soft hover:bg-ink/5 hover:text-ink"
              >
                Copy ID
              </button>
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="rounded-md px-2 py-1.5 text-danger hover:bg-danger/10"
              >
                Delete
              </button>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}