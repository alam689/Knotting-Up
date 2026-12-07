import type { PartnerPreferences, Profile } from '../types'
import { countryName, formatHeightBoth } from './format'
import { ageFromDob } from './validation'

export interface MatchItem {
  label: string
  /** What the viewer is looking for */
  wanted: string
  /** What the other profile has */
  value: string
  matched: boolean
}

export interface Compatibility {
  /** 0-100 */
  score: number
  /** How well `other` fits `me`'s preferences */
  items: MatchItem[]
  /** Whether `me` fits `other`'s preferences, 0-100 */
  reverseScore: number
}

const anyList = (list: string[], format: (s: string) => string = (s) => s) =>
  list.length ? list.map(format).join(', ') : 'Any'

/** Checks `p` against preferences; only criteria that are set (not "Any") count. */
export function preferenceItems(prefs: PartnerPreferences, p: Profile): MatchItem[] {
  const items: MatchItem[] = []
  const age = ageFromDob(p.dob)
  items.push({ label: 'Age', wanted: `${prefs.ageMin}–${prefs.ageMax}`, value: `${age}`, matched: age >= prefs.ageMin && age <= prefs.ageMax })
  if (p.heightCm) {
    items.push({
      label: 'Height',
      wanted: `${formatHeightBoth(prefs.heightMin)} – ${formatHeightBoth(prefs.heightMax)}`,
      value: formatHeightBoth(p.heightCm),
      matched: p.heightCm >= prefs.heightMin && p.heightCm <= prefs.heightMax,
    })
  }
  const listItem = (label: string, wanted: string[], value: string, fmt?: (s: string) => string) => {
    if (!wanted.length || !value) return
    items.push({ label, wanted: anyList(wanted, fmt), value: fmt ? fmt(value) : value, matched: wanted.includes(value) })
  }
  listItem('Marital status', prefs.maritalStatus, p.maritalStatus)
  listItem('Religion', prefs.religions, p.religion)
  listItem('Mother tongue', prefs.motherTongues, p.motherTongue)
  listItem('Living in', prefs.countries, p.country, countryName)
  listItem('Education', prefs.education, p.education)
  listItem('Diet', prefs.diet, p.diet)
  listItem('Smoking', prefs.smoking, p.smoking)
  listItem('Drinking', prefs.drinking, p.drinking)
  return items
}

const pct = (items: MatchItem[]) => (items.length ? Math.round((items.filter((i) => i.matched).length / items.length) * 100) : 100)

export function compatibility(me: Profile, other: Profile): Compatibility {
  const items = preferenceItems(me.partner, other)
  const reverseScore = pct(preferenceItems(other.partner, me))
  const score = Math.round(pct(items) * 0.7 + reverseScore * 0.3)
  return { score, items, reverseScore }
}

/** True when both people fit each other's age (and set) preferences reasonably well. */
export const isMutualMatch = (me: Profile, other: Profile) => {
  const c = compatibility(me, other)
  return pct(c.items) >= 70 && c.reverseScore >= 70
}

export function defaultPreferences(gender: Profile['gender'], age: number): PartnerPreferences {
  const ageMin = Math.max(18, gender === 'Male' ? age - 7 : age - 2)
  const ageMax = Math.min(80, gender === 'Male' ? age + 2 : age + 8)
  return {
    ageMin,
    ageMax,
    heightMin: gender === 'Male' ? 145 : 160,
    heightMax: gender === 'Male' ? 185 : 200,
    maritalStatus: ['Never married'],
    religions: [],
    motherTongues: [],
    countries: [],
    education: [],
    diet: [],
    smoking: [],
    drinking: [],
    notes: '',
  }
}
