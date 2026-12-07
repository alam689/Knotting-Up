import { useId } from 'react'

export interface ChipOption {
  value: string
  label: string
}

interface Props {
  label: string
  options: readonly (string | ChipOption)[]
  value: string[]
  onChange: (next: string[]) => void
  /** When set, shows an "Any" chip that is active while nothing is selected and clears the selection. */
  anyLabel?: string
  hint?: string
  error?: string | null
  /** Optional cap on the number of selections */
  max?: number
}

const toOption = (o: string | ChipOption): ChipOption => (typeof o === 'string' ? { value: o, label: o } : o)

const chipCls = (on: boolean) =>
  `inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium ring-1 transition focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none ${
    on ? 'bg-brand-600 text-white ring-brand-600 hover:bg-brand-700' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'
  }`

/** Toggle-chip multi-select. Each chip is a button with aria-pressed. */
export default function ChipMultiSelect({ label, options, value, onChange, anyLabel, hint, error, max }: Props) {
  const id = useId()
  const opts = options.map(toOption)
  const toggle = (v: string) => {
    if (value.includes(v)) onChange(value.filter((x) => x !== v))
    else if (!max || value.length < max) onChange([...value, v])
  }

  return (
    <fieldset aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}>
      <legend className="mb-1.5 block text-sm font-medium text-slate-700">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {anyLabel && (
          <button type="button" aria-pressed={value.length === 0} onClick={() => onChange([])} className={chipCls(value.length === 0)}>
            {anyLabel}
          </button>
        )}
        {opts.map((o) => {
          const on = value.includes(o.value)
          return (
            <button key={o.value} type="button" aria-pressed={on} onClick={() => toggle(o.value)} className={chipCls(on)}>
              {on && (
                <svg className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
                </svg>
              )}
              {o.label}
            </button>
          )
        })}
      </div>
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="mt-1 text-xs text-slate-500">
          {hint}
        </p>
      ) : null}
    </fieldset>
  )
}
