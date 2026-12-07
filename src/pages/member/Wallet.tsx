import { useState } from 'react'
import { Link } from 'react-router-dom'
import Button from '../../components/Button'
import { Input } from '../../components/FormField'
import BoostCard from '../../components/shop/BoostCard'
import EmptyState from '../../components/ui/EmptyState'
import PageHeader from '../../components/ui/PageHeader'
import { useToast } from '../../context/ToastContext'
import { countryName } from '../../lib/format'
import { findGiftItem, formatMoney } from '../../lib/shop'
import { ordersOf, redeemGiftCode, StoreError, walletOf } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { Order } from '../../types'

const card = 'rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6'

const STATUS: Record<Order['status'], { label: string; cls: string }> = {
  paid: { label: 'Paid', cls: 'bg-green-100 text-green-800' },
  processing: { label: 'Preparing', cls: 'bg-amber-100 text-amber-800' },
  shipped: { label: 'Shipped', cls: 'bg-sky-100 text-sky-800' },
}

function OrderRow({ order }: { order: Order }) {
  const toast = useToast()
  const item = order.kind === 'gift-item' ? findGiftItem(order.itemId) : undefined
  const status = STATUS[order.status]
  return (
    <li className="flex flex-wrap items-start gap-4 py-4">
      <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-2xl ${item ? item.tint : 'bg-brand-50'}`} aria-hidden="true">
        {item ? item.art : '🎁'}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-slate-900">
          {order.name}
          {order.quantity > 1 && ` × ${order.quantity}`}
        </p>
        <p className="text-sm text-slate-600">
          {new Date(order.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} · {order.paymentMethod}
        </p>
        {order.delivery && (
          <p className="text-sm text-slate-600">
            To {order.delivery.name}, {order.delivery.city}, {countryName(order.delivery.country)}
          </p>
        )}
        {order.giftCode && (
          <p className="mt-1 text-sm text-slate-700">
            Gift for {order.giftFor}:{' '}
            <button
              type="button"
              className="font-mono font-semibold text-brand-700 hover:underline"
              title="Copy code"
              onClick={() => void navigator.clipboard?.writeText(order.giftCode!).then(() => toast.success('Code copied'))}
            >
              {order.giftCode}
            </button>{' '}
            {order.redeemedBy ? <span className="text-green-700">· Redeemed</span> : <span className="text-slate-500">· Not redeemed yet</span>}
          </p>
        )}
      </div>
      <div className="text-right">
        <p className="font-semibold text-slate-900">{formatMoney(order.total)}</p>
        <span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-semibold ${status.cls}`}>{status.label}</span>
      </div>
    </li>
  )
}

export default function Wallet() {
  const { me, data } = useMe()
  const toast = useToast()
  const wallet = walletOf(data, me.id)
  const orders = ordersOf(data, me.id)
  const [code, setCode] = useState('')
  const [codeError, setCodeError] = useState('')

  const redeem = (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) {
      setCodeError('Enter the code from your gift card')
      return
    }
    try {
      const card = redeemGiftCode(me.id, code)
      toast.success(`${card.name} gift card redeemed`)
      setCode('')
      setCodeError('')
    } catch (err) {
      setCodeError(err instanceof StoreError ? err.message : 'Could not redeem that code')
    }
  }

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="My credits"
        subtitle="Priority interests, profile boosts and everything you've bought."
        actions={
          <Link to="/shop" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700">
            Gift shop
          </Link>
        }
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="credits-title" className={card}>
          <h2 id="credits-title" className="text-lg font-semibold text-slate-900">
            Your credits
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-brand-50 p-4">
              <p className="text-3xl font-bold text-brand-700">{wallet.priorityInterests}</p>
              <p className="mt-1 text-sm font-medium text-brand-900">Priority interests</p>
              <p className="text-xs text-brand-800/80">Shown first, outside your daily limit</p>
            </div>
            <div className="rounded-xl bg-orange-50 p-4">
              <p className="text-3xl font-bold text-orange-700">{wallet.boosts}</p>
              <p className="mt-1 text-sm font-medium text-orange-900">Profile boosts</p>
              <p className="text-xs text-orange-800/80">More views for 30 minutes</p>
            </div>
          </div>

          <form onSubmit={redeem} noValidate className="mt-6 border-t border-slate-100 pt-5">
            <label htmlFor="redeem-code" className="text-sm font-semibold text-slate-900">
              Redeem a gift code
            </label>
            <div className="mt-2 flex gap-2">
              <Input
                id="redeem-code"
                placeholder="KU-XXXX-XXXX-XXXX"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value)
                  setCodeError('')
                }}
                invalid={!!codeError}
                aria-describedby={codeError ? 'redeem-error' : undefined}
                className="font-mono uppercase"
              />
              <Button type="submit" variant="secondary">
                Redeem
              </Button>
            </div>
            {codeError && (
              <p id="redeem-error" role="alert" className="mt-1.5 text-sm text-red-600">
                {codeError}
              </p>
            )}
          </form>
        </section>

        <BoostCard />
      </div>

      <section id="purchases" aria-labelledby="purchases-title" className={`${card} mt-6 scroll-mt-24`}>
        <h2 id="purchases-title" className="text-lg font-semibold text-slate-900">
          Purchase history
        </h2>
        {orders.length ? (
          <ul className="divide-y divide-slate-100">
            {orders.map((o) => (
              <OrderRow key={o.id} order={o} />
            ))}
          </ul>
        ) : (
          <div className="mt-4">
            <EmptyState
              title="No purchases yet"
              text="Gift cards and gift items you buy will appear here."
              action={
                <Link to="/shop" className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                  Visit the gift shop
                </Link>
              }
            />
          </div>
        )}
      </section>
    </div>
  )
}
