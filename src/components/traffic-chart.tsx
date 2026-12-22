"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts"
import { useTranslation } from "react-i18next"
import type { TooltipProps } from "recharts"
import { formatBytes, summarizeUsage } from '@/lib/subscriptionData'
import { dateUtils } from "@/lib/dateFormatter"
import type { UsageDataPoint } from '@/types/user'

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
} from "@/components/ui/chart"

const chartConfig = {
  traffic: {
    label: "Traffic",
    color: "var(--primary)",
  },
} satisfies ChartConfig

const getDisplayUnit = (maxBytes: number) => {
  const units = [
    { label: "TB", divisor: 1024 ** 4 },
    { label: "GB", divisor: 1024 ** 3 },
    { label: "MB", divisor: 1024 ** 2 },
    { label: "KB", divisor: 1024 },
  ]

  return units.find((unit) => maxBytes >= unit.divisor) ?? { label: "B", divisor: 1 }
}

const formatBucketLabel = (periodStart: string, timeRange: string, language: string, compact = false) => {
  const d = dateUtils.toDayjs(periodStart)
  const isShortRange = timeRange === "1h" || timeRange === "12h" || timeRange === "24h"
  try {
    if (language.startsWith('fa')) {
      return isShortRange
        ? d.toDate().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false })
        : d.toDate().toLocaleDateString('fa-IR', compact ? { month: 'short', day: 'numeric' } : { year: 'numeric', month: '2-digit', day: '2-digit' })
    }
    if (isShortRange) return compact ? d.format('HH:mm') : d.format('MM/DD HH:mm')
    return compact ? d.format('MMM D') : d.format('YYYY/MM/DD')
  } catch {
    return isShortRange ? d.format('HH:mm') : d.format('YYYY/MM/DD')
  }
}

interface TrafficChartProps {
  data: UsageDataPoint[]
  rawStats?: Record<string, UsageDataPoint[] | null> | null
  isLoading?: boolean
  error?: Error | null
  timeRange?: string
  onTimeRangeChange?: (range: string) => void
}

interface FormattedDataPoint {
  date: string
  traffic: number
  displayTraffic: number
  _bytes: number
  _period_start: string
}

interface CustomTrafficTooltipProps extends TooltipProps<number, string> {
  timeRange: string
}

const CustomTrafficTooltip = React.memo(function CustomTrafficTooltip({
  active,
  payload,
  timeRange,
}: CustomTrafficTooltipProps) {
  const { t, i18n } = useTranslation()

  if (!active || !payload || !payload.length) return null

  const data = payload[0].payload as FormattedDataPoint
  const formattedDate = formatBucketLabel(data._period_start, timeRange, i18n.language, false)
  const isRTL = i18n.language.startsWith('fa')

  return (
    <div
      className={`min-w-[152px] rounded-lg border border-border bg-popover/95 p-3 text-sm shadow-lg ${isRTL ? 'text-right' : 'text-left'}`}
      dir={isRTL ? 'rtl' : 'ltr'}
    >
      <div className="mb-1.5 text-xs font-medium text-muted-foreground">
        <bdi dir="ltr">{formattedDate}</bdi>
      </div>
      <div className="text-sm font-semibold text-foreground">
        <span>{t('usage.totalUsage')}: </span>
        <bdi dir="ltr" className="tabular-nums">{formatBytes(data._bytes)}</bdi>
      </div>
    </div>
  )
})

