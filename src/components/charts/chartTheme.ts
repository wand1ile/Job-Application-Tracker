import { useTheme } from '../../hooks/useContexts'
import { NEUTRAL_CHART, SERIES_COLORS, STATUS_META } from '../../lib/constants'
import type { ApplicationStatus } from '../../types/application'

/** Chart colours for the current light or dark theme. */
export function useChartTheme() {
  const { resolved } = useTheme()
  const neutral = NEUTRAL_CHART[resolved]
  return {
    ...neutral,
    series: SERIES_COLORS[resolved],
    status: (status: ApplicationStatus) => STATUS_META[status].chart[resolved],
  }
}
