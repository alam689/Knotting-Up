import { useState, type ComponentType } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../../components/Button'
import { AboutSection, BackgroundSection, BasicSection, CareerSection, FamilySection, LifestyleSection, type SectionProps } from '../../components/profile/EditSections'
import PartnerSection from '../../components/profile/PartnerSection'
import PhotosSection from '../../components/profile/PhotosSection'
import VerificationSection from '../../components/profile/VerificationSection'
import PageHeader from '../../components/ui/PageHeader'
import { useToast } from '../../context/ToastContext'
import { firstName } from '../../lib/format'
import { completeness, PROFILE_SECTIONS, type ProfileSectionKey } from '../../lib/profile'
import { StoreError, updateProfile } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { Profile } from '../../types'

const FORMS: Record<ProfileSectionKey, ComponentType<SectionProps>> = {
  basic: BasicSection,
  background: BackgroundSection,
  career: CareerSection,
  family: FamilySection,
  lifestyle: LifestyleSection,
  about: AboutSection,
  photos: PhotosSection,
  verify: VerificationSection,
  partner: PartnerSection,
}

const isSectionKey = (v: string | null): v is ProfileSectionKey => !!v && PROFILE_SECTIONS.some((s) => s.key === v)

export default function ProfileEdit() {
  const { me } = useMe()
  const toast = useToast()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const onboarding = params.get('onboarding') === '1'
  const sectionParam = params.get('section')
  const current: ProfileSectionKey = isSectionKey(sectionParam) ? sectionParam : 'basic'
  const index = PROFILE_SECTIONS.findIndex((s) => s.key === current)
  const isFirst = index === 0
  const isLast = index === PROFILE_SECTIONS.length - 1
  const { percent, sections } = completeness(me)
  const doneCount = sections.filter((s) => s.done).length

  const goTo = (key: ProfileSectionKey) => {
    const next = new URLSearchParams(params)
    next.set('section', key)
    setParams(next)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const needsTerms = !me.termsAcceptedAt
  const [agreed, setAgreed] = useState(false)
  const [termsError, setTermsError] = useState(false)

  const onSave = (patch?: Partial<Profile>) => {
    if (isLast && needsTerms && !agreed) {
      setTermsError(true)
      document.getElementById('pe-terms')?.focus()
      return
    }
    if (isLast && needsTerms) patch = { ...patch, termsAcceptedAt: new Date().toISOString() }
    if (patch) {
      try {
        updateProfile(me.id, patch)
      } catch (err) {
        toast.error(err instanceof StoreError ? err.message : 'Could not save your changes')
        return
      }
    }
    if (isLast) {
      toast.success(onboarding ? 'Your profile is ready. Happy matching!' : 'Profile saved')
      navigate('/dashboard')
    } else {
      if (patch) toast.success(`${PROFILE_SECTIONS[index].label} saved`)
      goTo(PROFILE_SECTIONS[index + 1].key)
    }
  }

  const Form = FORMS[current]
  const actions = (
    <>
      {isLast && needsTerms && (
        <div className="mb-2 basis-full">
          <label className="flex items-start gap-3 text-sm text-slate-700">
            <input
              id="pe-terms"
              type="checkbox"
              checked={agreed}
              onChange={(e) => {
                setAgreed(e.target.checked)
                setTermsError(false)
              }}
              aria-invalid={termsError || undefined}
              aria-describedby={termsError ? 'pe-terms-error' : undefined}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-brand-600"
            />
            <span>
              I agree to the{' '}
              <Link to="/terms" target="_blank" className="font-medium text-brand-700 hover:underline">
                terms and conditions
              </Link>{' '}
              and the{' '}
              <Link to="/privacy" target="_blank" className="font-medium text-brand-700 hover:underline">
                privacy policy
              </Link>
              , and confirm the details I gave are true.
            </span>
          </label>
          {termsError && (
            <p id="pe-terms-error" role="alert" className="mt-1.5 pl-7 text-sm text-red-600">
              Please tick the box to finish your profile.
            </p>
          )}
        </div>
      )}
      {isFirst ? (
        <Link to={onboarding ? '/dashboard' : '/profile/me'} className="rounded-lg px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100">
          {onboarding ? 'Skip for now' : 'Cancel'}
        </Link>
      ) : (
        <Button type="button" variant="ghost" onClick={() => goTo(PROFILE_SECTIONS[index - 1].key)}>
          ← Back
        </Button>
      )}
      <Button type="submit">{isLast ? 'Finish' : 'Save & continue'}</Button>
    </>
  )

  return (
    <div className="mx-auto max-w-6xl">
      {onboarding ? (
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-500 p-5 text-white sm:p-6">
          <div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">Welcome, {firstName(me)}! Let's build your profile</h1>
            <p className="mt-1 text-sm text-brand-50">A complete profile gets many more interests. It only takes a few minutes.</p>
          </div>
          <Link to="/dashboard" className="rounded-lg px-3 py-2 text-sm font-semibold text-white underline-offset-2 hover:bg-white/10 hover:underline">
            Skip for now
          </Link>
        </div>
      ) : (
        <PageHeader
          title="Edit profile"
          subtitle="Keep your details up to date to get better matches."
          actions={
            <Link to="/profile/me" className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50">
              Preview profile
            </Link>
          }
        />
      )}

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="min-w-0">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <div className="flex items-baseline justify-between">
              <p className="text-sm font-semibold text-slate-900">Profile completeness</p>
              <p className="text-sm font-bold text-brand-700">{percent}%</p>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
              role="progressbar"
              aria-label="Profile completeness"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-gold-400 transition-all" style={{ width: `${percent}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-slate-500">
              {doneCount} of {sections.length} sections complete
            </p>

            <nav aria-label="Profile sections" className="relative mt-4 -mx-4 overflow-x-auto px-4 lg:mx-0 lg:overflow-visible lg:px-0">
              <ol className="flex gap-2 lg:flex-col lg:gap-1">
                {sections.map((s, i) => {
                  const active = s.key === current
                  return (
                    <li key={s.key} className="shrink-0">
                      <button
                        type="button"
                        onClick={() => goTo(s.key)}
                        aria-current={active ? 'step' : undefined}
                        className={`flex w-full items-center gap-2.5 rounded-full px-3 py-2 text-left text-sm font-medium whitespace-nowrap transition focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none lg:rounded-lg ${
                          active ? 'bg-brand-600 text-white lg:bg-brand-50 lg:text-brand-800' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 lg:bg-transparent lg:hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                            s.done ? 'bg-green-500 text-white' : active ? 'bg-white text-brand-700 ring-1 ring-brand-300' : 'bg-white text-slate-500 ring-1 ring-slate-300'
                          }`}
                          aria-hidden="true"
                        >
                          {s.done ? '✓' : i + 1}
                        </span>
                        {s.label}
                        <span className="sr-only">{s.done ? '(complete)' : '(incomplete)'}</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </nav>
          </div>
        </aside>

        <section aria-label={PROFILE_SECTIONS[index].label} className="min-w-0">
          <p className="mb-2 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            Step {index + 1} of {PROFILE_SECTIONS.length}
          </p>
          <Form key={current} me={me} onSave={onSave} actions={actions} />
        </section>
      </div>
    </div>
  )
}
