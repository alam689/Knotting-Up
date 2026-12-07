import { useState, type ReactNode } from 'react'
import ProfileCard from '../ProfileCard'
import type { Profile } from '../../types'

interface Props {
  profiles: Profile[]
  /** Shown when the list is empty */
  empty?: ReactNode
  pageSize?: number
  /** Show the "skip" (not for me) button on each card */
  skippable?: boolean
}

/**
 * Responsive grid of ProfileCards with "Load more" pagination.
 * Give it a `key` that changes when the underlying query changes to reset paging.
 */
export default function ProfileGrid({ profiles, empty, pageSize = 12, skippable }: Props) {
  const [shown, setShown] = useState(pageSize)
  if (!profiles.length) return <>{empty ?? null}</>
  const visible = profiles.slice(0, shown)
  const remaining = profiles.length - visible.length
  return (
    <div>
      <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {visible.map((p) => (
          <li key={p.id} className="flex">
            <div className="w-full">
              <ProfileCard profile={p} skippable={skippable} />
            </div>
          </li>
        ))}
      </ul>
      {remaining > 0 && (
        <div className="mt-6 flex flex-col items-center gap-1">
          <button
            type="button"
            onClick={() => setShown((n) => n + pageSize)}
            className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-100 focus-visible:outline-none"
          >
            Load more
          </button>
          <span className="text-xs text-slate-500">
            Showing {visible.length} of {profiles.length}
          </span>
        </div>
      )}
    </div>
  )
}
