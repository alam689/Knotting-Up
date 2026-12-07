import { examplePlaceholder, formatAsYouType, type CountryCode } from '../lib/phone'
import CountrySelect from './CountrySelect'
import { inputClass } from './inputClass'

interface Props {
  id: string
  country: CountryCode
  number: string // national digits only
  onCountryChange: (iso: CountryCode) => void
  onNumberChange: (digits: string) => void
  invalid?: boolean
  autoFocus?: boolean
}

export default function MobileInput({ id, country, number, onCountryChange, onNumberChange, invalid, autoFocus }: Props) {
  return (
    <div className="flex gap-2">
      <CountrySelect value={country} onChange={onCountryChange} invalid={invalid} />
      <input
        id={id}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        placeholder={examplePlaceholder(country)}
        autoFocus={autoFocus}
        value={number ? formatAsYouType(country, number) : ''}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? `${id}-error` : undefined}
        onChange={(e) => onNumberChange(e.target.value.replace(/\D/g, '').slice(0, 15))}
        className={`${inputClass(invalid)} min-w-0 flex-1`}
      />
    </div>
  )
}
