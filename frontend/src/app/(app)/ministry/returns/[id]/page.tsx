"use client"

import Link from "next/link"
import { useParams } from "next/navigation"
import { useState } from "react"
import { AlertTriangle, ArrowLeft, Check, RotateCcw, Undo2 } from "lucide-react"
import { toast } from "sonner"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ErrorBlock, LoadingBlock, PageHeader } from "@/components/page-header"
import { StatusBadge } from "@/components/status-badge"
import { FiguresTable } from "@/components/returns/figures-table"
import { HistoryCard } from "@/components/returns/history-card"
import { useLoad } from "@/hooks/use-load"
import { api } from "@/lib/api"
import { formatDate, formatPeriod } from "@/lib/format"
import type { ReturnDetail } from "@/lib/types"

export default function ReviewReturnPage() {
  const { id } = useParams<{ id: string }>()
  const { data: detail, error, setData } = useLoad(() => api.getReturn(Number(id)), [id])
  const [reason, setReason] = useState("")
  const [busy, setBusy] = useState(false)

  async function act(action: () => Promise<ReturnDetail>, message: string) {
    setBusy(true)
    try {
      setData(await action())
      setReason("")
      toast.success(message)
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Button variant="ghost" size="sm" className="-ml-2 w-fit" nativeButton={false} render={<Link href="/ministry/review" />}>
        <ArrowLeft /> Review queue
      </Button>
      {error && <ErrorBlock message={error} />}
      {!detail && !error && <LoadingBlock />}
      {detail && (
        <>
          <PageHeader
            title={detail.establishment.name}
            description={`${detail.establishment.categoryLabel} in ${detail.establishment.districtLabel} · ${detail.establishment.rooms} rooms · Return for ${formatPeriod(detail.period)}, due ${formatDate(detail.dueDate)}`}
            actions={<StatusBadge status={detail.status} />}
          />
          <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
            <div className="space-y-6">
              {detail.flags.length > 0 && detail.status === "SUBMITTED" && (
                <Alert className="border-amber-300 bg-accent/40">
                  <AlertTriangle />
                  <AlertTitle>Check before accepting</AlertTitle>
                  <AlertDescription>
                    <ul className="list-disc space-y-1 pl-4">
                      {detail.flags.map((f) => (
                        <li key={f}>{f}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
              <Card className="py-0">
                <FiguresTable period={detail.period} figures={detail.figures} compare={detail.previous} />
              </Card>
            </div>
            <div className="space-y-6">
              {detail.status === "SUBMITTED" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Decision</CardTitle>
                    <CardDescription>Accepted returns count in statistics and benchmarks.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <Button className="w-full" disabled={busy} onClick={() => act(() => api.accept(detail.id!), "Return accepted")}>
                      <Check /> Accept
                    </Button>
                    <div className="space-y-2">
                      <Label htmlFor="reason">Or send it back with a reason</Label>
                      <Textarea id="reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What should the business correct?" />
                      <Button variant="outline" className="w-full" disabled={busy || !reason.trim()} onClick={() => act(() => api.sendBack(detail.id!, reason), "Return sent back")}>
                        <Undo2 /> Send back
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
              {detail.status === "ACCEPTED" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Reopen</CardTitle>
                    <CardDescription>If the business reports a mistake, reopen the return. It leaves the statistics until it is accepted again.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <Label htmlFor="reopen-reason">Reason</Label>
                    <Textarea id="reopen-reason" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="What needs correcting?" />
                    <Button variant="outline" className="w-full" disabled={busy || !reason.trim()} onClick={() => act(() => api.reopen(detail.id!, reason), "Return reopened")}>
                      <RotateCcw /> Reopen
                    </Button>
                  </CardContent>
                </Card>
              )}
              <HistoryCard history={detail.history} />
            </div>
          </div>
        </>
      )}
    </>
  )
}
