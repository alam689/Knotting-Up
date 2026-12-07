import { useLocation } from 'react-router-dom'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import { maskMobile } from '../lib/phone'
import { ageFromDob, maskEmail } from '../lib/validation'

/** Placeholder landing page after login/sign-up. Profile features come next. */
export default function Dashboard() {
  const { user } = useAuth()
  const welcome = (useLocation().state as { welcome?: boolean } | null)?.welcome
  if (!user) return null

  const rows: [string, string, boolean?][] = [
    ['Profile for', user.profileFor],
    ['Gender', user.gender],
    ['Age', `${ageFromDob(user.dob)} years`],
    ['Mobile', maskMobile(user.mobile), user.mobileVerified],
    ['Email', maskEmail(user.email), user.emailVerified],
  ]

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        {welcome && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
            Your account has been created and your mobile and email are verified.
          </div>
        )}
        <h1 className="font-display text-3xl font-bold text-slate-900">Hello, {user.fullName.split(' ')[0]}</h1>
        <p className="mt-2 text-slate-600">Next, complete the profile so we can start suggesting matches.</p>

        <div className="mt-8 rounded-2xl bg-white p-6 ring-1 ring-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Account</h2>
          <dl className="mt-4 divide-y divide-slate-100">
            {rows.map(([k, v, verified]) => (
              <div key={k} className="flex items-center justify-between py-3 text-sm">
                <dt className="text-slate-500">{k}</dt>
                <dd className="flex items-center gap-2 font-medium text-slate-900">
                  {v}
                  {verified && <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-700">Verified</span>}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="mt-6 rounded-2xl border border-dashed border-brand-300 bg-brand-50 p-6 text-center">
          <p className="font-semibold text-brand-800">Profile builder coming soon</p>
          <p className="mt-1 text-sm text-brand-700">Education, career, family details, photos and partner preferences.</p>
        </div>
      </main>
      <Footer />
    </div>
  )
}
