import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/Button'
import { Field, Input, Select } from '../components/FormField'
import MobileInput from '../components/MobileInput'
import OtpVerifier from '../components/OtpVerifier'
import { useAuth } from '../context/AuthContext'
import { MIN_AGE } from '../config'
import { detectCountry, maskMobile, toE164, validateMobile, type CountryCode } from '../lib/phone'
import { ageFromDob, maskEmail, validateEmail } from '../lib/validation'
import { ApiError, sendOtp, signup, type Gender, type ProfileFor, type SendOtpResult } from '../services/authApi'

const PROFILE_FOR: ProfileFor[] = ['Myself', 'Son', 'Daughter', 'Brother', 'Sister', 'Relative', 'Friend']

/** Gender can be inferred for these choices */
const IMPLIED_GENDER: Partial<Record<ProfileFor, Gender>> = { Son: 'Male', Brother: 'Male', Daughter: 'Female', Sister: 'Female' }

type Step = 'details' | 'mobile' | 'email'
const STEPS: { key: Step; label: string }[] = [
  { key: 'details', label: 'Details' },
  { key: 'mobile', label: 'Verify mobile' },
  { key: 'email', label: 'Verify email' },
]

interface FormState {
  profileFor: ProfileFor | ''
  fullName: string
  gender: Gender | ''
  dob: string
  country: CountryCode
  mobile: string
  email: string
  agree: boolean
}

type Errors = Partial<Record<keyof FormState, string>>

function dobLimits() {
  const t = new Date()
  const yearsAgo = (n: number) => new Date(t.getFullYear() - n, t.getMonth(), t.getDate()).toISOString().slice(0, 10)
  return { minDob: yearsAgo(80), maxDob: yearsAgo(MIN_AGE) }
}

function validate(f: FormState): Errors {
  const e: Errors = {}
  if (!f.profileFor) e.profileFor = 'Please choose who this profile is for'
  if (!f.fullName.trim()) e.fullName = 'Please enter the full name'
  else if (f.fullName.trim().length < 3) e.fullName = 'Name must be at least 3 characters'
  else if (!/^[\p{L} .'-]+$/u.test(f.fullName.trim())) e.fullName = 'Name can only contain letters, spaces, dots and hyphens'
  if (!f.gender) e.gender = 'Please choose a gender'
  if (!f.dob) e.dob = 'Please enter the date of birth'
  else {
    const age = ageFromDob(f.dob)
    if (age < MIN_AGE) e.dob = `You must be at least ${MIN_AGE} years old to register`
    else if (age > 80) e.dob = 'Please check the date of birth'
  }
  const m = validateMobile(f.country, f.mobile)
  if (m) e.mobile = m
  const em = validateEmail(f.email)
  if (em) e.email = em
  if (!f.agree) e.agree = 'Please accept the terms to continue'
  return e
}

function Stepper({ current }: { current: Step }) {
  const idx = STEPS.findIndex((s) => s.key === current)
  return (
    <ol className="mb-6 flex items-center gap-2" aria-label="Registration progress">
      {STEPS.map((s, i) => (
        <li key={s.key} className="flex flex-1 items-center gap-2" aria-current={i === idx ? 'step' : undefined}>
          <span
            className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
              i < idx ? 'bg-green-600 text-white' : i === idx ? 'bg-brand-600 text-white' : 'bg-slate-200 text-slate-500'
            }`}
          >
            {i < idx ? '✓' : i + 1}
          </span>
          <span className={`hidden text-xs font-medium sm:block ${i === idx ? 'text-slate-900' : 'text-slate-500'}`}>{s.label}</span>
          {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < idx ? 'bg-green-600' : 'bg-slate-200'}`} />}
        </li>
      ))}
    </ol>
  )
}

