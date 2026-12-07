import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { ProfileSectionKey } from '../../lib/profile'

interface Props {
  title: string
  /** When set, shows an "Edit" link to that builder section (own profile) */
  editSection?: ProfileSectionKey
  children: ReactNode
  className?: string
}

export default function DetailCard({ title, editSection, children, className = '' }: Props) {
  return (
    <section className={`rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6 ${className}`} aria-label={title}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">{title}</h2>
        {editSection && (
          <Link
            to={`/profile/edit?section=${editSection}`}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-sm font-medium text-brand-700 hover:bg-brand-50"
            aria-label={`Edit ${title.toLowerCase()}`}
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
              <path d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Z" />
            </svg>
            Edit
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}

export interface DetailRow {
  label: string
  value: string | null | undefined
}

/** Two-column definition list. Empty values are hidden, or shown as "Not added" when `showEmpty`. */
export function DetailList({ rows, showEmpty }: { rows: DetailRow[]; showEmpty?: boolean }) {
  const visible = rows.filter((r) => showEmpty || (r.value && r.value !== '—'))
  if (!visible.length) return <p className="text-sm text-slate-500">Not shared yet.</p>
  return (
    <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {visible.map((r) => (
        <div key={r.label} className="min-w-0">
          <dt className="text-xs font-medium tracking-wide text-slate-500 uppercase">{r.label}</dt>
          <dd className={`mt-0.5 text-sm break-words ${r.value && r.value !== '—' ? 'text-slate-900' : 'text-slate-400 italic'}`}>
            {r.value && r.value !== '—' ? r.value : 'Not added'}
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function Chips({ items, tone = 'slate' }: { items: string[]; tone?: 'slate' | 'brand' }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((h) => (
        <li
          key={h}
          className={`rounded-full px-3 py-1 text-sm font-medium ring-1 ${tone === 'brand' ? 'bg-brand-50 text-brand-800 ring-brand-200' : 'bg-slate-50 text-slate-700 ring-slate-200'}`}
        >
          {h}
        </li>
      ))}
    </ul>
  )
}
