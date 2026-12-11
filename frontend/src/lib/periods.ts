// Reporting Period helpers. The backend is the authority; these mirror its rules for display.
import type { FilingStatus } from "./types"

export function toPeriod(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`
}

export function addMonths(period: string, months: number): string {
  const [year, month] = period.split("-").map(Number)
  const d = new Date(year, month - 1 + months, 1)
  return toPeriod(d)
}

/** Last month: the most recent month that can be filed. */
export function latestClosedPeriod(today = new Date()): string {
  return addMonths(toPeriod(today), -1)
}

/** The 15th of the month after the Reporting Period, as "YYYY-MM-DD". */
export function dueDate(period: string): string {
  return `${addMonths(period, 1)}-15`
}

export function isOverdue(period: string, status: FilingStatus, today = new Date()): boolean {
  const notSubmitted = status === "NOT_STARTED" || status === "DRAFT"
  const todayIso = `${toPeriod(today)}-${String(today.getDate()).padStart(2, "0")}`
  return notSubmitted && todayIso > dueDate(period)
}

/** The last `count` closed periods, newest first. */
export function recentPeriods(count: number, today = new Date()): string[] {
  const latest = latestClosedPeriod(today)
  return Array.from({ length: count }, (_, i) => addMonths(latest, -i))
}
