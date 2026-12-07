import { Link } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { ageFromDob, displayName, firstName, locationOf, timeAgo } from '../../lib/format'
import { respondInterest, StoreError } from '../../store/store'
import type { Interest, Profile } from '../../types'
import Avatar from '../ui/Avatar'

export type InterestTab = 'received' | 'sent' | 'accepted' | 'declined'

interface Props {
  interest: Interest
  other: Profile
  meId: string
  tab: InterestTab
  showPhoto: boolean
  onWithdraw: (interest: Interest) => void
}

const btn = 'inline-flex items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:ring-4 focus-visible:outline-none'

/** One interest row on the Interests page, with the actions for its tab. */
export default function InterestCard({ interest, other, meId, tab, showPhoto, onWithdraw }: Props) {
  const toast = useToast()
  const name = displayName(other)
  const meta = [locationOf(other), other.occupation].filter(Boolean).join(' · ')
  const sentByMe = interest.fromId === meId
  const when = tab === 'received' || tab === 'sent' ? interest.createdAt : interest.respondedAt ?? interest.createdAt

  const respond = (accept: boolean) => {
    try {
      respondInterest(interest.id, accept)
      if (accept) toast.success(`You and ${firstName(other)} are now connected. Say hello!`)
      else toast.info(`Interest from ${firstName(other)} declined`)
    } catch (err) {
      toast.error(err instanceof StoreError ? err.message : 'Something went wrong. Please try again.')
    }
  }

  let status: string
  if (tab === 'received') status = 'Sent you an interest'
  else if (tab === 'sent') status = 'Awaiting their response'
  else if (tab === 'accepted') status = sentByMe ? 'Accepted your interest' : 'You accepted their interest'
  else status = sentByMe ? `${firstName(other)} declined your interest` : 'You declined their interest'

  return (
    <li className={`rounded-2xl bg-white p-4 sm:p-5 ${interest.priority && tab === 'received' ? 'ring-2 ring-gold-400' : 'ring-1 ring-slate-200'}`}>
      <div className="flex gap-4">
        <Link to={`/profile/${other.id}`} className="shrink-0 rounded-full focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none" aria-label={`View ${name}'s profile`}>
          <Avatar profile={other} showPhoto={showPhoto} size="md" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
            <Link to={`/profile/${other.id}`} className="font-semibold text-slate-900 hover:text-brand-700 hover:underline">
              {name}
              {other.dob && <span className="font-normal text-slate-600">, {ageFromDob(other.dob)}</span>}
            </Link>
            <time dateTime={when} className="text-xs text-slate-500">
              {timeAgo(when)}
            </time>
          </div>
          {meta && <p className="mt-0.5 truncate text-sm text-slate-600">{meta}</p>}
          <p className={`mt-1 flex flex-wrap items-center gap-2 text-xs font-medium ${tab === 'declined' ? 'text-slate-500' : tab === 'accepted' ? 'text-green-700' : 'text-brand-700'}`}>
            {status}
            {interest.priority && <span className="rounded-full bg-gold-400/25 px-2 py-0.5 font-semibold text-amber-800">★ Priority</span>}
          </p>
          {interest.message && (
            <blockquote className="mt-3 border-l-4 border-brand-200 bg-brand-50/50 py-2 pr-3 pl-3 text-sm text-slate-700 italic">
              “{interest.message}”
            </blockquote>
          )}

          {tab !== 'declined' && (
            <div className="mt-4 flex flex-wrap gap-2">
              {tab === 'received' && (
                <>
                  <button type="button" onClick={() => respond(true)} className={`${btn} bg-brand-600 text-white hover:bg-brand-700 focus-visible:ring-brand-300`}>
                    Accept
                  </button>
                  <button type="button" onClick={() => respond(false)} className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-200`}>
                    Decline
                  </button>
                </>
              )}
              {tab === 'sent' && (
                <button type="button" onClick={() => onWithdraw(interest)} className={`${btn} border border-slate-300 text-slate-700 hover:bg-slate-50 focus-visible:ring-slate-200`}>
                  Withdraw
                </button>
              )}
              {tab === 'accepted' && (
                <Link to={`/messages/${other.id}`} className={`${btn} bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-300`}>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h8M8 14h5m-9 6 2.6-2.6A2 2 0 0 1 8 17h11a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v13.5a.5.5 0 0 0 .85.35Z" />
                  </svg>
                  Message
                </Link>
              )}
              <Link to={`/profile/${other.id}`} className={`${btn} text-brand-700 hover:bg-brand-50 focus-visible:ring-brand-200`}>
                View profile
              </Link>
            </div>
          )}
        </div>
      </div>
    </li>
  )
}
