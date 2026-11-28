// Wraps search matches in a highlighter-style <mark>.
export default function Highlight({ text, query }) {
  const q = query.trim()
  if (!q) return text
  const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi')
  return text.split(re).map((part, i) =>
    i % 2 === 1 ? (
      <mark key={i} className="rounded-sm bg-hl px-0.5 text-[#14171F]">
        {part}
      </mark>
    ) : (
      part
    )
  )
}