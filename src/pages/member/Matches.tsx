import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import ProfileGrid from '../../components/discover/ProfileGrid'
import EmptyState from '../../components/ui/EmptyState'
import PageHeader from '../../components/ui/PageHeader'
import Tabs from '../../components/ui/Tabs'
import { countryName, isOnline } from '../../lib/format'
import { compatibility, isMutualMatch } from '../../lib/match'
import { settingsOf, visibleProfiles } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { Profile } from '../../types'

type TabKey = 'recommended' | 'mutual' | 'new' | 'near' | 'online'
const TAB_KEYS: TabKey[] = ['recommended', 'mutual', 'new', 'near', 'online']
const DAY = 86400000

const linkBtn =
  'inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none'

export default function Matches() {
  const { me, data } = useMe()
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as TabKey | null
  const tab: TabKey = raw && TAB_KEYS.includes(raw) ? raw : 'recommended'
  const [now] = useState(() => Date.now())

  const lists = useMemo(() => {
    const pool = visibleProfiles(data, me.id)
    const scores = new Map(pool.map((p) => [p.id, compatibility(me, p).score]))
    const byScore = (a: Profile, b: Profile) => scores.get(b.id)! - scores.get(a.id)!
    const newest = (a: Profile, b: Profile) => b.createdAt.localeCompare(a.createdAt)
    const monthAgo = now - 30 * DAY
    return {
      recommended: [...pool].sort(byScore),
      mutual: pool.filter((p) => isMutualMatch(me, p)).sort(byScore),
      new: pool.filter((p) => new Date(p.createdAt).getTime() >= monthAgo).sort(newest),
      near: me.country ? pool.filter((p) => p.country === me.country).sort(byScore) : [],
      online: pool.filter((p) => isOnline(p, now) && settingsOf(data, p.id).showOnlineStatus).sort(byScore),
    } satisfies Record<TabKey, Profile[]>
  }, [data, me, now])

  const tabs = [
    { key: 'recommended' as const, label: 'Recommended', count: lists.recommended.length },
    { key: 'mutual' as const, label: 'Mutual', count: lists.mutual.length },
    { key: 'new' as const, label: 'New', count: lists.new.length },
    { key: 'near' as const, label: 'Near me', count: lists.near.length },
    { key: 'online' as const, label: 'Online now', count: lists.online.length },
  ]

  const empty: Record<TabKey, React.ReactNode> = {
    recommended: (
      <EmptyState title="No matches yet" text="Broaden your partner preferences to see more people." action={<Link to="/profile/edit?section=partner" className={linkBtn}>Edit preferences</Link>} />
    ),
    mutual: (
      <EmptyState title="No mutual matches yet" text="Mutual matches are people whose preferences fit you, and yours fit them. Try widening your preferences." action={<Link to="/profile/edit?section=partner" className={linkBtn}>Edit preferences</Link>} />
    ),
    new: <EmptyState title="No new members in the last 30 days" text="Check back soon — new members join every day." action={<Link to="/search" className={linkBtn}>Search all members</Link>} />,
    near: me.country ? (
      <EmptyState title={`No members in ${countryName(me.country)} yet`} text="Try searching other countries." action={<Link to="/search" className={linkBtn}>Search</Link>} />
    ) : (
      <EmptyState title="Add your location" text="Tell us where you live to see members near you." action={<Link to="/profile/edit?section=basic" className={linkBtn}>Add location</Link>} />
    ),
    online: <EmptyState title="Nobody is online right now" text="Members who are active right now will appear here." action={<Link to="/matches" className={linkBtn}>See recommended</Link>} />,
  }

  return (
    <div>
      <PageHeader title="Matches" subtitle="Profiles picked for you based on your partner preferences" />
      <Tabs
        label="Match lists"
        tabs={tabs}
        active={tab}
        onChange={(k) => setParams(k === 'recommended' ? {} : { tab: k }, { replace: true })}
      />
      <div className="mt-6" role="tabpanel" aria-label={tabs.find((t) => t.key === tab)?.label}>
        <ProfileGrid key={tab} profiles={lists[tab]} empty={empty[tab]} skippable />
      </div>
    </div>
  )
}
