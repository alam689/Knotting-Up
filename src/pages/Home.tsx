import { useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import { APP_NAME } from '../config'
import { COUNTRIES } from '../lib/phone'
import brideEmerald from '../assets/wedding/bride-emerald.png'
import brideRuby from '../assets/wedding/bride-ruby.png'
import groomSapphire from '../assets/wedding/groom-sapphire.png'

const WEDDING_LOOKS = [
  { src: brideEmerald, alt: 'Bride in an emerald lehenga with gold jewellery' },
  { src: groomSapphire, alt: 'Groom in a sapphire sherwani and turban' },
  { src: brideRuby, alt: 'Bride in a ruby bridal sari with gold jewellery' },
]

const RELIGIONS = [
  'Any', 'Christian', 'Muslim', 'Hindu', 'Buddhist', 'Jewish', 'Sikh', 'Jain', 'Bahá’í', 'Zoroastrian / Parsi',
  'Spiritual', 'No religion', 'Other',
]
const LANGUAGES = [
  'Any', 'Arabic', 'Bengali', 'Chinese (Mandarin)', 'Chinese (Cantonese)', 'Dutch', 'English', 'Filipino', 'French',
  'German', 'Greek', 'Gujarati', 'Hindi', 'Indonesian', 'Italian', 'Japanese', 'Korean', 'Malay', 'Malayalam',
  'Marathi', 'Nepali', 'Persian', 'Polish', 'Portuguese', 'Punjabi', 'Russian', 'Sinhala', 'Somali', 'Spanish',
  'Swahili', 'Tamil', 'Telugu', 'Thai', 'Turkish', 'Ukrainian', 'Urdu', 'Vietnamese', 'Yoruba', 'Other',
]
const AGES = Array.from({ length: 53 }, (_, i) => i + 18)

const selectCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100'

function SearchCard() {
  const navigate = useNavigate()
  const [lookingFor, setLookingFor] = useState<'Bride' | 'Groom'>('Bride')
  const [ageFrom, setAgeFrom] = useState(22)
  const [ageTo, setAgeTo] = useState(30)

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    // Searching needs an account; send visitors to registration first.
    navigate('/signup')
  }

  return (
    <form onSubmit={onSubmit} className="rounded-2xl bg-white p-5 shadow-xl ring-1 ring-slate-200 sm:p-6">
      <h2 className="text-lg font-semibold text-slate-900">Begin your search</h2>
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1" role="radiogroup" aria-label="I'm looking for">
        {(['Bride', 'Groom'] as const).map((o) => (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={lookingFor === o}
            onClick={() => setLookingFor(o)}
            className={`rounded-md py-2 text-sm font-semibold transition ${lookingFor === o ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
          >
            {o}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <label className="text-xs font-medium text-slate-600">
          Age from
          <select className={`${selectCls} mt-1`} value={ageFrom} onChange={(e) => { const v = +e.target.value; setAgeFrom(v); if (v > ageTo) setAgeTo(v) }}>
            {AGES.map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-600">
          Age to
          <select className={`${selectCls} mt-1`} value={ageTo} onChange={(e) => setAgeTo(+e.target.value)}>
            {AGES.filter((a) => a >= ageFrom).map((a) => <option key={a}>{a}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-600">
          Religion
          <select className={`${selectCls} mt-1`} defaultValue="Any">
            {RELIGIONS.map((r) => <option key={r}>{r}</option>)}
          </select>
        </label>
        <label className="text-xs font-medium text-slate-600">
          Mother tongue
          <select className={`${selectCls} mt-1`} defaultValue="Any">
            {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
        <label className="col-span-2 text-xs font-medium text-slate-600">
          Living in
          <select className={`${selectCls} mt-1`} defaultValue="Any">
            <option value="Any">Any country</option>
            {COUNTRIES.map((c) => <option key={c.iso} value={c.iso}>{c.name}</option>)}
          </select>
        </label>
      </div>

      <button type="submit" className="mt-5 w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none">
        Find matches
      </button>
      <p className="mt-3 text-center text-xs text-slate-500">Free registration · takes about 2 minutes</p>
    </form>
  )
}

function Icon({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
      <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </div>
  )
}

const STEPS = [
  { title: 'Register for free', text: 'Sign up with your mobile number and email. We verify both with a one-time password.' },
  { title: 'Create your profile', text: 'Tell us about yourself, your family and the partner you are looking for.' },
  { title: 'Connect with matches', text: 'Browse suggested profiles, send interests and start conversations when both sides agree.' },
]

const FEATURES: { title: string; text: string; icon: ReactNode }[] = [
  { title: 'Verified contacts', text: 'Every member confirms their mobile number and email with OTP before joining.', icon: <path d="M9 12l2 2 4-4m5.6-4A11.9 11.9 0 0 1 12 2.9 11.9 11.9 0 0 1 3.4 6 12 12 0 0 0 12 21a12 12 0 0 0 8.6-15Z" /> },
  { title: 'Privacy first', text: 'Decide who can view your photos and contact details. Nothing is shared without your consent.', icon: <path d="M12 15v2m-6 4h12a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2Zm10-10V7a4 4 0 0 0-8 0v4h8Z" /> },
  { title: 'Smart matching', text: 'Suggestions based on your preferences for age, community, education, profession and location.', icon: <path d="M21 21l-6-6m2-5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z" /> },
  { title: 'Family friendly', text: 'Parents and siblings can create and manage profiles on behalf of their loved ones.', icon: <path d="M17 20h5v-2a3 3 0 0 0-5.4-1.8M17 20H7m10 0v-2c0-.7-.1-1.3-.4-1.8M7 20H2v-2a3 3 0 0 1 5.4-1.8M7 20v-2c0-.7.1-1.3.4-1.8m0 0a5 5 0 0 1 9.2 0M15 7a3 3 0 1 1-6 0 3 3 0 0 1 6 0Zm6 3a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM7 10a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" /> },
  { title: 'Respectful messaging', text: 'Chat opens only after an interest is accepted, keeping conversations welcome and mutual.', icon: <path d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-5 5v-5Z" /> },
  { title: 'Works on any device', text: 'A fast, mobile-friendly experience so you can stay connected wherever you are.', icon: <path d="M12 18h.01M8 21h8a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2Z" /> },
]

const SAFETY_TIPS = [
  'Never share passwords, OTPs or bank details with anyone, including people claiming to be from our team.',
  'Take time to get to know someone before sharing personal information.',
  'Meet for the first time in a public place and let family or friends know your plans.',
  'Report any profile that asks for money or behaves suspiciously.',
]

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-amber-50">
          <div className="pointer-events-none absolute -top-32 -right-32 h-[28rem] w-[28rem] rounded-full border-[56px] border-brand-100/70" />
          <div className="pointer-events-none absolute -bottom-40 -left-24 h-80 w-80 rounded-full border-[40px] border-amber-100/80" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-2 lg:px-8">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white px-3 py-1 text-xs font-semibold text-brand-700 ring-1 ring-brand-200">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-500" /> Worldwide · OTP-verified members
              </span>
              <h1 className="mt-5 font-display text-4xl leading-tight font-bold text-slate-900 sm:text-5xl lg:text-6xl">
                Find a partner for <span className="text-brand-600">life</span>, together with family.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-slate-600">
                {APP_NAME} brings together people around the world who are looking for marriage, with verified profiles, privacy controls and matches that respect your values and culture.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to="/signup" className="rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700">
                  Register free
                </Link>
                <Link to="/login" className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:border-brand-300 hover:text-brand-700">
                  I already have an account
                </Link>
              </div>
            </div>
            <div className="mx-auto w-full max-w-md lg:ml-auto">
              <SearchCard />
            </div>
          </div>
        </section>

        {/* Wedding banner */}
        <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 py-16 md:py-20">
          <div className="pointer-events-none absolute -top-24 left-1/2 h-[36rem] w-[36rem] -translate-x-1/2 rounded-full border border-gold-400/20" />
          <div className="pointer-events-none absolute -top-10 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full border border-dashed border-gold-400/25" />
          <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold tracking-[0.2em] text-gold-400 uppercase">Your big day awaits</p>
              <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">Every love story deserves a beautiful beginning</h2>
              <p className="mt-4 text-brand-100">Meet someone who shares your values today, and start planning the celebration of a lifetime together.</p>
            </div>
            <div className="mx-auto mt-12 grid max-w-4xl grid-cols-3 items-end gap-3 sm:gap-6">
              {WEDDING_LOOKS.map((w, i) => (
                <figure
                  key={w.src}
                  className={`overflow-hidden rounded-t-full rounded-b-2xl p-1 shadow-2xl ring-2 ring-gold-400/70 bg-gradient-to-b from-gold-400/40 to-transparent ${i === 1 ? 'md:-translate-y-6' : ''}`}
                >
                  <img src={w.src} alt={w.alt} loading="lazy" className="aspect-[4/5] w-full rounded-t-full rounded-b-xl object-cover object-top" />
                </figure>
              ))}
            </div>
            <div className="mt-10 text-center">
              <Link to="/signup" className="inline-block rounded-lg bg-gold-400 px-6 py-3 text-sm font-semibold text-brand-900 shadow-sm transition hover:bg-gold-500">
                Start your journey
              </Link>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="how-it-works" className="scroll-mt-16 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">How it works</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">Three simple steps</h2>
            </div>
            <ol className="mt-12 grid gap-8 md:grid-cols-3">
              {STEPS.map((s, i) => (
                <li key={s.title} className="relative rounded-2xl border border-slate-200 bg-white p-6">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Why us */}
        <section id="why-us" className="scroll-mt-16 bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Why {APP_NAME}</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">Built on trust and respect</h2>
            </div>
            <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div key={f.title} className="rounded-2xl bg-white p-6 ring-1 ring-slate-200">
                  <Icon>{f.icon}</Icon>
                  <h3 className="mt-4 text-base font-semibold text-slate-900">{f.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Safety */}
        <section id="safety" className="scroll-mt-16 py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div>
              <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Safety</p>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">Your safety comes first</h2>
              <p className="mt-4 text-slate-600">
                We verify every member&apos;s mobile number and email, and give you tools to block and report. A few habits help keep you safe too.
              </p>
            </div>
            <ul className="space-y-4">
              {SAFETY_TIPS.map((t) => (
                <li key={t} className="flex gap-3 rounded-xl border border-slate-200 p-4 text-sm text-slate-700">
                  <svg className="h-5 w-5 shrink-0 text-brand-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.7-9.3a1 1 0 0 0-1.4-1.4L9 10.6 7.7 9.3a1 1 0 0 0-1.4 1.4l2 2a1 1 0 0 0 1.4 0l4-4Z" clipRule="evenodd" />
                  </svg>
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-gradient-to-r from-brand-700 to-brand-600">
          <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 py-14 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
            <div>
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">Ready to meet someone special?</h2>
              <p className="mt-2 text-brand-100">Create your free profile in minutes.</p>
            </div>
            <Link to="/signup" className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50">
              Register free
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  )
}
