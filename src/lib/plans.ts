import type { PlanId } from '../types'

export interface Plan {
  id: PlanId
  name: string
  /** USD per month; 0 for free */
  priceMonthly: number
  tagline: string
  highlight?: boolean
}

export const PLANS: Plan[] = [
  { id: 'free', name: 'Free', priceMonthly: 0, tagline: 'Get started and explore' },
  { id: 'gold', name: 'Gold', priceMonthly: 19, tagline: 'Connect faster', highlight: true },
  { id: 'platinum', name: 'Platinum', priceMonthly: 39, tagline: 'The complete experience' },
]

export type PlanFeature = { label: string; free: boolean | string; gold: boolean | string; platinum: boolean | string }

export const PLAN_FEATURES: PlanFeature[] = [
  { label: 'Create profile & add photos', free: true, gold: true, platinum: true },
  { label: 'Search & daily matches', free: true, gold: true, platinum: true },
  { label: 'Send interests', free: '5 / day', gold: '50 / day', platinum: 'Unlimited' },
  { label: 'Chat with accepted connections', free: true, gold: true, platinum: true },
  { label: 'See who viewed your profile', free: 'Last 3', gold: true, platinum: true },
  { label: 'View contact details of connections', free: false, gold: true, platinum: true },
  { label: 'Advanced search filters', free: false, gold: true, platinum: true },
  { label: 'Profile highlighted in search', free: false, gold: false, platinum: true },
  { label: 'Priority customer support', free: false, gold: false, platinum: true },
]

export const DAILY_INTEREST_LIMIT: Record<PlanId, number> = { free: 5, gold: 50, platinum: Infinity }

export const isPremium = (plan: PlanId) => plan !== 'free'
export const planName = (plan: PlanId) => PLANS.find((p) => p.id === plan)?.name ?? plan
