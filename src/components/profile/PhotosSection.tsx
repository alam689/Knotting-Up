import { useRef, useState, type DragEvent } from 'react'
import { Link } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { resizeImage } from '../../lib/image'
import { addPhoto, getData, removePhoto, setPrimaryPhoto, StoreError } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { Photo, Visibility } from '../../types'
import Button from '../Button'
import Modal from '../ui/Modal'
import { SectionForm, type SectionProps } from './EditSections'

const MAX_PHOTOS = 6

const PHOTO_VISIBILITY_LABEL: Record<Visibility, string> = {
  everyone: 'Everyone',
  members: 'All members',
  connections: 'Only my connections',
}

export default function PhotosSection({ me, onSave, actions }: SectionProps) {
  const { settings } = useMe()
  const toast = useToast()
  const inputRef = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const [dragging, setDragging] = useState(false)
  const [toDelete, setToDelete] = useState<Photo | null>(null)
  const remaining = MAX_PHOTOS - me.photos.length

  const upload = async (files: FileList | File[]) => {
    const list = Array.from(files).filter((f) => f.type.startsWith('image/'))
    if (!list.length) {
      toast.error('Please choose an image file (JPG, PNG, WebP…).')
      return
    }
    setBusy(true)
    let added = 0
    try {
      for (const file of list) {
        if ((getData().profiles[me.id]?.photos.length ?? 0) >= MAX_PHOTOS) {
          toast.error(`You can add up to ${MAX_PHOTOS} photos.`)
          break
        }
        const url = await resizeImage(file)
        addPhoto(me.id, url)
        added++
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not add that photo.')
    } finally {
      setBusy(false)
      if (inputRef.current) inputRef.current.value = ''
    }
    if (added) toast.success(added === 1 ? 'Photo added' : `${added} photos added`)
  }

  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    setDragging(false)
    if (remaining <= 0 || busy) return
    if (e.dataTransfer.files.length) void upload(e.dataTransfer.files)
  }

  const makePrimary = (p: Photo) => {
    try {
      setPrimaryPhoto(me.id, p.id)
      toast.success('Profile photo updated')
    } catch (err) {
      toast.error(err instanceof StoreError ? err.message : 'Could not update photo')
    }
  }

  const confirmDelete = () => {
    if (!toDelete) return
    try {
      removePhoto(me.id, toDelete.id)
      toast.success('Photo deleted')
    } catch (err) {
      toast.error(err instanceof StoreError ? err.message : 'Could not delete photo')
    }
    setToDelete(null)
  }

  return (
    <SectionForm
      title="Photos"
      intro="Profiles with photos get up to 10× more responses. Add up to 6."
      actions={actions}
      onSubmit={(e) => {
        e.preventDefault()
        onSave()
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm ring-1 ring-slate-200">
        <span className="text-slate-700">
          Photo visibility: <strong className="font-semibold text-slate-900">{PHOTO_VISIBILITY_LABEL[settings.photoVisibility]}</strong>
        </span>
        <Link to="/settings" className="font-medium text-brand-700 hover:underline">
          Change in settings
        </Link>
      </div>

      {remaining > 0 && (
        <div
          onDragOver={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-8 text-center transition ${
            dragging ? 'border-brand-500 bg-brand-50' : 'border-slate-300 bg-white'
          }`}
        >
          <svg className="h-10 w-10 text-brand-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
            <path d="m2.25 15.75 5.159-5.159a2.25 2.25 0 0 1 3.182 0l5.159 5.159m-1.5-1.5 1.409-1.409a2.25 2.25 0 0 1 3.182 0l2.909 2.909M3.75 21h16.5A1.5 1.5 0 0 0 21.75 19.5V4.5A1.5 1.5 0 0 0 20.25 3H3.75A1.5 1.5 0 0 0 2.25 4.5v15A1.5 1.5 0 0 0 3.75 21Zm10.5-11.25h.008v.008h-.008V9.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" />
          </svg>
          <p className="mt-3 text-sm font-medium text-slate-800">Drag & drop photos here</p>
          <p className="text-xs text-slate-500">or</p>
          <input
            ref={inputRef}
            id="pe-photo-input"
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            onChange={(e) => e.target.files && void upload(e.target.files)}
          />
          <Button type="button" variant="secondary" className="mt-2" loading={busy} onClick={() => inputRef.current?.click()}>
            Choose photos
          </Button>
          <p className="mt-2 text-xs text-slate-500">
            {remaining} of {MAX_PHOTOS} slots left · JPG, PNG or WebP
          </p>
        </div>
      )}

      {me.photos.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {me.photos.map((p, i) => (
            <li key={p.id} className="overflow-hidden rounded-xl bg-white ring-1 ring-slate-200">
              <div className="relative aspect-[4/5] bg-slate-100">
                <img src={p.url} alt={i === 0 ? 'Your profile photo' : `Your photo ${i + 1}`} className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute top-2 left-2 rounded-full bg-brand-600 px-2 py-0.5 text-xs font-semibold text-white shadow">Profile photo</span>}
              </div>
              <div className="flex flex-wrap gap-1 p-2">
                {i !== 0 && (
                  <button type="button" onClick={() => makePrimary(p)} className="flex-1 rounded-md px-2 py-1.5 text-xs font-semibold text-brand-700 hover:bg-brand-50 focus-visible:ring-2 focus-visible:ring-brand-300 focus-visible:outline-none">
                    Make profile photo
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setToDelete(p)}
                  className="flex-1 rounded-md px-2 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 focus-visible:ring-2 focus-visible:ring-red-300 focus-visible:outline-none"
                  aria-label={`Delete photo ${i + 1}`}
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-center text-sm text-slate-500">No photos yet.</p>
      )}

      <div>
        <p className="text-sm font-semibold text-slate-800">Photo guidelines</p>
        <ul className="mt-2 grid gap-1.5 text-sm text-slate-600 sm:grid-cols-2">
          {['A clear, recent photo of your face', 'Just you — no group photos', 'No contact details, logos or watermarks', 'No heavily filtered or blurry images'].map((g) => (
            <li key={g} className="flex items-start gap-2">
              <span className="mt-0.5 text-green-600" aria-hidden="true">✓</span>
              {g}
            </li>
          ))}
        </ul>
      </div>

      <Modal
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Delete this photo?"
        size="sm"
        footer={
          <>
            <Button type="button" variant="ghost" onClick={() => setToDelete(null)}>
              Cancel
            </Button>
            <button type="button" onClick={confirmDelete} className="rounded-lg bg-red-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-700 focus-visible:ring-4 focus-visible:ring-red-200 focus-visible:outline-none">
              Delete
            </button>
          </>
        }
      >
        {toDelete && <img src={toDelete.url} alt="" className="mx-auto mb-3 h-40 w-32 rounded-lg object-cover" />}
        <p className="text-sm text-slate-600">This photo will be removed from your profile. This can't be undone.</p>
      </Modal>
    </SectionForm>
  )
}