export default function Signup() {
  const navigate = useNavigate()
  const { setSession } = useAuth()

  const [step, setStep] = useState<Step>('details')
  const [form, setForm] = useState<FormState>({
    profileFor: '',
    fullName: '',
    gender: '',
    dob: '',
    country: detectCountry(),
    mobile: '',
    email: '',
    agree: false,
  })
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [mobileOtp, setMobileOtp] = useState<SendOtpResult | null>(null)
  const [emailOtp, setEmailOtp] = useState<SendOtpResult | null>(null)

  const fullMobile = toE164(form.country, form.mobile)
  const email = form.email.trim()

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => {
      const next = { ...f, [key]: value }
      if (key === 'profileFor') {
        const implied = IMPLIED_GENDER[value as ProfileFor]
        if (implied) next.gender = implied
      }
      return next
    })
    setErrors((e) => ({ ...e, [key]: undefined }))
    setFormError(null)
  }

  const submitDetails = async (e: FormEvent) => {
    e.preventDefault()
    const errs = validate(form)
    setErrors(errs)
    if (Object.keys(errs).length) {
      document.getElementById(`signup-${Object.keys(errs)[0]}`)?.focus()
      return
    }
    setSending(true)
    setFormError(null)
    try {
      setMobileOtp(await sendOtp('mobile', fullMobile, 'signup'))
      setEmailOtp(null)
      setStep('mobile')
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : 'Could not send the code. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const onMobileVerified = async () => {
    try {
      setEmailOtp(await sendOtp('email', email, 'signup'))
      setStep('email')
    } catch (err) {
      // Email may already be registered: go back and let the user correct it
      setFormError(err instanceof ApiError ? err.message : 'Could not send the email code.')
      setErrors((e) => ({ ...e, email: 'Please use a different email' }))
      setStep('details')
    }
  }

  const onEmailVerified = async () => {
    if (!mobileOtp || !emailOtp) return
    const session = await signup(
      {
        profileFor: form.profileFor as ProfileFor,
        fullName: form.fullName,
        gender: form.gender as Gender,
        dob: form.dob,
        mobile: fullMobile,
        email,
      },
      mobileOtp.requestId,
      emailOtp.requestId,
    )
    setSession(session)
    navigate('/profile/edit?onboarding=1', { replace: true })
  }

  const backToDetails = () => {
    setStep('details')
    setMobileOtp(null)
    setEmailOtp(null)
  }

  const [{ minDob, maxDob }] = useState(dobLimits)

  if (step === 'mobile' && mobileOtp) {
    return (
      <AuthLayout title="Verify your mobile" subtitle="Step 2 of 3">
        <Stepper current="mobile" />
        <OtpVerifier
          key={mobileOtp.requestId}
          destination={maskMobile(fullMobile)}
          channelLabel="mobile number"
          requestId={mobileOtp.requestId}
          devOtp={mobileOtp.devOtp}
          onVerified={onMobileVerified}
          onResend={async () => setMobileOtp(await sendOtp('mobile', fullMobile, 'signup'))}
          onChangeDestination={backToDetails}
        />
      </AuthLayout>
    )
  }

  if (step === 'email' && emailOtp) {
    return (
      <AuthLayout title="Verify your email" subtitle="Step 3 of 3 · almost done">
        <Stepper current="email" />
        <OtpVerifier
          key={emailOtp.requestId}
          destination={maskEmail(email)}
          channelLabel="email"
          requestId={emailOtp.requestId}
          devOtp={emailOtp.devOtp}
          onVerified={onEmailVerified}
          onResend={async () => setEmailOtp(await sendOtp('email', email, 'signup'))}
          onChangeDestination={backToDetails}
        />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Create your free account"
      subtitle="We'll verify your mobile number and email with a one-time password."
      footer={
        <>
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-brand-700 hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <Stepper current="details" />
      <form onSubmit={submitDetails} className="space-y-4" noValidate>
        <Field label="Creating profile for" id="signup-profileFor" error={errors.profileFor}>
          <Select id="signup-profileFor" value={form.profileFor} onChange={(e) => update('profileFor', e.target.value as ProfileFor)} invalid={!!errors.profileFor}>
            <option value="" disabled>
              Select
            </option>
            {PROFILE_FOR.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </Field>

        <Field label={form.profileFor && form.profileFor !== 'Myself' ? `${form.profileFor}'s full name` : 'Full name'} id="signup-fullName" error={errors.fullName}>
          <Input id="signup-fullName" autoComplete="name" placeholder="e.g. Sarah Ahmed" value={form.fullName} onChange={(e) => update('fullName', e.target.value)} invalid={!!errors.fullName} />
        </Field>

        <div className="grid grid-cols-2 gap-4">
          <Field label="Gender" id="signup-gender" error={errors.gender}>
            <div id="signup-gender" tabIndex={-1} className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1 focus:outline-none" role="radiogroup" aria-label="Gender">
              {(['Male', 'Female'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  role="radio"
                  aria-checked={form.gender === g}
                  onClick={() => update('gender', g)}
                  className={`rounded-md py-1.5 text-sm font-medium transition ${form.gender === g ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  {g}
                </button>
              ))}
            </div>
          </Field>
          <Field label="Date of birth" id="signup-dob" error={errors.dob}>
            <Input id="signup-dob" type="date" min={minDob} max={maxDob} value={form.dob} onChange={(e) => update('dob', e.target.value)} invalid={!!errors.dob} />
          </Field>
        </div>

        <Field label="Mobile number" id="signup-mobile" error={errors.mobile} hint="An OTP will be sent to this number">
          <MobileInput
            id="signup-mobile"
            country={form.country}
            number={form.mobile}
            onCountryChange={(c) => update('country', c)}
            onNumberChange={(v) => update('mobile', v)}
            invalid={!!errors.mobile}
          />
        </Field>

        <Field label="Email address" id="signup-email" error={errors.email} hint="An OTP will be sent to this email">
          <Input id="signup-email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={(e) => update('email', e.target.value)} invalid={!!errors.email} />
        </Field>

        <div>
          <label className="flex items-start gap-2.5 text-sm text-slate-600">
            <input
              id="signup-agree"
              type="checkbox"
              checked={form.agree}
              onChange={(e) => update('agree', e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-brand-600"
            />
            <span>
              I agree to the <Link to="/terms" target="_blank" className="font-medium text-brand-700 hover:underline">Terms of Use</Link> and{' '}
              <Link to="/privacy" target="_blank" className="font-medium text-brand-700 hover:underline">Privacy Policy</Link>.
            </span>
          </label>
          {errors.agree && <p role="alert" className="mt-1 text-xs text-red-600">{errors.agree}</p>}
        </div>

        {formError && (
          <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}{' '}
            {formError.includes('log in') && <Link to="/login" className="font-semibold underline">Log in</Link>}
          </div>
        )}

        <Button type="submit" full loading={sending}>
          Continue & verify mobile
        </Button>
      </form>
    </AuthLayout>
  )
}
