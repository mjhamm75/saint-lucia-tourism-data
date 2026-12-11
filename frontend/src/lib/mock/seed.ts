// Fictional demo data for mock mode. No real hotels, people or figures.
// The Java backend seeds the same kind of data on startup.
import { CATEGORIES, DISTRICTS, SOURCE_MARKETS, type Category, type District, type Establishment, type ReturnFigures, type ReturnStatus, type SourceMarket, type StatusChange } from "../types"
import { addMonths, latestClosedPeriod } from "../periods"
import { daysInMonth } from "../format"
import { flags as flagRules } from "../rules"

export interface MockUser {
  username: string
  displayName: string
  role: "BUSINESS" | "ANALYST"
  establishmentId: number | null
}

export interface MockReturn {
  id: number
  establishmentId: number
  period: string
  status: ReturnStatus
  figures: ReturnFigures
  flags: string[]
  submittedAt: string | null
  history: StatusChange[]
}

const est = (id: number, name: string, category: Category, district: District, rooms: number): Establishment => ({
  id,
  name,
  category,
  categoryLabel: CATEGORIES[category],
  district,
  districtLabel: DISTRICTS[district],
  rooms,
})

export const ESTABLISHMENTS: Establishment[] = [
  est(1, "Blue Heron Bay Resort", "RESORT", "GROS_ISLET", 120),
  est(2, "Frangipani Guesthouse", "GUESTHOUSE", "SOUFRIERE", 8),
  est(3, "Sea Grape Hotel", "HOTEL", "CASTRIES", 64),
  est(4, "Morne Vista Guesthouse", "GUESTHOUSE", "SOUFRIERE", 6),
  est(5, "Coral Garden Resort", "RESORT", "GROS_ISLET", 210),
  est(6, "Breadfruit Hill Villas", "VILLA_APARTMENT", "SOUFRIERE", 14),
  est(7, "Harbour Lantern Hotel", "HOTEL", "CASTRIES", 48),
  est(8, "Kingfisher Cove Resort", "RESORT", "VIEUX_FORT", 150),
  est(9, "Calypso Palms Guesthouse", "GUESTHOUSE", "GROS_ISLET", 10),
  est(10, "Trade Winds Apartments", "VILLA_APARTMENT", "GROS_ISLET", 22),
  est(11, "Sandpiper Guesthouse", "GUESTHOUSE", "VIEUX_FORT", 12),
  est(12, "Cocoa Estate Lodge", "HOTEL", "SOUFRIERE", 30),
  est(13, "Hibiscus Hotel", "HOTEL", "CASTRIES", 80),
  est(14, "Atlantic Breeze Villas", "VILLA_APARTMENT", "DENNERY", 9),
  est(15, "Mango Grove Guesthouse", "GUESTHOUSE", "LABORIE", 7),
  est(16, "Bayside Business Hotel", "HOTEL", "CASTRIES", 56),
]

const slug = (name: string) => name.toLowerCase().split(" ").slice(0, 2).join("")

export const ANALYST: MockUser = {
  username: "analyst",
  displayName: "Ministry Analyst (demo)",
  role: "ANALYST",
  establishmentId: null,
}

export const USERS: MockUser[] = [
  ANALYST,
  ...ESTABLISHMENTS.map((e) => ({
    username: slug(e.name),
    displayName: `${e.name} (demo user)`,
    role: "BUSINESS" as const,
    establishmentId: e.id,
  })),
]

// ---- Figure generation ----

