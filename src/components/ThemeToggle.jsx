import { useState } from 'react'
import { applyTheme, getStoredTheme } from '../lib/theme'

const ORDER = ['system', 'light', 'dark']
const LABEL = { system: 'System', light: 'Light', dark: 'Dark' }

const icons = {
  system: (
    <>
      <rect x="3" y="4" width="14" height="10" rx="2" />
      <path d="M7 17h6M10 14v3" />
    </>
  ),
  light: (
    <>
      <circle cx="10" cy="10" r="3.2" />
      <path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" />
    </>
  ),
  dark: <path d="M16.5 11.5A6.5 6.5 0 0 1 8.5 3.5a6.5 6.5 0 1 0 8 8Z" />,
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState(getStoredTheme)
  const next = ORDER[(ORDER.indexOf(theme) + 1) % ORDER.length]

  function cycle() {
    applyTheme(next)
    setTheme(next)
  }

  return (
    <button
      type="button"
      onClick={cycle}
      aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[next]}.`}
      title={`Theme: ${LABEL[theme]}`}
      className="btn btn-ghost px-2.5"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 20 20"
        className="h-[18px] w-[18px]"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {icons[theme]}
      </svg>
    </button>
  )
}