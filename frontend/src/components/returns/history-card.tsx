import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { StatusBadge } from "@/components/status-badge"
import { formatDateTime } from "@/lib/format"
import type { StatusChange } from "@/lib/types"

/** Every status change of a Return: who, when, and why. */
export function HistoryCard({ history }: { history: StatusChange[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>History</CardTitle>
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">Not submitted yet.</p>
        ) : (
          <ol className="space-y-4">
            {[...history].reverse().map((h, i) => (
              <li key={i} className="space-y-1 border-l-2 border-border pl-3">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={h.toStatus} />
                  <span className="text-xs text-muted-foreground">{formatDateTime(h.changedAt)}</span>
                </div>
                <p className="text-sm">{h.changedBy}</p>
                {h.reason && <p className="text-sm text-muted-foreground">“{h.reason}”</p>}
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  )
}
