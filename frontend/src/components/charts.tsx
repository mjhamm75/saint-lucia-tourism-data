"use client"

// Small wrappers around shadcn's chart components so every chart follows the same rules:
// thin 2px lines, a recessive grid, one y-axis, a legend only when there are 2+ series,
// and a hover tooltip on every chart.
import { Bar, BarChart, CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts"
import { ChartContainer, ChartTooltip, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart"
import { formatPeriodShort } from "@/lib/format"

export interface Series {
  key: string
  label: string
  /** A CSS colour, normally one of var(--chart-1) … var(--chart-6), assigned in a fixed order. */
  color: string
  dashed?: boolean
}

type Row = { period: string } & Record<string, number | string | null>

function configFor(series: Series[]): ChartConfig {
  return Object.fromEntries(series.map((s) => [s.key, { label: s.label, color: s.color }]))
}

const axisProps = { tickLine: false, axisLine: false, tickMargin: 8 } as const

/** Legend in the same fixed order as the series, so colours never shuffle. */
function SeriesLegend({ series }: { series: Series[] }) {
  if (series.length < 2) return null
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
      {series.map((s) => (
        <li key={s.key} className="flex items-center gap-1.5">
          <span
            className="inline-block h-2.5 w-2.5 rounded-[2px]"
            style={s.dashed ? { borderTop: `2px dashed ${s.color}`, height: 0, width: 14 } : { background: s.color }}
            aria-hidden
          />
          {s.label}
        </li>
      ))}
    </ul>
  )
}

export function TrendChart({
  data,
  series,
  format,
  tickFormat,
  className = "h-56 w-full aspect-auto",
}: {
  data: Row[]
  series: Series[]
  format: (v: number) => string
  /** Shorter labels for the y-axis; defaults to `format`. */
  tickFormat?: (v: number) => string
  className?: string
}) {
  return (
    <div>
    <ChartContainer config={configFor(series)} className={className}>
      <LineChart data={data} margin={{ left: 4, right: 12, top: 8 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
        <XAxis dataKey="period" tickFormatter={formatPeriodShort} {...axisProps} minTickGap={16} />
        <YAxis tickFormatter={tickFormat ?? format} width={56} {...axisProps} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => formatPeriodShort(String(payload?.[0]?.payload?.period ?? ""))}
              formatter={(value, name) => (
                <div className="flex w-full justify-between gap-4">
                  <span className="text-muted-foreground">{series.find((s) => s.key === name)?.label}</span>
                  <span className="font-medium tabular-nums">{format(Number(value))}</span>
                </div>
              )}
            />
          }
        />
        {series.map((s) => (
          <Line
            key={s.key}
            dataKey={s.key}
            type="monotone"
            stroke={`var(--color-${s.key})`}
            strokeWidth={2}
            strokeDasharray={s.dashed ? "6 4" : undefined}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--background)" }}
            connectNulls
          />
        ))}
      </LineChart>
    </ChartContainer>
    <SeriesLegend series={series} />
    </div>
  )
}

export function StackedBarChart({
  data,
  series,
  format,
  className = "h-64 w-full aspect-auto",
}: {
  data: Row[]
  series: Series[]
  format: (v: number) => string
  className?: string
}) {
  return (
    <div>
    <ChartContainer config={configFor(series)} className={className}>
      <BarChart data={data} margin={{ left: 4, right: 12, top: 8 }} accessibilityLayer>
        <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
        <XAxis dataKey="period" tickFormatter={formatPeriodShort} {...axisProps} minTickGap={16} />
        <YAxis tickFormatter={format} width={64} {...axisProps} />
        <ChartTooltip
          content={
            <ChartTooltipContent
              labelFormatter={(_, payload) => formatPeriodShort(String(payload?.[0]?.payload?.period ?? ""))}
              formatter={(value, name, item) => (
                <div className="flex w-full items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-muted-foreground">
                    <span className="size-2.5 rounded-[2px]" style={{ background: item.color }} />
                    {series.find((s) => s.key === name)?.label}
                  </span>
                  <span className="font-medium tabular-nums">{format(Number(value))}</span>
                </div>
              )}
            />
          }
        />
        {series.map((s, i) => (
          <Bar
            key={s.key}
            dataKey={s.key}
            stackId="stack"
            fill={`var(--color-${s.key})`}
            stroke="var(--card)"
            strokeWidth={1}
            radius={i === series.length - 1 ? [4, 4, 0, 0] : 0}
            maxBarSize={28}
          />
        ))}
      </BarChart>
    </ChartContainer>
    <SeriesLegend series={series} />
    </div>
  )
}
