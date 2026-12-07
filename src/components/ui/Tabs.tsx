interface Tab<K extends string> {
  key: K
  label: string
  count?: number
}

interface Props<K extends string> {
  tabs: Tab<K>[]
  active: K
  onChange: (key: K) => void
  label: string
}

export default function Tabs<K extends string>({ tabs, active, onChange, label }: Props<K>) {
  return (
    <div role="tablist" aria-label={label} className="relative flex gap-1 overflow-x-auto overflow-y-hidden border-b border-slate-200">
      {tabs.map((t) => (
        <button
          key={t.key}
          role="tab"
          type="button"
          aria-selected={active === t.key}
          onClick={() => onChange(t.key)}
          className={`-mb-px flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition ${
            active === t.key ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-600 hover:text-slate-900'
          }`}
        >
          {t.label}
          {t.count !== undefined && t.count > 0 && (
            <span className={`rounded-full px-2 py-0.5 text-xs ${active === t.key ? 'bg-brand-100 text-brand-700' : 'bg-slate-100 text-slate-600'}`}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  )
}
