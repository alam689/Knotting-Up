import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import Footer from '../components/Footer'
import Navbar from '../components/Navbar'
import { useHashScroll } from '../components/settings/useHashScroll'
import { APP_NAME, MIN_AGE } from '../config'

const LAST_UPDATED = '7 December 2026'
const SUPPORT_EMAIL = 'support@example.com'
const PRIVACY_EMAIL = 'privacy@example.com'

interface Section {
  id: string
  title: string
  body: ReactNode
}

const A = ({ to, children }: { to: string; children: ReactNode }) => (
  <Link to={to} className="font-semibold text-brand-700 hover:underline">
    {children}
  </Link>
)

const Placeholder = ({ children }: { children: ReactNode }) => <mark className="rounded bg-amber-100 px-1 text-amber-900">[{children}]</mark>

const TERMS: Section[] = [
  {
    id: 'about',
    title: 'About these terms',
    body: (
      <>
        <p>
          These Terms of Use (“Terms”) govern your use of {APP_NAME} (the “Service”), a platform that helps adults find a life partner. By creating an account or using the Service you agree to these Terms
          and to our <A to="/privacy">Privacy Policy</A>. If you do not agree, please do not use the Service.
        </p>
        <p>
          The Service is operated by <Placeholder>Company legal name, registered address and company number</Placeholder>.
        </p>
      </>
    ),
  },
  {
    id: 'eligibility',
    title: 'Eligibility',
    body: (
      <>
        <p>To register or use the Service you must:</p>
        <ul>
          <li>be at least {MIN_AGE} years old, or the minimum legal age of marriage in your country if that is higher;</li>
          <li>be legally able to marry under the laws that apply to you;</li>
          <li>not be currently married (unless legally separated and in the process of divorce where local law permits, as stated on your profile);</li>
          <li>not be prohibited from using the Service under any applicable law, and not have been previously removed from the Service by us.</li>
        </ul>
        <p>
          If you create a profile on behalf of a family member or friend, you confirm that they meet these requirements, that they know about and agree to the profile, and that you will act in their best
          interests.
        </p>
      </>
    ),
  },
  {
    id: 'account',
    title: 'Your account and OTP security',
    body: (
      <>
        <p>
          We verify your mobile number and email address with one-time passwords (OTPs) and use OTPs to sign you in. You are responsible for keeping access to your phone and email secure and for all
          activity on your account.
        </p>
        <ul>
          <li>Never share an OTP with anyone. Our staff will never ask you for one.</li>
          <li>Keep your contact details up to date so we can reach you.</li>
          <li>Tell us immediately if you think someone else has accessed your account.</li>
          <li>You may hold only one personal account. Information you provide must be true, accurate and current.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'acceptable-use',
    title: 'Acceptable use',
    body: (
      <>
        <p>The Service is for personal, non-commercial use by people genuinely seeking marriage. You agree to:</p>
        <ul>
          <li>treat other members with courtesy and respect, including when declining an interest;</li>
          <li>respect other members’ privacy and their choices about who may see their photos and contact details;</li>
          <li>use the reporting and blocking tools if you encounter behaviour that breaks these Terms;</li>
          <li>comply with all laws that apply to you.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'prohibited',
    title: 'Prohibited conduct',
    body: (
      <>
        <p>You must not:</p>
        <ul>
          <li>harass, threaten, stalk, intimidate or abuse any person, or send sexually explicit or offensive content;</li>
          <li>create a fake profile, impersonate anyone, or misrepresent your identity, age, marital status or intentions;</li>
          <li>commit or attempt fraud, including romance scams;</li>
          <li>ask any member for money, gifts, loans, cryptocurrency, bank or card details, or other financial help;</li>
          <li>advertise, promote or solicit for any business, service or cause, or send spam or chain messages;</li>
          <li>share another person’s personal information or private messages without their consent;</li>
          <li>scrape, copy or harvest data from the Service, or use bots or automated tools to access it;</li>
          <li>attempt to bypass security, rate limits, privacy settings or membership restrictions.</li>
        </ul>
        <p>We may remove content, restrict features or suspend accounts that we reasonably believe break these rules, and may report illegal activity to the authorities.</p>
      </>
    ),
  },
  {
    id: 'content',
    title: 'Content and photos',
    body: (
      <>
        <p>
          You keep ownership of the content you post, such as your profile text and photos. You grant us a worldwide, non-exclusive, royalty-free licence to host, store, display and adapt (for example,
          resize) that content solely to operate and improve the Service, in line with your privacy settings. This licence ends when you delete the content or your account, except for copies kept as
          described in our Privacy Policy.
        </p>
        <p>
          Photos must be recent, of you, and must not include nudity, other identifiable people without their consent, contact details or third-party copyrighted material. We may review and remove content
          that breaks these Terms.
        </p>
      </>
    ),
  },
  {
    id: 'membership',
    title: 'Membership and payments',
    body: (
      <>
        <p>
          Basic membership is free. Paid plans (such as Gold and Platinum) unlock additional features described on our <A to="/plans">plans page</A>. Prices are listed in US dollars; the amount in your local
          currency, and any taxes, are shown before you pay.
        </p>
        <ul>
          <li>Payments are processed by a third-party payment provider. We do not store your full card details.</li>
          <li>
            Plans run for the period you choose. <Placeholder>State whether plans renew automatically and how to turn renewal off</Placeholder>.
          </li>
          <li>
            You may request a refund within 7 days of purchase if you have not used premium features. Otherwise, fees are non-refundable except where required by law, including statutory cooling-off rights
            in your country.
          </li>
          <li>Paid features do not guarantee that you will find a match or that other members will respond.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'termination',
    title: 'Suspension and termination',
    body: (
      <>
        <p>
          You can delete your account at any time from <A to="/settings?tab=actions">Settings</A>. We may suspend or close your account, with or without notice, if you break these Terms, if required by law,
          or to protect members or the Service. If we close your account for a serious breach, unused paid membership time may not be refunded, except where the law requires.
        </p>
      </>
    ),
  },
  {
    id: 'disclaimers',
    title: 'Disclaimers',
    body: (
      <>
        <p>
          We provide a platform for members to meet; we are not a marriage broker and we do not conduct criminal background checks. A “Verified” badge means only that a mobile number and email were
          confirmed by OTP. You are solely responsible for your interactions with other members, online and offline. Please follow our <A to="/help#safety">safety guidelines</A>.
        </p>
        <p>The Service is provided “as is” and “as available”. To the extent permitted by law, we make no warranties about the accuracy of member content or that the Service will be uninterrupted or error-free.</p>
      </>
    ),
  },
  {
    id: 'liability',
    title: 'Limitation of liability',
    body: (
      <>
        <p>
          To the extent permitted by law, we are not liable for any indirect, incidental, special or consequential loss, or for loss of profits, data or goodwill, arising from your use of the Service or the
          conduct of any member. Our total liability to you for any claim is limited to the amount you paid us in the 12 months before the claim arose, or USD 100 if greater.
        </p>
        <p>Nothing in these Terms limits liability that cannot be limited by law, such as liability for death or personal injury caused by negligence, or for fraud, or your statutory consumer rights.</p>
      </>
    ),
  },
  {
    id: 'changes',
    title: 'Changes to these terms',
    body: <p>We may update these Terms from time to time. If a change is material, we will notify you in the app or by email before it takes effect. Continuing to use the Service after that means you accept the updated Terms.</p>,
  },
  {
    id: 'law',
    title: 'Governing law and disputes',
    body: (
      <p>
        These Terms are governed by the laws of <Placeholder>jurisdiction</Placeholder>, and disputes will be handled by the courts of <Placeholder>jurisdiction</Placeholder>, without affecting any mandatory
        consumer protections or the right to bring a claim in your country of residence where local law grants it.
      </p>
    ),
  },
  {
    id: 'contact',
    title: 'Contact',
    body: (
      <p>
        Questions about these Terms? Visit the <A to="/help#contact">Help centre</A> or email <a href={`mailto:${SUPPORT_EMAIL}`} className="font-semibold text-brand-700 hover:underline">{SUPPORT_EMAIL}</a>{' '}
        <Placeholder>replace with your support address</Placeholder>.
      </p>
    ),
  },
]

const PRIVACY: Section[] = [
  {
    id: 'overview',
    title: 'Overview',
    body: (
      <>
        <p>
          This Privacy Policy explains how {APP_NAME} (“we”, “us”) collects, uses and shares personal information when you use our Service, and the choices and rights you have. The data controller is{' '}
          <Placeholder>Company legal name and address</Placeholder>.
        </p>
        <p>Because the Service helps people find a spouse, some of the information you share, such as religion or community, may be considered sensitive in some countries. You choose whether to provide it.</p>
      </>
    ),
  },
  {
    id: 'collect',
    title: 'What we collect',
    body: (
      <ul>
        <li>
          <strong>Account details:</strong> name, gender, date of birth, who the profile is for, mobile number and email address.
        </li>
        <li>
          <strong>Profile information:</strong> photos, location, education, career, family background, lifestyle, religion, languages, an “about me” and partner preferences.
        </li>
        <li>
          <strong>Activity:</strong> interests sent and received, messages, shortlists, profile views, blocks and reports.
        </li>
        <li>
          <strong>Payments:</strong> plan, amount and transaction reference. Card details are handled by our payment provider, not us.
        </li>
        <li>
          <strong>Device and usage data:</strong> IP address, browser and device type, pages visited and approximate location, collected through cookies and similar technologies.
        </li>
        <li>
          <strong>Support:</strong> messages you send us and our replies.
        </li>
      </ul>
    ),
  },
  {
    id: 'use',
    title: 'How we use it',
    body: (
      <>
        <ul>
          <li>to create and run your account, including verifying your contact details with OTPs;</li>
          <li>to show your profile to other members and suggest matches based on your preferences;</li>
          <li>to deliver interests, messages and notifications you have chosen to receive;</li>
          <li>to process payments and provide paid features;</li>
          <li>to keep members safe: detecting fake profiles, fraud and abuse, and reviewing reports;</li>
          <li>to improve the Service, and to comply with legal obligations.</li>
        </ul>
        <p>
          Our legal bases (where GDPR-style laws apply) are performing our contract with you, your consent (for example for optional profile details and marketing), our legitimate interests in running a
          safe service, and legal obligations. We do not sell your personal information.
        </p>
      </>
    ),
  },
  {
    id: 'who-sees',
    title: 'Who sees what',
    body: (
      <>
        <ul>
          <li>
            <strong>Profile details</strong> are visible to other members unless you hide your profile.
          </li>
          <li>
            <strong>Photos</strong> are visible to everyone, members only, or only your connections, depending on your setting.
          </li>
          <li>
            <strong>Contact details</strong> (mobile and email) are never public. You choose whether premium members, only premium members you are connected with, or nobody can see them.
          </li>
          <li>
            <strong>Messages</strong> are visible only to you and the member you are talking to, and to our safety team when a conversation is reported.
          </li>
          <li>
            <strong>Service providers</strong> (hosting, SMS and email delivery, payments, analytics) process data on our behalf under contract. We may also share information where required by law or to
            protect someone’s safety.
          </li>
        </ul>
        <p>
          You can change these choices at any time in <A to="/settings?tab=privacy">Privacy settings</A>.
        </p>
      </>
    ),
  },
  {
    id: 'retention',
    title: 'Data retention',
    body: (
      <p>
        We keep your information while your account is active. When you delete your account, we remove your profile from the Service immediately and delete or anonymise your data within{' '}
        <Placeholder>30 days</Placeholder>, except where we must keep limited records longer, for example payment records for tax purposes or information about accounts removed for fraud or abuse to prevent
        them from returning.
      </p>
    ),
  },
  {
    id: 'transfers',
    title: 'International transfers',
    body: (
      <p>
        We serve members worldwide, so your information may be processed in countries other than your own, which may have different data protection laws. Where required, we protect transfers with
        appropriate safeguards such as Standard Contractual Clauses <Placeholder>list hosting regions and safeguards</Placeholder>.
      </p>
    ),
  },
  {
    id: 'rights',
    title: 'Your rights',
    body: (
      <>
        <p>Depending on where you live (for example under the GDPR in the EU/UK or the CCPA/CPRA in California), you may have the right to:</p>
        <ul>
          <li>
            <strong>Access</strong> the personal information we hold about you;
          </li>
          <li>
            <strong>Correct</strong> information that is inaccurate. Most of it you can edit yourself in your profile;
          </li>
          <li>
            <strong>Delete</strong> your information. You can delete your account in <A to="/settings?tab=actions">Settings</A>;
          </li>
          <li>
            <strong>Portability:</strong> receive a copy of your information in a machine-readable format;
          </li>
          <li>
            <strong>Object to or restrict</strong> certain processing, and <strong>withdraw consent</strong> at any time;
          </li>
          <li>opt out of the “sale” or “sharing” of personal information (we do not sell it) and not be discriminated against for exercising your rights.</li>
        </ul>
        <p>To make a request, contact us using the details below. We may need to verify your identity. You also have the right to complain to your local data protection authority.</p>
      </>
    ),
  },
  {
    id: 'cookies',
    title: 'Cookies',
    body: (
      <p>
        We use essential cookies and local storage to keep you signed in and remember your settings. With your consent, where required, we also use analytics cookies to understand how the Service is used.
        You can control non-essential cookies through our cookie banner and your browser settings.
      </p>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    body: <p>The Service is only for adults aged {MIN_AGE} or over. We do not knowingly collect information from children. If you believe a child has created a profile, please report it and we will remove it.</p>,
  },
  {
    id: 'security',
    title: 'Security',
    body: <p>We use measures such as encryption in transit, OTP-based sign-in and access controls to protect your information. No system is perfectly secure, so please keep your phone and email secure and never share your OTP.</p>,
  },
  {
    id: 'changes',
    title: 'Changes to this policy',
    body: <p>We will post any changes on this page and update the “Last updated” date. If changes are significant, we will notify you in the app or by email.</p>,
  },
  {
    id: 'contact',
    title: 'Contact us',
    body: (
      <p>
        For privacy questions or to exercise your rights, email{' '}
        <a href={`mailto:${PRIVACY_EMAIL}`} className="font-semibold text-brand-700 hover:underline">
          {PRIVACY_EMAIL}
        </a>{' '}
        <Placeholder>replace with your privacy contact / Data Protection Officer</Placeholder> or use the <A to="/help#contact">contact form</A>.
      </p>
    ),
  },
]

export default function Legal({ kind }: { kind: 'terms' | 'privacy' }) {
  useHashScroll()
  const title = kind === 'terms' ? 'Terms of Use' : 'Privacy Policy'
  const sections = kind === 'terms' ? TERMS : PRIVACY

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1 bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <header className="max-w-3xl">
            <p className="text-sm font-semibold tracking-wide text-brand-600 uppercase">Legal</p>
            <h1 className="mt-2 font-display text-3xl font-bold text-slate-900 sm:text-4xl">{title}</h1>
            <p className="mt-2 text-sm text-slate-600">
              Last updated: <time dateTime="2026-12-07">{LAST_UPDATED}</time>
            </p>
            <div role="note" className="mt-5 flex gap-3 rounded-xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
              <svg className="mt-0.5 h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
              </svg>
              <p>
                <strong>Template — have this reviewed by a lawyer for each country you operate in.</strong> Highlighted text in [brackets] must be completed.
              </p>
            </div>
            <nav className="mt-4 text-sm text-slate-600" aria-label="Other legal documents">
              See also:{' '}
              {kind === 'terms' ? <A to="/privacy">Privacy Policy</A> : <A to="/terms">Terms of Use</A>}
            </nav>
          </header>

          <div className="mt-10 grid gap-8 lg:grid-cols-[240px_1fr]">
            <nav aria-labelledby="toc-heading" className="lg:sticky lg:top-20 lg:self-start">
              <div className="rounded-2xl bg-white p-5 ring-1 ring-slate-200">
                <h2 id="toc-heading" className="text-sm font-semibold text-slate-900">
                  Contents
                </h2>
                <ol className="mt-3 list-decimal space-y-1.5 pl-5 text-sm text-slate-600 marker:text-slate-400">
                  {sections.map((s) => (
                    <li key={s.id}>
                      <a href={`#${s.id}`} className="hover:text-brand-700 hover:underline">
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>

            <article className="rounded-2xl bg-white p-6 ring-1 ring-slate-200 sm:p-10">
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="scroll-mt-20 border-b border-slate-100 py-6 first:pt-0 last:border-0 last:pb-0">
                  <h2 id={`${s.id}-h`} className="font-display text-xl font-bold text-slate-900">
                    {i + 1}. {s.title}
                  </h2>
                  <div className="mt-3 space-y-3 text-[15px] leading-relaxed text-slate-700 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">{s.body}</div>
                </section>
              ))}
            </article>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
