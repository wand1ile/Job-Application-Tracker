import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { ChartTooltip } from './ChartTooltip'
import { useChartTheme } from './chartTheme'

export type ColumnDatum = { key: string; label: string; fullLabel?: string; value: number; color?: string }

type ColumnChartProps = {
  data: ColumnDatum[]
  height?: number
  /** Describes the chart for screen readers. */
  summary: string
  unit?: string
}

/** Vertical bar chart used for activity over time and for outcomes. */
export function ColumnChart({ data, height = 240, summary, unit }: ColumnChartProps) {
  const theme = useChartTheme()
  const many = data.length > 8

  return (
    <figure className="m-0">
      <div style={{ height }} aria-hidden>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: -20 }} accessibilityLayer={false}>
            <CartesianGrid vertical={false} stroke={theme.grid} strokeDasharray="0" />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tick={{ fill: theme.text, fontSize: 12 }}
              interval={many ? 'preserveStartEnd' : 0}
              minTickGap={8}
              tickMargin={8}
            />
            <YAxis
              allowDecimals={false}
              tickLine={false}
              axisLine={false}
              tick={{ fill: theme.text, fontSize: 12 }}
              width={44}
            />
            <Tooltip
              cursor={{ fill: theme.grid, opacity: 0.5, radius: 8 }}
              content={(props) => <ChartTooltip active={props.active} payload={props.payload} unit={unit} />}
              isAnimationActive={false}
            />
            <Bar dataKey="value" radius={[6, 6, 2, 2]} maxBarSize={44} animationDuration={600}>
              {data.map((d) => (
                <Cell key={d.key} fill={d.color ?? theme.primary} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">
        {summary}. {data.map((d) => `${d.fullLabel ?? d.label}: ${d.value}`).join('. ')}.
      </figcaption>
    </figure>
  )
}
