import { useCallback, useId, useState, type ReactNode } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Button from '../../components/Button'
import { Input } from '../../components/FormField'
import RadioCards from '../../components/settings/RadioCards'
import Switch from '../../components/settings/Switch'
import Avatar from '../../components/ui/Avatar'
import Badge, { PlanBadge, VerifiedBadge } from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import Tabs from '../../components/ui/Tabs'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { displayName, formatHeight, locationOf } from '../../lib/format'
import { maskMobile } from '../../lib/phone'
import { planName } from '../../lib/plans'
import { maskEmail } from '../../lib/validation'
import { deleteUser } from '../../services/authApi'
import { canViewPhotos, deleteAccountData, resetDemoData, StoreError, unblockMember, unskipProfile, updateSettings } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { ContactVisibility, Settings as SettingsT, Visibility } from '../../types'

const SECTIONS = [
  { key: 'account', label: 'Account' },
  { key: 'privacy', label: 'Privacy' },
  { key: 'notifications', label: 'Notifications' },
  { key: 'preferences', label: 'Preferences' },
  { key: 'blocked', label: 'Blocked & skipped' },
  { key: 'actions', label: 'Account actions' },
] as const

type SectionKey = (typeof SECTIONS)[number]['key']
const isSection = (v: string | null): v is SectionKey => SECTIONS.some((s) => s.key === v)

