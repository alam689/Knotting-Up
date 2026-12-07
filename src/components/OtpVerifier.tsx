import { useEffect, useState } from 'react'
import { OTP_LENGTH, OTP_RESEND_SECONDS } from '../config'
import { ApiError, verifyOtp } from '../services/authApi'
import Button from './Button'
import OtpInput from './OtpInput'

interface Props {
  /** Masked destination shown to the user, e.g. "+44 •••••••456" */
  destination: string
  channelLabel: string
  requestId: string
  devOtp?: string
  onVerified: () => void | Promise<void>
  onResend: () => Promise<void>
  onChangeDestination: () => void
}

/** Remount with `key={requestId}` to reset it when a new code is issued. */
export default function OtpVerifier({ destination, channelLabel, requestId, devOtp, onVerified, onResend, onChangeDestination }: Props) {
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [resending, setResending] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(OTP_RESEND_SECONDS)

  useEffect(() => {
    if (secondsLeft <= 0) return
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [secondsLeft])

  const submit = async (value = code) => {
    if (value.length !== OTP_LENGTH) {
      setError(`Please enter the ${OTP_LENGTH}-digit code`)
      return
    }
    setVerifying(true)
    setError(null)
    try {
      await verifyOtp(requestId, value)
      await onVerified()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.')
      setCode('')
    } finally {
      setVerifying(false)
    }
  }

  const resend = async () => {
    setResending(true)
    setError(null)
    try {
      await onResend()
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Could not resend the code. Please try again.')
    } finally {
      setResending(false)
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void submit()
      }}
      className="space-y-5"
      noValidate
    >
      <p className="text-sm text-slate-600">
        Enter the {OTP_LENGTH}-digit code sent to your {channelLabel}{' '}
        <span className="font-semibold text-slate-900">{destination}</span>.{' '}
        <button type="button" onClick={onChangeDestination} className="font-medium text-brand-700 hover:underline">
          Change
        </button>
      </p>

      {devOtp && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
          <span className="font-semibold">Demo mode:</span> no SMS/email is sent. Your code is{' '}
          <span className="font-mono text-sm font-bold tracking-widest">{devOtp}</span>
        </div>
      )}

      <OtpInput
        key={requestId}
        length={OTP_LENGTH}
        value={code}
        onChange={(v) => {
          setCode(v)
          if (error) setError(null)
        }}
        onComplete={(v) => void submit(v)}
        invalid={!!error}
        disabled={verifying}
        autoFocus
      />

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <Button type="submit" full loading={verifying}>
        Verify
      </Button>

      <p className="text-center text-sm text-slate-600">
        Didn&apos;t get the code?{' '}
        {secondsLeft > 0 ? (
          <span className="text-slate-500">Resend in 0:{String(secondsLeft).padStart(2, '0')}</span>
        ) : (
          <button type="button" onClick={resend} disabled={resending} className="font-semibold text-brand-700 hover:underline disabled:opacity-50">
            {resending ? 'Sending…' : 'Resend OTP'}
          </button>
        )}
      </p>
    </form>
  )
}
