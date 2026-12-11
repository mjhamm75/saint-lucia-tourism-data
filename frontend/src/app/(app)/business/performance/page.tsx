"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendChart, type Series } from "@/components/charts"
import { ErrorBlock, LoadingBlock, PageHeader } from "@/components/page-header"
import { useLoad } from "@/hooks/use-load"
import { api } from "@/lib/api"
import { formatPercent, formatPeriod, formatXcd } from "@/lib/format"
import type { Metrics } from "@/lib/types"
import { useMe } from "../../me-context"

const SERIES: Series[] = [
  { key: "own", label: "You", color: "var(--chart-1)" },
  { key: "benchmark", label: "Benchmark", color: "var(--chart-2)", dashed: true },
]

const CHARTS: { metric: keyof Metrics; title: string; description: string; format: (v: number) => string }[] = [
  { metric: "occupancyRate", title: "Occupancy rate", description: "Share of available room nights you sold.", format: (v) => `${Math.round(v * 100)}%` },
  { metric: "averageDailyRate", title: "Average daily rate", description: "Average room revenue per room night sold, in XCD.", format: (v) => formatXcd(v) },
  { metric: "revPar", title: "Revenue per available room", description: "Room revenue divided by all room nights you could have sold, in XCD.", format: (v) => formatXcd(v) },
]

export default function PerformancePage() {
  const me = useMe()
  const { data, error } = useLoad(() => api.myPerformance())

  const latestWithBenchmark = data?.findLast((p) => p.benchmark)
  const latestOwn = data?.findLast((p) => p.own)
  // Months whose Benchmark used a different group (e.g. fell back to the whole island).
  const otherScopes = data?.filter((p) => p.benchmark && p.benchmarkScope !== latestWithBenchmark?.benchmarkScope) ?? []

  return (
    <>
      <PageHeader
        title="My performance"
        description="Your accepted returns over the last 12 months, next to comparable establishments. Benchmarks never show a group smaller than 3, so no competitor's figures can be worked out."
      />
      {error && <ErrorBlock message={error} />}
      {!data && !error && <LoadingBlock />}
      {data && (
        <>
          <Card size="sm">
            <CardContent className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Benchmark group: </span>
                <span className="font-medium">
                  {latestWithBenchmark
                    ? `${latestWithBenchmark.benchmarkScope} (${latestWithBenchmark.benchmarkSize} establishments)`
                    : "Not enough data yet"}
                </span>
              </div>
              {latestWithBenchmark?.benchmarkScope === "All of Saint Lucia" && (
                <div className="text-muted-foreground">
                  Fewer than 3 other {me.establishment?.categoryLabel.toLowerCase()}s in {me.establishment?.districtLabel} have accepted data, so we compare you with the whole island.
                </div>
              )}
              {otherScopes.length > 0 && (
                <div className="basis-full text-muted-foreground">
                  In {otherScopes.map((p) => formatPeriod(p.period)).join(", ")} fewer than 3 comparable establishments had accepted
                  returns, so the benchmark for {otherScopes.length === 1 ? "that month" : "those months"} is {otherScopes[0].benchmarkScope?.toLowerCase()}.
                </div>
              )}
              {latestOwn && (
                <div>
                  <span className="text-muted-foreground">Latest accepted month: </span>
                  <span className="font-medium">{formatPeriod(latestOwn.period)}</span>
                </div>
              )}
            </CardContent>
          </Card>
          <div className="grid gap-6 lg:grid-cols-2">
            {CHARTS.map((c) => (
              <Card key={c.metric} className={c.metric === "occupancyRate" ? "lg:col-span-2" : undefined}>
                <CardHeader>
                  <CardTitle>{c.title}</CardTitle>
                  <CardDescription>{c.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <TrendChart
                    data={data.map((p) => ({ period: p.period, own: p.own?.[c.metric] ?? null, benchmark: p.benchmark?.[c.metric] ?? null }))}
                    series={SERIES}
                    format={c.format}
                    tickFormat={c.metric === "occupancyRate" ? undefined : (v) => Math.round(v).toLocaleString("en-US")}
                  />
                </CardContent>
              </Card>
            ))}
          </div>
          <p className="text-xs text-muted-foreground">
            Latest occupancy: you {latestOwn?.own ? formatPercent(latestOwn.own.occupancyRate) : "—"}, benchmark{" "}
            {latestWithBenchmark?.benchmark ? formatPercent(latestWithBenchmark.benchmark.occupancyRate) : "—"}.
          </p>
        </>
      )}
    </>
  )
}
