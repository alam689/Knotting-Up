import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

type Tone = 'success' | 'error' | 'info'
export interface ToastAction {
  label: string
  onClick: () => void
}

interface Toast {
  id: number
  text: string
  tone: Tone
  action?: ToastAction
}

interface ToastApi {
  success: (text: string, action?: ToastAction) => void
  error: (text: string, action?: ToastAction) => void
  info: (text: string, action?: ToastAction) => void
}

const ToastContext = createContext<ToastApi | null>(null)

const toneCls: Record<Tone, string> = {
  success: 'bg-slate-900 text-white',
  error: 'bg-red-600 text-white',
  info: 'bg-white text-slate-900 ring-1 ring-slate-200',
}

let nextId = 1

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const push = useCallback((text: string, tone: Tone, action?: ToastAction) => {
    const id = nextId++
    setToasts((t) => [...t.slice(-2), { id, text, tone, action }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), action ? 6000 : 3500)
  }, [])

  const api = useMemo<ToastApi>(
    () => ({ success: (t, a) => push(t, 'success', a), error: (t, a) => push(t, 'error', a), info: (t, a) => push(t, 'info', a) }),
    [push],
  )

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-20 z-[200] flex flex-col items-center gap-2 px-4 md:bottom-6">
        {toasts.map((t) => (
          <div key={t.id} role={t.tone === 'error' ? 'alert' : 'status'} className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-lg px-4 py-2.5 text-sm font-medium shadow-lg ${toneCls[t.tone]}`}>
            <span>{t.text}</span>
            {t.action && (
              <button
                type="button"
                onClick={() => {
                  t.action!.onClick()
                  setToasts((all) => all.filter((x) => x.id !== t.id))
                }}
                className="shrink-0 rounded px-1.5 py-0.5 font-semibold underline underline-offset-2 hover:opacity-80"
              >
                {t.action.label}
              </button>
            )}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
