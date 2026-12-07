import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import DetailCard, { Chips, DetailList } from '../../components/profile/DetailCard'
import PhotoLightbox from '../../components/profile/PhotoLightbox'
import SafetyMenu from '../../components/profile/SafetyMenu'
import { InterestButton, PriorityInterestButton, ShortlistButton } from '../../components/ProfileActions'
import Avatar from '../../components/ui/Avatar'
import Badge, { PlanBadge, VerifiedBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { useToast } from '../../context/ToastContext'
import { ageFromDob, countryName, displayName, firstName, formatHeight, isOnline, lastSeen, locationOf } from '../../lib/format'
import { compatibility, preferenceItems } from '../../lib/match'
import { isPremium } from '../../lib/plans'
import { completeness, type ProfileSectionKey } from '../../lib/profile'
import {
  canViewContact,
  canViewPhotos,
  interestBetween,
  isBlockedEitherWay,
  isConnected,
  recordView,
  respondInterest,
  settingsOf,
} from '../../store/store'
import { useMe } from '../../store/useMe'
import type { ContactVisibility, HeightUnit, PartnerPreferences, Profile } from '../../types'

const card = 'rounded-2xl bg-white p-5 ring-1 ring-slate-200 sm:p-6'
const anyOf = (list: string[], fmt: (s: string) => string = (s) => s) => (list.length ? list.map(fmt).join(', ') : 'Any')

function partnerRows(p: PartnerPreferences, unit: HeightUnit) {
  return [
    { label: 'Age', value: `${p.ageMin} – ${p.ageMax} yrs` },
    { label: 'Height', value: `${formatHeight(p.heightMin, unit)} – ${formatHeight(p.heightMax, unit)}` },
    { label: 'Marital status', value: anyOf(p.maritalStatus) },
    { label: 'Religion', value: anyOf(p.religions) },
    { label: 'Mother tongue', value: anyOf(p.motherTongues) },
    { label: 'Living in', value: anyOf(p.countries, countryName) },
    { label: 'Education', value: anyOf(p.education) },
    { label: 'Diet', value: anyOf(p.diet) },
    { label: 'Smoking', value: anyOf(p.smoking) },
    { label: 'Drinking', value: anyOf(p.drinking) },
  ]
}

const CONTACT_RULE: Record<ContactVisibility, string> = {
  connections: 'Contact details are shared with premium members once you are connected (one of you accepts an interest).',
  premium: 'Contact details of this member are visible to premium members.',
  hidden: 'This member has chosen to keep their contact details private. You can still chat once connected.',
}

export default function ProfileView() {
  const { id = 'me' } = useParams()
  const { me, data, settings } = useMe()
  const toast = useToast()
  const [lightbox, setLightbox] = useState<number | null>(null)

  const isMe = id === 'me' || id === me.id
  const profile: Profile | undefined = isMe ? me : data.profiles[id]
  const available = !!profile && (isMe || (!isBlockedEitherWay(data, me.id, profile.id) && !settingsOf(data, profile.id).profileHidden))
  const targetId = profile?.id

  useEffect(() => {
    if (!isMe && available && targetId) recordView(me.id, targetId)
  }, [isMe, available, targetId, me.id])

  if (!profile || !available) {
    return (
      <div className="mx-auto max-w-xl py-8">
        <EmptyState
          title="Profile not available"
          text="This profile may have been hidden, removed or blocked."
          action={
            <Link to="/matches" className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
              Back to matches
            </Link>
          }
        />
      </div>
    )
  }

  const unit = settings.heightUnit
  const theirSettings = settingsOf(data, profile.id)
  const connected = !isMe && isConnected(data, me.id, profile.id)
  const name = isMe || connected ? profile.fullName : displayName(profile)
  const first = firstName(profile)
  const age = ageFromDob(profile.dob)
  const photosAllowed = canViewPhotos(data, me.id, profile.id)
  const online = theirSettings.showOnlineStatus && isOnline(profile)
  const interest = isMe ? undefined : interestBetween(data, me.id, profile.id)
  const pendingFromThem = interest?.status === 'pending' && interest.toId === me.id ? interest : undefined
  const comp = isMe ? null : compatibility(me, profile)
  const theirPrefs = isMe ? [] : preferenceItems(profile.partner, me)
  const myCompleteness = isMe ? completeness(me) : null
  const edit = (k: ProfileSectionKey) => (isMe ? k : undefined)

  const facts = [
    profile.heightCm ? formatHeight(profile.heightCm, unit) : '',
    profile.maritalStatus,
    profile.religion,
    profile.motherTongue,
    profile.occupation,
  ].filter(Boolean)

  const respond = (accept: boolean) => {
    if (!pendingFromThem) return
    respondInterest(pendingFromThem.id, accept)
    if (accept) toast.success(`You're now connected with ${first}. Say hello!`)
    else toast.info('Interest declined')
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {isMe && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-brand-50 px-5 py-4 ring-1 ring-brand-200">
          <div>
            <p className="font-semibold text-brand-900">This is how others see your profile</p>
            <p className="text-sm text-brand-800">Your profile is {myCompleteness?.percent}% complete.</p>
          </div>
          <Link to="/profile/edit" className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none">
            Edit profile
          </Link>
        </div>
      )}

      {pendingFromThem && (
        <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 px-5 py-4 ring-1 ring-amber-200">
          <div className="min-w-0">
            <p className="font-semibold text-amber-900">{first} has sent you an interest</p>
            {pendingFromThem.message && <p className="mt-0.5 text-sm text-amber-800 italic">“{pendingFromThem.message}”</p>}
          </div>
          <div className="flex gap-2">
            <button type="button" onClick={() => respond(false)} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-slate-200 focus-visible:outline-none">
              Decline
            </button>
            <button type="button" onClick={() => respond(true)} className="rounded-lg bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700 focus-visible:ring-4 focus-visible:ring-green-300 focus-visible:outline-none">
              Accept
            </button>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="overflow-hidden rounded-2xl bg-white ring-1 ring-slate-200" aria-label="Profile summary">
        <div className="flex flex-col sm:flex-row">
          <div className="sm:w-72 sm:shrink-0">
            {photosAllowed && profile.photos.length > 0 ? (
              <button type="button" onClick={() => setLightbox(0)} className="block aspect-[4/5] w-full overflow-hidden bg-slate-100 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none" aria-label="View photos">
                <Avatar profile={profile} fill online={online} />
              </button>
            ) : (
              <div className="aspect-[4/5] w-full overflow-hidden bg-slate-100">
                <Avatar profile={profile} fill showPhoto={photosAllowed} online={online} />
              </div>
            )}
            {photosAllowed && profile.photos.length > 1 && (
              <ul className="relative flex gap-2 overflow-x-auto p-3" aria-label="More photos">
                {profile.photos.map((p, i) => (
                  <li key={p.id} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => setLightbox(i)}
                      className="block h-16 w-14 overflow-hidden rounded-lg ring-1 ring-slate-200 hover:ring-brand-400 focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none"
                      aria-label={`Open photo ${i + 1} of ${profile.photos.length}`}
                    >
                      <img src={p.url} alt="" className="h-full w-full object-cover" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl">
                {name}, {age}
              </h1>
              {(profile.idVerified || profile.mobileVerified) && <VerifiedBadge id={profile.idVerified} />}
              <PlanBadge plan={profile.plan} />
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Profile ID <span className="font-mono font-medium text-slate-700">{profile.code}</span>
              {theirSettings.showOnlineStatus && (
                <>
                  {' · '}
                  <span className={online ? 'font-medium text-green-700' : ''}>{lastSeen(profile)}</span>
                </>
              )}
            </p>
            {locationOf(profile) && (
              <p className="mt-3 flex items-center gap-1.5 text-sm text-slate-700">
                <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
                  <path d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                </svg>
                {locationOf(profile)}
              </p>
            )}
            {facts.length > 0 && <p className="mt-1 text-sm text-slate-600">{facts.join(' · ')}</p>}
            {profile.profileFor !== 'Myself' && (
              <p className="mt-3">
                <Badge tone="slate">Profile managed by {profile.gender === 'Male' ? 'his' : 'her'} family</Badge>
              </p>
            )}
            {!photosAllowed && profile.photos.length > 0 && (
              <p className="mt-3 text-xs text-slate-500">{first}'s photos are visible to connections only.</p>
            )}

            {!isMe && (
              <div className="mt-auto flex flex-wrap items-stretch gap-2 pt-6">
                <InterestButton profile={profile} />
                <PriorityInterestButton profile={profile} />
                <ShortlistButton profile={profile} withLabel />
                <SafetyMenu meId={me.id} profile={profile} name={first} />
              </div>
            )}
            {isMe && myCompleteness && (
              <div className="mt-auto pt-6">
                <div className="flex items-baseline justify-between text-sm">
                  <span className="font-medium text-slate-700">Profile completeness</span>
                  <span className="font-bold text-brand-700">{myCompleteness.percent}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label="Profile completeness" aria-valuemin={0} aria-valuemax={100} aria-valuenow={myCompleteness.percent}>
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-gold-400" style={{ width: `${myCompleteness.percent}%` }} />
                </div>
                {myCompleteness.sections.some((s) => !s.done) && (
                  <p className="mt-2 text-sm text-slate-600">
                    Still to do:{' '}
                    {myCompleteness.sections
                      .filter((s) => !s.done)
                      .map((s, i, arr) => (
                        <span key={s.key}>
                          <Link to={`/profile/edit?section=${s.key}`} className="font-medium text-brand-700 hover:underline">
                            {s.label}
                          </Link>
                          {i < arr.length - 1 ? ', ' : ''}
                        </span>
                      ))}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <DetailCard title={isMe ? 'About me' : `About ${first}`} editSection={edit('about')}>
            {profile.about.trim() ? (
              <p className="text-sm leading-relaxed whitespace-pre-line text-slate-700">{profile.about}</p>
            ) : (
              <p className="text-sm text-slate-400 italic">{isMe ? 'Add a short introduction so members get to know you.' : 'Not shared yet.'}</p>
            )}
          </DetailCard>

          <DetailCard title="Basic details" editSection={edit('basic')}>
            <DetailList
              showEmpty={isMe}
              rows={[
                { label: 'Age', value: `${age} yrs` },
                { label: 'Height', value: formatHeight(profile.heightCm, unit) },
                { label: 'Marital status', value: profile.maritalStatus },
                { label: 'Children', value: profile.maritalStatus && profile.maritalStatus !== 'Never married' ? profile.hasChildren : '' },
                { label: 'Lives in', value: locationOf(profile) },
                { label: 'Citizenship', value: countryName(profile.citizenship) },
                { label: 'Residency status', value: profile.residencyStatus },
                { label: 'Profile created by', value: profile.profileFor === 'Myself' ? 'Self' : profile.profileFor },
              ].filter((r) => !(isMe && r.label === 'Children' && !r.value))}
            />
          </DetailCard>

          <DetailCard title="Religion & background" editSection={edit('background')}>
            <DetailList
              showEmpty={isMe}
              rows={[
                { label: 'Religion', value: profile.religion },
                { label: 'Religious practice', value: profile.religiousPractice },
                { label: 'Community', value: profile.community },
                { label: 'Mother tongue', value: profile.motherTongue },
                { label: 'Languages', value: profile.languages.join(', ') },
              ]}
            />
          </DetailCard>

          <DetailCard title="Education & career" editSection={edit('career')}>
            <DetailList
              showEmpty={isMe}
              rows={[
                { label: 'Education', value: profile.education },
                { label: 'Field of study', value: profile.educationField },
                { label: 'College / university', value: profile.institution },
                { label: 'Occupation', value: profile.occupation },
                { label: 'Employer', value: profile.employer },
                { label: 'Annual income', value: profile.income },
              ]}
            />
          </DetailCard>

          <DetailCard title="Family" editSection={edit('family')}>
            <DetailList
              showEmpty={isMe}
              rows={[
                { label: 'Family type', value: profile.familyType },
                { label: 'Family values', value: profile.familyValues },
                ...(isMe || connected
                  ? [
                      { label: "Father's name", value: profile.fatherName },
                      { label: "Mother's name", value: profile.motherName },
                    ]
                  : profile.fatherName || profile.motherName
                    ? [{ label: "Parents' names", value: 'Shown once you connect' }]
                    : []),
                { label: "Father's occupation", value: profile.fatherOccupation },
                { label: "Mother's occupation", value: profile.motherOccupation },
                { label: 'Brothers', value: profile.brothers },
                { label: 'Sisters', value: profile.sisters },
                { label: 'About siblings', value: profile.siblings },
                { label: 'Family based in', value: profile.familyLocation },
              ]}
            />
          </DetailCard>

          <DetailCard title="Lifestyle & hobbies" editSection={edit('lifestyle')}>
            <DetailList
              showEmpty={isMe}
              rows={[
                { label: 'Diet', value: profile.diet },
                { label: 'Smoking', value: profile.smoking },
                { label: 'Drinking', value: profile.drinking },
              ]}
            />
            {profile.hobbies.length > 0 && (
              <div className="mt-5">
                <h3 className="mb-2 text-xs font-medium tracking-wide text-slate-500 uppercase">Hobbies & interests</h3>
                <Chips items={profile.hobbies} tone="brand" />
              </div>
            )}
          </DetailCard>

          <DetailCard title={isMe ? "What I'm looking for" : `What ${first} is looking for`} editSection={edit('partner')}>
            <DetailList rows={partnerRows(profile.partner, unit)} />
            {profile.partner.notes.trim() && <p className="mt-5 rounded-xl bg-slate-50 p-4 text-sm whitespace-pre-line text-slate-700">{profile.partner.notes}</p>}
          </DetailCard>
        </div>

        <aside className="space-y-6">
          {comp && (
            <section className={card} aria-label="Compatibility">
              <h2 className="text-base font-semibold text-slate-900">Compatibility</h2>
              <div className="mt-4 flex items-center gap-4">
                <div
                  className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full"
                  style={{ background: `conic-gradient(var(--color-brand-500, #e04d74) ${comp.score * 3.6}deg, var(--color-slate-100, #f1f5f9) 0deg)` }}
                  aria-hidden="true"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white text-xl font-bold text-brand-700">{comp.score}%</div>
                </div>
                <p className="text-sm text-slate-600">
                  <span className="sr-only">{comp.score}% compatible. </span>
                  {first} matches {comp.items.filter((i) => i.matched).length} of {comp.items.length} of your preferences.
                  {theirPrefs.length > 0 && (
                    <>
                      {' '}
                      You match {theirPrefs.filter((i) => i.matched).length} of {theirPrefs.length} of theirs.
                    </>
                  )}
                </p>
              </div>
              <ul className="mt-5 divide-y divide-slate-100">
                {comp.items.map((it) => (
                  <li key={it.label} className="flex items-start gap-3 py-2.5">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs font-bold ${it.matched ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}
                      aria-hidden="true"
                    >
                      {it.matched ? '✓' : '✗'}
                    </span>
                    <div className="min-w-0 text-sm">
                      <p className="font-medium text-slate-900">
                        {it.label}
                        <span className="sr-only">{it.matched ? ' (matches)' : ' (does not match)'}</span>
                      </p>
                      <p className="text-slate-600">
                        {it.value} <span className="text-slate-400">· you want {it.wanted}</span>
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              <Link to="/profile/edit?section=partner" className="mt-3 inline-block text-sm font-medium text-brand-700 hover:underline">
                Adjust your preferences
              </Link>
            </section>
          )}

          <section className={card} aria-label="Contact details">
            <h2 className="text-base font-semibold text-slate-900">Contact details</h2>
            <ul className="mt-3 space-y-1.5 text-sm">
              <li className={profile.mobileVerified ? 'text-green-700' : 'text-slate-500'}>{profile.mobileVerified ? 'Mobile verified ✓' : 'Mobile not verified'}</li>
              <li className={profile.emailVerified ? 'text-green-700' : 'text-slate-500'}>{profile.emailVerified ? 'Email verified ✓' : 'Email not verified'}</li>
              {profile.idVerified && <li className="text-sky-700">Photo ID verified ✓</li>}
              {isMe && profile.idStatus === 'pending' && <li className="text-amber-700">Photo ID under review</li>}
              {isMe && profile.idStatus === 'none' && (
                <li>
                  <Link to="/profile/edit?section=verify" className="font-medium text-brand-700 hover:underline">
                    Verify your ID
                  </Link>
                </li>
              )}
            </ul>
            {isMe ? (
              <p className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
                Your contact details are shared according to your{' '}
                <Link to="/settings" className="font-medium text-brand-700 hover:underline">
                  privacy settings
                </Link>
                .
              </p>
            ) : canViewContact(data, me.id, profile.id) ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-600">
                <p className="font-medium text-slate-800">Contact details will appear here</p>
                <p className="mt-1 text-xs">In this demo, phone numbers and emails are not stored. In the live app they would be shown here once available.</p>
              </div>
            ) : (
              <div className="mt-4 flex gap-3 rounded-xl bg-slate-50 p-4">
                <svg className="h-5 w-5 shrink-0 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" />
                </svg>
                <div className="text-sm text-slate-600">
                  <p className="font-medium text-slate-800">Contact details are locked</p>
                  <p className="mt-1">{CONTACT_RULE[theirSettings.contactVisibility]}</p>
                  {theirSettings.contactVisibility !== 'hidden' && !isPremium(me.plan) && (
                    <Link to="/plans" className="mt-2 inline-block font-semibold text-brand-700 hover:underline">
                      View premium plans →
                    </Link>
                  )}
                  {theirSettings.contactVisibility === 'connections' && isPremium(me.plan) && !connected && (
                    <p className="mt-2 text-xs text-slate-500">Send an interest — once it's accepted you'll see their details here.</p>
                  )}
                </div>
              </div>
            )}
          </section>

          {!isMe && (
            <section className={card} aria-label="Safety tips">
              <h2 className="text-base font-semibold text-slate-900">Stay safe</h2>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
                <li>Never send money to someone you haven't met.</li>
                <li>Meet in public places and tell your family.</li>
                <li>Report anything that feels wrong.</li>
              </ul>
            </section>
          )}
        </aside>
      </div>

      {photosAllowed && <PhotoLightbox photos={profile.photos} index={lightbox} onChange={setLightbox} name={first} />}
    </div>
  )
}
