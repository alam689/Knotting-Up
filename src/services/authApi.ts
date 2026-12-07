/**
 * Auth API (frontend mock).
 *
 * Every function here mimics a network call so the UI can be wired to a real
 * backend later by replacing the bodies with fetch() calls. The mock keeps its
 * state in localStorage and surfaces the generated OTP through `devOtp` so the
 * flow can be tested without an SMS/email provider. Remove `devOtp` once a real
 * backend is connected.
 */
import { OTP_EXPIRY_SECONDS, OTP_LENGTH, OTP_MAX_ATTEMPTS } from '../config'

export type OtpChannel = 'mobile' | 'email'
export type OtpPurpose = 'login' | 'signup'

export type ProfileFor = 'Myself' | 'Son' | 'Daughter' | 'Brother' | 'Sister' | 'Relative' | 'Friend'
export type Gender = 'Male' | 'Female'

export interface User {
  id: string
  profileFor: ProfileFor
  fullName: string
  gender: Gender
  dob: string
  mobile: string // E.164, e.g. +447400123456
  email: string
  mobileVerified: boolean
  emailVerified: boolean
  createdAt: string
}

export interface SignupPayload {
  profileFor: ProfileFor
  fullName: string
  gender: Gender
  dob: string
  mobile: string
  email: string
}

export interface SendOtpResult {
  requestId: string
  expiresIn: number
  /** Only present in the mock so the OTP can be shown on screen. */
  devOtp?: string
}

export interface Session {
  token: string
  user: User
}

export class ApiError extends Error {}

const USERS_KEY = 'knottingup.mock.users'
const OTPS_KEY = 'knottingup.mock.otps'

interface OtpRecord {
  requestId: string
  channel: OtpChannel
  target: string
  purpose: OtpPurpose
  code: string
  expiresAt: number
  attempts: number
  verified: boolean
}

const delay = (ms = 700) => new Promise((r) => setTimeout(r, ms))

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value))

const norm = (channel: OtpChannel, target: string) =>
  channel === 'email' ? target.trim().toLowerCase() : target.replace(/[^\d+]/g, '')

function findUser(channel: OtpChannel, target: string): User | undefined {
  const t = norm(channel, target)
  return read<User[]>(USERS_KEY, []).find((u) => (channel === 'email' ? u.email === t : u.mobile === t))
}

function randomCode(): string {
  const buf = new Uint32Array(1)
  crypto.getRandomValues(buf)
  return String(buf[0] % 10 ** OTP_LENGTH).padStart(OTP_LENGTH, '0')
}

export async function sendOtp(channel: OtpChannel, target: string, purpose: OtpPurpose): Promise<SendOtpResult> {
  await delay()
  const t = norm(channel, target)
  const exists = !!findUser(channel, t)
  if (purpose === 'login' && !exists) {
    throw new ApiError(
      channel === 'email'
        ? 'No account is registered with this email. Please sign up first.'
        : 'No account is registered with this mobile number. Please sign up first.',
    )
  }
  if (purpose === 'signup' && exists) {
    throw new ApiError(
      channel === 'email'
        ? 'This email is already registered. Please log in instead.'
        : 'This mobile number is already registered. Please log in instead.',
    )
  }

  const record: OtpRecord = {
    requestId: crypto.randomUUID(),
    channel,
    target: t,
    purpose,
    code: randomCode(),
    expiresAt: Date.now() + OTP_EXPIRY_SECONDS * 1000,
    attempts: 0,
    verified: false,
  }
  // Keep only the newest OTP per target+purpose
  const otps = read<OtpRecord[]>(OTPS_KEY, []).filter(
    (o) => !(o.channel === channel && o.target === t && o.purpose === purpose),
  )
  write(OTPS_KEY, [...otps, record])
  console.info(`[mock] OTP for ${t}: ${record.code}`)
  return { requestId: record.requestId, expiresIn: OTP_EXPIRY_SECONDS, devOtp: record.code }
}

export async function verifyOtp(requestId: string, code: string): Promise<void> {
  await delay(500)
  const otps = read<OtpRecord[]>(OTPS_KEY, [])
  const rec = otps.find((o) => o.requestId === requestId)
  if (!rec) throw new ApiError('This code is no longer valid. Please request a new one.')
  if (rec.verified) return
  if (Date.now() > rec.expiresAt) throw new ApiError('This code has expired. Please request a new one.')
  if (rec.attempts >= OTP_MAX_ATTEMPTS) throw new ApiError('Too many incorrect attempts. Please request a new code.')
  if (rec.code !== code) {
    rec.attempts++
    write(OTPS_KEY, otps)
    const left = OTP_MAX_ATTEMPTS - rec.attempts
    throw new ApiError(left > 0 ? `Incorrect code. ${left} attempt${left === 1 ? '' : 's'} left.` : 'Too many incorrect attempts. Please request a new code.')
  }
  rec.verified = true
  write(OTPS_KEY, otps)
}

function isVerified(requestId: string, channel: OtpChannel, target: string, purpose: OtpPurpose) {
  const t = norm(channel, target)
  return read<OtpRecord[]>(OTPS_KEY, []).some(
    (o) => o.requestId === requestId && o.verified && o.channel === channel && o.target === t && o.purpose === purpose,
  )
}

function consume(...requestIds: string[]) {
  write(OTPS_KEY, read<OtpRecord[]>(OTPS_KEY, []).filter((o) => !requestIds.includes(o.requestId)))
}

const newToken = () => `mock.${crypto.randomUUID()}`

/** Completes login after the OTP for `requestId` has been verified. */
export async function login(channel: OtpChannel, target: string, requestId: string): Promise<Session> {
  await delay(400)
  if (!isVerified(requestId, channel, target, 'login')) throw new ApiError('Please verify the OTP first.')
  let user = findUser(channel, target)
  if (!user) throw new ApiError('Account not found.')
  // Logging in with a code sent to the email proves the member owns it
  if (channel === 'email' && !user.emailVerified) {
    const id = user.id
    const users = read<User[]>(USERS_KEY, []).map((u) => (u.id === id ? { ...u, emailVerified: true } : u))
    write(USERS_KEY, users)
    user = users.find((u) => u.id === id)!
  }
  consume(requestId)
  return { token: newToken(), user }
}

/** Rejects an email that already belongs to an account (checked before the mobile OTP is sent). */
export async function checkEmailAvailable(email: string): Promise<void> {
  await delay(200)
  if (findUser('email', email)) throw new ApiError('This email is already registered. Please log in instead.')
}

/** Creates the account once the mobile OTP is verified (one code at sign-up). */
export async function signup(data: SignupPayload, mobileRequestId: string): Promise<Session> {
  await delay(600)
  if (!isVerified(mobileRequestId, 'mobile', data.mobile, 'signup')) throw new ApiError('Please verify your mobile number.')
  if (findUser('mobile', data.mobile) || findUser('email', data.email)) throw new ApiError('An account already exists with these details.')

  const user: User = {
    ...data,
    id: crypto.randomUUID(),
    fullName: data.fullName.trim(),
    mobile: norm('mobile', data.mobile),
    email: norm('email', data.email),
    mobileVerified: true,
    // Confirmed the first time the member logs in with an email code
    emailVerified: false,
    createdAt: new Date().toISOString(),
  }
  write(USERS_KEY, [...read<User[]>(USERS_KEY, []), user])
  consume(mobileRequestId)
  return { token: newToken(), user }
}

/** Permanently removes the account (mock). */
export async function deleteUser(userId: string): Promise<void> {
  await delay(500)
  write(USERS_KEY, read<User[]>(USERS_KEY, []).filter((u) => u.id !== userId))
}
