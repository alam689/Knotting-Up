import { Link } from 'react-router-dom'
import { useToast } from '../context/ToastContext'
import { interestBetween, isShortlisted, sendInterest, StoreError, toggleShortlist } from '../store/store'
import { useMe } from '../store/useMe'
import type { Profile } from '../types'

const base = 'inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition focus-visible:ring-4 focus-visible:outline-none'

/** Send interest / status of the connection with `profile`. */
export function InterestButton({ profile, full, message }: { profile: Profile; full?: boolean; message?: string }) {
  const { me, data } = useMe()
  const toast = useToast()
  const interest = interestBetween(data, me.id, profile.id)
  const w = full ? 'w-full' : ''

  if (!interest) {
    return (
      <button
        type="button"
        className={`${base} ${w} bg-brand-600 text-white hover:bg-brand-700 focus-visible:ring-brand-300`}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
          try {
            sendInterest(me.id, profile.id, message)
            toast.success(`Interest sent to ${profile.fullName.split(' ')[0]}`)
          } catch (err) {
            toast.error(err instanceof StoreError ? err.message : 'Could not send interest')
          }
        }}
      >
        <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M9.653 16.915 9.6 16.89a22 22 0 0 1-3.8-2.66C3.9 12.55 2 10.25 2 7.5 2 5 4 3 6.5 3c1.4 0 2.66.66 3.5 1.68C10.84 3.66 12.1 3 13.5 3 16 3 18 5 18 7.5c0 2.75-1.9 5.05-3.8 6.73a22 22 0 0 1-3.85 2.66l-.05.025a.75.75 0 0 1-.65 0Z" />
        </svg>
        Send interest
      </button>
    )
  }
  if (interest.status === 'accepted') {
    return (
      <Link to={`/messages/${profile.id}`} onClick={(e) => e.stopPropagation()} className={`${base} ${w} bg-green-600 text-white hover:bg-green-700 focus-visible:ring-green-300`}>
        Message
      </Link>
    )
  }
  if (interest.status === 'pending' && interest.toId === me.id) {
    return (
      <Link to="/interests" onClick={(e) => e.stopPropagation()} className={`${base} ${w} border border-brand-600 text-brand-700 hover:bg-brand-50`}>
        Respond to interest
      </Link>
    )
  }
  return (
    <span className={`${base} ${w} cursor-default bg-slate-100 text-slate-500`}>
      {interest.status === 'pending' ? 'Interest sent' : 'Declined'}
    </span>
  )
}

export function ShortlistButton({ profile, withLabel }: { profile: Profile; withLabel?: boolean }) {
  const { me, data } = useMe()
  const toast = useToast()
  const on = isShortlisted(data, me.id, profile.id)
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={on ? 'Remove from shortlist' : 'Add to shortlist'}
      title={on ? 'Remove from shortlist' : 'Add to shortlist'}
      onClick={(e) => {
        e.preventDefault()
        e.stopPropagation()
        toggleShortlist(me.id, profile.id)
        toast.info(on ? 'Removed from shortlist' : 'Added to shortlist')
      }}
      className={`${base} border ${on ? 'border-amber-300 bg-amber-50 text-amber-700' : 'border-slate-300 text-slate-600 hover:bg-slate-50'}`}
    >
      <svg className="h-4 w-4" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={2} aria-hidden="true">
        <path d="m12 17.27 6.18 3.73-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" strokeLinejoin="round" />
      </svg>
      {withLabel && (on ? 'Shortlisted' : 'Shortlist')}
    </button>
  )
}
