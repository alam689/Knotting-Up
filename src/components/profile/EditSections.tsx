import type { ReactNode } from 'react'
import { ageFromDob, formatHeightBoth } from '../../lib/format'
import {
  DIET,
  DRINKING,
  EDUCATION,
  EDUCATION_FIELDS,
  FAMILY_TYPE,
  FAMILY_VALUES,
  HAS_CHILDREN,
  HEIGHTS_CM,
  HOBBIES,
  INCOME,
  LANGUAGES,
  MARITAL_STATUS,
  OCCUPATIONS,
  RELIGIONS,
  RESIDENCY_STATUS,
  SMOKING,
} from '../../lib/options'
import { COUNTRIES } from '../../lib/phone'
import type { Profile } from '../../types'
import { Field, Input, Select } from '../FormField'
import { inputClass } from '../inputClass'
import ChipMultiSelect from './ChipMultiSelect'
import { useSectionForm, type FormErrors } from './useSectionForm'

export interface SectionProps {
  me: Profile
  /** Persist the patch (if any) and move on */
  onSave: (patch?: Partial<Profile>) => void
  /** Back / Save & continue buttons (rendered inside the form; the primary one is type="submit") */
  actions: ReactNode
}

const req = (v: unknown, msg: string) => (v === '' || v === null || v === undefined ? msg : undefined)

