import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

/** A single headline number with a short note under it. */
export function KpiCard({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <Card size="sm">
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-2xl font-semibold tabular-nums">{value}</CardTitle>
      </CardHeader>
      {note && <CardContent className="text-xs text-muted-foreground">{note}</CardContent>}
    </Card>
  )
}
