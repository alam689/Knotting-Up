/** Gift shop catalogue. Prices are in USD (demo only, no real payments). */

export interface GiftCard {
  id: string
  name: string
  price: number
  priorityInterests: number
  boosts: number
  /** Tailwind gradient classes for the card art */
  gradient: string
}

export const GIFT_CARDS: GiftCard[] = [
  { id: 'starter', name: 'Starter', price: 9, priorityInterests: 3, boosts: 1, gradient: 'from-pink-600 via-rose-500 to-rose-400' },
  { id: 'classic', name: 'Classic', price: 24, priorityInterests: 10, boosts: 3, gradient: 'from-teal-700 via-teal-600 to-emerald-500' },
  { id: 'premium', name: 'Premium', price: 59, priorityInterests: 30, boosts: 8, gradient: 'from-brand-800 via-brand-600 to-fuchsia-500' },
  { id: 'royal', name: 'Royal', price: 99, priorityInterests: 60, boosts: 15, gradient: 'from-amber-800 via-amber-600 to-amber-500' },
]

export interface GiftItem {
  id: string
  name: string
  description: string
  price: number
  /** Emoji shown as the product art */
  art: string
  /** Tailwind background for the art panel */
  tint: string
  category: 'Rings' | 'Flowers & treats' | 'Keepsakes'
}

export const GIFT_ITEMS: GiftItem[] = [
  { id: 'silver-signet', name: 'Sterling silver signet ring', description: 'A brushed sterling silver signet ring with a polished face — simple and timeless.', price: 189, art: '💍', tint: 'bg-slate-100', category: 'Rings' },
  { id: 'diamond-band', name: 'Classic diamond band', description: 'A slender silver band set with a single brilliant-cut diamond.', price: 249, art: '💎', tint: 'bg-sky-50', category: 'Rings' },
  { id: 'gold-set', name: 'His & hers gold ring set', description: 'A matching pair of 18k gold-plated rings, gift boxed for the couple.', price: 399, art: '💞', tint: 'bg-amber-50', category: 'Rings' },
  { id: 'rose-bouquet', name: 'Two dozen red roses', description: 'Fresh long-stem roses, hand-tied and delivered in a keepsake box.', price: 59, art: '🌹', tint: 'bg-rose-50', category: 'Flowers & treats' },
  { id: 'chocolate-hamper', name: 'Celebration hamper', description: 'Fine chocolates, dates, sweets and a hand-written card in a woven basket.', price: 79, art: '🍫', tint: 'bg-orange-50', category: 'Flowers & treats' },
  { id: 'cake', name: 'Engagement cake', description: 'A two-tier vanilla and rose cake, delivered fresh on the day you choose.', price: 69, art: '🎂', tint: 'bg-pink-50', category: 'Flowers & treats' },
  { id: 'watch-set', name: 'Couple watch set', description: 'His and hers minimalist watches with engraved backs.', price: 299, art: '⌚', tint: 'bg-stone-100', category: 'Keepsakes' },
  { id: 'photo-frame', name: 'Engraved photo frame', description: 'A silver-finish frame engraved with both names and the date.', price: 39, art: '🖼️', tint: 'bg-violet-50', category: 'Keepsakes' },
  { id: 'perfume-set', name: 'Perfume duo', description: 'A pair of signature fragrances, one for each of them.', price: 119, art: '🌸', tint: 'bg-fuchsia-50', category: 'Keepsakes' },
]

export const PAYMENT_METHODS = [
  { id: 'card', label: 'Credit or debit card', hint: 'Visa, Mastercard, Amex' },
  { id: 'paypal', label: 'PayPal', hint: 'Pay with your PayPal balance' },
  { id: 'apple', label: 'Apple Pay', hint: 'On supported devices' },
  { id: 'google', label: 'Google Pay', hint: 'On supported devices' },
  { id: 'wallet', label: 'Mobile wallet', hint: 'Local wallets where available' },
] as const

export const findGiftCard = (id: string) => GIFT_CARDS.find((c) => c.id === id)
export const findGiftItem = (id: string) => GIFT_ITEMS.find((c) => c.id === id)

export const formatMoney = (usd: number) => new Intl.NumberFormat(undefined, { style: 'currency', currency: 'USD', maximumFractionDigits: usd % 1 ? 2 : 0 }).format(usd)

/** How long a profile boost lasts */
export const BOOST_MINUTES = 30