/** A small seeded random generator, so the demo data is the same on every load. */
function random(seed: number) {
  let t = seed
  return () => {
    t += 0x6d2b79f5
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r)
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

/** Peak season is December to April; September and October are the quietest. */
const SEASON = [0.8, 0.84, 0.82, 0.76, 0.62, 0.58, 0.66, 0.68, 0.42, 0.45, 0.6, 0.78]
const RATE: Record<Category, number> = { RESORT: 1350, HOTEL: 620, GUESTHOUSE: 260, VILLA_APARTMENT: 880 }
const STAFF_PER_ROOM: Record<Category, number> = { RESORT: 1.4, HOTEL: 0.9, GUESTHOUSE: 0.35, VILLA_APARTMENT: 0.5 }
const MARKET_SHARE: Record<SourceMarket, number> = {
  USA: 0.38,
  UK: 0.2,
  CANADA: 0.1,
  CARIBBEAN: 0.17,
  OTHER_EUROPE: 0.1,
  REST_OF_WORLD: 0.05,
}

function generateFigures(e: Establishment, period: string, rand: () => number, occupancyFactor = 1, rateFactor = 1): ReturnFigures {
  const month = Number(period.split("-")[1])
  const days = daysInMonth(period)
  const occupancy = Math.min(0.97, SEASON[month - 1] * (0.85 + rand() * 0.3) * occupancyFactor)
  const roomNightsSold = Math.round(e.rooms * days * occupancy)
  const guestNights = Math.round(roomNightsSold * (1.7 + rand() * 0.3))
  const guestArrivals = Math.max(1, Math.round(guestNights / (5 + rand() * 3)))

  const arrivalsBySourceMarket: Partial<Record<SourceMarket, number>> = {}
  let assigned = 0
  SOURCE_MARKETS.forEach((m, i) => {
    if (i === SOURCE_MARKETS.length - 1) {
      arrivalsBySourceMarket[m] = guestArrivals - assigned
    } else {
      const n = Math.round(guestArrivals * MARKET_SHARE[m] * (0.8 + rand() * 0.4))
      const capped = Math.min(n, guestArrivals - assigned)
      arrivalsBySourceMarket[m] = capped
      assigned += capped
    }
  })

  const rate = RATE[e.category] * (0.9 + rand() * 0.2) * (month <= 4 || month === 12 ? 1.15 : 0.95) * rateFactor
  const roomRevenue = Math.round(roomNightsSold * rate)
  const totalRevenue = Math.round(roomRevenue * (1.25 + rand() * 0.35))
  const staff = Math.max(2, Math.round(e.rooms * STAFF_PER_ROOM[e.category] * (0.9 + rand() * 0.15)))
  const staffNonNationals = Math.round(staff * (0.06 + rand() * 0.08))

  return {
    roomsAvailable: e.rooms,
    roomNightsSold,
    guestArrivals,
    guestNights,
    arrivalsBySourceMarket,
    roomRevenue,
    totalRevenue,
    staffNationals: staff - staffNonNationals,
    staffNonNationals,
  }
}

const EMPTY = (rooms: number): ReturnFigures => ({
  roomsAvailable: rooms,
  roomNightsSold: null,
  guestArrivals: null,
  guestNights: null,
  arrivalsBySourceMarket: {},
  roomRevenue: null,
  totalRevenue: null,
  staffNationals: null,
  staffNonNationals: null,
})

/** A time on a given day of the month after the period, as an ISO instant. */
function dayAfter(period: string, day: number, hour = 14): string {
  const [y, m] = addMonths(period, 1).split("-").map(Number)
  return new Date(Date.UTC(y, m - 1, day, hour)).toISOString()
}

export const HISTORY_MONTHS = 18

/**
 * Builds 18 months of Returns. Older months are Accepted; the last two months
 * show every status so each screen has something to look at.
 * Index 0 is last month (not yet due); index 1 is the month before (past its Due Date).
 */
export function buildReturns(today = new Date()): MockReturn[] {
  const latest = latestClosedPeriod(today)
  const returns: MockReturn[] = []
  let id = 1

  const userOf = (e: Establishment) => USERS.find((u) => u.establishmentId === e.id)!.displayName

  for (const e of ESTABLISHMENTS) {
    const rand = random(e.id * 7919)
    for (let i = HISTORY_MONTHS - 1; i >= 0; i--) {
      const period = addMonths(latest, -i)
      const plan = planFor(e.id, i)
      if (plan.status === null) continue

      const figures = plan.empty ? EMPTY(e.rooms) : generateFigures(e, period, rand, plan.occupancyFactor, plan.rateFactor)
      const r: MockReturn = { id: id++, establishmentId: e.id, period, status: "DRAFT", figures, flags: [], submittedAt: null, history: [] }

      if (plan.status !== "DRAFT") {
        r.submittedAt = dayAfter(period, i === 0 ? Math.min(today.getDate(), 6) : 9)
        // Flags are worked out with the real rules, against the last Accepted Return.
        const previous = returns.filter((x) => x.establishmentId === e.id && x.status === "ACCEPTED").at(-1)
        r.flags = flagRules(figures, period, previous ? { period: previous.period, figures: previous.figures } : null)
        r.history.push({ fromStatus: "DRAFT", toStatus: "SUBMITTED", changedBy: userOf(e), changedAt: r.submittedAt, reason: null })
      }
      if (plan.status === "ACCEPTED" || plan.reopened) {
        r.history.push({ fromStatus: "SUBMITTED", toStatus: "ACCEPTED", changedBy: ANALYST.displayName, changedAt: dayAfter(period, 12, 10), reason: null })
      }
      if (plan.reopened) {
        r.history.push({ fromStatus: "ACCEPTED", toStatus: "RETURNED", changedBy: ANALYST.displayName, changedAt: dayAfter(period, 20, 11), reason: plan.reason! })
      } else if (plan.status === "RETURNED") {
        r.history.push({ fromStatus: "SUBMITTED", toStatus: "RETURNED", changedBy: ANALYST.displayName, changedAt: dayAfter(period, 11, 9), reason: plan.reason! })
      }
      r.status = plan.status
      returns.push(r)
    }
  }
  return returns
}

interface Plan {
  status: ReturnStatus | null // null = never started
  empty?: boolean
  occupancyFactor?: number
  rateFactor?: number
  reason?: string
  reopened?: boolean
}

function planFor(establishmentId: number, monthsAgo: number): Plan {
  if (monthsAgo === 0) {
    switch (establishmentId) {
      case 1:
      case 7:
      case 13:
      case 16:
        return { status: "SUBMITTED" }
      case 5:
        return { status: "SUBMITTED", occupancyFactor: 1.7 } // big jump in occupancy, so it gets Flagged
      case 6:
      case 12:
        return { status: "ACCEPTED" }
      case 2:
      case 10:
        return { status: "DRAFT", empty: true }
      default:
        return { status: null } // includes Sea Grape Hotel (3), so the demo Business User has a Return to file
    }
  }
  if (monthsAgo === 1) {
    switch (establishmentId) {
      case 9:
        return { status: null } // overdue, never started
      case 15:
        return { status: "DRAFT", empty: true } // overdue draft
      case 4:
        return { status: "RETURNED", reason: "Total revenue looks like it was entered in US dollars. Please re-enter it in XCD." }
      case 8:
        return { status: "SUBMITTED", rateFactor: 2.1 } // big jump in room rate, so it gets Flagged
      default:
        return { status: "ACCEPTED" }
    }
  }
  if (monthsAgo === 4 && establishmentId === 13) {
    return { status: "RETURNED", reopened: true, reason: "Hotel reported that staff numbers included a sister property. Please correct them." }
  }
  return { status: "ACCEPTED" }
}
