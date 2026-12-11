"use client"

import { useState } from "react"
import { Download } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { StackedBarChart, TrendChart, type Series } from "@/components/charts"
import { KpiCard } from "@/components/kpi-card"
import { ErrorBlock, LoadingBlock, PageHeader } from "@/components/page-header"
import { useLoad } from "@/hooks/use-load"
import { api } from "@/lib/api"
import { formatNumber, formatPercent, formatPeriod, formatXcd } from "@/lib/format"
import { CATEGORIES, DISTRICTS, SOURCE_MARKETS, SOURCE_MARKET_LABELS, type Category, type District } from "@/lib/types"

const ALL = "ALL"

// Source Markets always get the same colour, whatever the filter.
const MARKET_SERIES: Series[] = SOURCE_MARKETS.map((m, i) => ({ key: m, label: SOURCE_MARKET_LABELS[m], color: `var(--chart-${i + 1})` }))
const STAFF_SERIES: Series[] = [
  { key: "nationals", label: "Saint Lucian nationals", color: "var(--chart-1)" },
  { key: "nonNationals", label: "Non-nationals", color: "var(--chart-2)" },
]
const REVENUE_SERIES: Series[] = [
  { key: "totalRevenue", label: "Total revenue", color: "var(--chart-1)" },
  { key: "roomRevenue", label: "Room revenue", color: "var(--chart-2)" },
]

const compactMoney = (v: number) => (v >= 1_000_000 ? `${(v / 1_000_000).toFixed(0)}M` : `${Math.round(v / 1000)}k`)
const compact = (v: number) => (v >= 1000 ? `${(v / 1000).toFixed(1)}k` : String(v))

