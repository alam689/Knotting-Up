import type { Gender } from '../types'

/*
 * Optional demo photos for the fictional sample members.
 * Drop image files into src/assets/demo-portraits/bride/ and .../groom/
 * (jpg, png or webp). Start each file name with the look it shows, so a
 * member gets a face that fits their background:
 *   south-asian-…, european-…, east-asian-…, african-…, middle-eastern-…, latino-…
 * A member whose look has no photo yet gets any photo of their gender.
 */
export type Look = 'south-asian' | 'european' | 'east-asian' | 'african' | 'middle-eastern' | 'latino'
const LOOKS: Look[] = ['south-asian', 'european', 'east-asian', 'african', 'middle-eastern', 'latino']

const LANGUAGE_LOOK: Record<string, Look> = {
  Bengali: 'south-asian', Hindi: 'south-asian', Urdu: 'south-asian', Punjabi: 'south-asian', Tamil: 'south-asian',
  Telugu: 'south-asian', Gujarati: 'south-asian', Marathi: 'south-asian', Malayalam: 'south-asian', Kannada: 'south-asian',
  Nepali: 'south-asian', Sinhala: 'south-asian',
  English: 'european', French: 'european', German: 'european', Dutch: 'european', Italian: 'european', Polish: 'european',
  Russian: 'european', Ukrainian: 'european', Greek: 'european',
  'Chinese (Mandarin)': 'east-asian', 'Chinese (Cantonese)': 'east-asian', Japanese: 'east-asian', Korean: 'east-asian',
  Filipino: 'east-asian', Malay: 'east-asian', Indonesian: 'east-asian', Thai: 'east-asian', Vietnamese: 'east-asian',
  Swahili: 'african', Yoruba: 'african', Somali: 'african',
  Arabic: 'middle-eastern', Persian: 'middle-eastern', Turkish: 'middle-eastern',
  Spanish: 'latino', Portuguese: 'latino',
}

function group(files: Record<string, string>) {
  const pools = new Map<Look, string[]>()
  for (const [path, url] of Object.entries(files)) {
    const name = path.split('/').pop()!.toLowerCase()
    const look = LOOKS.find((l) => name.startsWith(`${l}-`))
    if (!look) continue
    pools.set(look, [...(pools.get(look) ?? []), url])
  }
  return pools
}

const brides = group(import.meta.glob<string>('../assets/demo-portraits/bride/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' }))
const grooms = group(import.meta.glob<string>('../assets/demo-portraits/groom/*.{jpg,jpeg,png,webp,avif}', { eager: true, import: 'default' }))

/**
 * A stable demo photo for a sample member: one matching their gender and background
 * when available, otherwise any photo of their gender (repeats are fine for the demo).
 */
export function demoPortrait(gender: Gender, motherTongue: string, seed: number): string | undefined {
  const pools = gender === 'Female' ? brides : grooms
  const look = LANGUAGE_LOOK[motherTongue]
  const matching = look ? pools.get(look) : undefined
  const pool = matching?.length ? matching : [...pools.values()].flat()
  return pool.length ? pool[seed % pool.length] : undefined
}
