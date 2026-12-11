// Turns Accepted Returns into statistics, the same way the Java StatsService does.
import { daysInMonth } from "../format"
import { SOURCE_MARKETS, type Metrics, type MonthlyStats, type SourceMarket } from "../types"
import type { MockReturn } from "./seed"

export function aggregate(period: string, returns: MockReturn[]): MonthlyStats {
  const days = daysInMonth(period)
  let available = 0
  const s: MonthlyStats = {
    period,
    establishmentsReporting: returns.length,
    occupancyRate: 0,
    averageDailyRate: 0,
    revPar: 0,
    guestArrivals: 0,
    guestNights: 0,
    arrivalsBySourceMarket: Object.fromEntries(SOURCE_MARKETS.map((m) => [m, 0])) as Record<SourceMarket, number>,
    roomRevenue: 0,
    totalRevenue: 0,
    staffNationals: 0,
    staffNonNationals: 0,
  }
  let sold = 0
  for (const r of returns) {
    const f = r.figures
    available += f.roomsAvailable! * days
    sold += f.roomNightsSold!
    s.guestArrivals += f.guestArrivals!
    s.guestNights += f.guestNights!
    s.roomRevenue += f.roomRevenue!
    s.totalRevenue += f.totalRevenue!
    s.staffNationals += f.staffNationals!
    s.staffNonNationals += f.staffNonNationals!
    for (const m of SOURCE_MARKETS) s.arrivalsBySourceMarket[m] += f.arrivalsBySourceMarket[m] ?? 0
  }
  s.occupancyRate = available ? sold / available : 0
  s.averageDailyRate = sold ? s.roomRevenue / sold : 0
  s.revPar = available ? s.roomRevenue / available : 0
  return s
}

export function metrics(period: string, returns: MockReturn[]): Metrics {
  const s = aggregate(period, returns)
  return { occupancyRate: s.occupancyRate, averageDailyRate: s.averageDailyRate, revPar: s.revPar }
}
