import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Button from '../components/Button'
import { Field, Input, Select } from '../components/FormField'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import { inputClass } from '../components/inputClass'
import Accordion from '../components/settings/Accordion'
import { useHashScroll } from '../components/settings/useHashScroll'
import { APP_NAME } from '../config'
import { validateEmail } from '../lib/validation'

interface Faq {
  q: string
  /** Plain text used for searching */
  a: string
  /** Optional rich version of the answer */
  rich?: ReactNode
}

interface FaqGroup {
  id: string
  title: string
  items: Faq[]
}

const L = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="font-semibold text-brand-700 hover:underline">
    {children}
  </Link>
)

const FAQ_GROUPS: FaqGroup[] = [
  {
    id: 'getting-started',
    title: 'Getting started',
    items: [
      {
        q: `How do I register on ${APP_NAME}?`,
        a: 'Click Register free, tell us who the profile is for, and enter a mobile number and email address. We send a one-time password (OTP) to the mobile number to verify it. Registration is free.',
      },
      {
        q: 'How do I log in? There is no password.',
        a: 'We use one-time passwords instead of passwords. Enter your registered mobile number or email on the login page and type the 6-digit code we send you. Codes expire after 5 minutes.',
      },
      {
        q: 'Can I create a profile for my son, daughter or sibling?',
        a: 'Yes. When registering, choose who the profile is for (myself, son, daughter, brother, sister, relative or friend). Please make sure the person knows about and agrees to the profile.',
      },
      {
        q: 'Who can join?',
        a: 'Members must be at least 18 years old, legally able to marry in their country, and not currently married. We are open to people of every country, religion and community.',
      },
    ],
  },
  {
    id: 'profile',
    title: 'Profile & photos',
    items: [
      {
        q: 'How do I edit my profile?',
        a: 'Open the menu under your avatar and choose Edit profile. You can update your basic details, background, education, family, lifestyle, about me and partner preferences.',
        rich: (
          <>
            Open the menu under your avatar and choose <L to="/profile/edit">Edit profile</L>. You can update your basic details, background, education, family, lifestyle, about me and partner preferences.
          </>
        ),
      },
      {
        q: 'How many photos can I add?',
        a: 'Up to 6 photos. The first photo is your profile picture; you can choose a different one at any time. Use clear, recent photos of yourself only.',
      },
      {
        q: 'Who can see my photos?',
        a: 'You decide in Settings > Privacy: everyone, members only, or only your connections. If you choose connections only, other members see a placeholder until you accept each other’s interest.',
        rich: (
          <>
            You decide in <L to="/settings?tab=privacy">Settings › Privacy</L>: everyone, members only, or only your connections. If you choose connections only, other members see a placeholder until you
            accept each other’s interest.
          </>
        ),
      },
      {
        q: 'What does the Verified badge mean?',
        a: 'A Verified badge means the member confirmed their mobile number with an OTP. It does not mean we have checked their identity, so always take sensible precautions.',
      },
    ],
  },
  {
    id: 'matches',
    title: 'Matches & interests',
    items: [
      {
        q: 'How are matches chosen?',
        a: 'Daily matches are based on the partner preferences you set (age, height, religion, language, country, education and lifestyle) and on how well your profile fits theirs. Keeping your preferences up to date gives better results.',
      },
      {
        q: 'What is an interest?',
        a: 'Sending an interest tells a member you would like to connect. They can accept or decline. Once accepted, you are connected and can message each other.',
      },
      {
        q: 'How many interests can I send?',
        a: 'Free members can send 5 interests a day, Gold members 50 a day and Platinum members an unlimited number. The limit resets at midnight in your local time.',
        rich: (
          <>
            Free members can send 5 interests a day, Gold members 50 a day and Platinum members an unlimited number. The limit resets at midnight in your local time. See <L to="/plans">membership plans</L>.
          </>
        ),
      },
      {
        q: 'Can I withdraw an interest?',
        a: 'Yes, you can withdraw an interest while it is still pending from the Interests page. Once accepted, you can block the member if you no longer wish to be in touch.',
      },
      {
        q: 'What is the shortlist?',
        a: 'Shortlist profiles you like to find them again later. Shortlisting is private, although the member may be notified that someone shortlisted them.',
      },
    ],
  },
  {
    id: 'messaging',
    title: 'Messaging',
    items: [
      {
        q: 'Why can’t I message someone?',
        a: 'To protect members from unwanted contact, chat opens only after an interest has been accepted by either side. Send an interest first and wait for them to accept.',
      },
      {
        q: 'Do I need a paid plan to chat?',
        a: 'No. All members, including Free members, can chat with their accepted connections.',
      },
      {
        q: 'Can I see someone’s phone number or email?',
        a: 'Contact details are shown to Gold and Platinum members, and only if the other member’s contact visibility setting allows it. Many members choose to share contact details only with connections.',
      },
    ],
  },
  {
    id: 'privacy-safety',
    title: 'Privacy & safety',
    items: [
      {
        q: 'How do I hide my profile?',
        a: 'Turn on Hide my profile in Settings > Privacy. Hidden profiles do not appear in search results or matches. Your existing connections can still message you.',
        rich: (
          <>
            Turn on <em>Hide my profile</em> in <L to="/settings?tab=privacy">Settings › Privacy</L>. Hidden profiles do not appear in search results or matches. Your existing connections can still message you.
          </>
        ),
      },
      {
        q: 'How do I block or report a member?',
        a: 'Use the menu on their profile or in the chat to block or report them. Blocked members cannot see your profile, send you interests or message you. You can unblock them in Settings > Blocked members.',
      },
      {
        q: 'Someone asked me for money. What should I do?',
        a: 'Do not send money, gift cards, cryptocurrency or bank details to anyone you met online, whatever the story. Report the member straight away so our team can review the account.',
      },
      {
        q: 'Will anyone ask for my OTP?',
        a: `Never. ${APP_NAME} staff will never ask for your one-time password. Anyone asking for it is trying to take over your account.`,
      },
    ],
  },
  {
    id: 'billing',
    title: 'Membership & billing',
    items: [
      {
        q: 'What do paid plans include?',
        a: 'Gold adds 50 interests a day, the full list of profile visitors, contact details of connections and advanced search filters. Platinum adds unlimited interests, a highlighted profile in search and priority support.',
      },
      {
        q: 'Which currency am I charged in?',
        a: 'Prices are listed in US dollars. Your local currency and any applicable taxes are shown at checkout before you pay.',
      },
      {
        q: 'Can I cancel or get a refund?',
        a: 'You can cancel at any time and keep premium features until the end of the paid period. Refunds are available within 7 days if you have not used premium features, or where local law requires.',
      },
      {
        q: 'What happens when my plan ends?',
        a: 'You move to the Free plan. Your profile, connections and conversations are kept; premium-only features are switched off until you upgrade again.',
      },
    ],
  },
  {
    id: 'account',
    title: 'Account',
    items: [
      {
        q: 'How do I change my email or mobile number?',
        a: 'Changing your email or mobile will require verifying the new one with an OTP. This option is coming soon; until then, contact us and we will help.',
      },
      {
        q: 'How do I turn notifications on or off?',
        a: 'Go to Settings > Notifications to choose which activity you hear about and whether we email or text you.',
      },
      {
        q: 'How do I delete my account?',
        a: 'Go to Settings > Account actions and choose Delete account. Your profile, photos, interests and messages are permanently removed. If you only need a break, hide your profile instead.',
        rich: (
          <>
            Go to <L to="/settings?tab=actions">Settings › Account actions</L> and choose <em>Delete account</em>. Your profile, photos, interests and messages are permanently removed. If you only need a break,
            hide your profile instead.
          </>
        ),
      },
    ],
  },
]

