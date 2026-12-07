import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from 'react'

interface Props {
  length: number
  value: string
  onChange: (value: string) => void
  onComplete?: (value: string) => void
  invalid?: boolean
  disabled?: boolean
  autoFocus?: boolean
}

/** Segmented one-time-code input with paste, auto-advance and backspace handling. */
export default function OtpInput({ length, value, onChange, onComplete, invalid, disabled, autoFocus }: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([])
  // The newest value, updated before the parent re-renders, so moving focus right
  // after typing isn't undone by the focus guard reading the previous value.
  const latest = useRef(value)
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  useEffect(() => {
    latest.current = value
  }, [value])

  const focus = (i: number) => refs.current[Math.max(0, Math.min(length - 1, i))]?.focus()

  const update = (next: string) => {
    latest.current = next
    onChange(next)
  }

  const commit = (next: string) => {
    update(next)
    if (next.length === length && !next.includes(' ')) onComplete?.(next)
  }

  const setAt = (i: number, d: string) => {
    const arr = digits.slice()
    arr[i] = d
    // keep value contiguous: trim trailing blanks only
    commit(arr.join('').slice(0, length))
  }

  const handleInput = (i: number, raw: string) => {
    const clean = raw.replace(/\D/g, '')
    if (!clean) return
    if (clean.length > 1) {
      // Typed/auto-filled several digits at once (e.g. SMS autofill)
      const next = (digits.slice(0, i).join('') + clean).slice(0, length)
      commit(next)
      focus(next.length)
      return
    }
    setAt(i, clean)
    focus(i + 1)
  }

  const handleKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      e.preventDefault()
      if (digits[i]) {
        update(digits.slice(0, i).join(''))
      } else if (i > 0) {
        update(digits.slice(0, i - 1).join(''))
        focus(i - 1)
      }
    } else if (e.key === 'ArrowLeft') {
      focus(i - 1)
    } else if (e.key === 'ArrowRight') {
      focus(i + 1)
    }
  }

  const handlePaste = (e: ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    commit(pasted)
    focus(pasted.length)
  }

  return (
    <div className="flex justify-between gap-2 sm:gap-3" role="group" aria-label="One-time password">
      {digits.map((d, i) => (
        <input
          key={i}
          ref={(el) => {
            refs.current[i] = el
          }}
          type="text"
          inputMode="numeric"
          autoComplete={i === 0 ? 'one-time-code' : 'off'}
          aria-label={`Digit ${i + 1}`}
          autoFocus={autoFocus && i === 0}
          disabled={disabled}
          value={d}
          // Prevent jumping ahead of the first empty box
          onFocus={(e) => {
            if (i > latest.current.length) focus(latest.current.length)
            else e.target.select()
          }}
          onChange={(e) => handleInput(i, e.target.value)}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          className={`h-12 w-11 rounded-lg border text-center text-xl font-semibold text-slate-900 transition focus:outline-none focus:ring-4 disabled:bg-slate-100 sm:h-14 sm:w-12 ${
            invalid
              ? 'border-red-400 focus:border-red-500 focus:ring-red-100'
              : 'border-slate-300 focus:border-brand-500 focus:ring-brand-100'
          }`}
        />
      ))}
    </div>
  )
}
