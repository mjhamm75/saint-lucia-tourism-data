import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { formatNumber, formatPercent, formatPeriod, formatXcd } from "@/lib/format"
import { averageDailyRate, occupancyRate } from "@/lib/rules"
import { SOURCE_MARKETS, SOURCE_MARKET_LABELS, type ReturnFigures } from "@/lib/types"

type Row = { label: string; value: (f: ReturnFigures, period: string) => string; indent?: boolean }

const n = (v: number | null | undefined) => (v === null || v === undefined ? "—" : formatNumber(v))
const money = (v: number | null) => (v === null ? "—" : formatXcd(v))

const ROWS: Row[] = [
  { label: "Rooms available", value: (f) => n(f.roomsAvailable) },
  { label: "Room nights sold", value: (f) => n(f.roomNightsSold) },
  { label: "Occupancy rate", value: (f, p) => (f.roomNightsSold === null ? "—" : formatPercent(occupancyRate(f, p))) },
  { label: "Guest arrivals", value: (f) => n(f.guestArrivals) },
  ...SOURCE_MARKETS.map((m) => ({ label: SOURCE_MARKET_LABELS[m], value: (f: ReturnFigures) => n(f.arrivalsBySourceMarket[m]), indent: true })),
  { label: "Guest nights", value: (f) => n(f.guestNights) },
  { label: "Room revenue", value: (f) => money(f.roomRevenue) },
  { label: "Total revenue", value: (f) => money(f.totalRevenue) },
  { label: "Average daily rate", value: (f) => (f.roomNightsSold ? formatXcd(averageDailyRate(f), 2) : "—") },
  { label: "Staff: Saint Lucian nationals", value: (f) => n(f.staffNationals) },
  { label: "Staff: non-nationals", value: (f) => n(f.staffNonNationals) },
]

/** A Return's figures, optionally next to an earlier Return for comparison. */
export function FiguresTable({
  period,
  figures,
  compare,
}: {
  period: string
  figures: ReturnFigures
  compare?: { period: string; figures: ReturnFigures } | null
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="pl-4">Figure</TableHead>
          <TableHead className="text-right">{formatPeriod(period)}</TableHead>
          {compare && <TableHead className="pr-4 text-right text-muted-foreground">{formatPeriod(compare.period)} (last accepted)</TableHead>}
        </TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((row) => (
          <TableRow key={row.label}>
            <TableCell className={row.indent ? "pl-8 text-muted-foreground" : "pl-4"}>{row.label}</TableCell>
            <TableCell className="text-right tabular-nums">{row.value(figures, period)}</TableCell>
            {compare && <TableCell className="pr-4 text-right text-muted-foreground tabular-nums">{row.value(compare.figures, compare.period)}</TableCell>}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
