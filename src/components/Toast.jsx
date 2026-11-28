import { createContext, useCallback, useContext, useRef, useState } from 'react'

const ToastContext = createContext(() => {})
export const useToast = () => useContext(ToastContext)

export function ToastProvider({ children }) {
  const [items, setItems] = useState([])
  const counter = useRef(0)

  const toast = useCallback((message, type = 'info') => {
    const key = ++counter.current
    setItems((list) => [...list.slice(-2), { key, message, type }])
    setTimeout(
      () => setItems((list) => list.filter((t) => t.key !== key)),
      type === 'error' ? 5000 : 2800
    )
  }, [])

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4"
      >
        {items.map((t) => (
          <div
            key={t.key}
            className={`pointer-events-auto animate-toast-in rounded-lg px-4 py-2.5 text-sm shadow-lg ${
              t.type === 'error' ? 'bg-danger text-paper' : 'bg-ink text-paper'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}