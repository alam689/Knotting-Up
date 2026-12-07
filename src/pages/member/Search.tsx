import { useCallback, useMemo, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import Button from '../../components/Button'
import FilterPanel from '../../components/discover/FilterPanel'
import ProfileGrid from '../../components/discover/ProfileGrid'
import {
  activeFilterCount,
  applyFilters,
  DEFAULT_FILTERS,
  fromPreferences,
  normalizeFilters,
  SORT_OPTIONS,
  stripAdvanced,
  type SearchFilters,
  type SortKey,
} from '../../components/discover/searchFilters'
import { inputClass } from '../../components/inputClass'
import EmptyState from '../../components/ui/EmptyState'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { useToast } from '../../context/ToastContext'
import { isPremium } from '../../lib/plans'
import { deleteSavedSearch, saveSearch, visibleProfiles } from '../../store/store'
import { useMe } from '../../store/useMe'
import type { SavedSearch } from '../../types'

export default function Search() {
  const { me, data, settings } = useMe()
  const toast = useToast()
  const navigate = useNavigate()
  const premium = isPremium(me.plan)

  const [filters, setFilters] = useState<SearchFilters>(() => (premium ? fromPreferences(me) : stripAdvanced(fromPreferences(me))))
  const [now] = useState(() => Date.now())
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [saveOpen, setSaveOpen] = useState(false)
  const [saveName, setSaveName] = useState('')
  const [code, setCode] = useState('')

  // Stable callbacks: Modal re-runs its focus effect when onClose changes
  const closeFilters = useCallback(() => setFiltersOpen(false), [])
  const closeSave = useCallback(() => setSaveOpen(false), [])

  const patch = (p: Partial<SearchFilters>) => setFilters((f) => ({ ...f, ...p }))
  /** Free members never get premium criteria applied, even from a saved search. */
  const applied = useMemo(() => (premium ? filters : stripAdvanced(filters)), [filters, premium])

  const pool = useMemo(() => visibleProfiles(data, me.id), [data, me.id])
  const results = useMemo(() => applyFilters(data, me, pool, applied, now), [data, me, pool, applied, now])
  const saved: SavedSearch[] = data.savedSearches[me.id] ?? []
  const activeCount = activeFilterCount(applied)
  const gridKey = JSON.stringify(applied)

  const usePreferences = () => {
    setFilters((f) => {
      const next = { ...fromPreferences(me), keyword: f.keyword, sort: f.sort }
      return premium ? next : stripAdvanced(next)
    })
    toast.info('Applied your partner preferences')
  }
  const reset = () => setFilters(DEFAULT_FILTERS)

  const findByCode = (e: FormEvent) => {
    e.preventDefault()
    const q = code.trim().toLowerCase()
    if (!q) return
    if (q === me.code.toLowerCase()) {
      navigate(`/profile/${me.id}`)
      return
    }
    const hit = pool.find((p) => p.code.toLowerCase() === q)
    if (hit) navigate(`/profile/${hit.id}`)
    else toast.error(`No profile found with ID "${code.trim()}"`)
  }

  const doSave = (e: FormEvent) => {
    e.preventDefault()
    const name = saveName.trim()
    if (!name) {
      toast.error('Please give your search a name')
      return
    }
    saveSearch(me.id, name, JSON.parse(JSON.stringify(filters)) as Record<string, unknown>)
    toast.success(`Saved search "${name}"`)
    setSaveOpen(false)
    setSaveName('')
  }

  const applySaved = (s: SavedSearch) => {
    const f = normalizeFilters(s.filters)
    setFilters(premium ? f : stripAdvanced(f))
    toast.info(`Applied "${s.name}"`)
  }

  const panelActions = (
    <div className="flex flex-wrap gap-2">
      <button type="button" onClick={usePreferences} className="rounded-lg bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700 ring-1 ring-brand-200 hover:bg-brand-100">
        Use my partner preferences
      </button>
      <button type="button" onClick={reset} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 ring-1 ring-slate-300 hover:bg-slate-50">
        Reset
      </button>
    </div>
  )

  return (
    <div>
      <PageHeader
        title="Search"
        subtitle="Find members who match what you are looking for"
        actions={
          <form onSubmit={findByCode} className="flex gap-2" role="search" aria-label="Search by profile ID">
            <label htmlFor="profile-code" className="sr-only">
              Profile ID
            </label>
            <input id="profile-code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Profile ID, e.g. KU4F2A9C" className={`w-48 ${inputClass()} py-2 uppercase placeholder:normal-case`} />
            <Button type="submit" variant="secondary" className="px-4 py-2">
              Go
            </Button>
          </form>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[18rem_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block" aria-label="Search filters">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl bg-white p-5 ring-1 ring-slate-200">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">
                Filters {activeCount > 0 && <span className="ml-1 rounded-full bg-brand-100 px-2 py-0.5 text-xs text-brand-700">{activeCount}</span>}
              </h2>
            </div>
            <div className="mb-4">{panelActions}</div>
            <FilterPanel filters={filters} onChange={patch} premium={premium} heightUnit={settings.heightUnit} homeCountry={me.country} />
          </div>
        </aside>

        <section aria-label="Search results" className="min-w-0">
          <div className="rounded-2xl bg-white p-4 ring-1 ring-slate-200">
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <label htmlFor="kw" className="sr-only">
                  Keyword
                </label>
                <svg className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                  <path d="m21 21-4.35-4.35M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" strokeLinecap="round" />
                </svg>
                <input
                  id="kw"
                  type="search"
                  value={filters.keyword}
                  onChange={(e) => patch({ keyword: e.target.value })}
                  placeholder="Search by name, city, occupation or about…"
                  className={`w-full ${inputClass()} pl-9`}
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 lg:hidden"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path d="M3 5h18M6 12h12M10 19h4" strokeLinecap="round" />
                  </svg>
                  Filters
                  {activeCount > 0 && <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-xs text-white">{activeCount}</span>}
                </button>
                <label htmlFor="sort" className="sr-only">
                  Sort by
                </label>
                <select id="sort" value={filters.sort} onChange={(e) => patch({ sort: e.target.value as SortKey })} className={`${inputClass()} py-2`}>
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.key} value={o.key}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">Saved searches</span>
              {saved.length === 0 && <span className="text-sm text-slate-500">None yet</span>}
              {saved.map((s) => (
                <span key={s.id} className="inline-flex items-center rounded-full bg-slate-100 text-sm ring-1 ring-slate-200">
                  <button type="button" onClick={() => applySaved(s)} className="rounded-l-full py-1 pr-1 pl-3 font-medium text-slate-700 hover:text-brand-700" title="Apply this search">
                    {s.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      deleteSavedSearch(me.id, s.id)
                      toast.info(`Deleted "${s.name}"`)
                    }}
                    className="rounded-r-full px-2 py-1 text-slate-400 hover:text-red-600"
                    aria-label={`Delete saved search ${s.name}`}
                  >
                    ×
                  </button>
                </span>
              ))}
              <button type="button" onClick={() => setSaveOpen(true)} className="ml-auto text-sm font-semibold text-brand-700 hover:underline">
                + Save search
              </button>
            </div>
          </div>

          <p className="my-4 text-sm text-slate-600" aria-live="polite">
            <span className="font-semibold text-slate-900">{results.length}</span> {results.length === 1 ? 'profile' : 'profiles'} found
          </p>

          <ProfileGrid
            key={gridKey}
            profiles={results}
            skippable
            empty={
              <EmptyState
                title="No profiles match your search"
                text="Try widening the age or height range, or removing some filters."
                action={
                  <Button variant="secondary" onClick={reset}>
                    Reset filters
                  </Button>
                }
              />
            }
          />
        </section>
      </div>

      {/* Mobile filters */}
      <Modal
        open={filtersOpen}
        onClose={closeFilters}
        title="Filters"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={reset}>
              Reset
            </Button>
            <Button onClick={() => setFiltersOpen(false)}>Show {results.length} results</Button>
          </>
        }
      >
        <div className="mb-4">{panelActions}</div>
        <FilterPanel filters={filters} onChange={patch} premium={premium} heightUnit={settings.heightUnit} homeCountry={me.country} />
      </Modal>

      <Modal
        open={saveOpen}
        onClose={closeSave}
        title="Save this search"
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => setSaveOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="save-search-form">
              Save
            </Button>
          </>
        }
      >
        <form id="save-search-form" onSubmit={doSave}>
          <label htmlFor="save-name" className="mb-1.5 block text-sm font-medium text-slate-700">
            Name
          </label>
          <input id="save-name" value={saveName} maxLength={40} onChange={(e) => setSaveName(e.target.value)} placeholder="e.g. Doctors in London" className={`w-full ${inputClass()}`} />
          <p className="mt-2 text-xs text-slate-500">You can keep up to 10 saved searches.</p>
        </form>
      </Modal>
    </div>
  )
}
