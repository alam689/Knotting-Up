import { useRef, useState, type FormEvent, type KeyboardEvent } from 'react'

const MAX = 2000

/** Chat input: grows with content, Enter sends, Shift+Enter adds a newline. */
export default function Composer({ onSend, placeholder }: { onSend: (text: string) => boolean; placeholder?: string }) {
  const [text, setText] = useState('')
  const ref = useRef<HTMLTextAreaElement>(null)
  const empty = !text.trim()

  const resize = () => {
    const el = ref.current
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }

  const submit = (e?: FormEvent) => {
    e?.preventDefault()
    if (empty) return
    if (onSend(text)) {
      setText('')
      requestAnimationFrame(() => {
        if (ref.current) ref.current.style.height = 'auto'
        ref.current?.focus()
      })
    }
  }

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      submit()
    }
  }

  const nearLimit = text.length > MAX - 200

  return (
    <form onSubmit={submit} className="border-t border-slate-200 bg-white p-3">
      <div className="flex items-end gap-2">
        <label htmlFor="chat-input" className="sr-only">
          Type a message
        </label>
        <textarea
          id="chat-input"
          ref={ref}
          rows={1}
          value={text}
          maxLength={MAX}
          onChange={(e) => {
            setText(e.target.value)
            resize()
          }}
          onKeyDown={onKeyDown}
          placeholder={placeholder ?? 'Type a message…'}
          className="max-h-40 min-h-[42px] flex-1 resize-none rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none"
        />
        <button
          type="submit"
          disabled={empty}
          aria-label="Send message"
          className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-xl bg-brand-600 text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-brand-300"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3.478 2.404a.75.75 0 0 0-.926.941l2.432 7.905H13.5a.75.75 0 0 1 0 1.5H4.984l-2.432 7.905a.75.75 0 0 0 .926.94 60.519 60.519 0 0 0 18.445-8.986.75.75 0 0 0 0-1.218A60.517 60.517 0 0 0 3.478 2.404Z" />
          </svg>
        </button>
      </div>
      <div className="mt-1 flex justify-between px-1 text-[11px] text-slate-400">
        <span className="hidden sm:inline">Enter to send · Shift+Enter for a new line</span>
        {nearLimit && (
          <span className={text.length >= MAX ? 'text-red-600' : ''} aria-live="polite">
            {text.length}/{MAX}
          </span>
        )}
      </div>
    </form>
  )
}
