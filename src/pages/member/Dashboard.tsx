import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import ProfileCard from '../../components/ProfileCard'
import BoostCard from '../../components/shop/BoostCard'
import PageHeader from '../../components/ui/PageHeader'
import { firstName } from '../../lib/format'
import { compatibility } from '../../lib/match'
import { completeness } from '../../lib/profile'
import { interestBetween, pendingReceivedCount, totalUnreadMessages, visibleProfiles, walletOf } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { Profile } from '../../types'

const WEEK = 7 * 86400000

function StatCard({ to, label, value, icon, tone }: { to: string; label: string; value: number; icon: ReactNode; tone: string }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition hover:shadow-md hover:ring-brand-200 focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-2xl font-bold text-slate-900">{value}</span>
        <span className="block truncate text-sm text-slate-600 group-hover:text-brand-700">{label}</span>
      </span>
    </Link>
  )
}

function SectionHeader({ id, title, to, linkLabel = 'See all' }: { id: string; title: string; to?: string; linkLabel?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 id={id} className="font-display text-xl font-bold text-slate-900">{title}</h2>
      {to && (
        <Link to={to} className="text-sm font-semibold text-brand-700 hover:underline">
          {linkLabel} <span aria-hidden="true">→</span>
        </Link>
      )}
    </div>
  )
}

