import { useRef, useState } from 'react'
import { useToast } from '../../context/ToastContext'
import { resizeImage } from '../../lib/image'
import { FAMILY_ID_RELATIONS, ID_DOC_TYPES } from '../../lib/options'
import { StoreError, submitIdDocuments } from '../../store/store'
import type { IdDocType, IdDocument } from '../../types'
import { Field, Select } from '../FormField'
import { SectionForm, type SectionProps } from './EditSections'

type DocDraft = { type: IdDocType; front: string; back: string; relation: string; submittedAt: string }

const emptyDoc = (type: IdDocType = 'national-id'): DocDraft => ({ type, front: '', back: '', relation: '', submittedAt: '' })
const toDraft = (d: IdDocument | null): DocDraft => (d ? { type: d.type, front: d.front, back: d.back, relation: d.relation ?? '', submittedAt: d.submittedAt } : emptyDoc())
const needsBack = (type: IdDocType) => ID_DOC_TYPES.find((t) => t.value === type)?.needsBack ?? true

/** Same images and type as what is saved, so nothing needs re-review */
const unchanged = (draft: DocDraft, saved: IdDocument | null) =>
  !!saved && draft.type === saved.type && draft.front === saved.front && draft.back === saved.back && draft.relation === (saved.relation ?? '')

function finish(draft: DocDraft, saved: IdDocument | null, withRelation: boolean): IdDocument | null {
  if (!draft.front) return null
  if (unchanged(draft, saved)) return saved
  return {
    type: draft.type,
    front: draft.front,
    back: needsBack(draft.type) ? draft.back : '',
    submittedAt: new Date().toISOString(),
    ...(withRelation ? { relation: draft.relation } : {}),
  }
}

function UploadTile({ label, value, onChange, error }: { label: string; value: string; onChange: (url: string) => void; error?: boolean }) {
  const toast = useToast()
  const ref = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)

  const pick = async (file: File | undefined) => {
    if (!file) return
    setBusy(true)
    try {
      onChange(await resizeImage(file, 1000, 0.8))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not read that image.')
    } finally {
      setBusy(false)
      if (ref.current) ref.current.value = ''
    }
  }

  return (
    <div className="min-w-0">
      <input ref={ref} type="file" accept="image/*" capture="environment" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(e) => void pick(e.target.files?.[0])} />
      {value ? (
        <div className="relative overflow-hidden rounded-xl ring-1 ring-slate-200">
          <img src={value} alt={`${label} of document`} className="aspect-[3/2] w-full bg-slate-100 object-contain" />
          <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent px-3 pt-6 pb-2.5">
            <span className="text-sm font-semibold text-white">{label}</span>
            <span className="flex gap-1.5">
              <button type="button" onClick={() => ref.current?.click()} className="rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-white">
                Replace
              </button>
              <button type="button" onClick={() => onChange('')} className="rounded-md bg-white/90 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-white">
                Remove
              </button>
            </span>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={busy}
          onClick={() => ref.current?.click()}
          className={`flex aspect-[3/2] w-full flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed px-3 text-center transition focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none ${
            error ? 'border-red-300 bg-red-50' : 'border-slate-300 bg-slate-50 hover:border-brand-400 hover:bg-brand-50/50'
          }`}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className="h-7 w-7 text-slate-500">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 8.5A2.5 2.5 0 0 1 5.5 6h1.6l1.2-1.8A1.5 1.5 0 0 1 9.5 3.5h5a1.5 1.5 0 0 1 1.2.7L16.9 6h1.6A2.5 2.5 0 0 1 21 8.5v9a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5v-9Z" />
            <circle cx="12" cy="13" r="3.5" />
          </svg>
          <span className="text-sm font-semibold text-slate-800">{busy ? 'Reading…' : label}</span>
          <span className="text-xs text-slate-500">Take a photo or choose one</span>
        </button>
      )}
    </div>
  )
}

function DocTypePicker({ value, onChange, name }: { value: IdDocType; onChange: (t: IdDocType) => void; name: string }) {
  return (
    <div role="radiogroup" aria-label="Document type" className="flex flex-wrap gap-2">
      {ID_DOC_TYPES.map((t) => {
        const active = t.value === value
        return (
          <label
            key={t.value}
            className={`cursor-pointer rounded-full px-4 py-2 text-sm font-medium ring-1 transition has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-brand-200 ${
              active ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'
            }`}
          >
            <input type="radio" name={name} value={t.value} checked={active} onChange={() => onChange(t.value)} className="sr-only" />
            {t.label}
          </label>
        )
      })}
    </div>
  )
}

function StatusBanner({ status }: { status: 'none' | 'pending' | 'verified' }) {
  if (status === 'verified')
    return <p className="rounded-xl bg-green-50 px-4 py-3 text-sm font-medium text-green-800 ring-1 ring-green-200">✓ Your ID is verified. Your profile shows the verified badge.</p>
  if (status === 'pending')
    return <p className="rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 ring-1 ring-amber-200">Your ID is with our verification team. This usually takes less than a day.</p>
  return null
}

