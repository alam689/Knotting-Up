import { useMemo } from 'react'
import { formatHeightBoth } from '../../lib/format'
import { AGE_RANGE, DIET, DRINKING, EDUCATION, HEIGHTS_CM, LANGUAGES, MARITAL_STATUS, RELIGIONS, SMOKING } from '../../lib/options'
import { COUNTRIES } from '../../lib/phone'
import type { PartnerPreferences } from '../../types'
import { Field, Select } from '../FormField'
import { inputClass } from '../inputClass'
import ChipMultiSelect from './ChipMultiSelect'
import { SectionForm, type SectionProps } from './EditSections'
import SearchableMultiSelect from './SearchableMultiSelect'
import { useSectionForm } from './useSectionForm'

const AGES = Array.from({ length: AGE_RANGE.max - AGE_RANGE.min + 1 }, (_, i) => AGE_RANGE.min + i)
const NOTES_MAX = 500

export default function PartnerSection({ me, onSave, actions }: SectionProps) {
  const { draft, set, setDraft, handleSubmit } = useSectionForm<PartnerPreferences>(
    () => ({ ...me.partner }),
    () => ({}),
  )
  const countryOptions = useMemo(() => COUNTRIES.map((c) => ({ value: c.iso, label: c.name })), [])

  const setRange = (key: 'ageMin' | 'ageMax' | 'heightMin' | 'heightMax', v: number) =>
    setDraft((d) => {
      const next = { ...d, [key]: v }
      if (key === 'ageMin' && v > next.ageMax) next.ageMax = v
      if (key === 'ageMax' && v < next.ageMin) next.ageMin = v
      if (key === 'heightMin' && v > next.heightMax) next.heightMax = v
      if (key === 'heightMax' && v < next.heightMin) next.heightMin = v
      return next
    })

  return (
    <SectionForm
      title="Partner preferences"
      intro="We use these to suggest matches and show compatibility. Leave a choice as “Any” if it doesn't matter to you."
      actions={actions}
      onSubmit={handleSubmit((d) => onSave({ partner: { ...d, notes: d.notes.trim() } }))}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <fieldset>
          <legend className="mb-1.5 block text-sm font-medium text-slate-700">Age</legend>
          <div className="flex items-center gap-2">
            <label htmlFor="pe-ageMin" className="sr-only">
              Minimum age
            </label>
            <Select id="pe-ageMin" value={draft.ageMin} onChange={(e) => setRange('ageMin', Number(e.target.value))}>
              {AGES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </Select>
            <span className="text-sm text-slate-500">to</span>
            <label htmlFor="pe-ageMax" className="sr-only">
              Maximum age
            </label>
            <Select id="pe-ageMax" value={draft.ageMax} onChange={(e) => setRange('ageMax', Number(e.target.value))}>
              {AGES.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </Select>
          </div>
        </fieldset>
        <fieldset>
          <legend className="mb-1.5 block text-sm font-medium text-slate-700">Height</legend>
          <div className="flex items-center gap-2">
            <label htmlFor="pe-heightMin" className="sr-only">
              Minimum height
            </label>
            <Select id="pe-heightMin" value={draft.heightMin} onChange={(e) => setRange('heightMin', Number(e.target.value))}>
              {HEIGHTS_CM.map((h) => (
                <option key={h} value={h}>
                  {formatHeightBoth(h)}
                </option>
              ))}
            </Select>
            <span className="text-sm text-slate-500">to</span>
            <label htmlFor="pe-heightMax" className="sr-only">
              Maximum height
            </label>
            <Select id="pe-heightMax" value={draft.heightMax} onChange={(e) => setRange('heightMax', Number(e.target.value))}>
              {HEIGHTS_CM.map((h) => (
                <option key={h} value={h}>
                  {formatHeightBoth(h)}
                </option>
              ))}
            </Select>
          </div>
        </fieldset>
      </div>

      <ChipMultiSelect label="Marital status" anyLabel="Any" options={MARITAL_STATUS} value={draft.maritalStatus} onChange={(v) => set('maritalStatus', v)} />
      <ChipMultiSelect label="Religion" anyLabel="Any" options={RELIGIONS} value={draft.religions} onChange={(v) => set('religions', v)} />
      <ChipMultiSelect label="Mother tongue" anyLabel="Any" options={LANGUAGES} value={draft.motherTongues} onChange={(v) => set('motherTongues', v)} />
      <SearchableMultiSelect
        label="Living in"
        options={countryOptions}
        value={draft.countries}
        onChange={(v) => set('countries', v)}
        placeholder="Search countries"
        anyLabel="Any country"
      />
      <ChipMultiSelect label="Education" anyLabel="Any" options={EDUCATION} value={draft.education} onChange={(v) => set('education', v)} />
      <ChipMultiSelect label="Diet" anyLabel="Any" options={DIET} value={draft.diet} onChange={(v) => set('diet', v)} />
      <div className="grid gap-5 sm:grid-cols-2">
        <ChipMultiSelect label="Smoking" anyLabel="Any" options={SMOKING} value={draft.smoking} onChange={(v) => set('smoking', v)} />
        <ChipMultiSelect label="Drinking" anyLabel="Any" options={DRINKING} value={draft.drinking} onChange={(v) => set('drinking', v)} />
      </div>

      <Field label="Anything else you're looking for?" id="pe-notes" hint={`${draft.notes.length} / ${NOTES_MAX}`}>
        <textarea
          id="pe-notes"
          rows={4}
          maxLength={NOTES_MAX}
          value={draft.notes}
          onChange={(e) => set('notes', e.target.value)}
          placeholder="e.g. Someone kind, family-oriented and open to living abroad."
          className={`w-full resize-y ${inputClass()}`}
        />
      </Field>
    </SectionForm>
  )
}
