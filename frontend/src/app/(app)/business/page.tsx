"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ErrorBlock, LoadingBlock, PageHeader } from "@/components/page-header"
import { FlagBadge, OverdueBadge, StatusBadge } from "@/components/status-badge"
import { useLoad } from "@/hooks/use-load"
import { api } from "@/lib/api"
import { formatDate, formatDateTime, formatPeriod } from "@/lib/format"
import type { ReturnSummary } from "@/lib/types"
import { useMe } from "../me-context"

function actionLabel(r: ReturnSummary) {
  switch (r.status) {
    case "NOT_STARTED":
      return "Start"
    case "DRAFT":
      return "Continue"
    case "RETURNED":
      return "Correct"
    default:
      return "View"
  }
}

export default function MyReturnsPage() {
  const me = useMe()
  const { data, error } = useLoad(() => api.myReturns())
  const toDo = data?.filter((r) => r.status === "NOT_STARTED" || r.status === "DRAFT" || r.status === "RETURNED").length ?? 0

  return (
    <>
      <PageHeader
        title="My returns"
        description={
          <>
            {me.establishment?.name} · {me.establishment?.categoryLabel} in {me.establishment?.districtLabel} · {me.establishment?.rooms} rooms.
            File one return per month by the 15th of the following month.
          </>
        }
      />
      {error && <ErrorBlock message={error} />}
      {!data && !error && <LoadingBlock />}
      {data && (
        <>
          <p className="text-sm">
            {toDo === 0 ? "You are up to date." : `${toDo} ${toDo === 1 ? "return needs" : "returns need"} your attention.`}
          </p>
          <Card className="py-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-4">Reporting period</TableHead>
                  <TableHead>Due date</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Submitted</TableHead>
                  <TableHead className="pr-4 text-right">
                    <span className="sr-only">Action</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.map((r) => (
                  <TableRow key={r.period}>
                    <TableCell className="pl-4 font-medium">{formatPeriod(r.period)}</TableCell>
                    <TableCell>{formatDate(r.dueDate)}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1.5">
                        <StatusBadge status={r.status} />
                        {r.overdue && <OverdueBadge />}
                        {r.flagged && r.status === "SUBMITTED" && <FlagBadge />}
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{r.submittedAt ? formatDateTime(r.submittedAt) : "—"}</TableCell>
                    <TableCell className="pr-4 text-right">
                      <Button
                        size="sm"
                        variant={r.status === "NOT_STARTED" || r.status === "DRAFT" || r.status === "RETURNED" ? "default" : "outline"}
                        nativeButton={false} render={<Link href={`/business/returns/${r.period}`} />}
                      >
                        {actionLabel(r)}
                      </Button>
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
