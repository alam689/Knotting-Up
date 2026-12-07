import { useId, useState, type ReactNode } from 'react'

export interface AccordionItem {
  q: string
  a: ReactNode
}

/** Disclosure list: each question is a button controlling its answer panel. */
export default function Accordion({ items, defaultOpen }: { items: AccordionItem[]; defaultOpen?: number }) {
  const id = useId()
  const [open, setOpen] = useState<number | null>(defaultOpen ?? null)
  return (
    <div className="divide-y divide-slate-200 rounded-2xl bg-white ring-1 ring-slate-200">
      {items.map((item, i) => {
        const isOpen = open === i
        return (
          <div key={item.q}>
            <h3>
              <button
                type="button"
                id={`${id}-q${i}`}
                aria-expanded={isOpen}
                aria-controls={`${id}-a${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none sm:text-base"
              >
                {item.q}
                <svg
                  className={`h-5 w-5 shrink-0 text-slate-500 transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden="true"
                >
                  <path d="m19 9-7 7-7-7" />
                </svg>
              </button>
            </h3>
            <div id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`} hidden={!isOpen} className="px-5 pb-5 text-sm leading-relaxed text-slate-600">
              {item.a}
            </div>
          </div>
        )
      })}
    </div>
  )
}
