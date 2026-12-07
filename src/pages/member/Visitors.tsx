import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import UpgradePrompt from '../../components/discover/UpgradePrompt'
import { InterestButton } from '../../components/ProfileActions'
import Avatar from '../../components/ui/Avatar'
import EmptyState from '../../components/ui/EmptyState'
import PageHeader from '../../components/ui/PageHeader'
import Tabs from '../../components/ui/Tabs'
import { ageFromDob, displayName, isOnline, locationOf, timeAgo } from '../../lib/format'
import { isPremium } from '../../lib/plans'
import { canViewPhotos, settingsOf, visibleProfiles } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { AppData, Profile, ProfileView } from '../../types'

type TabKey = 'visitors' | 'viewed'
interface Row {
  profile: Profile
  at: string
}

const FREE_VISIBLE = 3

const linkBtn =
  'inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none'

const eyeIcon = (
  <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
    <path d="M2.04 12.32a1 1 0 0 1 0-.64C3.42 7.51 7.36 4.5 12 4.5s8.57 3.01 9.96 7.18a1 1 0 0 1 0 .64C20.58 16.49 16.64 19.5 12 19.5s-8.57-3.01-9.96-7.18Z" />
    <path d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
  </svg>
)

/** Latest view per person, newest first, limited to profiles still visible to me. */
function dedupe(views: ProfileView[], key: 'viewerId' | 'viewedId', visible: Map<string, Profile>): Row[] {
  const latest = new Map<string, string>()
  for (const v of views) {
    const id = v[key]
    const prev = latest.get(id)
    if (!prev || v.at > prev) latest.set(id, v.at)
  }
  const rows: Row[] = []
  for (const [id, at] of latest) {
    const profile = visible.get(id)
    if (profile) rows.push({ profile, at })
  }
  return rows.sort((a, b) => b.at.localeCompare(a.at))
}

function VisitorRow({ row, data, meId }: { row: Row; data: AppData; meId: string }) {
  const p = row.profile
  const online = settingsOf(data, p.id).showOnlineStatus && isOnline(p)
  return (
    <li className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <Link to={`/profile/${p.id}`} className="flex min-w-0 flex-1 items-center gap-3" aria-label={`View ${displayName(p)}'s profile`}>
        <Avatar profile={p} size="md" showPhoto={canViewPhotos(data, meId, p.id)} online={online} />
        <div className="min-w-0">
          <p className="truncate font-semibold text-slate-900">
            {displayName(p)}, {ageFromDob(p.dob)}
          </p>
          <p className="truncate text-sm text-slate-600">{[locationOf(p), p.occupation].filter(Boolean).join(' · ')}</p>
          <p className="text-xs text-slate-500">Viewed {timeAgo(row.at)}</p>
        </div>
      </Link>
      <div className="flex shrink-0 gap-2">
        <Link to={`/profile/${p.id}`} className="inline-flex items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
          View profile
        </Link>
        <InterestButton profile={p} />
      </div>
    </li>
  )
}

function LockedRow({ profile }: { profile: Profile }) {
  return (
    <li className="flex items-center gap-3 p-4" aria-hidden="true">
      <div className="blur-sm">
        <Avatar profile={{ ...profile, fullName: '? ?' }} size="md" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="h-4 w-40 max-w-full rounded bg-slate-200" />
        <div className="h-3 w-56 max-w-full rounded bg-slate-100" />
      </div>
    </li>
  )
}

export default function Visitors() {
  const { me, data } = useMe()
  const [params, setParams] = useSearchParams()
  const tab: TabKey = params.get('tab') === 'viewed' ? 'viewed' : 'visitors'
  const premium = isPremium(me.plan)

  const { visitors, viewed } = useMemo(() => {
    const visible = new Map(visibleProfiles(data, me.id, { includeSkipped: true }).map((p) => [p.id, p]))
    return {
      visitors: dedupe(data.views.filter((v) => v.viewedId === me.id), 'viewerId', visible),
      viewed: dedupe(data.views.filter((v) => v.viewerId === me.id), 'viewedId', visible),
    }
  }, [data, me.id])

  const shownVisitors = premium ? visitors : visitors.slice(0, FREE_VISIBLE)
  const locked = premium ? [] : visitors.slice(FREE_VISIBLE)

  return (
    <div>
      <PageHeader title="Profile visitors" subtitle="See who has been checking out your profile" />
      <Tabs
        label="Profile views"
        tabs={[
          { key: 'visitors' as const, label: 'Who viewed me', count: visitors.length },
          { key: 'viewed' as const, label: 'Profiles I viewed', count: viewed.length },
        ]}
        active={tab}
        onChange={(k) => setParams(k === 'visitors' ? {} : { tab: k }, { replace: true })}
      />
      <div className="mt-6" role="tabpanel">
        {tab === 'visitors' ? (
          visitors.length === 0 ? (
            <EmptyState icon={eyeIcon} title="No visitors yet" text="Complete your profile and add photos to get noticed." action={<Link to="/profile/edit" className={linkBtn}>Improve my profile</Link>} />
          ) : (
            <div className="space-y-4">
              <ul className="divide-y divide-slate-100 rounded-2xl bg-white ring-1 ring-slate-200">
                {shownVisitors.map((r) => (
                  <VisitorRow key={r.profile.id} row={r} data={data} meId={me.id} />
                ))}
              </ul>
              {locked.length > 0 && (
                <div className="relative min-h-72 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                  <ul className="pointer-events-none divide-y divide-slate-100 select-none">
                    {locked.slice(0, 4).map((r) => (
                      <LockedRow key={r.profile.id} profile={r.profile} />
                    ))}
                  </ul>
                  <div className="absolute inset-0 flex items-center justify-center bg-white/60 p-4">
                    <UpgradePrompt
                      title={`${locked.length} more ${locked.length === 1 ? 'visitor' : 'visitors'}`}
                      text="Free members see their 3 most recent visitors. Upgrade to see everyone who viewed your profile."
                      cta="Upgrade to see all"
                    />
                  </div>
                </div>
              )}
            </div>
          )
        ) : viewed.length === 0 ? (
          <EmptyState icon={eyeIcon} title="You haven't viewed any profiles yet" action={<Link to="/matches" className={linkBtn}>Browse matches</Link>} />
        ) : (
          <ul className="divide-y divide-slate-100 rounded-2xl bg-white ring-1 ring-slate-200">
            {viewed.map((r) => (
              <VisitorRow key={r.profile.id} row={r} data={data} meId={me.id} />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
