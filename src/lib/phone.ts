/**
 * Global phone helpers backed by libphonenumber-js (mobile metadata), so every
 * country's mobile numbering rules are validated rather than a hand-kept list.
 */
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js/mobile'
import examples from 'libphonenumber-js/mobile/examples'

export type { CountryCode }

export interface Country {
  iso: CountryCode
  name: string
  dialCode: string // "+44"
}

const regionNames = new Intl.DisplayNames(['en'], { type: 'region' })

export const COUNTRIES: Country[] = getCountries()
  .map((iso) => ({ iso, name: regionNames.of(iso) ?? iso, dialCode: `+${getCountryCallingCode(iso)}` }))
  .sort((a, b) => a.name.localeCompare(b.name))

const byIso = new Map(COUNTRIES.map((c) => [c.iso, c]))
export const findCountry = (iso: string) => byIso.get(iso as CountryCode)

/** Best guess at the visitor's country from the browser locale; falls back to US. */
export function detectCountry(): CountryCode {
  for (const tag of navigator.languages ?? [navigator.language]) {
    try {
      const region = new Intl.Locale(tag).maximize().region
      if (region && byIso.has(region as CountryCode)) return region as CountryCode
    } catch {
      /* ignore malformed tags */
    }
  }
  return 'US'
}

/** National-format example such as "07400 123456", used as a placeholder. */
export function examplePlaceholder(iso: CountryCode): string {
  return getExampleNumber(iso, examples)?.formatNational() ?? 'Mobile number'
}

/** Formats national digits as the user types, e.g. "7400123456" → "7400 123456". */
export const formatAsYouType = (iso: CountryCode, digits: string) => new AsYouType(iso).input(digits)

export function validateMobile(iso: CountryCode, national: string): string | null {
  const digits = national.replace(/\D/g, '')
  if (!digits) return 'Please enter your mobile number'
  const parsed = parsePhoneNumberFromString(digits, iso)
  if (!parsed || !parsed.isValid()) {
    return `Please enter a valid ${findCountry(iso)?.name ?? ''} mobile number`.replace('  ', ' ')
  }
  return null
}

/** E.164 form (e.g. "+447400123456") for storage and OTP delivery. */
export function toE164(iso: CountryCode, national: string): string {
  const parsed = parsePhoneNumberFromString(national.replace(/\D/g, ''), iso)
  return parsed?.number ?? `${findCountry(iso)?.dialCode ?? ''}${national.replace(/\D/g, '')}`
}

/** "+44 •••••••456" */
export function maskMobile(e164: string): string {
  const parsed = parsePhoneNumberFromString(e164)
  const cc = parsed ? `+${parsed.countryCallingCode}` : ''
  const national = parsed ? String(parsed.nationalNumber) : e164.replace(/\D/g, '')
  return `${cc} ${'•'.repeat(Math.max(national.length - 3, 0))}${national.slice(-3)}`.trim()
}
