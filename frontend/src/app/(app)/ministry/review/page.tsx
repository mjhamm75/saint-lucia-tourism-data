"use client"

import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ErrorBlock, LoadingBlock, PageHeader } from "@/components/page-header"
import { FlagBadge } from "@/components/status-badge"
import { useLoad } from "@/hooks/use-load"
import { api } from "@/lib/api"
import { formatDateTime, formatPeriod } from "@/lib/format"

export default function ReviewQueuePage() {
  const { data, error } = useLoad(() => api.reviewQueue())

  return (
    <>
      <PageHeader title="Review queue" description="Submitted returns waiting for a decision. Flagged returns come first, then the oldest." />
      {error && <ErrorBlock message={error} />}
      {!data && !error && <LoadingBlock />}
      {data && data.length === 0 && <p className="text-sm text-muted-foreground">Nothing to review. Every submitted return has been dealt with.</p>}
      {data && data.length > 0 && (
        <Card className="py-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-4">Establishment</TableHead>
                <TableHead>Reporting period</TableHead>
                <TableHead>Submitted</TableHead>
                <TableHead>Flags</TableHead>
                <TableHead className="pr-4 text-right">
                  <span className="sr-only">Action</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="pl-4">
                    <div className="font-medium">{item.establishment.name}</div>
                    <div className="text-xs text-muted-foreground">
                      {item.establishment.categoryLabel} · {item.establishment.districtLabel}
                    </div>
                  </TableCell>
                  <TableCell>{formatPeriod(item.period)}</TableCell>
                  <TableCell className="text-muted-foreground">{formatDateTime(item.submittedAt)}</TableCell>
                  <TableCell>{item.flagCount > 0 ? <FlagBadge count={item.flagCount} /> : <span className="text-muted-foreground">None</span>}</TableCell>
                  <TableCell className="pr-4 text-right">
                    <Button size="sm" nativeButton={false} render={<Link href={`/ministry/returns/${item.id}`} />}>
                      Review
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </>
  )
}