const SAFETY = [
  { title: 'Never send money', text: 'No genuine match will ask for money, gifts, crypto or bank details, however urgent the story. Report anyone who does.' },
  { title: 'Video call first', text: 'Have a video call before meeting to make sure the person is who they say they are.' },
  { title: 'Meet in public', text: 'Meet in a busy public place, tell a friend or family member where you are going, and arrange your own transport.' },
  { title: 'Report and block', text: 'If something feels wrong, trust your instincts. Block and report the member from their profile or chat.' },
  { title: 'Never share your OTP', text: `${APP_NAME} will never ask for your one-time password. Sharing it lets someone take over your account.` },
  { title: 'Protect personal details', text: 'Keep your home address, workplace and financial information private until you have built real trust.' },
]

const TOPICS = ['Account & login', 'Profile & photos', 'Matches & interests', 'Messaging', 'Safety concern', 'Membership & billing', 'Other']

function ContactForm() {
  const [form, setForm] = useState({ name: '', email: '', topic: '', message: '' })
  const [errors, setErrors] = useState<Partial<Record<keyof typeof form, string>>>({})
  const [sent, setSent] = useState(false)
  const [sending, setSending] = useState(false)

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }))
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }))
  }

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const next: typeof errors = {}
    if (form.name.trim().length < 2) next.name = 'Please enter your name.'
    const emailErr = validateEmail(form.email.trim())
    if (emailErr) next.email = emailErr
    if (!form.topic) next.topic = 'Please choose a topic.'
    if (form.message.trim().length < 20) next.message = 'Please describe your question in at least 20 characters.'
    setErrors(next)
    if (Object.keys(next).length) {
      const first = (['name', 'email', 'topic', 'message'] as const).find((k) => next[k])
      if (first) document.getElementById(`contact-${first}`)?.focus()
      return
    }
    setSending(true)
    // Demo only: nothing is sent anywhere.
    setTimeout(() => {
      setSending(false)
      setSent(true)
    }, 600)
  }

  if (sent) {
    return (
      <div role="status" className="flex flex-col items-center rounded-2xl bg-white px-6 py-12 text-center ring-1 ring-slate-200">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-600">
          <svg className="h-7 w-7" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
          </svg>
        </div>
        <h3 className="mt-4 text-lg font-semibold text-slate-900">Thanks, {form.name.trim().split(/\s+/)[0]}!</h3>
        <p className="mt-1 max-w-sm text-sm text-slate-600">We’ll get back to you within 2 business days.</p>
        <p className="mt-1 text-xs text-slate-500">(Demo: your message was not actually sent.)</p>
        <Button
          variant="secondary"
          className="mt-6"
          onClick={() => {
            setForm({ name: '', email: '', topic: '', message: '' })
            setSent(false)
          }}
        >
          Send another message
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6">
      <p className="rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">This is a demo: messages are not sent anywhere.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" id="contact-name" error={errors.name}>
          <Input id="contact-name" autoComplete="name" value={form.name} onChange={(e) => set('name', e.target.value)} invalid={!!errors.name} aria-describedby={errors.name ? 'contact-name-error' : undefined} />
        </Field>
        <Field label="Email" id="contact-email" error={errors.email}>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => set('email', e.target.value)}
            invalid={!!errors.email}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
          />
        </Field>
      </div>
      <Field label="Topic" id="contact-topic" error={errors.topic}>
        <Select id="contact-topic" value={form.topic} onChange={(e) => set('topic', e.target.value)} invalid={!!errors.topic} aria-describedby={errors.topic ? 'contact-topic-error' : undefined}>
          <option value="">Choose a topic…</option>
          {TOPICS.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </Select>
      </Field>
      <Field label="Message" id="contact-message" error={errors.message} hint="Please don’t include passwords, OTPs or payment details.">
        <textarea
          id="contact-message"
          rows={5}
          maxLength={2000}
          value={form.message}
          onChange={(e) => set('message', e.target.value)}
          aria-invalid={!!errors.message || undefined}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className={`w-full ${inputClass(!!errors.message)}`}
        />
      </Field>
      <Button type="submit" loading={sending}>
        Send message
      </Button>
    </form>
  )
}

