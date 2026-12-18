import type { ReactNode } from 'react'
import { LayoutGrid, Search, Table2, X } from 'lucide-react'
import { ARRANGEMENT_LABELS, SOURCE_LABELS, STATUS_META } from '../../lib/constants'
import { activeFilterCount, SORT_OPTIONS, type ApplicationFilters, type SortOption, type StatusFilter } from '../../lib/filters'
import { cn } from '../../lib/cn'
import {
  APPLICATION_SOURCES,
  APPLICATION_STATUSES,
  EMPLOYMENT_ARRANGEMENTS,
  type ApplicationSource,
  type EmploymentArrangement,
} from '../../types/application'
import { SegmentedControl } from '../ui/SegmentedControl'

export type ViewMode = 'table' | 'cards'

type ToolbarProps = {
  filters: ApplicationFilters
  onChange: (patch: Partial<ApplicationFilters>) => void
  onReset: () => void
  view: ViewMode
  onViewChange: (view: ViewMode) => void
}

/** A compact pill shaped native select for the filter row. */
function FilterSelect<T extends string>({
  label,
  value,
  onChange,
  children,
  active,
}: {
  label: string
  value: T
  onChange: (value: T) => void
  children: ReactNode
  active: boolean
}) {
  return (
    <label className="relative shrink-0">
      <span className="sr-only">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as T)}
        className={cn(
          'h-9 cursor-pointer appearance-none rounded-full border pr-8 pl-3.5 text-sm font-medium transition outline-none',
          'focus-visible:ring-4 focus-visible:ring-accent-soft',
          active ? 'border-accent/40 bg-accent-soft text-accent' : 'border-line bg-surface text-ink hover:bg-surface-2',
        )}
      >
        {children}
      </select>
      <svg
        className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 opacity-60"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        aria-hidden
      >
        <path d="m6 9 6 6 6-6" />
      </svg>
    </label>
  )
}

export function ApplicationToolbar({ filters, onChange, onReset, view, onViewChange }: ToolbarProps) {
  const filterCount = activeFilterCount(filters)

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-ink-3" aria-hidden />
          <input
            type="search"
            value={filters.query}
            onChange={(e) => onChange({ query: e.target.value })}
            placeholder="Search company or job title"
            aria-label="Search by company or job title"
            enterKeyHint="search"
            className="h-11 w-full rounded-xl border border-line bg-surface pr-10 pl-10 text-base text-ink shadow-sm transition outline-none placeholder:text-ink-3 focus:border-accent focus:ring-4 focus:ring-accent-soft sm:text-[15px] [&::-webkit-search-cancel-button]:hidden"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => onChange({ query: '' })}
              className="absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full bg-surface-3 text-ink-2 transition hover:text-ink"
              aria-label="Clear search"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          )}
        </div>
        <div className="hidden md:block">
          <SegmentedControl<ViewMode>
          label="View"
          value={view}
          onChange={onViewChange}
          iconOnly
          options={[
            { value: 'table', label: 'Table view', icon: <Table2 className="size-4" aria-hidden /> },
            { value: 'cards', label: 'Card view', icon: <LayoutGrid className="size-4" aria-hidden /> },
          ]}
          />
        </div>
      </div>

      <div className="no-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
        <FilterSelect<StatusFilter> label="Filter by status" value={filters.status} active={filters.status !== 'all'} onChange={(status) => onChange({ status })}>
          <option value="all">All statuses</option>
          <option value="active">Active (Applied or Interviewing)</option>
          {APPLICATION_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_META[s].label}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect<EmploymentArrangement | 'all'>
          label="Filter by arrangement"
          value={filters.arrangement}
          active={filters.arrangement !== 'all'}
          onChange={(arrangement) => onChange({ arrangement })}
        >
          <option value="all">Any arrangement</option>
          {EMPLOYMENT_ARRANGEMENTS.map((a) => (
            <option key={a} value={a}>
              {ARRANGEMENT_LABELS[a]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect<ApplicationSource | 'all'> label="Filter by source" value={filters.source} active={filters.source !== 'all'} onChange={(source) => onChange({ source })}>
          <option value="all">Any source</option>
          {APPLICATION_SOURCES.map((s) => (
            <option key={s} value={s}>
              {SOURCE_LABELS[s]}
            </option>
          ))}
        </FilterSelect>
        <FilterSelect<SortOption> label="Sort by" value={filters.sort} active={false} onChange={(sort) => onChange({ sort })}>
          {Object.entries(SORT_OPTIONS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </FilterSelect>
        {filterCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="h-9 shrink-0 rounded-full px-3 text-sm font-medium text-accent transition hover:bg-accent-soft"
          >
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
