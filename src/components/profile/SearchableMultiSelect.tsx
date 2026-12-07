import { useId, useMemo, useState } from 'react'
import type { ChipOption } from './ChipMultiSelect'

interface Props {
  label: string
  options: ChipOption[]
  value: string[]
  onChange: (next: string[]) => void
  placeholder?: string
  /** Text shown when nothing is selected */
  anyLabel?: string
  hint?: string
}

/** Search box + checklist for long option lists (e.g. ~245 countries). Selected items appear as removable chips. */
export default function SearchableMultiSelect({ label, options, value, onChange, placeholder = 'Search…', anyLabel = 'Any', hint }: Props) {
  const id = useId()
  const [query, setQuery] = useState('')
  const byValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options])
  const results = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? options.filter((o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase() === q) : options
  }, [options, query])

  const toggle = (v: string) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v])

  return (
    <fieldset>
      <legend className="mb-1.5 block text-sm font-medium text-slate-700">{label}</legend>
      <div className="mb-2 flex flex-wrap items-center gap-2" aria-live="polite">
        {value.length === 0 ? (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm font-medium text-slate-600">{anyLabel}</span>
        ) : (
          <>
            {value.map((v) => (
              <span key={v} className="inline-flex items-center gap-1 rounded-full bg-brand-50 py-1 pr-1 pl-3 text-sm font-medium text-brand-800 ring-1 ring-brand-200">
                {byValue.get(v)?.label ?? v}
                <button
                  type="button"
                  onClick={() => toggle(v)}
                  className="rounded-full p-0.5 text-brand-600 hover:bg-brand-100 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none"
                  aria-label={`Remove ${byValue.get(v)?.label ?? v}`}
                >
                  <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
                    <path d="M6 18 18 6M6 6l12 12" />
                  </svg>
                </button>
              </span>
            ))}
            <button type="button" onClick={() => onChange([])} className="text-xs font-medium text-slate-500 underline hover:text-slate-700">
              Clear all
            </button>
          </>
        )}
      </div>
      <div className="rounded-lg border border-slate-300">
        <div className="border-b border-slate-100 p-2">
          <input
            type="search"
            aria-label={`Search ${label.toLowerCase()}`}
            aria-controls={`${id}-list`}
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
          />
        </div>
        <ul id={`${id}-list`} className="max-h-56 overflow-y-auto py-1">
          {results.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">No matches</li>}
          {results.map((o) => {
            const checked = value.includes(o.value)
            return (
              <li key={o.value}>
                <label className={`flex cursor-pointer items-center gap-3 px-3 py-1.5 text-sm hover:bg-slate-50 ${checked ? 'font-medium text-brand-800' : 'text-slate-700'}`}>
                  <input type="checkbox" checked={checked} onChange={() => toggle(o.value)} className="h-4 w-4 rounded border-slate-300 accent-brand-600" />
                  {o.label}
                </label>
              </li>
            )
          })}
        </ul>
      </div>
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </fieldset>
  )
}
