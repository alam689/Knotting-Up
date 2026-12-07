import { Link } from 'react-router-dom'
import { LockIcon } from './icons'

/** Inline call-to-action shown over locked premium content. */
export default function UpgradePrompt({ title, text, cta = 'Upgrade now' }: { title: string; text?: string; cta?: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-white/95 px-6 py-6 text-center shadow-lg ring-1 ring-slate-200">
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-50 text-amber-600">
        <LockIcon className="h-5 w-5" />
      </span>
      <h3 className="mt-3 text-base font-semibold text-slate-900">{title}</h3>
      {text && <p className="mt-1 max-w-sm text-sm text-slate-600">{text}</p>}
      <Link
        to="/plans"
        className="mt-4 inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none"
      >
        {cta}
      </Link>
    </div>
  )
}
