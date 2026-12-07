import { AGE_RANGE, HEIGHTS_CM } from '../../lib/options'
import { ageFromDob, isOnline } from '../../lib/format'
import { compatibility } from '../../lib/match'
import { isBoosted, settingsOf } from '../../store/store'
import type { AppData, Profile } from '../../types'

export type SortKey = 'best' | 'newest' | 'active' | 'age'

export const SORT_OPTIONS: { key: SortKey; label: string }[] = [
  { key: 'best', label: 'Best match' },
  { key: 'newest', label: 'Newest' },
  { key: 'active', label: 'Recently active' },
  { key: 'age', label: 'Age (young → old)' },
]

/** JSON-serialisable search filters (stored in saved searches). */
export interface SearchFilters {
  ageMin: number
  ageMax: number
  heightMin: number
  heightMax: number
  maritalStatus: string[]
  religions: string[]
  motherTongues: string[]
  countries: string[]
  /** Relative to the member's own country */
  location: LocationScope
  education: string[]
  occupations: string[]
  diet: string[]
  smoking: string[]
  drinking: string[]
  withPhoto: boolean
  verified: boolean
  online: boolean
  keyword: string
  sort: SortKey
}

export type LocationScope = 'any' | 'home' | 'abroad'

export type ListKey = 'maritalStatus' | 'religions' | 'motherTongues' | 'countries' | 'education' | 'occupations' | 'diet' | 'smoking' | 'drinking'

export const HEIGHT_MIN = HEIGHTS_CM[0]
export const HEIGHT_MAX = HEIGHTS_CM[HEIGHTS_CM.length - 1]

export const DEFAULT_FILTERS: SearchFilters = {
  ageMin: AGE_RANGE.min,
  ageMax: AGE_RANGE.max,
  heightMin: HEIGHT_MIN,
  heightMax: HEIGHT_MAX,
  maritalStatus: [],
  religions: [],
  motherTongues: [],
  countries: [],
  location: 'any',
  education: [],
  occupations: [],
  diet: [],
  smoking: [],
  drinking: [],
  withPhoto: false,
  verified: false,
  online: false,
  keyword: '',
  sort: 'best',
}

/** Filters that only premium members may use. */
export const ADVANCED_KEYS = ['education', 'occupations', 'diet', 'smoking', 'drinking', 'online'] as const

export function fromPreferences(me: Profile): SearchFilters {
  const p = me.partner
  return {
    ...DEFAULT_FILTERS,
    ageMin: p.ageMin,
    ageMax: p.ageMax,
    heightMin: p.heightMin,
    heightMax: p.heightMax,
    maritalStatus: [...p.maritalStatus],
    religions: [...p.religions],
    motherTongues: [...p.motherTongues],
    countries: [...p.countries],
    education: [...p.education],
    diet: [...p.diet],
    smoking: [...p.smoking],
    drinking: [...p.drinking],
  }
}

const arr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [])
const num = (v: unknown, d: number) => (typeof v === 'number' && Number.isFinite(v) ? v : d)

/** Rebuilds filters from a stored (unknown-shaped) object, falling back to defaults. */
export function normalizeFilters(raw: Record<string, unknown>): SearchFilters {
  const d = DEFAULT_FILTERS
  const sort = SORT_OPTIONS.some((o) => o.key === raw.sort) ? (raw.sort as SortKey) : d.sort
  return {
    ageMin: num(raw.ageMin, d.ageMin),
    ageMax: num(raw.ageMax, d.ageMax),
    heightMin: num(raw.heightMin, d.heightMin),
    heightMax: num(raw.heightMax, d.heightMax),
    maritalStatus: arr(raw.maritalStatus),
    religions: arr(raw.religions),
    motherTongues: arr(raw.motherTongues),
    countries: arr(raw.countries),
    location: raw.location === 'home' || raw.location === 'abroad' ? raw.location : 'any',
    education: arr(raw.education),
    occupations: arr(raw.occupations),
    diet: arr(raw.diet),
    smoking: arr(raw.smoking),
    drinking: arr(raw.drinking),
    withPhoto: raw.withPhoto === true,
    verified: raw.verified === true,
    online: raw.online === true,
    keyword: typeof raw.keyword === 'string' ? raw.keyword : '',
    sort,
  }
}

/** Removes premium-only criteria (for free members). */
export function stripAdvanced(f: SearchFilters): SearchFilters {
  return { ...f, education: [], occupations: [], diet: [], smoking: [], drinking: [], online: false }
}

/** Number of filter criteria that differ from the defaults (keyword and sort excluded). */
export function activeFilterCount(f: SearchFilters): number {
  let n = 0
  if (f.ageMin !== DEFAULT_FILTERS.ageMin || f.ageMax !== DEFAULT_FILTERS.ageMax) n++
  if (f.heightMin !== DEFAULT_FILTERS.heightMin || f.heightMax !== DEFAULT_FILTERS.heightMax) n++
  const lists: ListKey[] = ['maritalStatus', 'religions', 'motherTongues', 'countries', 'education', 'occupations', 'diet', 'smoking', 'drinking']
  for (const k of lists) if (f[k].length) n++
  if (f.location !== 'any') n++
  if (f.withPhoto) n++
  if (f.verified) n++
  if (f.online) n++
  return n
}

const inList = (list: string[], value: string) => !list.length || list.includes(value)

export function applyFilters(data: AppData, me: Profile, profiles: Profile[], f: SearchFilters, now: number): Profile[] {
  const kw = f.keyword.trim().toLowerCase()
  const out = profiles.filter((p) => {
    const age = ageFromDob(p.dob)
    if (age < f.ageMin || age > f.ageMax) return false
    if ((f.heightMin > HEIGHT_MIN || f.heightMax < HEIGHT_MAX) && (!p.heightCm || p.heightCm < f.heightMin || p.heightCm > f.heightMax)) return false
    if (!inList(f.maritalStatus, p.maritalStatus)) return false
    if (!inList(f.religions, p.religion)) return false
    if (!inList(f.motherTongues, p.motherTongue)) return false
    if (f.location === 'home' && me.country && p.country !== me.country) return false
    if (f.location === 'abroad' && me.country && p.country === me.country) return false
    if (f.location !== 'home' && !inList(f.countries, p.country)) return false
    if (!inList(f.education, p.education)) return false
    if (!inList(f.occupations, p.occupation)) return false
    if (!inList(f.diet, p.diet)) return false
    if (!inList(f.smoking, p.smoking)) return false
    if (!inList(f.drinking, p.drinking)) return false
    if (f.withPhoto && !p.photos.length) return false
    if (f.verified && !(p.idVerified || p.mobileVerified)) return false
    if (f.online && !(settingsOf(data, p.id).showOnlineStatus && isOnline(p, now))) return false
    if (kw) {
      const hay = [p.fullName, p.city, p.occupation, p.about].join(' ').toLowerCase()
      if (!hay.includes(kw)) return false
    }
    return true
  })
  switch (f.sort) {
    case 'newest':
      return out.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    case 'active':
      return out.sort((a, b) => b.lastActiveAt.localeCompare(a.lastActiveAt))
    case 'age':
      return out.sort((a, b) => b.dob.localeCompare(a.dob))
    default: {
      // Boosted members first, then best compatibility
      const scores = new Map(out.map((p) => [p.id, compatibility(me, p).score + (isBoosted(p, now) ? 1000 : 0)]))
      return out.sort((a, b) => scores.get(b.id)! - scores.get(a.id)!)
    }
  }
}