export default function VerificationSection({ me, onSave, actions }: SectionProps) {
  const toast = useToast()
  const [id, setId] = useState<DocDraft>(() => toDraft(me.idDocument))
  const [family, setFamily] = useState<DocDraft>(() => toDraft(me.familyIdDocument))
  const [errors, setErrors] = useState<Record<string, string>>({})

  const setIdPart = (patch: Partial<DocDraft>) => {
    setId((d) => ({ ...d, ...patch }))
    setErrors({})
  }
  const setFamilyPart = (patch: Partial<DocDraft>) => {
    setFamily((d) => ({ ...d, ...patch }))
    setErrors({})
  }

  const validate = () => {
    const e: Record<string, string> = {}
    const check = (d: DocDraft, key: string, what: string) => {
      const any = d.front || d.back
      if (!any) return
      if (!d.front) e[`${key}-front`] = `Please add the front of ${what}.`
      else if (needsBack(d.type) && !d.back) e[`${key}-back`] = `Please add the back of ${what}.`
    }
    check(id, 'id', 'your document')
    check(family, 'family', 'the family document')
    if ((family.front || family.back) && !family.relation) e['family-relation'] = 'Please say whose document this is.'
    return e
  }

  const onSubmit = (ev: React.FormEvent) => {
    ev.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) {
      document.getElementById(`pe-${Object.keys(e)[0]}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      return
    }
    const idDoc = finish(id, me.idDocument, false)
    const familyDoc = finish(family, me.familyIdDocument, true)
    const changed = idDoc !== me.idDocument || familyDoc !== me.familyIdDocument
    if (changed) {
      try {
        submitIdDocuments(me.id, idDoc, familyDoc)
      } catch (err) {
        toast.error(err instanceof StoreError ? err.message : 'Could not save your documents')
        return
      }
      if (idDoc && idDoc !== me.idDocument) toast.success('ID sent for verification')
    }
    onSave()
  }

  const idBack = needsBack(id.type)
  const famBack = needsBack(family.type)

  return (
    <SectionForm
      title="ID verification"
      intro="Verified members get far more responses. Only our verification team sees your documents — never other members."
      actions={actions}
      onSubmit={onSubmit}
    >
      <StatusBanner status={me.idStatus} />

      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold text-slate-900">Your ID</legend>
        <DocTypePicker name="id-type" value={id.type} onChange={(type) => setIdPart({ type, back: needsBack(type) ? id.back : '' })} />
        <div className={`grid gap-4 ${idBack ? 'sm:grid-cols-2' : 'sm:max-w-sm'}`}>
          <div id="pe-id-front">
            <UploadTile label={idBack ? 'Front' : 'Photo page'} value={id.front} onChange={(front) => setIdPart({ front })} error={!!errors['id-front']} />
          </div>
          {idBack && (
            <div id="pe-id-back">
              <UploadTile label="Back" value={id.back} onChange={(back) => setIdPart({ back })} error={!!errors['id-back']} />
            </div>
          )}
        </div>
        {(errors['id-front'] || errors['id-back']) && (
          <p role="alert" className="text-sm text-red-600">
            {errors['id-front'] || errors['id-back']}
          </p>
        )}
        <p className="text-xs text-slate-500">Lay it flat in good light with all four corners in the frame. The name and date of birth must match your profile.</p>
      </fieldset>

      <fieldset className="space-y-4 border-t border-slate-100 pt-5">
        <legend className="sr-only">Family ID (optional)</legend>
        <div>
          <p className="text-sm font-semibold text-slate-900">
            Family ID <span className="font-normal text-slate-500">(optional)</span>
          </p>
          <p className="mt-0.5 text-sm text-slate-600">A parent's or guardian's ID gives families extra confidence. You can add it later.</p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Whose ID is this?" id="pe-family-relation" error={errors['family-relation']}>
            <Select id="pe-family-relation" value={family.relation} onChange={(e) => setFamilyPart({ relation: e.target.value })} invalid={!!errors['family-relation']}>
              <option value="">Select</option>
              {FAMILY_ID_RELATIONS.map((r) => (
                <option key={r}>{r}</option>
              ))}
            </Select>
          </Field>
        </div>
        <DocTypePicker name="family-type" value={family.type} onChange={(type) => setFamilyPart({ type, back: needsBack(type) ? family.back : '' })} />
        <div className={`grid gap-4 ${famBack ? 'sm:grid-cols-2' : 'sm:max-w-sm'}`}>
          <div id="pe-family-front">
            <UploadTile label={famBack ? 'Front' : 'Photo page'} value={family.front} onChange={(front) => setFamilyPart({ front })} error={!!errors['family-front']} />
          </div>
          {famBack && (
            <div id="pe-family-back">
              <UploadTile label="Back" value={family.back} onChange={(back) => setFamilyPart({ back })} error={!!errors['family-back']} />
            </div>
          )}
        </div>
        {(errors['family-front'] || errors['family-back']) && (
          <p role="alert" className="text-sm text-red-600">
            {errors['family-front'] || errors['family-back']}
          </p>
        )}
      </fieldset>
    </SectionForm>
  )
}