const svg = (d: string) => (
  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
    <path d={d} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const icons = {
  heart: svg('M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12Z'),
  chat: svg('M8 10h8M8 14h5m-9 6 2.6-2.6A2 2 0 0 1 8 17h10a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v14Z'),
  eye: svg('M2.04 12.32a1 1 0 0 1 0-.64C3.42 7.51 7.36 4.5 12 4.5s8.57 3.01 9.96 7.18a1 1 0 0 1 0 .64C20.58 16.49 16.64 19.5 12 19.5s-8.57-3.01-9.96-7.18ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z'),
  star: svg('m12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z'),
}

export default function Dashboard() {
  const { me, data } = useMe()
  const [now] = useState(() => Date.now())

  const { percent, sections } = useMemo(() => completeness(me), [me])
  const incomplete = sections.filter((s) => !s.done)

  const { recommended, newest, stats } = useMemo(() => {
    const pool = visibleProfiles(data, me.id)
    const visibleIds = new Set(pool.map((p) => p.id))
    const scored = pool
      .filter((p) => !interestBetween(data, me.id, p.id))
      .map((p) => ({ p, score: compatibility(me, p).score }))
      .sort((a, b) => b.score - a.score)
    const recommended = scored.slice(0, 8).map((x) => x.p)
    const newest = [...pool].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4)
    const weekAgo = new Date(now - WEEK).toISOString()
    const stats = {
      pending: pendingReceivedCount(data, me.id),
      unread: totalUnreadMessages(data, me.id),
      views: data.views.filter((v) => v.viewedId === me.id && v.at >= weekAgo).length,
      shortlisted: (data.shortlists[me.id] ?? []).filter((id) => visibleIds.has(id)).length,
    }
    return { recommended, newest, stats }
  }, [data, me, now])

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Hello, ${firstName(me)}`}
        subtitle={
          <>
            Profile ID <span className="font-mono font-semibold text-white">{me.code}</span>
          </>
        }
        actions={
          <Link to={`/profile/${me.id}`} className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
            View my profile
          </Link>
        }
      />

      {percent < 100 && (
        <section aria-labelledby="completeness-title" className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="completeness-title" className="text-base font-semibold text-slate-900">
              Your profile is {percent}% complete
            </h2>
            <span className="text-sm text-slate-600">Complete profiles get up to 3× more interests</span>
          </div>
          <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-labelledby="completeness-title">
            <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-gold-400 transition-all" style={{ width: `${percent}%` }} />
          </div>
          <ul className="mt-4 flex flex-wrap gap-2">
            {incomplete.map((s) => (
              <li key={s.key}>
                <Link
                  to={`/profile/edit?section=${s.key}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-medium text-brand-700 ring-1 ring-brand-200 hover:bg-brand-100"
                >
                  <span aria-hidden="true">+</span> {s.label}
                  <span className="text-xs text-brand-500">+{s.weight}%</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-label="Your activity" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard to="/interests" label="Pending interests" value={stats.pending} icon={icons.heart} tone="bg-brand-50 text-brand-600" />
        <StatCard to="/messages" label="Unread messages" value={stats.unread} icon={icons.chat} tone="bg-sky-50 text-sky-600" />
        <StatCard to="/visitors" label="Profile views (7 days)" value={stats.views} icon={icons.eye} tone="bg-green-50 text-green-600" />
        <StatCard to="/shortlist" label="Shortlisted" value={stats.shortlisted} icon={icons.star} tone="bg-amber-50 text-amber-600" />
      </section>

      <div className="grid gap-8 xl:grid-cols-[1fr_18rem]">
        <div className="min-w-0 space-y-8">
          <section aria-labelledby="rec-title">
            <SectionHeader id="rec-title" title="Recommended for you" to="/matches" />
            {recommended.length ? (
              <ProfileRow profiles={recommended} />
            ) : (
              <p className="rounded-2xl bg-white p-6 text-sm text-slate-600 ring-1 ring-slate-200">
                No new recommendations right now.{' '}
                <Link to="/profile/edit?section=partner" className="font-semibold text-brand-700 hover:underline">
                  Broaden your partner preferences
                </Link>{' '}
                to see more people.
              </p>
            )}
          </section>

          {newest.length > 0 && (
            <section aria-labelledby="new-title">
              <SectionHeader id="new-title" title="New members" to="/matches?tab=new" />
              <ProfileRow profiles={newest} />
            </section>
          )}
        </div>

        <aside className="space-y-4">
          {me.idStatus !== 'verified' && (
            <Link
              to="/profile/edit?section=verify"
              className={`flex items-start gap-3 rounded-2xl p-4 ring-1 transition hover:shadow-sm ${me.idStatus === 'pending' ? 'bg-amber-50 ring-amber-200' : 'bg-white ring-slate-200'}`}
            >
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${me.idStatus === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-sky-100 text-sky-700'}`}
                aria-hidden="true"
              >
                {me.idStatus === 'pending' ? '⏳' : '🛡️'}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-semibold text-slate-900">{me.idStatus === 'pending' ? 'Verification under review' : 'Verify your ID'}</span>
                <span className="block text-sm text-slate-600">
                  {me.idStatus === 'pending' ? "We'll review your documents within a day." : 'Verified members get far more responses.'}
                </span>
              </span>
            </Link>
          )}
          <BoostCard />
          <Link to="/shop" className="flex items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-slate-200 transition hover:shadow-sm">
            <span className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-lg" aria-hidden="true">
                🎁
              </span>
              <span>
                <span className="block text-sm font-semibold text-slate-900">Gift shop</span>
                <span className="block text-sm text-slate-600">
                  {walletOf(data, me.id).priorityInterests} priority interests left
                </span>
              </span>
            </span>
            <span aria-hidden="true" className="text-slate-400">
              ›
            </span>
          </Link>
          {me.plan === 'free' && (
            <div className="rounded-2xl bg-gradient-to-br from-brand-700 to-brand-900 p-5 text-white shadow-sm">
              <p className="text-xs font-semibold tracking-wide text-gold-400 uppercase">Go premium</p>
              <h2 className="mt-1 font-display text-lg font-bold">Connect faster with Gold</h2>
              <ul className="mt-3 space-y-1.5 text-sm text-brand-50">
                <li>✓ Up to 50 interests a day</li>
                <li>✓ See everyone who viewed you</li>
                <li>✓ Advanced search filters</li>
              </ul>
              <Link to="/plans" className="mt-4 inline-flex w-full items-center justify-center rounded-lg bg-gold-400 px-4 py-2.5 text-sm font-semibold text-slate-900 hover:bg-gold-500">
                View plans
              </Link>
            </div>
          )}
          <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <div className="flex items-center gap-2 text-green-700">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                <path d="M9 12.75 11.25 15 15 9.75m-3-7.04A11.96 11.96 0 0 1 3.6 6 12 12 0 0 0 3 9.75c0 5.59 3.82 10.29 9 11.62 5.18-1.33 9-6.03 9-11.62 0-1.31-.21-2.57-.6-3.75h-.15c-3.2 0-6.1-1.25-8.25-3.29Z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <h2 className="text-sm font-semibold">Safety tip</h2>
            </div>
            <p className="mt-2 text-sm text-slate-600">Never send money or share bank details with someone you haven't met. Keep conversations on Knotting Up until you feel confident.</p>
            <Link to="/help" className="mt-3 inline-block text-sm font-semibold text-brand-700 hover:underline">
              More safety advice
            </Link>
          </div>
        </aside>
      </div>
    </div>
  )
}

/** Horizontal scroller on small screens, grid on larger ones. */
function ProfileRow({ profiles }: { profiles: Profile[] }) {
  return (
    <ul className="relative -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3 2xl:grid-cols-4">
      {profiles.map((p) => (
        <li key={p.id} className="w-64 shrink-0 snap-start sm:w-auto">
          <ProfileCard profile={p} skippable />
        </li>
      ))}
    </ul>
  )
}
