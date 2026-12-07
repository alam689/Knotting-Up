import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { displayName, formatTime, timeAgo } from '../../lib/format'
import type { Message, Profile } from '../../types'
import Avatar from '../ui/Avatar'

export interface ConversationItem {
  profile: Profile
  last?: Message
  unread: number
  online: boolean
  showPhoto: boolean
}

function shortTime(iso: string) {
  const d = new Date(iso)
  return d.toDateString() === new Date().toDateString() ? formatTime(iso) : timeAgo(iso)
}

/** Left pane of the inbox: connections with their latest message. */
export default function ConversationList({ items, meId, activeId }: { items: ConversationItem[]; meId: string; activeId?: string }) {
  const [query, setQuery] = useState('')
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return q ? items.filter((i) => i.profile.fullName.toLowerCase().includes(q)) : items
  }, [items, query])

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="border-b border-slate-100 p-3">
        <label htmlFor="conv-search" className="sr-only">
          Search conversations
        </label>
        <div className="relative">
          <svg className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" d="m21 21-5.2-5.2m0 0A7.5 7.5 0 1 0 5.2 5.2a7.5 7.5 0 0 0 10.6 10.6Z" />
          </svg>
          <input
            id="conv-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm placeholder:text-slate-400 focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none"
          />
        </div>
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto" aria-label="Conversations">
        {filtered.length === 0 && <li className="px-4 py-8 text-center text-sm text-slate-500">No conversations match “{query}”.</li>}
        {filtered.map(({ profile, last, unread, online, showPhoto }) => {
          const active = profile.id === activeId
          return (
            <li key={profile.id}>
              <Link
                to={`/messages/${profile.id}`}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 border-l-4 px-3 py-3 transition focus-visible:bg-slate-50 focus-visible:outline-none ${
                  active ? 'border-brand-600 bg-brand-50/70' : 'border-transparent hover:bg-slate-50'
                }`}
              >
                <Avatar profile={profile} showPhoto={showPhoto} size="sm" online={online} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className={`truncate text-sm ${unread ? 'font-bold text-slate-900' : 'font-semibold text-slate-800'}`}>{displayName(profile)}</span>
                    {last && (
                      <time dateTime={last.at} className={`shrink-0 text-[11px] ${unread ? 'font-semibold text-brand-700' : 'text-slate-500'}`}>
                        {shortTime(last.at)}
                      </time>
                    )}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className={`truncate text-sm ${unread ? 'font-medium text-slate-800' : 'text-slate-500'}`}>
                      {last ? `${last.fromId === meId ? 'You: ' : ''}${last.text}` : <span className="text-brand-700">Say hello 👋</span>}
                    </p>
                    {unread > 0 && (
                      <span className="min-w-[20px] shrink-0 rounded-full bg-brand-600 px-1.5 text-center text-[11px] leading-5 font-bold text-white" aria-label={`${unread} unread`}>
                        {unread > 99 ? '99+' : unread}
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
