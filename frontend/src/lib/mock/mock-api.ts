// An in-browser stand-in for the Java API (NEXT_PUBLIC_USE_MOCKS=true).
// It keeps its data in memory, so changes last until the page is reloaded.
import type { Api } from "../api"
import { ApiError } from "../api-error"
import { addMonths, dueDate, isOverdue, latestClosedPeriod, recentPeriods } from "../periods"
import { flags as flagRules, violations } from "../rules"
import type { ComplianceReport, Establishment, FilingStatus, Me, PerformancePoint, ReturnDetail, ReturnFigures, ReturnSummary } from "../types"
import { aggregate, metrics } from "./aggregate"
import { buildReturns, ESTABLISHMENTS, HISTORY_MONTHS, USERS, type MockReturn, type MockUser } from "./seed"

const SESSION_KEY = "mock-user"
let returns: MockReturn[] | null = null
let nextId = 10_000

const data = () => (returns ??= buildReturns())
const wait = <T,>(value: T) => new Promise<T>((resolve) => setTimeout(() => resolve(value), 120))

function currentUser(): MockUser {
  const username = typeof window === "undefined" ? null : localStorage.getItem(SESSION_KEY)
  const user = USERS.find((u) => u.username === username)
  if (!user) throw new ApiError("Not logged in", 401)
  return user
}

function requireRole(role: MockUser["role"]): MockUser {
  const user = currentUser()
  if (user.role !== role) throw new ApiError("Forbidden", 403)
  return user
}

const establishment = (id: number) => ESTABLISHMENTS.find((e) => e.id === id)!

function previousAccepted(r: { establishmentId: number; period: string }) {
  const prev = data()
    .filter((x) => x.establishmentId === r.establishmentId && x.status === "ACCEPTED" && x.period < r.period)
    .sort((a, b) => b.period.localeCompare(a.period))[0]
  return prev ? { period: prev.period, figures: prev.figures } : null
}

function toDetail(r: MockReturn, viewer: MockUser): ReturnDetail {
  return {
    id: r.id,
    period: r.period,
    dueDate: dueDate(r.period),
    status: r.status,
    overdue: isOverdue(r.period, r.status),
    editable: viewer.role === "BUSINESS" && (r.status === "DRAFT" || r.status === "RETURNED"),
    establishment: establishment(r.establishmentId),
    figures: structuredClone(r.figures),
    flags: [...r.flags],
    submittedAt: r.submittedAt,
    history: [...r.history],
    previous: previousAccepted(r),
  }
}

function emptyDetail(e: Establishment, period: string): ReturnDetail {
  return {
    id: null,
    period,
    dueDate: dueDate(period),
    status: "NOT_STARTED",
    overdue: isOverdue(period, "NOT_STARTED"),
    editable: true,
    establishment: e,
    figures: {
      roomsAvailable: e.rooms,
      roomNightsSold: null,
      guestArrivals: null,
      guestNights: null,
      arrivalsBySourceMarket: {},
      roomRevenue: null,
      totalRevenue: null,
      staffNationals: null,
      staffNonNationals: null,
    },
    flags: [],
    submittedAt: null,
    history: [],
    previous: previousAccepted({ establishmentId: e.id, period }),
  }
}

function checkPeriodIsOpen(period: string) {
  if (period > latestClosedPeriod()) throw new ApiError("A return can only be filed once its month has ended.", 400)
}

function myReturnFor(user: MockUser, period: string) {
  return data().find((r) => r.establishmentId === user.establishmentId && r.period === period)
}

function findReturn(id: number) {
  const r = data().find((x) => x.id === id)
  if (!r) throw new ApiError("Return not found", 404)
  return r
}

function requireStatus(r: MockReturn, status: MockReturn["status"], action: string) {
  if (r.status !== status) throw new ApiError(`Only a ${status} return can be ${action}; this one is ${r.status}.`, 409)
}

function requireReason(reason: string) {
  if (!reason.trim()) throw new ApiError("A reason is required.", 400)
  return reason.trim()
}

const nowIso = () => new Date().toISOString()

