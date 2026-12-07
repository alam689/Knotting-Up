import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import Avatar from '../../components/ui/Avatar'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { useToast } from '../../context/ToastContext'
import { timeAgo } from '../../lib/format'
import { canViewPhotos, clearNotifications, markAllNotificationsRead, markNotificationRead } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { AppNotification, NotificationType } from '../../types'

type Filter = 'all' | 'interests' | 'messages' | 'views' | 'system'

const FILTERS: { key: Filter; label: string; types: NotificationType[] }[] = [
  { key: 'all', label: 'All', types: [] },
  { key: 'interests', label: 'Interests', types: ['interest_received', 'interest_accepted', 'interest_declined'] },
  { key: 'messages', label: 'Messages', types: ['message'] },
  { key: 'views', label: 'Views & shortlists', types: ['profile_view', 'shortlisted'] },
  { key: 'system', label: 'System', types: ['system'] },
]

const ICON_PATHS: Record<NotificationType, string> = {
  interest_received:
    'M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z',
  interest_accepted: 'M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  interest_declined: 'm9.75 9.75 4.5 4.5m0-4.5-4.5 4.5M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  message: 'M8 10h8M8 14h5m-9 6 2.6-2.6A2 2 0 0 1 8 17h11a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v13.5a.5.5 0 0 0 .85.35Z',
  profile_view: 'M2.036 12.322a1 1 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  shortlisted: 'm12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  system: 'm11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z',
}

const ICON_TONE: Record<NotificationType, string> = {
  interest_received: 'bg-brand-100 text-brand-700',
  interest_accepted: 'bg-green-100 text-green-700',
  interest_declined: 'bg-slate-100 text-slate-600',
  message: 'bg-sky-100 text-sky-700',
  profile_view: 'bg-violet-100 text-violet-700',
  shortlisted: 'bg-amber-100 text-amber-700',
  system: 'bg-slate-100 text-slate-700',
}

function TypeIcon({ type, className = 'h-5 w-5' }: { type: NotificationType; className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICON_PATHS[type]} />
    </svg>
  )
}

type GroupKey = 'today' | 'week' | 'older'
const GROUP_LABELS: Record<GroupKey, string> = { today: 'Today', week: 'Earlier this week', older: 'Older' }

function startOfToday(): number {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

function groupOf(iso: string, startOfToday: number): GroupKey {
  const t = new Date(iso).getTime()
  if (t >= startOfToday) return 'today'
  if (t >= startOfToday - 6 * 86400000) return 'week'
  return 'older'
}

export default function Notifications() {
  const { me, data } = useMe()
  const toast = useToast()
  const navigate = useNavigate()
  const [filter, setFilter] = useState<Filter>('all')
  const [confirmClear, setConfirmClear] = useState(false)
  const closeClear = useCallback(() => setConfirmClear(false), [])

  const mine = useMemo(
    () => data.notifications.filter((n) => n.userId === me.id).sort((a, b) => b.at.localeCompare(a.at)),
    [data.notifications, me.id],
  )
  const unread = mine.filter((n) => !n.read).length

  const groups = useMemo(() => {
    const types = FILTERS.find((f) => f.key === filter)?.types ?? []
    const list = types.length ? mine.filter((n) => types.includes(n.type)) : mine
    const start = startOfToday()
    const out: Record<GroupKey, AppNotification[]> = { today: [], week: [], older: [] }
    for (const n of list) out[groupOf(n.at, start)].push(n)
    return (Object.keys(out) as GroupKey[]).filter((k) => out[k].length).map((k) => ({ key: k, items: out[k] }))
  }, [mine, filter])

  const open = (n: AppNotification) => {
    if (!n.read) markNotificationRead(n.id)
    if (n.link) navigate(n.link)
  }

  const doClear = () => {
    clearNotifications(me.id)
    setConfirmClear(false)
    toast.info('Notifications cleared')
  }

  let body: ReactNode
  if (mine.length === 0) {
    body = (
      <EmptyState
        icon={<TypeIcon type="system" className="h-7 w-7" />}
        title="You're all caught up"
        text="Interests, messages, profile views and updates will appear here."
        action={
          <Link to="/matches" className="inline-flex items-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
            Browse matches
          </Link>
        }
      />
    )
  } else if (groups.length === 0) {
    body = <EmptyState title="Nothing in this category" text="Try another filter to see more notifications." />
  } else {
    body = (
      <div className="space-y-6">
        {groups.map((g) => (
          <section key={g.key} aria-labelledby={`notif-${g.key}`}>
            <h2 id={`notif-${g.key}`} className="mb-2 px-1 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              {GROUP_LABELS[g.key]}
            </h2>
            <ul className="divide-y divide-slate-100 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
              {g.items.map((n) => {
                const actor = n.actorId ? data.profiles[n.actorId] : undefined
                return (
                  <li key={n.id}>
                    <button
                      type="button"
                      onClick={() => open(n)}
                      className={`flex w-full items-start gap-3 px-4 py-3.5 text-left transition hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none ${n.read ? '' : 'bg-brand-50/60'}`}
                    >
                      {actor ? (
                        <span className="relative">
                          <Avatar profile={actor} showPhoto={canViewPhotos(data, me.id, actor.id)} size="sm" />
                          <span className={`absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-white ${ICON_TONE[n.type]}`}>
                            <TypeIcon type={n.type} className="h-3 w-3" />
                          </span>
                        </span>
                      ) : (
                        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${ICON_TONE[n.type]}`}>
                          <TypeIcon type={n.type} />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className={`block text-sm ${n.read ? 'text-slate-700' : 'font-semibold text-slate-900'}`}>{n.text}</span>
                        <time dateTime={n.at} className="mt-0.5 block text-xs text-slate-500">
                          {timeAgo(n.at)}
                        </time>
                      </span>
                      {!n.read && (
                        <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-brand-600">
                          <span className="sr-only">Unread</span>
                        </span>
                      )}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>
        ))}
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Notifications"
        subtitle={unread ? `${unread} unread` : 'Stay on top of interests, messages and more.'}
        actions={
          mine.length > 0 && (
            <>
              <Button
                variant="ghost"
                disabled={!unread}
                onClick={() => {
                  markAllNotificationsRead(me.id)
                  toast.info('All notifications marked as read')
                }}
              >
                Mark all as read
              </Button>
              <Button variant="secondary" onClick={() => setConfirmClear(true)}>
                Clear all
              </Button>
            </>
          )
        }
      />

      {mine.length > 0 && (
        <div className="relative -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label="Filter notifications">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              type="button"
              aria-pressed={filter === f.key}
              onClick={() => setFilter(f.key)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-sm font-medium ring-1 transition ${
                filter === f.key ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      )}

      {body}

      <Modal
        open={confirmClear}
        onClose={closeClear}
        title="Clear all notifications?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={closeClear}>
              Cancel
            </Button>
            <Button onClick={doClear}>Clear all</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">This removes all {mine.length} notifications. This can't be undone.</p>
      </Modal>
    </div>
  )
}
