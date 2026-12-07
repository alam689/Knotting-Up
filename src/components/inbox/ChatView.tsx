import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { firstName, formatTime, isOnline, lastSeen } from '../../lib/format'
import { REPORT_REASONS } from '../../lib/options'
import { blockMember, canViewPhotos, conversationWith, markConversationRead, reportMember, sendMessage, settingsOf, StoreError } from '../../store/store'
import type { AppData, Message, Profile } from '../../types'
import Button from '../Button'
import { Field, Select } from '../FormField'
import { inputClass } from '../inputClass'
import Avatar from '../ui/Avatar'
import Modal from '../ui/Modal'
import Composer from './Composer'

interface DayGroup {
  key: string
  label: string
  messages: Message[]
}

function dayLabel(d: Date): string {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(today.getDate() - 1)
  if (d.toDateString() === today.toDateString()) return 'Today'
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday'
  return d.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: d.getFullYear() === today.getFullYear() ? undefined : 'numeric' })
}

function groupByDay(messages: Message[]): DayGroup[] {
  const groups: DayGroup[] = []
  for (const m of messages) {
    const d = new Date(m.at)
    const key = d.toDateString()
    const g = groups[groups.length - 1]
    if (g && g.key === key) g.messages.push(m)
    else groups.push({ key, label: dayLabel(d), messages: [m] })
  }
  return groups
}