export const mockApi: Api = {
  async login(username) {
    const user = USERS.find((u) => u.username === username.trim().toLowerCase())
    if (!user) throw new ApiError("Wrong username or password.", 401)
    localStorage.setItem(SESSION_KEY, user.username)
    await wait(undefined)
  },

  async logout() {
    localStorage.removeItem(SESSION_KEY)
  },

  async me(): Promise<Me | null> {
    try {
      const u = currentUser()
      return wait({
        username: u.username,
        displayName: u.displayName,
        role: u.role,
        establishment: u.establishmentId ? establishment(u.establishmentId) : null,
      })
    } catch {
      return null
    }
  },

  async myReturns(): Promise<ReturnSummary[]> {
    const user = requireRole("BUSINESS")
    const periods = new Set(recentPeriods(12))
    data()
      .filter((r) => r.establishmentId === user.establishmentId)
      .forEach((r) => periods.add(r.period))
    const list = [...periods]
      .sort((a, b) => b.localeCompare(a))
      .slice(0, 12)
      .map((period) => {
        const r = myReturnFor(user, period)
        const status: FilingStatus = r?.status ?? "NOT_STARTED"
        return {
          period,
          dueDate: dueDate(period),
          status,
          overdue: isOverdue(period, status),
          flagged: (r?.flags.length ?? 0) > 0,
          submittedAt: r?.submittedAt ?? null,
        }
      })
    return wait(list)
  },

  async myReturn(period) {
    const user = requireRole("BUSINESS")
    checkPeriodIsOpen(period)
    const r = myReturnFor(user, period)
    return wait(r ? toDetail(r, user) : emptyDetail(establishment(user.establishmentId!), period))
  },

  async saveDraft(period, figures: ReturnFigures) {
    const user = requireRole("BUSINESS")
    checkPeriodIsOpen(period)
    let r = myReturnFor(user, period)
    if (!r) {
      r = { id: nextId++, establishmentId: user.establishmentId!, period, status: "DRAFT", figures, flags: [], submittedAt: null, history: [] }
      data().push(r)
    }
    if (r.status !== "DRAFT" && r.status !== "RETURNED") throw new ApiError(`A ${r.status} return cannot be changed.`, 409)
    r.figures = structuredClone(figures)
    return wait(toDetail(r, user))
  },

  async submit(period) {
    const user = requireRole("BUSINESS")
    const r = myReturnFor(user, period)
    if (!r) throw new ApiError("Save the return before submitting it.", 404)
    if (r.status !== "DRAFT" && r.status !== "RETURNED") throw new ApiError("Only a draft or returned return can be submitted.", 409)
    const problems = violations(r.figures, period)
    if (problems.length) throw new ApiError("Please fix the highlighted figures before submitting.", 422, problems)
    r.flags = flagRules(r.figures, period, previousAccepted(r))
    r.submittedAt = nowIso()
    r.history.push({ fromStatus: r.status, toStatus: "SUBMITTED", changedBy: user.displayName, changedAt: r.submittedAt, reason: null })
    r.status = "SUBMITTED"
    return wait(toDetail(r, user))
  },

  async myPerformance(): Promise<PerformancePoint[]> {
    const user = requireRole("BUSINESS")
    const me = establishment(user.establishmentId!)
    const points = recentPeriods(12)
      .reverse()
      .map((period) => {
        const accepted = data().filter((r) => r.period === period && r.status === "ACCEPTED")
        const own = accepted.find((r) => r.establishmentId === me.id)
        const others = accepted.filter((r) => r.establishmentId !== me.id)
        const peers = others.filter((r) => {
          const e = establishment(r.establishmentId)
          return e.category === me.category && e.district === me.district
        })
        let group: MockReturn[] = []
        let scope: string | null = null
        if (peers.length >= 3) {
          group = peers
          scope = `${me.categoryLabel}s in ${me.districtLabel}`
        } else if (others.length >= 3) {
          group = others
          scope = "All of Saint Lucia"
        }
        return {
          period,
          own: own ? metrics(period, [own]) : null,
          benchmark: group.length ? metrics(period, group) : null,
          benchmarkScope: scope,
          benchmarkSize: group.length,
        }
      })
    return wait(points)
  },

  async reviewQueue() {
    requireRole("ANALYST")
    const queue = data()
      .filter((r) => r.status === "SUBMITTED")
      .sort((a, b) => b.flags.length - a.flags.length || (a.submittedAt ?? "").localeCompare(b.submittedAt ?? ""))
      .map((r) => ({ id: r.id, establishment: establishment(r.establishmentId), period: r.period, submittedAt: r.submittedAt!, flagCount: r.flags.length }))
    return wait(queue)
  },

  async getReturn(id) {
    const user = requireRole("ANALYST")
    return wait(toDetail(findReturn(id), user))
  },

  async accept(id) {
    const user = requireRole("ANALYST")
    const r = findReturn(id)
    requireStatus(r, "SUBMITTED", "accepted")
    r.history.push({ fromStatus: "SUBMITTED", toStatus: "ACCEPTED", changedBy: user.displayName, changedAt: nowIso(), reason: null })
    r.status = "ACCEPTED"
    return wait(toDetail(r, user))
  },

  async sendBack(id, reason) {
    const user = requireRole("ANALYST")
    const r = findReturn(id)
    requireStatus(r, "SUBMITTED", "sent back")
    r.history.push({ fromStatus: "SUBMITTED", toStatus: "RETURNED", changedBy: user.displayName, changedAt: nowIso(), reason: requireReason(reason) })
    r.status = "RETURNED"
    return wait(toDetail(r, user))
  },

  async reopen(id, reason) {
    const user = requireRole("ANALYST")
    const r = findReturn(id)
    requireStatus(r, "ACCEPTED", "reopened")
    r.history.push({ fromStatus: "ACCEPTED", toStatus: "RETURNED", changedBy: user.displayName, changedAt: nowIso(), reason: requireReason(reason) })
    r.status = "RETURNED"
    return wait(toDetail(r, user))
  },

  async compliance(period = latestClosedPeriod()): Promise<ComplianceReport> {
    requireRole("ANALYST")
    const rows = ESTABLISHMENTS.map((e) => {
      const r = data().find((x) => x.establishmentId === e.id && x.period === period)
      const status: FilingStatus = r?.status ?? "NOT_STARTED"
      return { establishment: e, status, overdue: isOverdue(period, status), submittedAt: r?.submittedAt ?? null, returnId: r?.id ?? null }
    })
    const counts = { NOT_STARTED: 0, DRAFT: 0, SUBMITTED: 0, ACCEPTED: 0, RETURNED: 0, OVERDUE: 0 }
    rows.forEach((row) => {
      counts[row.status]++
      if (row.overdue) counts.OVERDUE++
    })
    return wait({ period, dueDate: dueDate(period), counts, rows })
  },

  async stats(filter) {
    requireRole("ANALYST")
    const latest = latestClosedPeriod()
    const series = Array.from({ length: HISTORY_MONTHS }, (_, i) => addMonths(latest, i - HISTORY_MONTHS + 1))
      .map((period) => {
        const accepted = data().filter((r) => {
          if (r.period !== period || r.status !== "ACCEPTED") return false
          const e = establishment(r.establishmentId)
          return (!filter.district || e.district === filter.district) && (!filter.category || e.category === filter.category)
        })
        return accepted.length ? aggregate(period, accepted) : null
      })
      .filter((s) => s !== null)
    return wait(series)
  },

  async establishments() {
    requireRole("ANALYST")
    return wait([...ESTABLISHMENTS].sort((a, b) => a.name.localeCompare(b.name)))
  },

  async exportCsv() {
    requireRole("ANALYST")
    const header = "establishment,category,district,period,rooms_available,room_nights_sold,guest_arrivals,guest_nights,room_revenue_xcd,total_revenue_xcd,staff_nationals,staff_non_nationals"
    const lines = data()
      .filter((r) => r.status === "ACCEPTED")
      .sort((a, b) => a.period.localeCompare(b.period) || a.establishmentId - b.establishmentId)
      .map((r) => {
        const e = establishment(r.establishmentId)
        const f = r.figures
        return [`"${e.name}"`, e.category, e.district, r.period, f.roomsAvailable, f.roomNightsSold, f.guestArrivals, f.guestNights, f.roomRevenue, f.totalRevenue, f.staffNationals, f.staffNonNationals].join(",")
      })
    return wait([header, ...lines].join("\n"))
  },
}

