import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { COUNTRIES, findCountry, type CountryCode } from '../lib/phone'
import { inputClass } from './inputClass'

interface Props {
  value: CountryCode
  onChange: (iso: CountryCode) => void
  invalid?: boolean
}

/** Searchable country-code picker (search by name, ISO code or dial code). */
export default function CountrySelect({ value, onChange, invalid }: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const selected = findCountry(value)

  const results = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, '')
    if (!q) return COUNTRIES
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.iso.toLowerCase() === q || c.dialCode.slice(1).startsWith(q),
    )
  }, [query])

  // Close on outside click
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  // Keep the active option visible
  useEffect(() => {
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [active, open])

  const openList = () => {
    setQuery('')
    setActive(Math.max(0, COUNTRIES.findIndex((c) => c.iso === value)))
    setOpen(true)
  }

  const choose = (iso: CountryCode) => {
    onChange(iso)
    setOpen(false)
    buttonRef.current?.focus()
  }

  const onSearchKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActive((i) => Math.min(i + 1, results.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((i) => Math.max(i - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (results[active]) choose(results[active].iso)
    } else if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
      buttonRef.current?.focus()
    }
  }

  return (
    <div ref={rootRef} className="relative shrink-0">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country code: ${selected?.name ?? value} ${selected?.dialCode ?? ''}`}
        onClick={() => (open ? setOpen(false) : openList())}
        className={`${inputClass(invalid)} flex h-full w-28 items-center justify-between gap-1`}
      >
        <span className="truncate">
          <span className="text-slate-500">{value}</span> {selected?.dialCode}
        </span>
        <svg className="h-4 w-4 shrink-0 text-slate-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M5.2 7.2a.75.75 0 0 1 1.06 0L10 10.94l3.74-3.74a.75.75 0 1 1 1.06 1.06l-4.27 4.27a.75.75 0 0 1-1.06 0L5.2 8.26a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
        </svg>
      </button>

      {open && (
        <div className="absolute top-full left-0 z-50 mt-1 w-72 max-w-[calc(100vw-2rem)] rounded-lg border border-slate-200 bg-white shadow-lg">
          <div className="border-b border-slate-100 p-2">
            <input
              autoFocus
              type="text"
              role="combobox"
              aria-controls={listId}
              aria-expanded="true"
              aria-activedescendant={results[active] ? `${listId}-${results[active].iso}` : undefined}
              aria-label="Search country"
              placeholder="Search country or code"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setActive(0)
              }}
              onKeyDown={onSearchKey}
              className="w-full rounded-md border border-slate-200 px-3 py-2 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-100 focus:outline-none"
            />
          </div>
          <ul ref={listRef} id={listId} role="listbox" aria-label="Countries" className="max-h-64 overflow-y-auto py-1">
            {results.length === 0 && <li className="px-3 py-2 text-sm text-slate-500">No matching country</li>}
            {results.map((c, i) => (
              <li
                key={c.iso}
                id={`${listId}-${c.iso}`}
                role="option"
                aria-selected={c.iso === value}
                onMouseEnter={() => setActive(i)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => choose(c.iso)}
                className={`flex cursor-pointer items-center justify-between gap-3 px-3 py-2 text-sm ${
                  i === active ? 'bg-brand-50 text-brand-800' : 'text-slate-700'
                } ${c.iso === value ? 'font-semibold' : ''}`}
              >
                <span className="truncate">{c.name}</span>
                <span className="shrink-0 text-slate-500">{c.dialCode}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
