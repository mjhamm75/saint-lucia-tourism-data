"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { ArrowLeft, Undo2 } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { ErrorBlock, LoadingBlock, PageHeader } from "@/components/page-header"
import { OverdueBadge, StatusBadge } from "@/components/status-badge"
import { FiguresTable } from "@/components/returns/figures-table"
import { HistoryCard } from "@/components/returns/history-card"
import { ReturnForm } from "@/components/returns/return-form"
import { useLoad } from "@/hooks/use-load"
import { api } from "@/lib/api"
import { formatDate, formatPeriod } from "@/lib/format"

export default function ReturnPage() {
  const { period } = useParams<{ period: string }>()
  const { data: detail, error, setData } = useLoad(() => api.myReturn(period), [period])

  const lastReason = detail?.history.findLast((h) => h.toStatus === "RETURNED")?.reason

  return (
    <>
      <Button variant="ghost" size="sm" className="-ml-2 w-fit" nativeButton={false} render={<Link href="/business" />}>
        <ArrowLeft /> My returns
      </Button>
      <PageHeader
        title={`Return for ${formatPeriod(period)}`}
        description={detail && `Due ${formatDate(detail.dueDate)}`}
        actions={
          detail && (
            <>
              <StatusBadge status={detail.status} />
              {detail.overdue && <OverdueBadge />}
            </>
          )
        }
      />
      {error && <ErrorBlock message={error} />}
      {!detail && !error && <LoadingBlock />}
      {detail && (
        <div className="grid gap-6 lg:grid-cols-[1fr_18rem]">
          <div className="space-y-6">
            {detail.status === "RETURNED" && lastReason && (
              <Alert>
                <Undo2 />
                <AlertTitle>The Ministry sent this return back</AlertTitle>
                <AlertDescription>{lastReason}</AlertDescription>
              </Alert>
            )}
            {detail.editable ? (
              <ReturnForm key={detail.status} detail={detail} onChange={setData} />
            ) : (
              <>
                <p className="text-sm text-muted-foreground">
                  {detail.status === "SUBMITTED"
                    ? "This return is with the Ministry for review. You can't change it unless they send it back."
                    : "The Ministry has accepted this return. Contact them if you find a mistake; they can reopen it."}
                </p>
                <Card className="py-0">
                  <FiguresTable period={detail.period} figures={detail.figures} />
                </Card>
              </>
            )}
          </div>
          <HistoryCard history={detail.history} />
        </div>
      )}
    </>
  )
}
