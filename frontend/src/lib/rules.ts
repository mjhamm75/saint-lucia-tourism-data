// The hard rules for a Return, mirrored from the Java ReturnRules class so the form can
// warn the Business User as they type. The backend checks again on submit and has the final say.
import { daysInMonth } from "./format"
import { SOURCE_MARKETS, type ReturnFigures, type RuleViolation } from "./types"

const NUMBER_FIELDS = [
  "roomsAvailable",
  "roomNightsSold",
  "guestArrivals",
  "guestNights",
  "roomRevenue",
  "totalRevenue",
  "staffNationals",
  "staffNonNationals",
] as const

export function sumOfSourceMarkets(f: ReturnFigures): number {
  return SOURCE_MARKETS.reduce((sum, m) => sum + (f.arrivalsBySourceMarket[m] ?? 0), 0)
}

export function violations(f: ReturnFigures, period: string): RuleViolation[] {
  const problems: RuleViolation[] = []
  const required: [string, number | null | undefined][] = [
    ...NUMBER_FIELDS.map((field) => [field, f[field]] as [string, number | null]),
    ...SOURCE_MARKETS.map((m) => [`arrivals.${m}`, f.arrivalsBySourceMarket[m]] as [string, number | undefined]),
  ]
  for (const [field, value] of required) {
    if (value === null || value === undefined) problems.push({ field, message: "This figure is required." })
    else if (value < 0) problems.push({ field, message: "This figure cannot be negative." })
  }
  if (problems.length > 0) return problems

  const days = daysInMonth(period)
  const capacity = f.roomsAvailable! * days
  if (f.roomsAvailable! < 1) problems.push({ field: "roomsAvailable", message: "Rooms available must be at least 1." })
  if (f.roomNightsSold! > capacity)
    problems.push({
      field: "roomNightsSold",
      message: `Room nights sold (${f.roomNightsSold}) cannot be more than rooms available × ${days} days (${capacity}).`,
    })
  const split = sumOfSourceMarkets(f)
  if (split !== f.guestArrivals)
    problems.push({
      field: "guestArrivals",
      message: `Guest arrivals by source market add up to ${split}, but total guest arrivals is ${f.guestArrivals}.`,
    })
  if (f.roomRevenue! > f.totalRevenue!)
    problems.push({ field: "roomRevenue", message: "Room revenue cannot be more than total revenue." })
  return problems
}

export function occupancyRate(f: ReturnFigures, period: string): number {
  const capacity = (f.roomsAvailable ?? 0) * daysInMonth(period)
  return capacity === 0 ? 0 : (f.roomNightsSold ?? 0) / capacity
}

export function averageDailyRate(f: ReturnFigures): number {
  return f.roomNightsSold ? (f.roomRevenue ?? 0) / f.roomNightsSold : 0
}

/** Warnings for the Analyst. Only meaningful for figures with no violations. */
export function flags(f: ReturnFigures, period: string, previous: { period: string; figures: ReturnFigures } | null): string[] {
  const result: string[] = []
  if (f.guestNights! < f.guestArrivals!)
    result.push(
      `Guest nights (${f.guestNights}) are lower than guest arrivals (${f.guestArrivals}), so some guests stayed no nights.`,
    )
  if (previous) {
    const now = occupancyRate(f, period) * 100
    const before = occupancyRate(previous.figures, previous.period) * 100
    if (Math.abs(now - before) > 30)
      result.push(`Occupancy moved from ${before.toFixed(0)}% to ${now.toFixed(0)}% since the last accepted return.`)
    const rateNow = averageDailyRate(f)
    const rateBefore = averageDailyRate(previous.figures)
    if (rateBefore > 0 && Math.abs(rateNow - rateBefore) / rateBefore > 0.5)
      result.push(
        `Average daily rate moved from XCD ${rateBefore.toFixed(2)} to XCD ${rateNow.toFixed(2)} since the last accepted return.`,
      )
  }
  return result
}