function FilterSelect<T extends string>({
  label,
  allLabel,
  value,
  options,
  onChange,
}: {
  label: string
  allLabel: string
  value: T | undefined
  options: Record<T, string>
  onChange: (v: T | undefined) => void
}) {
  const items = { [ALL]: allLabel, ...options } as Record<string, string>
  return (
    <Select items={items} value={value ?? ALL} onValueChange={(v) => onChange(v === ALL ? undefined : (v as T))}>
      <SelectTrigger aria-label={label} className="min-w-44">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {Object.entries(items).map(([key, text]) => (
          <SelectItem key={key} value={key}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export default function DashboardPage() {
  const [district, setDistrict] = useState<District | undefined>()
  const [category, setCategory] = useState<Category | undefined>()
  const { data: allMonths, error } = useLoad(() => api.stats({ district, category }), [district, category])

  // A month where most returns are not accepted yet would show misleadingly low totals,
  // so months with fewer than half the usual number of establishments are left out.
  const usual = Math.max(0, ...(allMonths ?? []).map((s) => s.establishmentsReporting))
  const data = allMonths?.filter((s) => s.establishmentsReporting >= usual / 2)
  const leftOut = allMonths?.filter((s) => s.establishmentsReporting < usual / 2) ?? []

  const latest = data?.at(-1)
  const yearAgo = data && latest ? data.find((s) => s.period === `${Number(latest.period.slice(0, 4)) - 1}${latest.period.slice(4)}`) : undefined

  async function exportCsv() {
    try {
      const csv = await api.exportCsv()
      const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
      const a = Object.assign(document.createElement("a"), { href: url, download: "accepted-returns.csv" })
      a.click()
      URL.revokeObjectURL(url)
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  return (
    <>
      <PageHeader
        title="Tourism dashboard"
        description="Built only from accepted returns. Guest arrivals count check-ins at establishments, not national visitor arrivals."
        actions={
          <Button variant="outline" onClick={exportCsv}>
            <Download /> Export CSV
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <FilterSelect label="District" allLabel="All districts" value={district} options={DISTRICTS} onChange={setDistrict} />
        <FilterSelect label="Category" allLabel="All categories" value={category} options={CATEGORIES} onChange={setCategory} />
      </div>

      {error && <ErrorBlock message={error} />}
      {!data && !error && <LoadingBlock />}
      {data && data.length === 0 && <p className="text-sm text-muted-foreground">No accepted returns match these filters.</p>}
      {data && latest && (
        <>
          <div className="space-y-2">
            <h2 className="text-sm font-medium text-muted-foreground">
              {formatPeriod(latest.period)} · {latest.establishmentsReporting} establishments with accepted returns
            </h2>
            {leftOut.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Not shown yet: {leftOut.map((s) => `${formatPeriod(s.period)} (${s.establishmentsReporting} accepted)`).join(", ")}. A month appears once at least half the usual number of returns are accepted.
              </p>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <KpiCard
                label="Occupancy rate"
                value={formatPercent(latest.occupancyRate)}
                note={yearAgo ? `${formatPercent(yearAgo.occupancyRate)} a year earlier` : undefined}
              />
              <KpiCard label="Average daily rate" value={formatXcd(latest.averageDailyRate)} note={`RevPAR ${formatXcd(latest.revPar)}`} />
              <KpiCard
                label="Guest arrivals"
                value={formatNumber(latest.guestArrivals)}
                note={`${formatNumber(latest.guestNights)} guest nights`}
              />
              <KpiCard
                label="Staff employed"
                value={formatNumber(latest.staffNationals + latest.staffNonNationals)}
                note={`${formatPercent(latest.staffNationals / (latest.staffNationals + latest.staffNonNationals))} Saint Lucian nationals`}
              />
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Occupancy rate</CardTitle>
              <CardDescription>Room nights sold as a share of room nights available, by month.</CardDescription>
            </CardHeader>
            <CardContent>
              <TrendChart
                data={data.map((s) => ({ period: s.period, occupancy: s.occupancyRate }))}
                series={[{ key: "occupancy", label: "Occupancy", color: "var(--chart-1)" }]}
                format={(v) => `${Math.round(v * 100)}%`}
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Guest arrivals by source market</CardTitle>
              <CardDescription>Where guests came from, by month.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <StackedBarChart
                data={data.map((s) => ({ period: s.period, ...s.arrivalsBySourceMarket }))}
                series={MARKET_SERIES}
                format={compact}
                className="h-72 w-full aspect-auto"
              />
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Source market</TableHead>
                    <TableHead className="text-right">{formatPeriod(latest.period)}</TableHead>
                    <TableHead className="text-right">Share</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {MARKET_SERIES.map((m) => (
                    <TableRow key={m.key}>
                      <TableCell>
                        <span className="flex items-center gap-2">
                          <span className="size-2.5 rounded-[2px]" style={{ background: m.color }} aria-hidden />
                          {m.label}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{formatNumber(latest.arrivalsBySourceMarket[m.key as keyof typeof latest.arrivalsBySourceMarket])}</TableCell>
                      <TableCell className="text-right tabular-nums">
                        {formatPercent(latest.arrivalsBySourceMarket[m.key as keyof typeof latest.arrivalsBySourceMarket] / Math.max(1, latest.guestArrivals))}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Revenue</CardTitle>
                <CardDescription>In East Caribbean dollars (XCD), by month.</CardDescription>
              </CardHeader>
              <CardContent>
                <TrendChart
                  data={data.map((s) => ({ period: s.period, totalRevenue: s.totalRevenue, roomRevenue: s.roomRevenue }))}
                  series={REVENUE_SERIES}
                  format={(v) => formatXcd(v)}
                  tickFormat={compactMoney}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Employment</CardTitle>
                <CardDescription>Staff at month end.</CardDescription>
              </CardHeader>
              <CardContent>
                <StackedBarChart
                  data={data.map((s) => ({ period: s.period, nationals: s.staffNationals, nonNationals: s.staffNonNationals }))}
                  series={STAFF_SERIES}
                  format={compact}
                  className="h-56 w-full aspect-auto"
                />
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </>
  )
}
