import type { ReactNode } from 'react'
import { APP_NAME, APP_TAGLINE } from '../config'
import Logo from './Logo'

const YEAR = new Date().getFullYear()

interface Props {
  title: string
  subtitle?: ReactNode
  children: ReactNode
  footer?: ReactNode
}

export default function AuthLayout({ title, subtitle, children, footer }: Props) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Logo light />
        <div className="relative z-10 max-w-md text-white">
          <h2 className="font-display text-4xl leading-tight font-bold">{APP_TAGLINE}.</h2>
          <p className="mt-4 text-brand-100">
            Join {APP_NAME} to meet verified profiles, connect with families and take the next step with confidence.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-brand-50">
            {['Mobile & email verified members', 'You control who sees your photos and contact details', 'Secure sign-in with one-time passwords'].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <svg className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
                </svg>
                {t}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative z-10 text-xs text-brand-200">© {YEAR} {APP_NAME}</p>
        <div className="pointer-events-none absolute -right-24 -bottom-24 h-96 w-96 rounded-full border-[40px] border-white/10" />
        <div className="pointer-events-none absolute -top-16 right-24 h-64 w-64 rounded-full border-[30px] border-gold-400/20" />
      </aside>

      <main className="flex min-w-0 flex-col bg-slate-50">
        <div className="p-6 lg:hidden">
          <Logo />
        </div>
        <div className="flex flex-1 items-center justify-center px-4 pb-12 sm:px-6 lg:py-12">
          <div className="w-full max-w-md">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
              <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
              {subtitle && <p className="mt-1.5 text-sm text-slate-600">{subtitle}</p>}
              <div className="mt-6">{children}</div>
            </div>
            {footer && <div className="mt-6 text-center text-sm text-slate-600">{footer}</div>}
          </div>
        </div>
      </main>
    </div>
  )
}
