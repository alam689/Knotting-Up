import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { REPORT_REASONS } from '../../lib/options'
import { blockMember, reportMember, StoreError } from '../../store/store'
import type { Profile } from '../../types'
import Button from '../Button'
import { Field, Select } from '../FormField'
import { inputClass } from '../inputClass'
import Modal from '../ui/Modal'

const dangerBtn =
  'inline-flex items-center justify-center rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 focus-visible:ring-4 focus-visible:ring-red-200 focus-visible:outline-none disabled:opacity-50'

/** "⋯" menu with Block and Report, each confirmed in a dialog. */
export default function SafetyMenu({ meId, profile, name }: { meId: string; profile: Profile; name: string }) {
  const toast = useToast()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [dialog, setDialog] = useState<'block' | 'report' | null>(null)
  const [reason, setReason] = useState('')
  const [details, setDetails] = useState('')
  const [alsoBlock, setAlsoBlock] = useState(true)
  const [reasonError, setReasonError] = useState('')
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const openDialog = (d: 'block' | 'report') => {
    setOpen(false)
    setReason('')
    setDetails('')
    setReasonError('')
    setAlsoBlock(true)
    setDialog(d)
  }

  const doBlock = () => {
    try {
      blockMember(meId, profile.id)
      toast.success(`${name} has been blocked`)
      navigate('/matches')
    } catch (err) {
      toast.error(err instanceof StoreError ? err.message : 'Could not block this member')
    }
  }

  const doReport = () => {
    if (!reason) {
      setReasonError('Please choose a reason')
      document.getElementById('report-reason')?.focus()
      return
    }
    try {
      reportMember(meId, profile.id, reason, details)
      if (alsoBlock) {
        blockMember(meId, profile.id)
        toast.success('Thanks for reporting. This member has also been blocked.')
        navigate('/matches')
      } else {
        toast.success('Thanks for reporting. Our safety team will review this profile.')
        setDialog(null)
      }
    } catch (err) {
      toast.error(err instanceof StoreError ? err.message : 'Could not send your report')
    }
  }

  const item = 'block w-full px-4 py-2 text-left text-sm hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none'

  return (
    <div ref={rootRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="More options"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-full items-center justify-center rounded-lg border border-slate-300 px-3 py-2 text-slate-600 hover:bg-slate-50 focus-visible:ring-4 focus-visible:ring-brand-200 focus-visible:outline-none"
      >
        <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          <path d="M3 10a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Zm5.5 0a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0ZM14 10a1.5 1.5 0 1 1 3 0 1.5 1.5 0 0 1-3 0Z" />
        </svg>
      </button>
      {open && (
        <div role="menu" aria-label="Profile options" className="absolute right-0 z-40 mt-1 w-48 overflow-hidden rounded-lg bg-white py-1 shadow-lg ring-1 ring-slate-200">
          <button type="button" role="menuitem" autoFocus className={`${item} text-slate-700`} onClick={() => openDialog('block')}>
            Block {name}
          </button>
          <button type="button" role="menuitem" className={`${item} text-red-600`} onClick={() => openDialog('report')}>
            Report profile
          </button>
        </div>
      )}

      <Modal
        open={dialog === 'block'}
        onClose={() => setDialog(null)}
        title={`Block ${name}?`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <button type="button" className={dangerBtn} onClick={doBlock}>
              Block
            </button>
          </>
        }
      >
        <p className="text-sm text-slate-600">
          They won't be able to see your profile, send you interests or message you, and you won't see them in matches or search. You can unblock them later from Settings.
        </p>
      </Modal>

      <Modal
        open={dialog === 'report'}
        onClose={() => setDialog(null)}
        title={`Report ${name}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setDialog(null)}>
              Cancel
            </Button>
            <button type="button" className={dangerBtn} onClick={doReport}>
              Submit report
            </button>
          </>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">Reports are confidential. {name} won't know who reported them.</p>
          <Field label="Reason" id="report-reason" error={reasonError}>
            <Select
              id="report-reason"
              value={reason}
              invalid={!!reasonError}
              onChange={(e) => {
                setReason(e.target.value)
                setReasonError('')
              }}
            >
              <option value="">Select a reason</option>
              {REPORT_REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Details (optional)" id="report-details" hint={`${details.length} / 1000`}>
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
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={alsoBlock} onChange={(e) => setAlsoBlock(e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-brand-600" />
            Also block {name}
          </label>
        </div>
      </Modal>
    </div>
  )
}
