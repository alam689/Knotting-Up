import type { Profile } from '../types'

export interface CompletenessSection {
  key: ProfileSectionKey
  label: string
  done: boolean
  weight: number
}

export type ProfileSectionKey = 'basic' | 'background' | 'career' | 'family' | 'lifestyle' | 'about' | 'photos' | 'verify' | 'partner'

export const PROFILE_SECTIONS: { key: ProfileSectionKey; label: string }[] = [
  { key: 'basic', label: 'Basic details' },
  { key: 'background', label: 'Religion & background' },
  { key: 'career', label: 'Education & career' },
  { key: 'family', label: 'Family' },
  { key: 'lifestyle', label: 'Lifestyle & interests' },
  { key: 'about', label: 'About me' },
  { key: 'photos', label: 'Photos' },
  { key: 'verify', label: 'ID verification' },
  { key: 'partner', label: 'Partner preferences' },
]

export function completeness(p: Profile): { percent: number; sections: CompletenessSection[] } {
  const done: Record<ProfileSectionKey, boolean> = {
    basic: !!(p.maritalStatus && p.heightCm && p.country && p.city),
    background: !!(p.religion && p.motherTongue),
    career: !!(p.education && p.occupation),
    family: !!(p.familyType && (p.fatherName || p.motherName || p.fatherOccupation || p.motherOccupation || p.brothers || p.sisters || p.siblings)),
    lifestyle: !!(p.diet && p.smoking && p.drinking && p.hobbies.length),
    about: p.about.trim().length >= 50,
    photos: p.photos.length > 0,
    verify: !!p.idDocument,
    partner: !!p.partner && (p.partner.religions.length > 0 || p.partner.countries.length > 0 || p.partner.notes.trim().length > 0),
  }
  const weights: Record<ProfileSectionKey, number> = { basic: 20, background: 10, career: 15, family: 10, lifestyle: 10, about: 10, photos: 10, verify: 5, partner: 10 }
  const sections = PROFILE_SECTIONS.map((s) => ({ ...s, done: done[s.key], weight: weights[s.key] }))
  const percent = sections.reduce((sum, s) => sum + (s.done ? s.weight : 0), 0)
  return { percent, sections }
}

/** Short reference shown to members instead of the internal id */
export function profileCode(id: string): string {
  return `KU${id.replace(/-/g, '').slice(0, 6).toUpperCase()}`
}
