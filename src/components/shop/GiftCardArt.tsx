import { formatMoney, type GiftCard } from '../../lib/shop'

export default function GiftCardArt({ card, compact }: { card: GiftCard; compact?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${card.gradient} text-white shadow-sm ${compact ? 'p-5' : 'p-6'}`}>
      <div aria-hidden="true" className="pointer-events-none absolute -top-10 -right-10 h-40 w-40 rounded-full border-[14px] border-white/15" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-12 -left-8 h-36 w-36 rounded-full border border-white/20" />
      <p className="text-xs font-semibold tracking-[0.2em] text-white/80 uppercase">Gift card</p>
      <p className="mt-1 font-display text-2xl font-bold">{card.name}</p>
      <p className="mt-2 max-w-xs text-sm text-white/90">
        {card.priorityInterests} priority interests · {card.boosts} profile {card.boosts === 1 ? 'boost' : 'boosts'} · Never expires
      </p>
      <p className={`font-display font-bold ${compact ? 'mt-4 text-3xl' : 'mt-8 text-4xl'}`}>{formatMoney(card.price)}</p>
    </div>
  )
}
