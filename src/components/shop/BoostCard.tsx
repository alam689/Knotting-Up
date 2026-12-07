import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { BOOST_MINUTES } from '../../lib/shop'
import { timeAgo } from '../../lib/format'
import { isBoosted, startBoost, StoreError, walletOf } from '../../store/store'
import { useMe } from '../../store/useMe'

/** Profile boost status, with a live countdown while a boost runs. */
export default function BoostCard() {
  const { me, data } = useMe()
  const toast = useToast()
  const wallet = walletOf(data, me.id)
  const [now, setNow] = useState(() => Date.now())
  const active = isBoosted(me, now)

  useEffect(() => {
    if (!active) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [active])

  const left = active ? Math.max(0, new Date(me.boostUntil).getTime() - now) : 0
  const mm = Math.floor(left / 60000)
  const ss = Math.floor((left % 60000) / 1000)
  const pct = active ? Math.round((left / (BOOST_MINUTES * 60000)) * 100) : 0

  const boost = () => {
    try {
      startBoost(me.id)
      setNow(Date.now())
      toast.success(`Your profile is boosted for ${BOOST_MINUTES} minutes`)
    } catch (err) {
      toast.error(err instanceof StoreError ? err.message : 'Could not start a boost')
    }
  }

  return (
    <section aria-labelledby="boost-title" className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-white" aria-hidden="true">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor">
              <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
            </svg>
          </span>
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Profile boost</p>
            <h2 id="boost-title" className="text-lg font-semibold text-slate-900">
              {active ? 'Boost running' : 'No boost running'}
            </h2>
          </div>
        </div>
        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${active ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'}`}>{active ? 'Live' : 'Idle'}</span>
      </div>

      <div className="mt-5 flex items-center gap-5">
        <div
          className="relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full"
          style={{ background: `conic-gradient(rgb(234 88 12) ${pct}%, rgb(241 245 249) 0)` }}
          aria-hidden="true"
        >
          <div className="flex h-[80px] w-[80px] flex-col items-center justify-center rounded-full bg-white">
            {active ? (
              <span className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                {mm}:{String(ss).padStart(2, '0')}
              </span>
            ) : (
              <>
                <span className="text-2xl font-bold text-slate-900">{wallet.boosts}</span>
                <span className="text-[11px] text-slate-500">left</span>
              </>
            )}
          </div>
        </div>
        <dl className="flex-1 space-y-1.5 text-sm">
          <div className="flex justify-between gap-2">
            <dt className="text-slate-600">Boosts left</dt>
            <dd className="font-semibold text-slate-900">{wallet.boosts}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-600">Boosts used</dt>
            <dd className="font-semibold text-slate-900">{wallet.boostsUsed}</dd>
          </div>
          <div className="flex justify-between gap-2">
            <dt className="text-slate-600">Last boost</dt>
            <dd className="font-semibold text-slate-900">{wallet.lastBoostAt ? timeAgo(wallet.lastBoostAt) : 'Never'}</dd>
          </div>
        </dl>
      </div>
      {active && <p className="sr-only" role="status">{`${mm} minutes left on your boost`}</p>}

      {active ? (
        <p className="mt-5 rounded-xl bg-orange-50 p-3 text-sm text-orange-800">You're shown first to more members until the timer runs out. Watch your profile visitors.</p>
      ) : wallet.boosts > 0 ? (
        <button
          type="button"
          onClick={boost}
          className="mt-5 w-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-sm hover:from-orange-600 hover:to-orange-700 focus-visible:ring-4 focus-visible:ring-orange-200 focus-visible:outline-none"
        >
          Boost my profile for {BOOST_MINUTES} minutes
        </button>
      ) : (
        <Link
          to="/shop"
          className="mt-5 block w-full rounded-full bg-gradient-to-r from-orange-500 to-orange-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-sm hover:from-orange-600 hover:to-orange-700"
        >
          Get boosts in the gift shop
        </Link>
      )}
    </section>
  )
}