export const TrafficChart = React.memo(function TrafficChart({
  data,
  rawStats,
  isLoading = false,
  error,
  timeRange = "7d",
  onTimeRangeChange,
}: TrafficChartProps) {
  const { t, i18n } = useTranslation()
  const [breakdownView, setBreakdownView] = React.useState<'period' | 'node'>('period')

  const displayUnit = React.useMemo(() => {
    const maxBytes = (data ?? []).reduce((max, point) => Math.max(max, point.total_traffic), 0)
    return getDisplayUnit(maxBytes)
  }, [data])

  const filteredData = React.useMemo(() => {
    if (!data || data.length === 0) return []
    return data.map((point) => ({
      date: point.period_start,
      traffic: point.total_traffic / displayUnit.divisor,
      displayTraffic: Number((point.total_traffic / displayUnit.divisor).toFixed(3)),
      _bytes: point.total_traffic,
      _period_start: point.period_start,
    }))
  }, [data, displayUnit])

  const hasChartPoints = filteredData.length > 0
  const summary = React.useMemo(() => summarizeUsage(rawStats, data), [rawStats, data])
  const hasMultiNode = summary.nodes.length > 1
  const activeBreakdown = breakdownView === 'node' && hasMultiNode ? 'node' : 'period'

  const recentPeriods = React.useMemo(() => {
    if (!data?.length) return []
    const peakBytes = summary.peakPoint?.total_traffic || 1
    return [...data]
      .reverse()
      .slice(0, 6)
      .map((point) => ({
        key: point.period_start,
        label: formatBucketLabel(point.period_start, timeRange, i18n.language, true),
        bytes: point.total_traffic,
        share: Math.max(0, Math.min(100, (point.total_traffic / peakBytes) * 100)),
      }))
  }, [data, summary.peakPoint, timeRange, i18n.language])

  const timeRangeOptions = React.useMemo(() => ([
    { value: '24h', label: t('timeRange.24h') || '24h' },
    { value: '7d', label: t('timeRange.7d') || '7d' },
    { value: '30d', label: t('timeRange.30d') || '30d' },
    { value: '90d', label: t('timeRange.90d') || '90d' },
  ]), [t])

  return (
    <Card className="treasury-traffic-card overflow-hidden">
      <CardHeader className="pro-traffic-header flex flex-col gap-3 space-y-0 border-b pb-4">
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div>
            <CardTitle className="page-section-title">{t('usage.title')}</CardTitle>
            <p className="pro-traffic-sub">{t('usage.subtitle')}</p>
          </div>
          <div className="treasury-chart-total">
            <span dir="ltr" className="tabular-nums">
              {formatBytes(summary.totalBytes)}
            </span>
            <small>{displayUnit.label}</small>
          </div>
        </div>
        <div className="ios-segmented-control pro-range-control" role="group" aria-label={t('usage.title')}>
          {timeRangeOptions.map((option) => (
            <button
              type="button"
              key={option.value}
              onClick={() => onTimeRangeChange?.(option.value)}
              aria-pressed={timeRange === option.value}
              className={`ios-segmented-item ${timeRange === option.value ? 'is-selected' : ''}`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="px-3 pt-4 pb-4 sm:px-5 sm:pt-5 overflow-x-hidden">
        {error ? (
          <div className="h-[220px] w-full flex items-center justify-center text-destructive text-sm">
            {error.message || t('common.error')}
          </div>
        ) : (
          <div className="relative h-[220px] w-full">
            <ChartContainer
              config={chartConfig}
              className="aspect-auto h-[220px] w-full max-w-full"
            >
              {hasChartPoints ? (
                <AreaChart
                  data={filteredData}
                  margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="fillTraffic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.28} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke="var(--separator)" strokeDasharray="3 4" />
                  <YAxis
                    width={42}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, 'auto']}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                    tickFormatter={(value) => Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                  />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tickMargin={8}
                    minTickGap={16}
                    tick={{ fill: 'var(--muted-foreground)', fontSize: 11 }}
                    tickFormatter={(value) => formatBucketLabel(value, timeRange, i18n.language, true)}
                  />
                  <ChartTooltip
                    cursor={{ stroke: 'var(--primary)', strokeWidth: 1, strokeDasharray: '3 4' }}
                    content={<CustomTrafficTooltip timeRange={timeRange} />}
                  />
                  <Area
                    dataKey="displayTraffic"
                    type="monotone"
                    fill="url(#fillTraffic)"
                    stroke="var(--primary)"
                    strokeWidth={2.25}
                    dot={filteredData.length <= 31 ? { r: 3, fill: 'var(--card-solid)', stroke: 'var(--primary)', strokeWidth: 2 } : false}
                    activeDot={{ r: 5, fill: 'var(--primary)', stroke: 'var(--card-solid)', strokeWidth: 2 }}
                    connectNulls
                    isAnimationActive={false}
                  />
                </AreaChart>
              ) : !isLoading ? (
                <div className="h-full w-full flex flex-col items-center justify-center gap-2 text-muted-foreground text-sm">
                  <div className="w-9 h-9 rounded-full border border-dashed border-muted-foreground/40 flex items-center justify-center">
                    <span className="text-xs">—</span>
                  </div>
                  <span>{t('usage.noDataInRange')}</span>
                </div>
              ) : (
                <div className="h-full w-full" />
              )}
            </ChartContainer>

            {isLoading && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-10">
                <span className="text-muted-foreground text-sm">{t('common.loading')}</span>
              </div>
            )}
          </div>
        )}

        <div className="pro-usage-summary" aria-label={t('usage.detailedTotals')}>
          <div className="pro-usage-metric">
            <span>{t('usage.periodTotal')}</span>
            <strong><bdi dir="ltr">{formatBytes(summary.totalBytes)}</bdi></strong>
          </div>
          <div className="pro-usage-metric">
            <span>{t('usage.averagePerPeriod')}</span>
            <strong><bdi dir="ltr">{formatBytes(summary.averageBytes)}</bdi></strong>
          </div>
          <div className="pro-usage-metric">
            <span>{t('usage.peakUsage')}</span>
            <strong><bdi dir="ltr">
              {summary.peakPoint ? formatBytes(summary.peakPoint.total_traffic) : '—'}
            </bdi></strong>
            {summary.peakPoint && (
              <small><bdi dir="ltr">{formatBucketLabel(summary.peakPoint.period_start, timeRange, i18n.language, true)}</bdi></small>
            )}
          </div>
          <div className="pro-usage-metric">
            <span>{t('usage.activePeriods')}</span>
            <strong><bdi dir="ltr">{summary.activeBuckets} / {summary.totalBuckets}</bdi></strong>
          </div>
        </div>

        {hasChartPoints && (
          <div className="pro-usage-breakdown">
            <div className="pro-usage-breakdown-head">
              <h3>{t('usage.breakdownTitle')}</h3>
              {hasMultiNode && (
                <div className="pro-breakdown-tabs" role="group" aria-label={t('usage.breakdownTitle')}>
                  <button
                    type="button"
                    aria-pressed={activeBreakdown === 'period'}
                    onClick={() => setBreakdownView('period')}
                  >
                    {t('usage.byPeriod')}
                  </button>
                  <button
                    type="button"
                    aria-pressed={activeBreakdown === 'node'}
                    onClick={() => setBreakdownView('node')}
                  >
                    {t('usage.byNode')}
                  </button>
                </div>
              )}
            </div>

            {activeBreakdown === 'node' && hasMultiNode ? (
              <ul className="pro-breakdown-list" data-breakdown="node">
                {summary.nodes.map((node) => (
                  <li key={node.id} className="pro-breakdown-row">
                    <span className="pro-breakdown-label">
                      {t('usage.nodeLabel', { id: node.id })}
                    </span>
                    <span className="pro-breakdown-bar" aria-hidden="true">
                      <i style={{ width: `${Math.max(4, Math.round(node.share))}%` }} />
                    </span>
                    <strong dir="ltr" className="pro-breakdown-val">
                      {formatBytes(node.bytes)}
                    </strong>
                    <small dir="ltr" className="pro-breakdown-pct">
                      {node.share.toFixed(0)}%
                    </small>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="pro-breakdown-list" data-breakdown="period">
                {recentPeriods.map((row) => (
                  <li key={row.key} className="pro-breakdown-row">
                    <span className="pro-breakdown-label" dir="ltr">{row.label}</span>
                    <span className="pro-breakdown-bar" aria-hidden="true">
                      <i style={{ width: `${row.bytes > 0 ? Math.max(4, Math.round(row.share)) : 0}%` }} />
                    </span>
                    <strong dir="ltr" className="pro-breakdown-val">
                      {formatBytes(row.bytes)}
                    </strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
})
