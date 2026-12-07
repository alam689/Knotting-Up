import { Link, useSearchParams } from 'react-router-dom'
import PageHeader from '../../components/ui/PageHeader'
import Tabs from '../../components/ui/Tabs'
import GiftCardArt from '../../components/shop/GiftCardArt'
import { formatMoney, GIFT_CARDS, GIFT_ITEMS } from '../../lib/shop'

type TabKey = 'cards' | 'items'

const buyBtn =
  'inline-flex items-center justify-center rounded-full bg-white px-5 py-2 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-slate-100 focus-visible:ring-4 focus-visible:ring-white/60 focus-visible:outline-none'

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const tab: TabKey = params.get('tab') === 'items' ? 'items' : 'cards'

  return (
    <div>
      <PageHeader
        title="Gift shop"
        subtitle="Credits that help you stand out, and wedding gifts for couples who just said yes."
        actions={
          <Link to="/wallet" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">
            My credits & orders
          </Link>
        }
      />
      <Tabs
        label="Shop sections"
        tabs={[
          { key: 'cards', label: 'Gift cards' },
          { key: 'items', label: 'Gift items' },
        ]}
        active={tab}
        onChange={(k) => setParams(k === 'cards' ? {} : { tab: k }, { replace: true })}
      />

      {tab === 'cards' ? (
        <div className="mt-6" role="tabpanel" aria-label="Gift cards">
          <p className="mb-4 max-w-2xl text-sm text-slate-600">
            Buy a card for yourself and the credits are added straight away, or send it to a friend or family member as a gift code. <strong>Priority interests</strong> go to the top of
            the other person's list and don't count towards your daily limit. A <strong>profile boost</strong> puts you in front of more members for 30 minutes.
          </p>
          <ul className="grid gap-4 sm:grid-cols-2">
            {GIFT_CARDS.map((card) => (
              <li key={card.id} className="relative">
                <GiftCardArt card={card} />
                <Link to={`/shop/checkout?card=${card.id}`} className={`${buyBtn} absolute right-5 bottom-6`} aria-label={`Buy the ${card.name} gift card`}>
                  Buy now
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="mt-6" role="tabpanel" aria-label="Gift items">
          <div className="mb-6 rounded-2xl bg-white px-6 py-8 text-center ring-1 ring-slate-200">
            <p className="font-display text-2xl text-slate-900 sm:text-3xl">
              Wedding gifts for the couple who just said <span className="text-brand-700 italic">yes</span>
            </p>
            <p className="mt-2 text-sm text-slate-600">Gift wrapped and delivered worldwide, with your message.</p>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {GIFT_ITEMS.map((item) => (
              <li key={item.id} className="flex flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200">
                <div className={`flex aspect-[4/3] items-center justify-center ${item.tint}`}>
                  <span className="text-7xl" role="img" aria-label={item.name}>
                    {item.art}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">{item.category}</p>
                  <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">{item.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-slate-600">{item.description}</p>
                  <div className="mt-auto flex items-center justify-between pt-4">
                    <span className="text-lg font-bold text-slate-900">{formatMoney(item.price)}</span>
                    <Link
                      to={`/shop/checkout?item=${item.id}`}
                      className="rounded-full bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none"
                      aria-label={`Buy ${item.name}`}
                    >
                      Buy
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
