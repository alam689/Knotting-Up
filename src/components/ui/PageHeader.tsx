import type { ReactNode } from 'react'

/**
 * Brand banner at the top of every member page — the same rose gradient,
 * serif heading and decorative rings as the login / sign-up screens.
 */
export default function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 px-6 py-7 shadow-sm sm:px-8 sm:py-8">
      <div className="pointer-events-none absolute -top-16 right-10 h-48 w-48 rounded-full border-[24px] border-gold-400/20" aria-hidden="true" />
      <div className="pointer-events-none absolute -right-16 -bottom-24 h-64 w-64 rounded-full border-[32px] border-white/10" aria-hidden="true" />
      <div className="relative flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-display text-2xl leading-tight font-bold text-white sm:text-3xl">{title}</h1>
          {subtitle && <div className="mt-1.5 text-sm text-brand-100">{subtitle}</div>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-2 rounded-xl bg-white/95 p-1.5 shadow-sm">{actions}</div>}
      </div>
    </div>
  )
}
