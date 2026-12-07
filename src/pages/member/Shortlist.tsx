import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import LockedCard from '../../components/discover/LockedCard'
import ProfileGrid from '../../components/discover/ProfileGrid'
import UpgradePrompt from '../../components/discover/UpgradePrompt'
import EmptyState from '../../components/ui/EmptyState'
import PageHeader from '../../components/ui/PageHeader'
import Tabs from '../../components/ui/Tabs'
import { isPremium } from '../../lib/plans'
import { visibleProfiles } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { Profile } from '../../types'

type TabKey = 'mine' | 'me'

const linkBtn =
  'inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none'

const starIcon = (
  <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
    <path d="m12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" strokeLinejoin="round" />
  </svg>
)

export default function Shortlist() {
  const { me, data } = useMe()
  const [params, setParams] = useSearchParams()
  const tab: TabKey = params.get('tab') === 'me' ? 'me' : 'mine'
  const premium = isPremium(me.plan)

  const { mine, shortlistedMe } = useMemo(() => {
    const visible = new Map(visibleProfiles(data, me.id).map((p) => [p.id, p]))
    // Stored newest first
    const mine = (data.shortlists[me.id] ?? []).map((id) => visible.get(id)).filter((p): p is Profile => !!p)
    const seen = new Set<string>()
    const shortlistedMe: Profile[] = []
    const notes = data.notifications.filter((n) => n.userId === me.id && n.type === 'shortlisted' && n.actorId).sort((a, b) => b.at.localeCompare(a.at))
    for (const n of notes) {
      const p = visible.get(n.actorId!)
      if (p && !seen.has(p.id)) {
        seen.add(p.id)
        shortlistedMe.push(p)
      }
    }
    return { mine, shortlistedMe }
  }, [data, me.id])

  return (
    <div>
      <PageHeader title="Shortlist" subtitle="Profiles you have saved to come back to" />
      <Tabs
        label="Shortlist"
        tabs={[
          { key: 'mine' as const, label: 'My shortlist', count: mine.length },
          { key: 'me' as const, label: 'Shortlisted me', count: shortlistedMe.length },
        ]}
        active={tab}
        onChange={(k) => setParams(k === 'mine' ? {} : { tab: k }, { replace: true })}
      />
      <div className="mt-6" role="tabpanel">
        {tab === 'mine' ? (
          <ProfileGrid
            key="mine"
            profiles={mine}
            empty={
              <EmptyState
                icon={starIcon}
                title="Your shortlist is empty"
                text="Tap the star on any profile to save it here for later."
                action={<Link to="/matches" className={linkBtn}>Browse matches</Link>}
              />
            }
          />
        ) : shortlistedMe.length === 0 ? (
          <EmptyState icon={starIcon} title="No one has shortlisted you yet" text="A complete profile with photos gets noticed more often." action={<Link to="/profile/edit" className={linkBtn}>Improve my profile</Link>} />
        ) : premium ? (
          <ProfileGrid key="me" profiles={shortlistedMe} />
        ) : (
          <div>
            <p className="mb-4 text-sm text-slate-700">
              <span className="font-semibold text-slate-900">{shortlistedMe.length}</span> {shortlistedMe.length === 1 ? 'member has' : 'members have'} shortlisted you.
            </p>
            <div className="relative">
              <ul className="pointer-events-none grid grid-cols-1 gap-4 select-none sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {shortlistedMe.slice(0, 8).map((p) => (
                  <li key={p.id}>
                    <LockedCard profile={p} />
                  </li>
                ))}
              </ul>
              <div className="absolute inset-0 flex items-start justify-center bg-gradient-to-b from-white/30 to-white/80 p-4 pt-16">
                <UpgradePrompt title="See who shortlisted you" text="Upgrade to Gold or Platinum to see these members and reach out first." />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
