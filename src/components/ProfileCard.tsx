import { Link } from 'react-router-dom'
import { ageFromDob, displayName, formatHeight, isOnline, locationOf } from '../lib/format'
import { compatibility } from '../lib/match'
import { canViewPhotos, isBoosted, settingsOf } from '../store/store'
import { useMe } from '../store/useMe'
import type { Profile } from '../types'
import { InterestButton, ShortlistButton, SkipButton } from './ProfileActions'
import Avatar from './ui/Avatar'
import { PlanBadge, VerifiedBadge } from './ui/Badge'

/** Grid card used by matches, search, shortlist and dashboard lists. */
export default function ProfileCard({ profile, footer, skippable }: { profile: Profile; footer?: React.ReactNode; skippable?: boolean }) {
  const { me, data, settings } = useMe()
  const score = compatibility(me, profile).score
  const online = settingsOf(data, profile.id).showOnlineStatus && isOnline(profile)

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200 transition hover:shadow-md">
      {skippable && <SkipButton profile={profile} className="absolute top-3 right-3 z-10" />}
      <Link to={`/profile/${profile.id}`} className="relative block aspect-[4/5] overflow-hidden bg-slate-100" aria-label={`View ${displayName(profile)}'s profile`}>
        <Avatar profile={profile} fill showPhoto={canViewPhotos(data, me.id, profile.id)} online={online} className="transition group-hover:scale-[1.02]" />
        <span className="absolute top-3 left-3 rounded-full bg-white/95 px-2 py-0.5 text-xs font-semibold text-brand-700 shadow-sm">{score}% match</span>
        {profile.plan === 'platinum' && <span className="absolute bottom-3 left-3"><PlanBadge plan="platinum" /></span>}
        {isBoosted(profile) && <span className="absolute right-3 bottom-3 rounded-full bg-orange-500 px-2 py-0.5 text-xs font-semibold text-white shadow-sm">⚡ Boosted</span>}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <Link to={`/profile/${profile.id}`} className="truncate text-base font-semibold text-slate-900 hover:text-brand-700">
            {displayName(profile)}, {ageFromDob(profile.dob)}
          </Link>
          {(profile.idVerified || profile.mobileVerified) && <VerifiedBadge id={profile.idVerified} />}
        </div>
        <p className="mt-1 truncate text-sm text-slate-600">
          {[formatHeight(profile.heightCm, settings.heightUnit), profile.religion, profile.motherTongue].filter((x) => x && x !== '—').join(' · ')}
        </p>
        <p className="truncate text-sm text-slate-600">{locationOf(profile)}</p>
        <p className="truncate text-sm text-slate-500">{profile.occupation}</p>
        <div className="mt-auto flex gap-2 pt-4">
          <div className="flex-1">
            <InterestButton profile={profile} full />
          </div>
          <ShortlistButton profile={profile} />
        </div>
        {footer}
      </div>
    </article>
  )
}
