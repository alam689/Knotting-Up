import { useCallback, useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import Accordion from '../../components/settings/Accordion'
import Badge from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import { useToast } from '../../context/ToastContext'
import { PLAN_FEATURES, PLANS, planName, type Plan, type PlanFeature } from '../../lib/plans'
import { setPlan, StoreError } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { PlanId } from '../../types'

const DURATIONS = [
  { months: 1, label: 'Monthly', discount: 0 },
  { months: 3, label: '3 months', discount: 0.15 },
  { months: 6, label: '6 months', discount: 0.3 },
] as const
type Duration = (typeof DURATIONS)[number]

const RANK: Record<PlanId, number> = { free: 0, gold: 1, platinum: 2 }

const usd = (n: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(n)

function pricing(plan: Plan, d: Duration) {
  const perMonth = Math.round(plan.priceMonthly * (1 - d.discount) * 100) / 100
  const total = Math.round(perMonth * d.months * 100) / 100
  const saved = Math.round((plan.priceMonthly * d.months - total) * 100) / 100
  return { perMonth, total, saved }
}

function Check({ className = 'h-5 w-5 text-green-600' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
    </svg>
  )
}

function Cross({ className = 'h-5 w-5 text-slate-300' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M5.3 5.3a1 1 0 0 1 1.4 0L10 8.6l3.3-3.3a1 1 0 1 1 1.4 1.4L11.4 10l3.3 3.3a1 1 0 0 1-1.4 1.4L10 11.4l-3.3 3.3a1 1 0 0 1-1.4-1.4L8.6 10 5.3 6.7a1 1 0 0 1 0-1.4Z" />
    </svg>
  )
}

function FeatureValue({ value }: { value: boolean | string }) {
  if (value === true)
    return (
      <>
        <Check className="mx-auto h-5 w-5 text-green-600" />
        <span className="sr-only">Included</span>
      </>
    )
  if (value === false)
    return (
      <>
        <Cross className="mx-auto h-5 w-5 text-slate-300" />
        <span className="sr-only">Not included</span>
      </>
    )
  return <span className="text-sm font-medium text-slate-900">{value}</span>
}

const FAQ = [
  {
    q: 'Can I cancel anytime?',
    a: 'Yes. Your membership does not renew automatically in this demo, and in the live service you can turn off renewal from Settings at any time. You keep premium features until the end of the period you paid for.',
  },
  {
    q: 'Do you offer refunds?',
    a: 'If you have not used any premium features, you can request a full refund within 7 days of purchase by contacting support. After that, memberships are non-refundable except where local consumer law requires otherwise.',
  },
  {
    q: 'Is my payment secure?',
    a: 'Payments are handled by a PCI-DSS compliant payment provider. We never see or store your full card details. This demo does not take any payment at all.',
  },
  {
    q: 'What happens to my connections when my plan ends?',
    a: 'Nothing is deleted. Your connections, conversations and shortlist stay, and you can keep chatting with accepted connections on the Free plan. Premium-only features, such as viewing contact details and the higher daily interest limit, are switched off until you upgrade again.',
  },
  {
    q: 'Can I switch between Gold and Platinum?',
    a: 'Yes. Upgrading takes effect immediately. In the live service, any unused time on your current plan is credited towards the new one.',
  },
]

export default function Plans() {
  const { me } = useMe()
  const toast = useToast()
  const [duration, setDuration] = useState<Duration>(DURATIONS[0])
  const [checkout, setCheckout] = useState<Plan | null>(null)
  const [downgrade, setDowngrade] = useState(false)

  const closeCheckout = useCallback(() => setCheckout(null), [])
  const closeDowngrade = useCallback(() => setDowngrade(false), [])

  const apply = (plan: PlanId, message: string) => {
    try {
      setPlan(me.id, plan)
      toast.success(message)
    } catch (e) {
      toast.error(e instanceof StoreError ? e.message : 'Could not change your plan. Please try again.')
    }
  }

  const confirmUpgrade = () => {
    if (!checkout) return
    apply(checkout.id, `Welcome to ${checkout.name}! Your membership is now active.`)
    setCheckout(null)
  }

  const confirmDowngrade = () => {
    apply('free', 'You are now on the Free plan')
    setDowngrade(false)
  }

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-50 via-white to-amber-50 px-5 py-10 text-center ring-1 ring-slate-200 sm:px-8">
        <h1 className="font-display text-3xl font-bold text-slate-900 sm:text-4xl">Choose your plan</h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-600">
          Upgrade to send more interests, see contact details of your connections and stand out in search. You are currently on <strong className="text-slate-900">{planName(me.plan)}</strong>.
        </p>

        <div role="radiogroup" aria-label="Billing period" className="mx-auto mt-6 inline-flex flex-wrap justify-center gap-1 rounded-xl bg-white p-1 ring-1 ring-slate-200">
          {DURATIONS.map((d) => {
            const on = d.months === duration.months
            return (
              <button
                key={d.months}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setDuration(d)}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none ${
                  on ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                {d.label}
                {d.discount > 0 && (
                  <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${on ? 'bg-white/20 text-white' : 'bg-green-100 text-green-700'}`}>−{Math.round(d.discount * 100)}%</span>
                )}
              </button>
            )
          })}
        </div>
        <p className="mt-3 text-xs text-slate-500">Prices in USD; local currency shown at checkout.</p>
      </section>

      {/* Plan cards */}
      <section aria-label="Plans" className="grid gap-6 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const current = plan.id === me.plan
          const { perMonth, total, saved } = pricing(plan, duration)
          const isUpgrade = RANK[plan.id] > RANK[me.plan]
          return (
            <article
              key={plan.id}
              className={`relative flex flex-col rounded-2xl bg-white p-6 ${plan.highlight ? 'shadow-xl ring-2 ring-gold-400 lg:-translate-y-2' : 'ring-1 ring-slate-200'}`}
              aria-labelledby={`plan-${plan.id}`}
            >
              {plan.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gold-500 px-3 py-1 text-xs font-bold whitespace-nowrap text-white shadow">Most popular</span>
              )}
              <div className="flex items-center justify-between gap-2">
                <h2 id={`plan-${plan.id}`} className="font-display text-2xl font-bold text-slate-900">
                  {plan.name}
                </h2>
                {current && <Badge tone="green">Current plan</Badge>}
              </div>
              <p className="mt-1 text-sm text-slate-600">{plan.tagline}</p>

              <div className="mt-5">
                {plan.priceMonthly === 0 ? (
                  <p>
                    <span className="text-4xl font-bold text-slate-900">Free</span>
                  </p>
                ) : (
                  <>
                    <p>
                      <span className="text-4xl font-bold text-slate-900">{usd(perMonth)}</span>
                      <span className="text-sm text-slate-500"> / month</span>
                    </p>
                    <p className="mt-1 text-sm text-slate-600">
                      {duration.months === 1 ? 'Billed monthly' : `${usd(total)} billed every ${duration.months} months`}
                      {saved > 0 && <span className="ml-1 font-semibold text-green-700">· save {usd(saved)}</span>}
                    </p>
                  </>
                )}
              </div>

              <ul className="mt-6 flex-1 space-y-2.5">
                {PLAN_FEATURES.map((f) => {
                  const v = f[plan.id]
                  return (
                    <li key={f.label} className={`flex items-start gap-2 text-sm ${v === false ? 'text-slate-400' : 'text-slate-700'}`}>
                      {v === false ? <Cross className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" /> : <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />}
                      <span>
                        {f.label}
                        {typeof v === 'string' && <span className="font-semibold text-slate-900"> ({v})</span>}
                        {v === false && <span className="sr-only"> (not included)</span>}
                      </span>
                    </li>
                  )
                })}
              </ul>

              <div className="mt-6">
                {current ? (
                  <Button variant="secondary" full disabled>
                    Your current plan
                  </Button>
                ) : plan.id === 'free' ? (
                  <Button variant="ghost" full onClick={() => setDowngrade(true)}>
                    Switch to Free
                  </Button>
                ) : (
                  <Button variant={plan.highlight ? 'primary' : 'secondary'} full onClick={() => setCheckout(plan)}>
                    {isUpgrade ? `Upgrade to ${plan.name}` : `Switch to ${plan.name}`}
                  </Button>
                )}
              </div>
            </article>
          )
        })}
      </section>

      {/* Comparison table (desktop) */}
      <section aria-labelledby="compare-heading" className="hidden md:block">
        <h2 id="compare-heading" className="font-display text-2xl font-bold text-slate-900">
          Compare plans
        </h2>
        <div className="mt-4 overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
          <table className="w-full text-left">
            <caption className="sr-only">Features included in each membership plan</caption>
            <thead className="bg-slate-50">
              <tr>
                <th scope="col" className="px-5 py-3 text-sm font-semibold text-slate-700">
                  Feature
                </th>
                {PLANS.map((p) => (
                  <th key={p.id} scope="col" className={`px-5 py-3 text-center text-sm font-semibold ${p.highlight ? 'text-amber-700' : 'text-slate-700'}`}>
                    {p.name}
                    {p.id === me.plan && <span className="block text-xs font-normal text-slate-500">Current</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {PLAN_FEATURES.map((f: PlanFeature) => (
                <tr key={f.label}>
                  <th scope="row" className="px-5 py-3 text-sm font-normal text-slate-700">
                    {f.label}
                  </th>
                  {PLANS.map((p) => (
                    <td key={p.id} className={`px-5 py-3 text-center ${p.highlight ? 'bg-amber-50/40' : ''}`}>
                      <FeatureValue value={f[p.id]} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="plans-faq" className="mx-auto max-w-3xl">
        <h2 id="plans-faq" className="font-display text-2xl font-bold text-slate-900">
          Frequently asked questions
        </h2>
        <div className="mt-4">
          <Accordion items={FAQ} />
        </div>
        <p className="mt-4 text-sm text-slate-600">
          More questions? Visit{' '}
          <Link to="/help" className="font-semibold text-brand-700 hover:underline">
            Help &amp; FAQ
          </Link>
          .
        </p>
      </section>

      {/* Demo checkout */}
      <Modal
        open={!!checkout}
        onClose={closeCheckout}
        title="Demo checkout"
        footer={
          <>
            <Button variant="ghost" onClick={closeCheckout}>
              Cancel
            </Button>
            <Button onClick={confirmUpgrade}>Activate {checkout?.name}</Button>
          </>
        }
      >
        {checkout && <CheckoutSummary plan={checkout} duration={duration} />}
      </Modal>

      <Modal
        open={downgrade}
        onClose={closeDowngrade}
        title="Switch to the Free plan?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={closeDowngrade}>
              Keep {planName(me.plan)}
            </Button>
            <Button onClick={confirmDowngrade}>Switch to Free</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          You’ll lose premium features such as viewing contact details and the higher daily interest limit (Free allows 5 interests a day). Your connections and conversations are kept.
        </p>
      </Modal>
    </div>
  )
}

function CheckoutSummary({ plan, duration }: { plan: Plan; duration: Duration }) {
  const { perMonth, total, saved } = pricing(plan, duration)
  return (
    <div className="space-y-4">
      <div role="note" className="flex gap-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900 ring-1 ring-amber-200">
        <svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
          <path d="M12 9v3.75m0 3.75h.008M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
        </svg>
        <p>
          <strong>This is a demo.</strong> No payment is taken and no card details are needed. Confirming simply switches your plan in this browser.
        </p>
      </div>
      <dl className="divide-y divide-slate-100 rounded-xl ring-1 ring-slate-200">
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-slate-600">Plan</dt>
          <dd className="font-semibold text-slate-900">{plan.name}</dd>
        </div>
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-slate-600">Duration</dt>
          <dd className="font-semibold text-slate-900">
            {duration.months === 1 ? '1 month' : `${duration.months} months`} × {usd(perMonth)}
          </dd>
        </div>
        {saved > 0 && (
          <div className="flex justify-between px-4 py-3 text-sm">
            <dt className="text-slate-600">Discount ({Math.round(duration.discount * 100)}%)</dt>
            <dd className="font-semibold text-green-700">−{usd(saved)}</dd>
          </div>
        )}
        <div className="flex justify-between px-4 py-3">
          <dt className="font-semibold text-slate-900">Total</dt>
          <dd className="text-lg font-bold text-slate-900">{usd(total)}</dd>
        </div>
      </dl>
      <p className="text-xs text-slate-500">Prices in USD; local currency shown at checkout. Taxes may apply depending on your country.</p>
    </div>
  )
}