function Card({ title, subtitle, children, danger }: { title: string; subtitle?: string; children: ReactNode; danger?: boolean }) {
  const id = useId()
  return (
    <section className={`rounded-2xl bg-white p-5 ring-1 sm:p-6 ${danger ? 'ring-red-200' : 'ring-slate-200'}`} aria-labelledby={id}>
      <h2 id={id} className="font-display text-xl font-bold text-slate-900">
        {title}
      </h2>
      {subtitle && <p className="mt-1 text-sm text-slate-600">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:gap-4">
      <dt className="w-40 shrink-0 text-sm text-slate-500">{label}</dt>
      <dd className="flex min-w-0 flex-1 flex-wrap items-center gap-2 text-sm font-medium text-slate-900">{children}</dd>
    </div>
  )
}

export default function Settings() {
  const [params, setParams] = useSearchParams()
  const tabParam = params.get('tab')
  const active: SectionKey = isSection(tabParam) ? tabParam : 'account'
  const select = (key: SectionKey) => setParams({ tab: key }, { replace: true })

  return (
    <div>
      <PageHeader title="Settings" subtitle="Manage your account, privacy and notifications." />
      <div className="md:hidden">
        <Tabs label="Settings sections" tabs={SECTIONS.map((s) => ({ key: s.key, label: s.label }))} active={active} onChange={select} />
      </div>
      <div className="mt-4 grid gap-6 md:mt-0 md:grid-cols-[220px_1fr]">
        <nav aria-label="Settings sections" className="hidden md:block">
          <ul className="sticky top-24 space-y-1">
            {SECTIONS.map((s) => (
              <li key={s.key}>
                <button
                  type="button"
                  onClick={() => select(s.key)}
                  aria-current={active === s.key ? 'page' : undefined}
                  className={`w-full rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                    active === s.key
                      ? 'bg-brand-50 text-brand-700'
                      : s.key === 'actions'
                        ? 'text-red-600 hover:bg-red-50'
                        : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">
          {active === 'account' && <AccountSection />}
          {active === 'privacy' && <PrivacySection />}
          {active === 'notifications' && <NotificationsSection />}
          {active === 'preferences' && <PreferencesSection />}
          {active === 'blocked' && (
            <>
              <BlockedSection />
              <SkippedSection />
            </>
          )}
          {active === 'actions' && <ActionsSection />}
        </div>
      </div>
    </div>
  )
}

/** Saves a settings patch and reports the result. */
function useSaveSettings() {
  const { me } = useMe()
  const toast = useToast()
  return (patch: Partial<SettingsT>, message = 'Settings saved') => {
    try {
      updateSettings(me.id, patch)
      toast.success(message)
    } catch (e) {
      toast.error(e instanceof StoreError ? e.message : 'Could not save your settings. Please try again.')
    }
  }
}

// ---------------------------------------------------------------------------

function AccountSection() {
  const { me } = useMe()
  const { user } = useAuth()
  const memberSince = new Date(me.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div className="space-y-6">
      <Card title="Account" subtitle="Your sign-in details and membership.">
        <dl className="divide-y divide-slate-100">
          <Row label="Name">{me.fullName}</Row>
          <Row label="Profile ID">
            <span className="font-mono">{me.code}</span>
          </Row>
          <Row label="Email">
            {user?.email ? (
              <>
                <span className="break-all">{maskEmail(user.email)}</span>
                {user.emailVerified && <VerifiedBadge />}
              </>
            ) : (
              <span className="text-slate-500">Not added</span>
            )}
          </Row>
          <Row label="Mobile">
            {user?.mobile ? (
              <>
                <span>{maskMobile(user.mobile)}</span>
                {user.mobileVerified && <VerifiedBadge />}
              </>
            ) : (
              <span className="text-slate-500">Not added</span>
            )}
          </Row>
          <Row label="Member since">{memberSince}</Row>
          <Row label="Current plan">
            <span>{planName(me.plan)}</span>
            <PlanBadge plan={me.plan} />
            <Link to="/plans" className="text-sm font-semibold text-brand-700 hover:underline">
              {me.plan === 'free' ? 'Upgrade' : 'Manage plan'}
            </Link>
          </Row>
        </dl>
      </Card>

      <Card title="Change email or mobile" subtitle="For your security, a new email address or mobile number must be verified with a one-time password (OTP) before it replaces the current one.">
        <div className="flex flex-wrap items-center gap-3">
          <Button variant="secondary" disabled title="Coming soon">
            Change email
          </Button>
          <Button variant="secondary" disabled title="Coming soon">
            Change mobile
          </Button>
          <Badge tone="slate">Coming soon</Badge>
        </div>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------

function PrivacySection() {
  const { settings } = useMe()
  const save = useSaveSettings()

  return (
    <Card title="Privacy" subtitle="Control who can see your photos, contact details and activity. Changes are saved immediately.">
      <div className="divide-y divide-slate-100">
        <RadioCards<Visibility>
          legend="Who can see my photos"
          name="photoVisibility"
          value={settings.photoVisibility}
          onChange={(v) => save({ photoVisibility: v }, 'Photo visibility updated')}
          options={[
            { value: 'everyone', label: 'Everyone', description: 'Anyone browsing the site can see your photos.' },
            { value: 'members', label: 'Members only', description: 'Only registered, verified members can see your photos.' },
            { value: 'connections', label: 'Only my connections', description: 'Others see a blurred placeholder until you accept each other’s interest.' },
          ]}
        />
        <RadioCards<ContactVisibility>
          legend="Who can see my contact details"
          hint="Your mobile number and email are never shown publicly."
          name="contactVisibility"
          value={settings.contactVisibility}
          onChange={(v) => save({ contactVisibility: v }, 'Contact visibility updated')}
          options={[
            { value: 'premium', label: 'Premium members', description: 'Any Gold or Platinum member can view your contact details.' },
            { value: 'connections', label: 'Premium members I’m connected with', description: 'Only Gold or Platinum members whose interest you have accepted (or who accepted yours). Recommended.' },
            { value: 'hidden', label: 'Hidden', description: 'Nobody can see your contact details. Members can still message you after connecting.' },
          ]}
        />
        <Switch
          label="Show when I’m online"
          description="Let others see when you were last active. If off, you won’t see others’ online status either."
          checked={settings.showOnlineStatus}
          onChange={(v) => save({ showOnlineStatus: v }, v ? 'Online status visible' : 'Online status hidden')}
        />
        <Switch
          label="Hide my profile"
          description="Hidden profiles don’t appear in search results or anyone’s matches. Existing connections can still message you."
          checked={settings.profileHidden}
          onChange={(v) => save({ profileHidden: v }, v ? 'Your profile is now hidden' : 'Your profile is visible again')}
        />
      </div>
    </Card>
  )
}

// ---------------------------------------------------------------------------

function NotificationsSection() {
  const { settings } = useMe()
  const save = useSaveSettings()
  const set = (key: keyof SettingsT['notify'], v: boolean) => save({ notify: { ...settings.notify, [key]: v } }, 'Notification preferences saved')

  return (
    <div className="space-y-6">
      <Card title="Notify me about" subtitle="Choose which activity you want to hear about.">
        <div className="divide-y divide-slate-100">
          <Switch label="Interests" description="When someone sends, accepts or declines an interest." checked={settings.notify.interests} onChange={(v) => set('interests', v)} />
          <Switch label="Messages" description="When a connection sends you a new message." checked={settings.notify.messages} onChange={(v) => set('messages', v)} />
          <Switch label="New matches" description="Daily suggestions that fit your partner preferences." checked={settings.notify.matches} onChange={(v) => set('matches', v)} />
          <Switch label="Profile views" description="When someone views or shortlists your profile." checked={settings.notify.profileViews} onChange={(v) => set('profileViews', v)} />
        </div>
      </Card>
      <Card title="Channels" subtitle="In-app notifications are always on. Choose where else we can reach you.">
        <div className="divide-y divide-slate-100">
          <Switch label="Email" description="Sent to your verified email address." checked={settings.notify.email} onChange={(v) => set('email', v)} />
          <Switch label="SMS" description="Sent to your verified mobile number. Standard rates may apply." checked={settings.notify.sms} onChange={(v) => set('sms', v)} />
        </div>
      </Card>
    </div>
  )
}

// ---------------------------------------------------------------------------

function PreferencesSection() {
  const { settings } = useMe()
  const save = useSaveSettings()
  return (
    <Card title="Preferences" subtitle="How information is displayed to you.">
      <RadioCards
        legend="Height unit"
        name="heightUnit"
        value={settings.heightUnit}
        onChange={(v) => save({ heightUnit: v }, 'Height unit updated')}
        options={[
          { value: 'cm', label: 'Centimetres', description: `For example ${formatHeight(170, 'cm')}` },
          { value: 'ft', label: 'Feet and inches', description: `For example ${formatHeight(170, 'ft')}` },
        ]}
      />
    </Card>
  )
}

// ---------------------------------------------------------------------------

function BlockedSection() {
  const { me, data } = useMe()
  const toast = useToast()
  const blocked = (data.blocks[me.id] ?? []).map((id) => data.profiles[id]).filter((p) => !!p)

  const unblock = (id: string, name: string) => {
    try {
      unblockMember(me.id, id)
      toast.success(`${name} has been unblocked`)
    } catch (e) {
      toast.error(e instanceof StoreError ? e.message : 'Could not unblock. Please try again.')
    }
  }

  return (
    <Card title="Blocked members" subtitle="Blocked members can’t see your profile, send you interests or message you, and you won’t see them.">
      {blocked.length === 0 ? (
        <EmptyState title="No blocked members" text="If someone makes you uncomfortable, you can block them from their profile or chat." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {blocked.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <Avatar profile={p} size="sm" showPhoto={canViewPhotos(data, me.id, p.id)} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-slate-900">{p.fullName}</p>
                <p className="truncate text-xs text-slate-500">
                  {p.code}
                  {locationOf(p) && ` · ${locationOf(p)}`}
                </p>
              </div>
              <Button variant="secondary" className="px-3 py-1.5" onClick={() => unblock(p.id, p.fullName)} aria-label={`Unblock ${p.fullName}`}>
                Unblock
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

function SkippedSection() {
  const { me, data } = useMe()
  const toast = useToast()
  const skipped = (data.skipped[me.id] ?? []).map((id) => data.profiles[id]).filter((p) => !!p)

  return (
    <Card title="Skipped profiles" subtitle="Profiles you marked “not for me” are hidden from your matches and search. Restore one to see it again.">
      {skipped.length === 0 ? (
        <EmptyState title="No skipped profiles" text="Tap the × on a profile card to hide someone you're not interested in." />
      ) : (
        <ul className="divide-y divide-slate-100">
          {skipped.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-3">
              <Avatar profile={p} size="sm" showPhoto={canViewPhotos(data, me.id, p.id)} />
              <div className="min-w-0 flex-1">
                <Link to={`/profile/${p.id}`} className="block truncate text-sm font-semibold text-slate-900 hover:underline">
                  {displayName(p)}
                </Link>
                <p className="truncate text-xs text-slate-500">
                  {p.code}
                  {locationOf(p) && ` · ${locationOf(p)}`}
                </p>
              </div>
              <Button
                variant="secondary"
                className="px-3 py-1.5"
                onClick={() => {
                  unskipProfile(me.id, p.id)
                  toast.success(`${displayName(p)} is back in your matches`)
                }}
                aria-label={`Restore ${displayName(p)}`}
              >
                Restore
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

// ---------------------------------------------------------------------------

function ActionsSection() {
  const { me } = useMe()
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()
  const [modal, setModal] = useState<'reset' | 'delete' | null>(null)
  const [confirmText, setConfirmText] = useState('')
  const [deleting, setDeleting] = useState(false)

  // Stable so the Modal's focus effect doesn't re-run on every keystroke.
  const close = useCallback(() => {
    if (deleting) return
    setModal(null)
    setConfirmText('')
  }, [deleting])

  const doLogout = () => {
    logout()
    navigate('/', { replace: true })
    toast.info('You have been logged out')
  }

  const doReset = () => {
    try {
      resetDemoData()
      // The layout recreates this member's profile on the next render.
      toast.success('Demo data has been reset')
    } catch (e) {
      toast.error(e instanceof StoreError ? e.message : 'Could not reset demo data.')
    }
    setModal(null)
  }

  const doDelete = async () => {
    if (confirmText !== 'DELETE' || !user) return
    setDeleting(true)
    const meId = me.id
    try {
      // Remove the login first: while this awaits, the member area is still
      // mounted and would recreate a deleted profile.
      await deleteUser(user.id)
    } catch {
      setDeleting(false)
      toast.error('Could not delete your account. Please try again.')
      return
    }
    // Same tick: leave the member area, then drop the data, so no member page renders without a profile.
    logout()
    navigate('/', { replace: true })
    deleteAccountData(meId)
    toast.success('Your account has been deleted')
  }

  return (
    <div className="space-y-6">
      <Card title="Account actions">
        <ul className="divide-y divide-slate-100">
          <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900">Log out</p>
              <p className="text-sm text-slate-600">Sign out of this device. You can log back in with a one-time password.</p>
            </div>
            <Button variant="secondary" onClick={doLogout}>
              Log out
            </Button>
          </li>
          <li className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-900">Reset demo data</p>
              <p className="text-sm text-slate-600">Clears interests, messages, notifications and sample members in this browser. Your profile and settings are kept.</p>
            </div>
            <Button variant="secondary" onClick={() => setModal('reset')}>
              Reset demo data
            </Button>
          </li>
        </ul>
      </Card>

      <Card title="Danger zone" danger subtitle="Deleting your account is permanent.">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-600">Your profile, photos, interests, messages and settings will be removed. This cannot be undone.</p>
          <button
            type="button"
            onClick={() => setModal('delete')}
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:ring-4 focus-visible:ring-red-200 focus-visible:outline-none"
          >
            Delete account
          </button>
        </div>
      </Card>

      <Modal
        open={modal === 'reset'}
        onClose={close}
        title="Reset demo data?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button onClick={doReset}>Reset data</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          This restores the demo to a fresh state: all interests, conversations, notifications, shortlists and blocks are cleared and sample members are regenerated. Your login, profile, photos and
          settings are kept.
        </p>
      </Modal>

      <Modal
        open={modal === 'delete'}
        onClose={close}
        title="Delete your account?"
        footer={
          <>
            <Button variant="ghost" onClick={close} disabled={deleting}>
              Cancel
            </Button>
            <button
              type="button"
              onClick={doDelete}
              disabled={confirmText !== 'DELETE' || deleting}
              className="inline-flex items-center justify-center rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 focus-visible:ring-4 focus-visible:ring-red-200 focus-visible:outline-none disabled:cursor-not-allowed disabled:bg-red-300"
            >
              {deleting ? 'Deleting…' : 'Delete permanently'}
            </button>
          </>
        }
      >
        <form
          onSubmit={(e) => {
            e.preventDefault()
            void doDelete()
          }}
        >
          <p className="text-sm text-slate-600">
            This permanently deletes <strong className="text-slate-900">{me.fullName}</strong> ({me.code}), including photos, interests, conversations and settings. Members you were talking to will no
            longer see you. This cannot be undone.
          </p>
          <label htmlFor="confirm-delete" className="mt-4 block text-sm font-medium text-slate-700">
            Type <span className="font-mono font-bold">DELETE</span> to confirm
          </label>
          <Input id="confirm-delete" className="mt-1.5" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" spellCheck={false} disabled={deleting} />
        </form>
      </Modal>
    </div>
  )
}
