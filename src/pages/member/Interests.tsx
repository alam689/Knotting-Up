import { useCallback, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import Button from '../../components/Button'
import InterestCard, { type InterestTab } from '../../components/inbox/InterestCard'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import Tabs from '../../components/ui/Tabs'
import { useToast } from '../../context/ToastContext'
import { firstName } from '../../lib/format'
import { canViewPhotos, isBlockedEitherWay, withdrawInterest } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { Interest, Profile } from '../../types'

const TAB_KEYS: InterestTab[] = ['received', 'sent', 'accepted', 'declined']

const EMPTY: Record<InterestTab, { title: string; text: string }> = {
  received: { title: 'No new interests', text: 'When someone sends you an interest it will appear here. A complete profile with photos gets more interest.' },
  sent: { title: 'No pending interests', text: 'Interests you send that are still waiting for a reply appear here. Browse your matches to find someone you like.' },
  accepted: { title: 'No connections yet', text: 'Once an interest is accepted, in either direction, you can start chatting. Send a few interests to get started.' },
  declined: { title: 'Nothing here', text: 'Declined interests appear here. Keep exploring — the right person may be just a few profiles away.' },
}

interface Row {
  interest: Interest
  other: Profile
}

export default function Interests() {
  const { me, data } = useMe()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as InterestTab | null
  const tab: InterestTab = raw && TAB_KEYS.includes(raw) ? raw : 'received'
  const [withdrawing, setWithdrawing] = useState<Interest | null>(null)
  // Stable so the Modal's focus effect doesn't re-run on every live store update
  const closeWithdraw = useCallback(() => setWithdrawing(null), [])

  const groups = useMemo(() => {
    const out: Record<InterestTab, Row[]> = { received: [], sent: [], accepted: [], declined: [] }
    for (const interest of data.interests) {
      if (interest.status === 'withdrawn') continue
      if (interest.fromId !== me.id && interest.toId !== me.id) continue
      const otherId = interest.fromId === me.id ? interest.toId : interest.fromId
      const other = data.profiles[otherId]
      if (!other || isBlockedEitherWay(data, me.id, otherId)) continue
      const row = { interest, other }
      if (interest.status === 'pending') out[interest.toId === me.id ? 'received' : 'sent'].push(row)
      else if (interest.status === 'accepted') out.accepted.push(row)
      else if (interest.status === 'declined') out.declined.push(row)
    }
    const key = (r: Row) => r.interest.respondedAt ?? r.interest.createdAt
    for (const k of TAB_KEYS) out[k].sort((a, b) => key(b).localeCompare(key(a)))
    // Priority interests go to the top of the received list
    out.received.sort((a, b) => Number(!!b.interest.priority) - Number(!!a.interest.priority))
    return out
  }, [data, me.id])

  const rows = groups[tab]
  const withdrawName = withdrawing ? data.profiles[withdrawing.toId] : undefined

  const confirmWithdraw = () => {
    if (!withdrawing) return
    // A sample member may have responded while the dialog was open
    const current = data.interests.find((i) => i.id === withdrawing.id)
    if (current?.status !== 'pending') {
      toast.info(current?.status === 'accepted' ? 'They already accepted your interest. You can now chat!' : 'This interest can no longer be withdrawn.')
      setWithdrawing(null)
      return
    }
    withdrawInterest(withdrawing.id)
    toast.info(withdrawName ? `Interest to ${firstName(withdrawName)} withdrawn` : 'Interest withdrawn')
    setWithdrawing(null)
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Interests" subtitle="Respond to interests you've received and keep track of the ones you've sent." />

      <Tabs<InterestTab>
        label="Interest categories"
        active={tab}
        onChange={(k) => setParams(k === 'received' ? {} : { tab: k }, { replace: true })}
        tabs={[
          { key: 'received', label: 'Received', count: groups.received.length },
          { key: 'sent', label: 'Sent', count: groups.sent.length },
          { key: 'accepted', label: 'Accepted', count: groups.accepted.length },
          { key: 'declined', label: 'Declined', count: groups.declined.length },
        ]}
      />

      <div className="mt-5" role="tabpanel" aria-label={tab}>
        {rows.length === 0 ? (
          <EmptyState
            title={EMPTY[tab].title}
            text={EMPTY[tab].text}
            action={
              <Link to="/matches" className="inline-flex items-center rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700">
                Browse matches
              </Link>
            }
          />
        ) : (
          <ul className="space-y-3">
            {rows.map(({ interest, other }) => (
              <InterestCard
                key={interest.id}
                interest={interest}
                other={other}
                meId={me.id}
                tab={tab}
                showPhoto={canViewPhotos(data, me.id, other.id)}
                onWithdraw={setWithdrawing}
              />
            ))}
          </ul>
        )}
      </div>

      <Modal
        open={!!withdrawing}
        onClose={closeWithdraw}
        title="Withdraw interest?"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={closeWithdraw}>
              Cancel
            </Button>
            <Button onClick={confirmWithdraw}>Withdraw</Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          {withdrawName ? `${firstName(withdrawName)} will no longer see your interest.` : 'They will no longer see your interest.'} You can send a new one later if you change your mind.
        </p>
      </Modal>
    </div>
  )
}
