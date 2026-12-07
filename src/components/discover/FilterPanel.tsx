import { useId, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { countryName, formatHeight } from '../../lib/format'
import { AGE_RANGE, DIET, DRINKING, EDUCATION, HEIGHTS_CM, LANGUAGES, MARITAL_STATUS, OCCUPATIONS, RELIGIONS, SMOKING } from '../../lib/options'
import { COUNTRIES } from '../../lib/phone'
import type { HeightUnit } from '../../types'
import { inputClass } from '../inputClass'
import { LockIcon } from './icons'
import type { ListKey, SearchFilters } from './searchFilters'

interface Props {
  filters: SearchFilters
  onChange: (patch: Partial<SearchFilters>) => void
  premium: boolean
  heightUnit: HeightUnit
  /** The member's own country, for the "in my country / abroad" choice */
  homeCountry: string
}

const AGES = Array.from({ length: AGE_RANGE.max - AGE_RANGE.min + 1 }, (_, i) => AGE_RANGE.min + i)
const selectCls = `w-full ${inputClass()} py-2`

function toggle(list: string[], value: string): string[] {
  return list.includes(value) ? list.filter((x) => x !== value) : [...list, value]
}

function Section({ title, children, locked }: { title: string; children: React.ReactNode; locked?: boolean }) {
  return (
    <fieldset className="border-t border-slate-100 py-4 first:border-t-0 first:pt-0" disabled={locked}>
      <legend className="float-left mb-2 flex w-full items-center gap-1.5 text-sm font-semibold text-slate-800">
        {title}
        {locked && (
          <span className="text-amber-600" title="Premium feature">
            <LockIcon className="h-3.5 w-3.5" />
            <span className="sr-only">(premium feature)</span>
          </span>
        )}
      </legend>
      <div className={`clear-both ${locked ? 'opacity-50' : ''}`}>{children}</div>
    </fieldset>
  )
}

function CheckboxList({ options, selected, onChange, initial = 5, label }: { options: string[]; selected: string[]; onChange: (v: string[]) => void; initial?: number; label: string }) {
  const [more, setMore] = useState(false)
  // Always show selected options even when collapsed
  const shown = more ? options : options.filter((o, i) => i < initial || selected.includes(o))
  return (
    <div>
      <ul className="space-y-1.5" aria-label={label}>
        {shown.map((o) => (
          <li key={o}>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-brand-600" checked={selected.includes(o)} onChange={() => onChange(toggle(selected, o))} />
              {o}
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex gap-3 text-xs font-medium">
        {options.length > initial && (
          <button type="button" className="text-brand-700 hover:underline" onClick={() => setMore((m) => !m)} aria-expanded={more}>
            {more ? 'Show less' : `Show more (${options.length - initial})`}
          </button>
        )}
        {selected.length > 0 && (
          <button type="button" className="text-slate-500 hover:underline" onClick={() => onChange([])}>
            Clear
          </button>
        )}
      </div>
    </div>
  )
}

function CountryMultiSelect({ selected, onChange }: { selected: string[]; onChange: (v: string[]) => void }) {
  const [q, setQ] = useState('')
  const id = useId()
  const matches = useMemo(() => {
    const s = q.trim().toLowerCase()
    return s ? COUNTRIES.filter((c) => c.name.toLowerCase().includes(s) || c.iso.toLowerCase() === s) : COUNTRIES
  }, [q])
  const nameOf = (iso: string) => COUNTRIES.find((c) => c.iso === iso)?.name ?? iso
  return (
    <div>
      {selected.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-1.5" aria-label="Selected countries">
          {selected.map((iso) => (
            <li key={iso}>
              <button
                type="button"
                onClick={() => onChange(selected.filter((x) => x !== iso))}
                className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 ring-1 ring-brand-200 hover:bg-brand-100"
                aria-label={`Remove ${nameOf(iso)}`}
              >
                {nameOf(iso)} <span aria-hidden="true">×</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <label htmlFor={id} className="sr-only">
        Search countries
      </label>
      <input id={id} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search countries…" className={`w-full ${inputClass()} py-2`} />
      <ul className="mt-2 max-h-44 space-y-1.5 overflow-y-auto pr-1" aria-label="Countries">
        {matches.map((c) => (
          <li key={c.iso}>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300 accent-brand-600" checked={selected.includes(c.iso)} onChange={() => onChange(toggle(selected, c.iso))} />
              {c.name}
            </label>
          </li>
        ))}
        {!matches.length && <li className="text-sm text-slate-500">No countries found</li>}
      </ul>
    </div>
  )
}

function Toggle({ label, checked, onChange, locked }: { label: string; checked: boolean; onChange: (v: boolean) => void; locked?: boolean }) {
  return (
    <label className={`flex items-center justify-between gap-3 py-1.5 text-sm text-slate-700 ${locked ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}>
      <span className="flex items-center gap-1.5">
        {label}
        {locked && (
          <span className="text-amber-600" title="Premium feature">
            <LockIcon className="h-3.5 w-3.5" />
            <span className="sr-only">(premium feature)</span>
          </span>
        )}
      </span>
      <input type="checkbox" role="switch" className="h-4 w-4 accent-brand-600" checked={checked} disabled={locked} onChange={(e) => onChange(e.target.checked)} />
    </label>
  )
}

export default function FilterPanel({ filters: f, onChange, premium, heightUnit, homeCountry }: Props) {
  const ids = { ageMin: useId(), ageMax: useId(), hMin: useId(), hMax: useId() }
  const list = (key: ListKey, options: string[], label: string, locked = false) => (
    <Section title={label} locked={locked}>
      <CheckboxList label={label} options={options} selected={f[key]} onChange={(v) => onChange({ [key]: v })} />
    </Section>
  )

  return (
    <div>
      <Section title="Age">
        <div className="flex items-center gap-2">
          <label htmlFor={ids.ageMin} className="sr-only">Minimum age</label>
          <select id={ids.ageMin} className={selectCls} value={f.ageMin} onChange={(e) => { const v = +e.target.value; onChange({ ageMin: v, ageMax: Math.max(v, f.ageMax) }) }}>
            {AGES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
          <span className="text-sm text-slate-500">to</span>
          <label htmlFor={ids.ageMax} className="sr-only">Maximum age</label>
          <select id={ids.ageMax} className={selectCls} value={f.ageMax} onChange={(e) => { const v = +e.target.value; onChange({ ageMax: v, ageMin: Math.min(v, f.ageMin) }) }}>
            {AGES.map((a) => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </Section>
      <Section title="Height">
        <div className="flex items-center gap-2">
          <label htmlFor={ids.hMin} className="sr-only">Minimum height</label>
          <select id={ids.hMin} className={selectCls} value={f.heightMin} onChange={(e) => { const v = +e.target.value; onChange({ heightMin: v, heightMax: Math.max(v, f.heightMax) }) }}>
            {HEIGHTS_CM.map((h) => <option key={h} value={h}>{formatHeight(h, heightUnit)}</option>)}
          </select>
          <span className="text-sm text-slate-500">to</span>
          <label htmlFor={ids.hMax} className="sr-only">Maximum height</label>
          <select id={ids.hMax} className={selectCls} value={f.heightMax} onChange={(e) => { const v = +e.target.value; onChange({ heightMax: v, heightMin: Math.min(v, f.heightMin) }) }}>
            {HEIGHTS_CM.map((h) => <option key={h} value={h}>{formatHeight(h, heightUnit)}</option>)}
          </select>
        </div>
      </Section>
      <Section title="Show only">
        <Toggle label="With photo only" checked={f.withPhoto} onChange={(v) => onChange({ withPhoto: v })} />
        <Toggle label="Verified only" checked={f.verified} onChange={(v) => onChange({ verified: v })} />
      </Section>
      {list('maritalStatus', MARITAL_STATUS, 'Marital status')}
      {list('religions', RELIGIONS, 'Religion')}
      {list('motherTongues', LANGUAGES, 'Mother tongue')}
      <Section title="Location">
        <div role="radiogroup" aria-label="Location" className="mb-3 grid gap-1.5">
          {(
            [
              ['any', 'Everywhere'],
              ['home', homeCountry ? `In ${countryName(homeCountry)}` : 'In my country'],
              ['abroad', homeCountry ? `Outside ${countryName(homeCountry)}` : 'Abroad'],
            ] as const
          ).map(([value, label]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm ring-1 transition has-[:focus-visible]:ring-4 ${
                f.location === value ? 'bg-brand-50 font-medium text-brand-800 ring-brand-400' : 'text-slate-700 ring-slate-200 hover:bg-slate-50'
              } ${value !== 'any' && !homeCountry ? 'opacity-50' : ''}`}
            >
              <input
                type="radio"
                name="location-scope"
                value={value}
                checked={f.location === value}
                disabled={value !== 'any' && !homeCountry}
                onChange={() => onChange({ location: value, ...(value === 'home' ? { countries: [] } : {}) })}
                className="h-4 w-4 accent-brand-600"
              />
              {label}
            </label>
          ))}
          {!homeCountry && <p className="text-xs text-slate-500">Add your country to your profile to use these.</p>}
        </div>
        {f.location !== 'home' && <CountryMultiSelect selected={f.countries} onChange={(v) => onChange({ countries: v })} />}
      </Section>

      <div className="mt-2 rounded-xl bg-slate-50 p-3 ring-1 ring-slate-200">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Advanced filters</h3>
          {!premium && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-200">
              <LockIcon className="h-3 w-3" /> Premium
            </span>
          )}
        </div>
        {!premium && (
          <p className="mb-3 text-sm text-slate-600">
            <Link to="/plans" className="font-semibold text-brand-700 hover:underline">
              Upgrade to use advanced filters
            </Link>
          </p>
        )}
        <Section title="Online" locked={!premium}>
          <Toggle label="Online now" checked={f.online} onChange={(v) => onChange({ online: v })} locked={!premium} />
        </Section>
        {list('education', EDUCATION, 'Education', !premium)}
        {list('occupations', OCCUPATIONS, 'Occupation', !premium)}
        {list('diet', DIET, 'Diet', !premium)}
        {list('smoking', SMOKING, 'Smoking', !premium)}
        {list('drinking', DRINKING, 'Drinking', !premium)}
      </div>
    </div>
  )
}
