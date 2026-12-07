import { useState, type FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import AuthLayout from '../components/AuthLayout'
import Button from '../components/Button'
import { Field, Input } from '../components/FormField'
import MobileInput from '../components/MobileInput'
import OtpVerifier from '../components/OtpVerifier'
import { useAuth } from '../context/AuthContext'
import { detectCountry, maskMobile, toE164, validateMobile, type CountryCode } from '../lib/phone'
import { maskEmail, validateEmail } from '../lib/validation'
import { ApiError, login, sendOtp, type OtpChannel, type SendOtpResult } from '../services/authApi'

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const { setSession } = useAuth()
  const redirectTo = (location.state as { from?: string } | null)?.from ?? '/dashboard'

  const [channel, setChannel] = useState<OtpChannel>('mobile')
  const [country, setCountry] = useState<CountryCode>(detectCountry)
  const [mobile, setMobile] = useState('')
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [otp, setOtp] = useState<SendOtpResult | null>(null)

  const target = channel === 'mobile' ? toE164(country, mobile) : email.trim()

  const switchChannel = (c: OtpChannel) => {
    setChannel(c)
    setFieldError(null)
    setFormError(null)
  }

  const requestOtp = async (e?: FormEvent) => {
    e?.preventDefault()
    const err = channel === 'mobile' ? validateMobile(country, mobile) : validateEmail(email)
    setFieldError(err)
    setFormError(null)
    if (err) return
    setSending(true)
    try {
      setOtp(await sendOtp(channel, target, 'login'))
    } catch (e) {
      setFormError(e instanceof ApiError ? e.message : 'Could not send the code. Please try again.')
    } finally {
      setSending(false)
    }
  }

  const completeLogin = async () => {
    if (!otp) return
    const session = await login(channel, target, otp.requestId)
    setSession(session)
    navigate(redirectTo, { replace: true })
  }

  if (otp) {
    return (
      <AuthLayout title="Verify it's you" subtitle="We sent you a one-time password.">
        <OtpVerifier
          key={otp.requestId}
          destination={channel === 'mobile' ? maskMobile(target) : maskEmail(target)}
          channelLabel={channel === 'mobile' ? 'mobile number' : 'email'}
          requestId={otp.requestId}
          devOtp={otp.devOtp}
          onVerified={completeLogin}
          onResend={async () => setOtp(await sendOtp(channel, target, 'login'))}
          onChangeDestination={() => setOtp(null)}
        />
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Log in with a one-time password sent to your mobile or email."
      footer={
        <>
          New here?{' '}
          <Link to="/signup" className="font-semibold text-brand-700 hover:underline">
            Register free
          </Link>
        </>
      }
    >
      <div className="mb-6 grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1" role="tablist" aria-label="Log in with">
        {(['mobile', 'email'] as const).map((c) => (
          <button
            key={c}
            type="button"
            role="tab"
            aria-selected={channel === c}
            onClick={() => switchChannel(c)}
            className={`rounded-md py-2 text-sm font-semibold transition ${channel === c ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {c === 'mobile' ? 'Mobile number' : 'Email'}
          </button>
        ))}
      </div>

      <form onSubmit={requestOtp} className="space-y-5" noValidate>
        {channel === 'mobile' ? (
          <Field label="Mobile number" id="login-mobile" error={fieldError}>
            <MobileInput
              id="login-mobile"
              country={country}
              number={mobile}
              onCountryChange={(c) => { setCountry(c); setFieldError(null) }}
              onNumberChange={(v) => { setMobile(v); setFieldError(null) }}
              invalid={!!fieldError}
              autoFocus
            />
          </Field>
        ) : (
          <Field label="Email address" id="login-email" error={fieldError}>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              autoFocus
              value={email}
              onChange={(e) => { setEmail(e.target.value); setFieldError(null) }}
              invalid={!!fieldError}
            />
          </Field>
        )}

        {formError && (
          <div role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
            {formError}{' '}
            {formError.includes('sign up') && (
              <Link to="/signup" className="font-semibold underline">Register now</Link>
            )}
          </div>
        )}

        <Button type="submit" full loading={sending}>
          Send OTP
        </Button>
      </form>

      <p className="mt-6 text-center text-xs text-slate-500">
        We&apos;ll never ask for your OTP over a call or message. Don&apos;t share it with anyone.
      </p>
    </AuthLayout>
  )
}
