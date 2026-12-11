const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" })
const shortMonthFormat = new Intl.DateTimeFormat("en-GB", { month: "short", year: "2-digit", timeZone: "UTC" })
const dateFormat = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
})

function periodToDate(period: string) {
  const [year, month] = period.split("-").map(Number)
  return new Date(Date.UTC(year, month - 1, 1))
}

/** "2026-11" → "November 2026" */
export const formatPeriod = (period: string) => monthFormat.format(periodToDate(period))

/** "2026-11" → "Nov 26", for chart axes */
export const formatPeriodShort = (period: string) => shortMonthFormat.format(periodToDate(period))

/** "2026-12-15" → "15 Dec 2026" */
export const formatDate = (date: string) => dateFormat.format(new Date(date + "T00:00:00Z"))

export const formatDateTime = (instant: string) => dateTimeFormat.format(new Date(instant))

export const formatXcd = (amount: number, digits = 0) =>
  "XCD " + amount.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits })

export const formatPercent = (share: number) => `${(share * 100).toFixed(1)}%`

export const formatNumber = (n: number) => n.toLocaleString("en-US")

export const daysInMonth = (period: string) => {
  const [year, month] = period.split("-").map(Number)
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}
