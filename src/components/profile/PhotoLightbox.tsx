import type { KeyboardEvent } from 'react'
import type { Photo } from '../../types'
import Modal from '../ui/Modal'

interface Props {
  photos: Photo[]
  /** Index of the open photo, or null when closed */
  index: number | null
  onChange: (index: number | null) => void
  name: string
}

/** Full-size photo viewer with previous/next (buttons and arrow keys). */
export default function PhotoLightbox({ photos, index, onChange, name }: Props) {
  const open = index !== null && !!photos[index]
  const i = index ?? 0
  const count = photos.length
  const prev = () => onChange((i - 1 + count) % count)
  const next = () => onChange((i + 1) % count)
  const onKey = (e: KeyboardEvent) => {
    if (count < 2) return
    if (e.key === 'ArrowLeft') prev()
    else if (e.key === 'ArrowRight') next()
  }

  const nav = 'absolute top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 text-slate-800 shadow hover:bg-white focus-visible:ring-4 focus-visible:ring-brand-300 focus-visible:outline-none'

  return (
    <Modal open={open} onClose={() => onChange(null)} title={`${name}'s photos (${i + 1} of ${count})`} size="lg">
      <div className="relative" onKeyDown={onKey}>
        {open && <img src={photos[i].url} alt={`${name}, photo ${i + 1} of ${count}`} className="mx-auto max-h-[65vh] w-auto rounded-xl object-contain" />}
        {count > 1 && (
          <>
            <button type="button" onClick={prev} className={`${nav} left-2`} aria-label="Previous photo">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path d="M15.75 19.5 8.25 12l7.5-7.5" />
              </svg>
            </button>
            <button type="button" onClick={next} className={`${nav} right-2`} aria-label="Next photo">
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                <path d="m8.25 4.5 7.5 7.5-7.5 7.5" />
              </svg>
            </button>
          </>
        )}
      </div>
      {count > 1 && (
        <div className="mt-3 flex justify-center gap-2">
          {photos.map((p, n) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange(n)}
              aria-label={`Show photo ${n + 1}`}
              aria-current={n === i || undefined}
              className={`h-14 w-12 overflow-hidden rounded-md ring-2 ${n === i ? 'ring-brand-500' : 'ring-transparent opacity-70 hover:opacity-100'}`}
            >
              <img src={p.url} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </Modal>
  )
}