export default function Help() {
  useHashScroll()
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()

  const groups = useMemo(() => {
    if (!q) return FAQ_GROUPS
    const words = q.split(/\s+/)
    return FAQ_GROUPS.map((g) => ({
      ...g,
      items: g.items.filter((i) => {
        const hay = `${i.q} ${i.a} ${g.title}`.toLowerCase()
        return words.every((w) => hay.includes(w))
      }),
    })).filter((g) => g.items.length > 0)
  }, [q])
  const resultCount = groups.reduce((n, g) => n + g.items.length, 0)

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-gradient-to-br from-brand-50 via-white to-amber-50">
          <div className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6 md:py-20">
            <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Help centre</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">How can we help?</h1>
            <p className="mt-3 text-slate-600">Search our frequently asked questions, read our safety advice or get in touch.</p>
            <form role="search" className="relative mx-auto mt-8 max-w-xl" onSubmit={(e) => e.preventDefault()}>
              <label htmlFor="help-search" className="sr-only">
                Search help articles
              </label>
              <svg className="pointer-events-none absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path d="m21 21-5.2-5.2m0 0A7.5 7.5 0 1 0 5.2 5.2a7.5 7.5 0 0 0 10.6 10.6Z" />
              </svg>
              <input
                id="help-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. interests, photos, delete account"
                className="w-full rounded-xl border border-slate-300 bg-white py-3.5 pr-4 pl-12 text-base shadow-sm focus:border-brand-500 focus:ring-4 focus:ring-brand-100 focus:outline-none"
              />
            </form>
            <nav aria-label="Help topics" className="mt-6 flex flex-wrap justify-center gap-2 text-sm">
              <a href="#faq" className="rounded-full bg-white px-3 py-1.5 font-medium text-slate-700 ring-1 ring-slate-200 hover:ring-brand-300">
                FAQs
              </a>
              <a href="#safety" className="rounded-full bg-white px-3 py-1.5 font-medium text-slate-700 ring-1 ring-slate-200 hover:ring-brand-300">
                Safety guidelines
              </a>
              <a href="#contact" className="rounded-full bg-white px-3 py-1.5 font-medium text-slate-700 ring-1 ring-slate-200 hover:ring-brand-300">
                Contact us
              </a>
            </nav>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" aria-labelledby="faq-heading" className="mx-auto max-w-4xl scroll-mt-16 px-4 py-14 sm:px-6">
          <h2 id="faq-heading" className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
            Frequently asked questions
          </h2>
          <p className="mt-1 text-sm text-slate-600" aria-live="polite">
            {q ? `${resultCount} result${resultCount === 1 ? '' : 's'} for “${query.trim()}”` : 'Browse by topic.'}
          </p>

          {groups.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-10 text-center">
              <p className="font-semibold text-slate-900">No answers found</p>
              <p className="mt-1 text-sm text-slate-600">
                Try different words, or{' '}
                <a href="#contact" className="font-semibold text-brand-700 hover:underline">
                  contact us
                </a>
                .
              </p>
            </div>
          ) : (
            <div className="mt-8 space-y-10">
              {groups.map((g) => (
                <div key={g.id} id={g.id} className="scroll-mt-16">
                  <h3 className="mb-3 text-lg font-semibold text-slate-900">{g.title}</h3>
                  {/* Remount on search so open state matches the filtered list */}
                  <Accordion key={q} items={g.items.map((i) => ({ q: i.q, a: i.rich ?? i.a }))} defaultOpen={q && g.items.length <= 2 ? 0 : undefined} />
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Safety */}
        <section id="safety" aria-labelledby="safety-heading" className="scroll-mt-16 bg-slate-50 py-14">
          <div className="mx-auto max-w-5xl px-4 sm:px-6">
            <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Safety</p>
            <h2 id="safety-heading" className="mt-2 font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Safety guidelines
            </h2>
            <p className="mt-2 max-w-2xl text-slate-600">Most members are genuine, but scammers do target matrimony sites. These simple habits keep you safe.</p>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {SAFETY.map((s, i) => (
                <li key={s.title} className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-50 text-sm font-bold text-brand-700" aria-hidden="true">
                    {i + 1}
                  </span>
                  <h3 className="mt-3 font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">{s.text}</p>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-slate-600">
              If you are in immediate danger, contact your local emergency services first. To report a member, use <strong>Report</strong> on their profile or in the chat.
            </p>
          </div>
        </section>

        {/* Contact */}
        <section id="contact" aria-labelledby="contact-heading" className="mx-auto grid max-w-5xl scroll-mt-16 gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="contact-heading" className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
              Contact us
            </h2>
            <p className="mt-2 text-slate-600">Couldn’t find what you need? Send us a message and our support team will reply by email.</p>
            <ul className="mt-6 space-y-2 text-sm text-slate-600">
              <li>• We reply within 2 business days.</li>
              <li>• Platinum members get priority support.</li>
              <li>
                • Read our <L to="/terms">Terms of use</L> and <L to="/privacy">Privacy policy</L>.
              </li>
            </ul>
          </div>
          <ContactForm />
        </section>
      </main>
      <Footer />
    </div>
  )
}
