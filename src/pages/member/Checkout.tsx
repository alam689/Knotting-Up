import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Button from '../../components/Button'
import { Field, Input, Select } from '../../components/FormField'
import { inputClass } from '../../components/inputClass'
import GiftCardArt from '../../components/shop/GiftCardArt'
import PageHeader from '../../components/ui/PageHeader'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { COUNTRIES } from '../../lib/phone'
import { findGiftCard, findGiftItem, formatMoney, PAYMENT_METHODS } from '../../lib/shop'
import { buyGiftCard, buyGiftItem, StoreError } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { Order } from '../../types'

const card = 'rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6'

export default function Checkout() {
  const { me } = useMe()
  const { user } = useAuth()
  const toast = useToast()
  const [params] = useSearchParams()
  const giftCard = findGiftCard(params.get('card') ?? '')
  const item = findGiftItem(params.get('item') ?? '')

  const [recipient, setRecipient] = useState<'me' | 'gift'>('me')
  const [giftFor, setGiftFor] = useState('')
  const [qty, setQty] = useState(1)
  const [delivery, setDelivery] = useState({ name: '', address: '', city: '', country: me.country, note: '' })
  const [method, setMethod] = useState<string>(PAYMENT_METHODS[0].id)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState<Order | null>(null)

  if (!giftCard && !item) {
    return (
      <div className={`${card} mx-auto max-w-lg text-center`}>
        <p className="font-semibold text-slate-900">That item isn't in the shop any more.</p>
        <Link to="/shop" className="mt-4 inline-block text-sm font-semibold text-brand-700 hover:underline">
          Back to the gift shop
        </Link>
      </div>
    )
  }

  const total = giftCard ? giftCard.price : item!.price * qty
  const setD = (k: keyof typeof delivery, v: string) => {
    setDelivery((d) => ({ ...d, [k]: v }))
    setErrors((e) => ({ ...e, [k]: '' }))
  }

  const pay = (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (giftCard && recipient === 'gift' && giftFor.trim().length < 2) errs.giftFor = 'Please enter who the gift is for'
    if (item) {
      if (delivery.name.trim().length < 2) errs.name = "Please enter the recipient's name"
      if (delivery.address.trim().length < 5) errs.address = 'Please enter the delivery address'
      if (!delivery.city.trim()) errs.city = 'Please enter the city'
      if (!delivery.country) errs.country = 'Please choose the country'
    }
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      document.getElementById(`co-${first}`)?.focus()
      return
    }
    const methodLabel = PAYMENT_METHODS.find((m) => m.id === method)?.label ?? method
    setBusy(true)
    // Demo: pretend the payment provider takes a moment
    setTimeout(() => {
      try {
        const order = giftCard
          ? buyGiftCard(me.id, giftCard.id, methodLabel, recipient === 'gift' ? giftFor : undefined)
          : buyGiftItem(me.id, item!.id, qty, methodLabel, {
              name: delivery.name.trim(),
              address: delivery.address.trim(),
              city: delivery.city.trim(),
              country: delivery.country,
              note: delivery.note.trim(),
            })
        setDone(order)
        window.scrollTo({ top: 0, behavior: 'smooth' })
      } catch (err) {
        toast.error(err instanceof StoreError ? err.message : 'Payment could not be completed')
      } finally {
        setBusy(false)
      }
    }, 900)
  }

  if (done) {
    return (
      <div className="mx-auto max-w-lg">
        <div className={`${card} text-center`}>
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700" aria-hidden="true">
            ✓
          </div>
          <h1 className="mt-4 font-display text-2xl font-bold text-slate-900">Thank you!</h1>
          <p className="mt-1 text-sm text-slate-600">
            {formatMoney(done.total)} paid with {done.paymentMethod}.
          </p>
          {done.giftCode ? (
            <div className="mt-5 rounded-xl bg-brand-50 p-4 text-left">
              <p className="text-sm text-brand-800">
                Share this code with <strong>{done.giftFor}</strong>. They redeem it from <em>My credits</em> after signing in.
              </p>
              <p className="mt-3 rounded-lg bg-white px-3 py-2 text-center font-mono text-lg font-bold tracking-widest text-slate-900 ring-1 ring-brand-200 select-all">{done.giftCode}</p>
              <button
                type="button"
                className="mt-2 w-full text-sm font-semibold text-brand-700 hover:underline"
                onClick={() => {
                  void navigator.clipboard?.writeText(done.giftCode!).then(() => toast.success('Code copied'))
                }}
              >
                Copy code
              </button>
            </div>
          ) : done.kind === 'gift-card' ? (
            <p className="mt-4 text-sm text-slate-700">Your credits have been added to your account.</p>
          ) : (
            <p className="mt-4 text-sm text-slate-700">
              We're preparing your order for delivery to {done.delivery?.name} in {done.delivery?.city}. You'll get a notification when it ships.
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/wallet" className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              My credits & orders
            </Link>
            <Link to="/shop" className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Keep shopping
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader title="Checkout" subtitle="Demo mode: no payment is taken and no card details are asked for." />
      <form noValidate onSubmit={pay} className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-6">
          {giftCard ? (
            <section className={card} aria-labelledby="co-who">
              <h2 id="co-who" className="font-display text-xl font-semibold text-slate-900">
                Who is it for?
              </h2>
              <div role="radiogroup" className="mt-4 grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ['me', 'For me', 'Credits are added to your account now'],
                    ['gift', 'As a gift', 'You get a code to send to them'],
                  ] as const
                ).map(([value, label, hint]) => (
                  <label
                    key={value}
                    className={`cursor-pointer rounded-xl p-4 ring-1 transition has-[:focus-visible]:ring-4 ${recipient === value ? 'bg-brand-50 ring-brand-500' : 'ring-slate-200 hover:bg-slate-50'}`}
                  >
                    <input type="radio" name="recipient" value={value} checked={recipient === value} onChange={() => setRecipient(value)} className="sr-only" />
                    <span className="block text-sm font-semibold text-slate-900">{label}</span>
                    <span className="block text-xs text-slate-600">{hint}</span>
                  </label>
                ))}
              </div>
              {recipient === 'gift' && (
                <div className="mt-4 max-w-sm">
                  <Field label="Their name" id="co-giftFor" error={errors.giftFor}>
                    <Input id="co-giftFor" maxLength={60} value={giftFor} onChange={(e) => setGiftFor(e.target.value)} invalid={!!errors.giftFor} />
                  </Field>
                </div>
              )}
            </section>
          ) : (
            <section className={card} aria-labelledby="co-delivery">
              <h2 id="co-delivery" className="font-display text-xl font-semibold text-slate-900">
                Delivery
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Field label="Recipient's name" id="co-name" error={errors.name}>
                  <Input id="co-name" autoComplete="off" maxLength={60} value={delivery.name} onChange={(e) => setD('name', e.target.value)} invalid={!!errors.name} />
                </Field>
                <Field label="Quantity" id="co-qty">
                  <Select id="co-qty" value={qty} onChange={(e) => setQty(Number(e.target.value))}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </Select>
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Address" id="co-address" error={errors.address}>
                    <Input id="co-address" autoComplete="off" maxLength={120} value={delivery.address} onChange={(e) => setD('address', e.target.value)} invalid={!!errors.address} />
                  </Field>
                </div>
                <Field label="City" id="co-city" error={errors.city}>
                  <Input id="co-city" autoComplete="off" maxLength={60} value={delivery.city} onChange={(e) => setD('city', e.target.value)} invalid={!!errors.city} />
                </Field>
                <Field label="Country" id="co-country" error={errors.country}>
                  <Select id="co-country" value={delivery.country} onChange={(e) => setD('country', e.target.value)} invalid={!!errors.country}>
                    <option value="">Select country</option>
                    {COUNTRIES.map((c) => (
                      <option key={c.iso} value={c.iso}>
                        {c.name}
                      </option>
                    ))}
                  </Select>
                </Field>
                <div className="sm:col-span-2">
                  <label htmlFor="co-note" className="mb-1.5 block text-sm font-medium text-slate-700">
                    Gift message (optional)
                  </label>
                  <textarea id="co-note" rows={3} maxLength={300} value={delivery.note} onChange={(e) => setD('note', e.target.value)} className={`w-full resize-y ${inputClass(false)}`} />
                </div>
              </div>
            </section>
          )}

          <section className={card} aria-labelledby="co-contact">
            <h2 id="co-contact" className="font-display text-xl font-semibold text-slate-900">
              Contact details
            </h2>
            <div className="mt-3 space-y-1 rounded-xl bg-slate-50 p-4 text-sm text-slate-700">
              <p className="font-semibold text-slate-900">{me.fullName}</p>
              {user?.email && <p>{user.email}</p>}
              {user?.mobile && <p>{user.mobile}</p>}
            </div>
            <p className="mt-2 text-xs text-slate-500">Your receipt goes to these details.</p>
          </section>

          <fieldset className={card}>
            <legend className="sr-only">Payment method</legend>
            <h2 className="font-display text-xl font-semibold text-slate-900">Payment method</h2>
            <div className="mt-4 space-y-2">
              {PAYMENT_METHODS.map((m) => (
                <label
                  key={m.id}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl p-4 ring-1 transition has-[:focus-visible]:ring-4 ${method === m.id ? 'bg-brand-50 ring-brand-500' : 'ring-slate-200 hover:bg-slate-50'}`}
                >
                  <input type="radio" name="method" value={m.id} checked={method === m.id} onChange={() => setMethod(m.id)} className="h-4 w-4 accent-brand-600" />
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">{m.label}</span>
                    <span className="block text-xs text-slate-600">{m.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        </div>

        <aside className="min-w-0">
          <div className={`${card} lg:sticky lg:top-24`}>
            <h2 className="font-display text-xl font-semibold text-slate-900">Order summary</h2>
            <div className="mt-4">
              {giftCard ? (
                <GiftCardArt card={giftCard} compact />
              ) : (
                <div className={`flex aspect-[3/2] items-center justify-center rounded-2xl ${item!.tint}`}>
                  <span className="text-6xl" role="img" aria-label={item!.name}>
                    {item!.art}
                  </span>
                </div>
              )}
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-slate-600">
                  {giftCard ? `${giftCard.name} gift card` : item!.name} × {giftCard ? 1 : qty}
                </dt>
                <dd className="font-medium text-slate-900">{formatMoney(total)}</dd>
              </div>
              {item && (
                <div className="flex justify-between gap-3">
                  <dt className="text-slate-600">Delivery</dt>
                  <dd className="font-medium text-green-700">Free</dd>
                </div>
              )}
              <div className="flex justify-between gap-3 border-t border-slate-100 pt-3 text-base">
                <dt className="font-semibold text-slate-900">Total</dt>
                <dd className="font-bold text-brand-700">{formatMoney(total)}</dd>
              </div>
            </dl>
            {giftCard && recipient === 'me' && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-xs text-slate-600">Your credits are added as soon as payment goes through — nothing to redeem.</p>}
            <Button type="submit" className="mt-5 w-full" disabled={busy}>
              {busy ? 'Processing…' : `Pay ${formatMoney(total)}`}
            </Button>
            <Link to="/shop" className="mt-3 block text-center text-sm font-medium text-slate-600 hover:underline">
              Back to shop
            </Link>
          </div>
        </aside>
      </form>
    </div>
  )
}