function Options({ list, placeholder = 'Select' }: { list: readonly string[]; placeholder?: string }) {
  return (
    <>
      <option value="">{placeholder}</option>
      {list.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </>
  )
}

function CountryOptions({ placeholder = 'Select country' }: { placeholder?: string }) {
  return (
    <>
      <option value="">{placeholder}</option>
      {COUNTRIES.map((c) => (
        <option key={c.iso} value={c.iso}>
          {c.name}
        </option>
      ))}
    </>
  )
}

function SectionForm({ title, intro, children, actions, onSubmit }: { title: string; intro?: ReactNode; children: ReactNode; actions: ReactNode; onSubmit: (e: React.FormEvent) => void }) {
  return (
    <form noValidate onSubmit={onSubmit} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
      <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      {intro && <p className="mt-1 text-sm text-slate-600">{intro}</p>}
      <div className="mt-5 space-y-5">{children}</div>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5">{actions}</div>
    </form>
  )
}

const grid = 'grid gap-5 sm:grid-cols-2'

function ReadOnly({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-slate-700">{label}</p>
      <p className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-700">{value || '—'}</p>
      {note && <p className="mt-1 text-xs text-slate-500">{note}</p>}
    </div>
  )
}

// ---------------------------------------------------------------------------
// Basic
// ---------------------------------------------------------------------------

type BasicDraft = Pick<Profile, 'fullName' | 'maritalStatus' | 'hasChildren' | 'country' | 'city' | 'citizenship' | 'residencyStatus'> & { heightCm: string }

export function BasicSection({ me, onSave, actions }: SectionProps) {
  const { draft, set, errors, handleSubmit } = useSectionForm<BasicDraft>(
    () => ({
      fullName: me.fullName,
      maritalStatus: me.maritalStatus,
      hasChildren: me.hasChildren,
      heightCm: me.heightCm ? String(me.heightCm) : '',
      country: me.country,
      city: me.city,
      citizenship: me.citizenship,
      residencyStatus: me.residencyStatus,
    }),
    (d) => {
      const e: FormErrors<BasicDraft> = {
        fullName: d.fullName.trim().length < 2 ? 'Please enter the full name' : undefined,
        maritalStatus: req(d.maritalStatus, 'Please select marital status'),
        hasChildren: d.maritalStatus && d.maritalStatus !== 'Never married' ? req(d.hasChildren, 'Please select an option') : undefined,
        heightCm: req(d.heightCm, 'Please select height'),
        country: req(d.country, 'Please select the country you live in'),
        city: d.city.trim() ? undefined : 'Please enter your city',
      }
      return e
    },
  )
  const showChildren = !!draft.maritalStatus && draft.maritalStatus !== 'Never married'

  return (
    <SectionForm
      title="Basic details"
      intro="The essentials members see first."
      actions={actions}
      onSubmit={handleSubmit((d) =>
        onSave({
          fullName: d.fullName.trim(),
          maritalStatus: d.maritalStatus,
          hasChildren: d.maritalStatus === 'Never married' ? '' : d.hasChildren,
          heightCm: Number(d.heightCm) || null,
          country: d.country,
          city: d.city.trim(),
          citizenship: d.citizenship,
          residencyStatus: d.residencyStatus,
        }),
      )}
    >
      <div className={grid}>
        <ReadOnly label="Profile created for" value={me.profileFor} />
        <Field label="Full name" id="pe-fullName" error={errors.fullName} hint="Only your connections see your full name">
          <Input id="pe-fullName" autoComplete="name" value={draft.fullName} onChange={(e) => set('fullName', e.target.value)} invalid={!!errors.fullName} />
        </Field>
        <ReadOnly
          label="Date of birth"
          value={me.dob ? `${new Date(me.dob + 'T00:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })} (${ageFromDob(me.dob)} yrs)` : ''}
          note="Contact support to change"
        />
        <ReadOnly label="Gender" value={me.gender} note="Contact support to change" />
        <Field label="Marital status *" id="pe-maritalStatus" error={errors.maritalStatus}>
          <Select id="pe-maritalStatus" value={draft.maritalStatus} onChange={(e) => set('maritalStatus', e.target.value)} invalid={!!errors.maritalStatus}>
            <Options list={MARITAL_STATUS} />
          </Select>
        </Field>
        {showChildren && (
          <Field label="Children *" id="pe-hasChildren" error={errors.hasChildren}>
            <Select id="pe-hasChildren" value={draft.hasChildren} onChange={(e) => set('hasChildren', e.target.value)} invalid={!!errors.hasChildren}>
              <Options list={HAS_CHILDREN} />
            </Select>
          </Field>
        )}
        <Field label="Height *" id="pe-heightCm" error={errors.heightCm}>
          <Select id="pe-heightCm" value={draft.heightCm} onChange={(e) => set('heightCm', e.target.value)} invalid={!!errors.heightCm}>
            <option value="">Select height</option>
            {HEIGHTS_CM.map((h) => (
              <option key={h} value={h}>
                {formatHeightBoth(h)}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <h3 className="pt-2 text-sm font-semibold tracking-wide text-slate-500 uppercase">Where you live</h3>
      <div className={grid}>
        <Field label="Country of residence *" id="pe-country" error={errors.country}>
          <Select id="pe-country" autoComplete="country" value={draft.country} onChange={(e) => set('country', e.target.value)} invalid={!!errors.country}>
            <CountryOptions />
          </Select>
        </Field>
        <Field label="City *" id="pe-city" error={errors.city}>
          <Input id="pe-city" autoComplete="address-level2" placeholder="e.g. Toronto" value={draft.city} onChange={(e) => set('city', e.target.value)} invalid={!!errors.city} />
        </Field>
        <Field label="Citizenship" id="pe-citizenship">
          <Select id="pe-citizenship" value={draft.citizenship} onChange={(e) => set('citizenship', e.target.value)}>
            <CountryOptions />
          </Select>
        </Field>
        <Field label="Residency status" id="pe-residencyStatus">
          <Select id="pe-residencyStatus" value={draft.residencyStatus} onChange={(e) => set('residencyStatus', e.target.value)}>
            <Options list={RESIDENCY_STATUS} />
          </Select>
        </Field>
      </div>
    </SectionForm>
  )
}

// ---------------------------------------------------------------------------
// Background
// ---------------------------------------------------------------------------

type BackgroundDraft = Pick<Profile, 'religion' | 'community' | 'motherTongue' | 'languages'>

export function BackgroundSection({ me, onSave, actions }: SectionProps) {
  const { draft, set, errors, handleSubmit } = useSectionForm<BackgroundDraft>(
    () => ({ religion: me.religion, community: me.community, motherTongue: me.motherTongue, languages: me.languages }),
    (d) => ({ religion: req(d.religion, 'Please select religion'), motherTongue: req(d.motherTongue, 'Please select mother tongue') }),
  )
  return (
    <SectionForm
      title="Religion & background"
      intro="Faith and culture matter to many families. Share what feels right."
      actions={actions}
      onSubmit={handleSubmit((d) => onSave({ ...d, community: d.community.trim() }))}
    >
      <div className={grid}>
        <Field label="Religion *" id="pe-religion" error={errors.religion}>
          <Select id="pe-religion" value={draft.religion} onChange={(e) => set('religion', e.target.value)} invalid={!!errors.religion}>
            <Options list={RELIGIONS} />
          </Select>
        </Field>
        <Field label="Community / denomination (optional)" id="pe-community">
          <Input id="pe-community" placeholder="e.g. Catholic, Sunni, Punjabi" maxLength={60} value={draft.community} onChange={(e) => set('community', e.target.value)} />
        </Field>
        <Field label="Mother tongue *" id="pe-motherTongue" error={errors.motherTongue}>
          <Select id="pe-motherTongue" value={draft.motherTongue} onChange={(e) => set('motherTongue', e.target.value)} invalid={!!errors.motherTongue}>
            <Options list={LANGUAGES} />
          </Select>
        </Field>
      </div>
      <ChipMultiSelect label="Languages you speak" options={LANGUAGES} value={draft.languages} onChange={(v) => set('languages', v)} hint="Select all that apply" />
    </SectionForm>
  )
}

// ---------------------------------------------------------------------------
// Career
// ---------------------------------------------------------------------------

type CareerDraft = Pick<Profile, 'education' | 'educationField' | 'institution' | 'occupation' | 'employer' | 'income'>

export function CareerSection({ me, onSave, actions }: SectionProps) {
  const { draft, set, errors, handleSubmit } = useSectionForm<CareerDraft>(
    () => ({ education: me.education, educationField: me.educationField, institution: me.institution, occupation: me.occupation, employer: me.employer, income: me.income }),
    (d) => ({ education: req(d.education, 'Please select highest education'), occupation: req(d.occupation, 'Please select occupation') }),
  )
  return (
    <SectionForm
      title="Education & career"
      actions={actions}
      onSubmit={handleSubmit((d) => onSave({ ...d, institution: d.institution.trim(), employer: d.employer.trim() }))}
    >
      <div className={grid}>
        <Field label="Highest education *" id="pe-education" error={errors.education}>
          <Select id="pe-education" value={draft.education} onChange={(e) => set('education', e.target.value)} invalid={!!errors.education}>
            <Options list={EDUCATION} />
          </Select>
        </Field>
        <Field label="Field of study" id="pe-educationField">
          <Select id="pe-educationField" value={draft.educationField} onChange={(e) => set('educationField', e.target.value)}>
            <Options list={EDUCATION_FIELDS} />
          </Select>
        </Field>
        <Field label="College / university" id="pe-institution">
          <Input id="pe-institution" maxLength={80} value={draft.institution} onChange={(e) => set('institution', e.target.value)} />
        </Field>
        <Field label="Occupation *" id="pe-occupation" error={errors.occupation}>
          <Select id="pe-occupation" value={draft.occupation} onChange={(e) => set('occupation', e.target.value)} invalid={!!errors.occupation}>
            <Options list={OCCUPATIONS} />
          </Select>
        </Field>
        <Field label="Employer" id="pe-employer" hint="Optional — you can keep this private by leaving it blank">
          <Input id="pe-employer" maxLength={80} value={draft.employer} onChange={(e) => set('employer', e.target.value)} />
        </Field>
        <Field label="Annual income (USD equivalent)" id="pe-income">
          <Select id="pe-income" value={draft.income} onChange={(e) => set('income', e.target.value)}>
            <Options list={INCOME} />
          </Select>
        </Field>
      </div>
    </SectionForm>
  )
}

// ---------------------------------------------------------------------------
// Family
// ---------------------------------------------------------------------------

type FamilyDraft = Pick<Profile, 'familyType' | 'familyValues' | 'fatherOccupation' | 'motherOccupation' | 'siblings' | 'familyLocation'>

export function FamilySection({ me, onSave, actions }: SectionProps) {
  const { draft, set, errors, handleSubmit } = useSectionForm<FamilyDraft>(
    () => ({
      familyType: me.familyType,
      familyValues: me.familyValues,
      fatherOccupation: me.fatherOccupation,
      motherOccupation: me.motherOccupation,
      siblings: me.siblings,
      familyLocation: me.familyLocation,
    }),
    (d) => ({ familyType: req(d.familyType, 'Please select family type') }),
  )
  return (
    <SectionForm
      title="Family"
      intro="Tell members a little about your family. Adding parents' occupation or siblings completes this section."
      actions={actions}
      onSubmit={handleSubmit((d) =>
        onSave({
          familyType: d.familyType,
          familyValues: d.familyValues,
          fatherOccupation: d.fatherOccupation.trim(),
          motherOccupation: d.motherOccupation.trim(),
          siblings: d.siblings.trim(),
          familyLocation: d.familyLocation.trim(),
        }),
      )}
    >
      <div className={grid}>
        <Field label="Family type *" id="pe-familyType" error={errors.familyType}>
          <Select id="pe-familyType" value={draft.familyType} onChange={(e) => set('familyType', e.target.value)} invalid={!!errors.familyType}>
            <Options list={FAMILY_TYPE} />
          </Select>
        </Field>
        <Field label="Family values" id="pe-familyValues">
          <Select id="pe-familyValues" value={draft.familyValues} onChange={(e) => set('familyValues', e.target.value)}>
            <Options list={FAMILY_VALUES} />
          </Select>
        </Field>
        <Field label="Father's occupation" id="pe-fatherOccupation">
          <Input id="pe-fatherOccupation" maxLength={60} placeholder="e.g. Retired teacher" value={draft.fatherOccupation} onChange={(e) => set('fatherOccupation', e.target.value)} />
        </Field>
        <Field label="Mother's occupation" id="pe-motherOccupation">
          <Input id="pe-motherOccupation" maxLength={60} placeholder="e.g. Homemaker" value={draft.motherOccupation} onChange={(e) => set('motherOccupation', e.target.value)} />
        </Field>
        <Field label="Siblings" id="pe-siblings">
          <Input id="pe-siblings" maxLength={80} placeholder="e.g. 1 elder brother (married), 1 younger sister" value={draft.siblings} onChange={(e) => set('siblings', e.target.value)} />
        </Field>
        <Field label="Family based in" id="pe-familyLocation">
          <Input id="pe-familyLocation" maxLength={60} placeholder="e.g. Manchester, UK" value={draft.familyLocation} onChange={(e) => set('familyLocation', e.target.value)} />
        </Field>
      </div>
    </SectionForm>
  )
}

// ---------------------------------------------------------------------------
// Lifestyle
// ---------------------------------------------------------------------------

type LifestyleDraft = Pick<Profile, 'diet' | 'smoking' | 'drinking' | 'hobbies'>

export function LifestyleSection({ me, onSave, actions }: SectionProps) {
  const { draft, set, errors, handleSubmit } = useSectionForm<LifestyleDraft>(
    () => ({ diet: me.diet, smoking: me.smoking, drinking: me.drinking, hobbies: me.hobbies }),
    (d) => ({
      diet: req(d.diet, 'Please select diet'),
      smoking: req(d.smoking, 'Please select an option'),
      drinking: req(d.drinking, 'Please select an option'),
      hobbies: d.hobbies.length ? undefined : 'Pick at least one interest',
    }),
  )
  return (
    <SectionForm title="Lifestyle & interests" actions={actions} onSubmit={handleSubmit((d) => onSave(d))}>
      <div className="grid gap-5 sm:grid-cols-3">
        <Field label="Diet *" id="pe-diet" error={errors.diet}>
          <Select id="pe-diet" value={draft.diet} onChange={(e) => set('diet', e.target.value)} invalid={!!errors.diet}>
            <Options list={DIET} />
          </Select>
        </Field>
        <Field label="Smoking *" id="pe-smoking" error={errors.smoking}>
          <Select id="pe-smoking" value={draft.smoking} onChange={(e) => set('smoking', e.target.value)} invalid={!!errors.smoking}>
            <Options list={SMOKING} />
          </Select>
        </Field>
        <Field label="Drinking *" id="pe-drinking" error={errors.drinking}>
          <Select id="pe-drinking" value={draft.drinking} onChange={(e) => set('drinking', e.target.value)} invalid={!!errors.drinking}>
            <Options list={DRINKING} />
          </Select>
        </Field>
      </div>
      <ChipMultiSelect
        label="Hobbies & interests *"
        options={HOBBIES}
        value={draft.hobbies}
        onChange={(v) => set('hobbies', v)}
        error={errors.hobbies}
        hint={`${draft.hobbies.length} selected — shared interests are great conversation starters`}
      />
    </SectionForm>
  )
}

// ---------------------------------------------------------------------------
// About
// ---------------------------------------------------------------------------

const ABOUT_MIN = 50
const ABOUT_MAX = 1000

const IDEAS = [
  'I would describe myself as ',
  'On weekends you will usually find me ',
  'My family means a lot to me because ',
  'I am looking for a partner who ',
  'Something that always makes me smile is ',
]

type AboutDraft = { about: string }

export function AboutSection({ me, onSave, actions }: SectionProps) {
  const { draft, set, errors, handleSubmit } = useSectionForm<AboutDraft>(
    () => ({ about: me.about }),
    (d) => {
      const len = d.about.trim().length
      return { about: len < ABOUT_MIN ? `Please write at least ${ABOUT_MIN} characters (${ABOUT_MIN - len} more to go)` : len > ABOUT_MAX ? `Please keep it under ${ABOUT_MAX} characters` : undefined }
    },
  )
  const len = draft.about.trim().length
  const insert = (sentence: string) => {
    const base = draft.about.trimEnd()
    const next = (base ? `${base}${/[.!?]$/.test(base) ? '' : '.'} ` : '') + sentence
    set('about', next.slice(0, ABOUT_MAX))
    requestAnimationFrame(() => {
      const el = document.getElementById('pe-about') as HTMLTextAreaElement | null
      if (el) {
        el.focus()
        el.setSelectionRange(el.value.length, el.value.length)
      }
    })
  }

  return (
    <SectionForm
      title="About me"
      intro="A warm, genuine introduction gets far more responses."
      actions={actions}
      onSubmit={handleSubmit((d) => onSave({ about: d.about.trim() }))}
    >
      <div>
        <label htmlFor="pe-about" className="mb-1.5 block text-sm font-medium text-slate-700">
          Describe yourself *
        </label>
        <textarea
          id="pe-about"
          rows={8}
          maxLength={ABOUT_MAX}
          value={draft.about}
          onChange={(e) => set('about', e.target.value)}
          aria-invalid={!!errors.about || undefined}
          aria-describedby="pe-about-count"
          placeholder="Share your personality, values, what you do and what you're hoping for…"
          className={`w-full resize-y ${inputClass(!!errors.about)}`}
        />
        <div className="mt-1 flex items-start justify-between gap-3 text-xs">
          <span>{errors.about && <span role="alert" className="text-red-600">{errors.about}</span>}</span>
          <span id="pe-about-count" className={`shrink-0 tabular-nums ${len < ABOUT_MIN ? 'text-slate-500' : 'text-green-700'}`}>
            {draft.about.length} / {ABOUT_MAX}
            {len < ABOUT_MIN && ` · min ${ABOUT_MIN}`}
          </span>
        </div>
      </div>

      <div className="rounded-xl bg-brand-50 p-4">
        <p className="text-sm font-semibold text-brand-800">Need ideas?</p>
        <p className="mt-0.5 text-xs text-brand-700">Tap a starter to add it, then finish the sentence in your own words.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {IDEAS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => insert(s)}
              className="rounded-full bg-white px-3 py-1.5 text-xs font-medium text-brand-700 ring-1 ring-brand-200 hover:bg-brand-100 focus-visible:ring-4 focus-visible:outline-none"
            >
              + {s.trim()}…
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="text-sm font-semibold text-slate-800">Writing tips</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>Be yourself — mention your values, personality and what a good day looks like.</li>
          <li>Talk about your family and what you're looking for in a partner.</li>
          <li>Keep it positive; avoid listing what you don't want.</li>
          <li>Don't include phone numbers, emails or social media handles.</li>
        </ul>
      </div>
    </SectionForm>
  )
}

export { SectionForm }
