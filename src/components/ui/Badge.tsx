import type { ReactNode } from 'react'

const tones = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-200',
  green: 'bg-green-50 text-green-700 ring-green-200',
  gold: 'bg-amber-50 text-amber-800 ring-amber-200',
  slate: 'bg-slate-100 text-slate-700 ring-slate-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
}

export default function Badge({ children, tone = 'slate', className = '' }: { children: ReactNode; tone?: keyof typeof tones; className?: string }) {
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ring-1 ${tones[tone]} ${className}`}>{children}</span>
}

export function VerifiedBadge({ id }: { id?: boolean }) {
  return (
    <Badge tone={id ? 'blue' : 'green'}>
      <svg className="h-3 w-3" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
      </svg>
      {id ? 'ID verified' : 'Verified'}
    </Badge>
  )
}

export function PlanBadge({ plan }: { plan: 'free' | 'gold' | 'platinum' }) {
  if (plan === 'free') return null
  return <Badge tone={plan === 'gold' ? 'gold' : 'slate'}>{plan === 'gold' ? '★ Gold' : '◆ Platinum'}</Badge>
}
