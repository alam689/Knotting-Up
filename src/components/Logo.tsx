import { Link } from 'react-router-dom'
import { APP_NAME } from '../config'

export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2" aria-label={`${APP_NAME} home`}>
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
        <circle cx="12" cy="16" r="8" fill="none" stroke={light ? '#fff' : 'var(--color-brand-600)'} strokeWidth="3" />
        <circle cx="20" cy="16" r="8" fill="none" stroke="var(--color-gold-500)" strokeWidth="3" />
      </svg>
      <span className={`font-display text-2xl font-bold tracking-tight ${light ? 'text-white' : 'text-brand-700'}`}>
        {APP_NAME}
      </span>
    </Link>
  )
}