/** Right pane of the inbox: the conversation with one connected member. */
export default function ChatView({ me, other, data }: { me: Profile; other: Profile; data: AppData }) {
  const toast = useToast()
  const navigate = useNavigate()
  const scrollRef = useRef<HTMLDivElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [modal, setModal] = useState<'block' | 'report' | null>(null)
  const [reason, setReason] = useState(REPORT_REASONS[0])
  const [details, setDetails] = useState('')

  const conv = conversationWith(data, me.id, other.id)
  const messages = useMemo(() => conv?.messages ?? [], [conv])
  const groups = useMemo(() => groupByDay(messages), [messages])
  const count = messages.length
  const showStatus = settingsOf(data, other.id).showOnlineStatus

  // Keep the conversation read while it is open, including when new messages arrive.
  useEffect(() => {
    markConversationRead(me.id, other.id)
  }, [me.id, other.id, count])

  // Stick to the bottom on open and on new messages.
  useEffect(() => {
    const el = scrollRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [other.id, count])

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: MouseEvent) => !menuRef.current?.contains(e.target as Node) && setMenuOpen(false)
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', esc)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', esc)
    }
  }, [menuOpen])

  const closeModal = useCallback(() => setModal(null), [])

  const send = (text: string) => {
    try {
      sendMessage(me.id, other.id, text)
      return true
    } catch (err) {
      toast.error(err instanceof StoreError ? err.message : 'Message could not be sent. Please try again.')
      return false
    }
  }

  const doBlock = () => {
    blockMember(me.id, other.id)
    setModal(null)
    toast.info(`${firstName(other)} has been blocked`)
    navigate('/messages')
  }

  const doReport = () => {
    reportMember(me.id, other.id, reason, details)
    setModal(null)
    setDetails('')
    toast.success('Thank you. Our safety team will review this report.')
  }

  const openModal = (m: 'block' | 'report') => {
    setMenuOpen(false)
    setModal(m)
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-200 bg-white px-3 py-2.5 sm:px-4">
        <Link to="/messages" className="-ml-1 rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 md:hidden" aria-label="Back to conversations">
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
        </Link>
        <Link to={`/profile/${other.id}`} className="flex min-w-0 flex-1 items-center gap-3 rounded-lg focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none">
          <Avatar profile={other} showPhoto={canViewPhotos(data, me.id, other.id)} size="sm" online={showStatus && isOnline(other)} />
          <div className="min-w-0">
            <p className="truncate font-semibold text-slate-900">{other.fullName}</p>
            {showStatus && <p className="truncate text-xs text-slate-500">{lastSeen(other)}</p>}
          </div>
        </Link>
        <Link to={`/profile/${other.id}`} className="hidden rounded-lg px-3 py-1.5 text-sm font-medium text-brand-700 hover:bg-brand-50 sm:inline-flex">
          View profile
        </Link>
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="More options"
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
          >
            <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path d="M10 3a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Zm0 5.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3ZM11.5 15.5a1.5 1.5 0 1 0-3 0 1.5 1.5 0 0 0 3 0Z" />
            </svg>
          </button>
          {menuOpen && (
            <div role="menu" className="absolute right-0 z-20 mt-1 w-48 overflow-hidden rounded-xl bg-white py-1 shadow-lg ring-1 ring-slate-200">
              <Link role="menuitem" to={`/profile/${other.id}`} className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 sm:hidden">
                View profile
              </Link>
              <button role="menuitem" type="button" onClick={() => openModal('report')} className="block w-full px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50">
                Report {firstName(other)}
              </button>
              <button role="menuitem" type="button" onClick={() => openModal('block')} className="block w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50">
                Block {firstName(other)}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto bg-slate-50 px-3 py-4 sm:px-5" role="log" aria-live="polite" aria-label={`Conversation with ${other.fullName}`}>
        {count === 0 ? (
          <div className="flex h-full flex-col items-center justify-center px-4 text-center">
            <Avatar profile={other} showPhoto={canViewPhotos(data, me.id, other.id)} size="lg" />
            <p className="mt-4 font-semibold text-slate-900">You and {firstName(other)} are connected</p>
            <p className="mt-1 max-w-xs text-sm text-slate-600">Say hello and start getting to know each other.</p>
            <p className="mt-5 flex max-w-sm items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-left text-xs text-amber-800 ring-1 ring-amber-200">
              <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m0 3.75h.008M10.3 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.7 3.86a2 2 0 0 0-3.4 0Z" />
              </svg>
              <span>Never share money or bank details. Report anyone who asks.</span>
            </p>
          </div>
        ) : (
          groups.map((g) => (
            <section key={g.key} aria-label={g.label}>
              <div className="my-3 flex justify-center">
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-slate-500 ring-1 ring-slate-200">{g.label}</span>
              </div>
              <ul className="space-y-2">
                {g.messages.map((m) => {
                  const mine = m.fromId === me.id
                  return (
                    <li key={m.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-sm break-words whitespace-pre-wrap sm:max-w-[70%] ${
                          mine ? 'rounded-br-md bg-brand-600 text-white' : 'rounded-bl-md bg-white text-slate-800 ring-1 ring-slate-200'
                        }`}
                      >
                        <span className="sr-only">{mine ? 'You' : firstName(other)}: </span>
                        {m.text}
                      </div>
                      <time dateTime={m.at} className="mt-0.5 px-1 text-[10px] text-slate-400">
                        {formatTime(m.at)}
                      </time>
                    </li>
                  )
                })}
              </ul>
            </section>
          ))
        )}
      </div>

      <Composer key={other.id} onSend={send} placeholder={`Message ${firstName(other)}…`} />

      <Modal
        open={modal === 'block'}
        onClose={closeModal}
        title={`Block ${firstName(other)}?`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button onClick={doBlock} className="bg-red-600 hover:bg-red-700">
              Block
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          {firstName(other)} won't be able to see your profile or message you, and this conversation will be hidden. You can unblock them later in Settings.
        </p>
      </Modal>

      <Modal
        open={modal === 'report'}
        onClose={closeModal}
        title={`Report ${firstName(other)}`}
        footer={
          <>
            <Button variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button onClick={doReport}>Submit report</Button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Reports are confidential. {firstName(other)} won't know you reported them.</p>
          <Field label="Reason" id="report-reason">
            <Select id="report-reason" value={reason} onChange={(e) => setReason(e.target.value)}>
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Details (optional)" id="report-details" hint={`${details.length}/1000`}>
            <textarea
              id="report-details"
              rows={4}
              maxLength={1000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Tell us what happened"
              className={`w-full resize-y ${inputClass()}`}
            />
          </Field>
        </div>
      </Modal>
    </div>
  )
}
