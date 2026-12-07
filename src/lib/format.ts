import type { HeightUnit, Profile } from '../types'
import { findCountry } from './phone'
import { ageFromDob } from './validation'

export { ageFromDob }

export function formatHeight(cm: number | null | undefined, unit: HeightUnit = 'cm'): string {
  if (!cm) return '—'
  if (unit === 'cm') return `${cm} cm`
  const totalIn = Math.round(cm / 2.54)
  return `${Math.floor(totalIn / 12)}′ ${totalIn % 12}″`
}

/** Both units, e.g. "5′ 7″ (170 cm)" */
export const formatHeightBoth = (cm: number | null | undefined) => (cm ? `${formatHeight(cm, 'ft')} (${cm} cm)` : '—')

export const countryName = (iso: string) => (iso ? findCountry(iso)?.name ?? iso : '')

export function locationOf(p: Pick<Profile, 'city' | 'country'>): string {
  return [p.city, countryName(p.country)].filter(Boolean).join(', ')
}

export function firstName(p: Pick<Profile, 'fullName'>): string {
  return p.fullName.trim().split(/\s+/)[0] ?? ''
}

/** "Sarah A." — surname initial only, for privacy in lists */
export function displayName(p: Pick<Profile, 'fullName'>): string {
  const parts = p.fullName.trim().split(/\s+/)
  return parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0] ?? ''
}

export function timeAgo(iso: string, now = Date.now()): string {
  const s = Math.max(0, Math.round((now - new Date(iso).getTime()) / 1000))
  if (s < 60) return 'just now'
  const m = Math.round(s / 60)
  if (m < 60) return `${m} min ago`
  const h = Math.round(m / 60)
  if (h < 24) return `${h} hr ago`
  const d = Math.round(h / 24)
  if (d < 7) return `${d} day${d === 1 ? '' : 's'} ago`
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}

/** Online = active within the last 10 minutes */
export const isOnline = (p: Pick<Profile, 'lastActiveAt'>, now = Date.now()) =>
  now - new Date(p.lastActiveAt).getTime() < 10 * 60 * 1000

export function lastSeen(p: Pick<Profile, 'lastActiveAt'>): string {
  return isOnline(p) ? 'Online now' : `Active ${timeAgo(p.lastActiveAt)}`
}

export const formatTime = (iso: string) => new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })
