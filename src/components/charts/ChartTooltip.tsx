type Datum = { fullLabel?: string; label?: string }

type TooltipEntry = { value?: unknown; name?: unknown; payload?: unknown }

type ChartTooltipProps = {
  active?: boolean
  payload?: readonly TooltipEntry[]
  unit?: string
}

/** A small frosted tooltip matching the rest of the app. */
export function ChartTooltip({ active, payload, unit = 'application' }: ChartTooltipProps) {
  if (!active || !payload?.length) return null
  const entry = payload[0]
  const datum = entry.payload as Datum | undefined
  const value = Number(entry.value ?? 0)
  return (
    <div className="glass rounded-xl border border-line px-3 py-2 text-sm shadow-overlay">
      <p className="font-medium text-ink">{datum?.fullLabel ?? datum?.label ?? String(entry.name ?? '')}</p>
      <p className="text-ink-2">
        {value} {value === 1 ? unit : `${unit}s`}
      </p>
    </div>
  )
}
