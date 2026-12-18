import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { formatPercent, ratio } from '../../lib/stats'
import { ChartTooltip } from './ChartTooltip'

export type DonutDatum = { key: string; label: string; value: number; color: string }

type DonutChartProps = {
  data: DonutDatum[]
  centerLabel: string
  summary: string
  size?: number
}

/** Donut with the total in the middle and a legend showing counts and shares. */
export function DonutChart({ data, centerLabel, summary, size = 200 }: DonutChartProps) {
  const total = data.reduce((sum, d) => sum + d.value, 0)
  const visible = data.filter((d) => d.value > 0)

  return (
    <figure className="m-0 flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
      <div className="relative shrink-0" style={{ width: size, height: size }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart accessibilityLayer={false}>
            <Pie
              data={visible}
              dataKey="value"
              nameKey="label"
              innerRadius="72%"
              outerRadius="100%"
              paddingAngle={visible.length > 1 ? 2 : 0}
              cornerRadius={visible.length > 1 ? 4 : 0}
              stroke="none"
              startAngle={90}
              endAngle={-270}
              animationDuration={700}
            >
              {visible.map((d) => (
                <Cell key={d.key} fill={d.color} />
              ))}
            </Pie>
            <Tooltip content={(props) => <ChartTooltip active={props.active} payload={props.payload} />} isAnimationActive={false} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
          <div>
            <p className="text-3xl font-semibold tracking-tight text-ink tabular-nums">{total}</p>
            <p className="text-xs text-ink-3">{centerLabel}</p>
          </div>
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2.5">
        {data.map((d) => (
          <li key={d.key} className="flex items-center gap-3 text-sm">
            <span className="size-2.5 shrink-0 rounded-full" style={{ background: d.color }} aria-hidden />
            <span className="flex-1 truncate text-ink-2">{d.label}</span>
            <span className="font-medium text-ink tabular-nums">{d.value}</span>
            <span className="w-11 text-right text-ink-3 tabular-nums">{formatPercent(ratio(d.value, total))}</span>
          </li>
        ))}
      </ul>
      <figcaption className="sr-only">
        {summary}. {data.map((d) => `${d.label}: ${d.value}, ${formatPercent(ratio(d.value, total))}`).join('. ')}.
      </figcaption>
    </figure>
  )
}
