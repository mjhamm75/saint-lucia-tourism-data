"use client"

import Link from "next/link"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { KpiCard } from "@/components/kpi-card"
import { ErrorBlock, LoadingBlock, PageHeader } from "@/components/page-header"
import { OverdueBadge, StatusBadge } from "@/components/status-badge"
import { useLoad } from "@/hooks/use-load"
import { api } from "@/lib/api"
import { formatDate, formatDateTime, formatPeriod } from "@/lib/format"
import { recentPeriods } from "@/lib/periods"

const PERIODS = recentPeriods(12)

export default function CompliancePage() {
  const [period, setPeriod] = useState(PERIODS[0])
  const { data, error } = useLoad(() => api.compliance(period), [period])

  // Overdue first, then not started, then the rest by name.
  const rows = data?.rows.toSorted(
    (a, b) => Number(b.overdue) - Number(a.overdue) || Number(b.status === "NOT_STARTED") - Number(a.status === "NOT_STARTED") || a.establishment.name.localeCompare(b.establishment.name),
  )

  return (
    <>
      <PageHeader
        title="Compliance"
        description="Who has filed their return for a month. A return is overdue when it has not been submitted by the 15th of the following month."
        actions={
          <Select items={Object.fromEntries(PERIODS.map((p) => [p, formatPeriod(p)]))} value={period} onValueChange={(v) => v && setPeriod(v)}>
            <SelectTrigger aria-label="Reporting period" className="min-w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PERIODS.map((p) => (
                <SelectItem key={p} value={p}>
                  {formatPeriod(p)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />
      {error && <ErrorBlock message={error} />}
      {!data && !error && <LoadingBlock />}
      {data && rows && (
        <>
          <p className="text-sm text-muted-foreground">Due {formatDate(data.dueDate)}</p>
          <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
            <KpiCard label="Overdue" value={String(data.counts.OVERDUE)} />
            <KpiCard label="Not started" value={String(data.counts.NOT_STARTED)} />
            <KpiCard label="Draft" value={String(data.counts.DRAFT)} />
            <KpiCard label="Submitted" value={String(data.counts.SUBMITTED)} />
            <KpiCard label="Returned" value={String(data.counts.RETURNED)} />
            <KpiCard label="Accepted" value={String(data.counts.ACCEPTED)} />
          </div>
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Establishment</TableHead>
                  <TableHead>District</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="pr-4 text-right">
                    <span className="sr-only">Action</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => (
                  <TableRow key={row.establishment.id}>
                    <TableCell className="pl-4">
                      <div className="font-medium">{row.establishment.name}</div>
                      <div className="text-xs text-muted-foreground">{row.establishment.categoryLabel}</div>
                    </TableCell>
                    <TableCell>{row.establishment.districtLabel}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge status={row.status} />
                        {row.overdue && <OverdueBadge />}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{row.submittedAt ? formatDateTime(row.submittedAt) : "—"}</TableCell>
                    <TableCell className="pr-4 text-right">
                      {row.returnId && row.status !== "DRAFT" && (
                        <Button size="sm" variant="outline" nativeButton={false} render={<Link href={`/ministry/returns/${row.returnId}`} />}>
                          Open
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </>
      )}
    </>
  )
}
