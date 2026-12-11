// Every call the frontend makes to the backend goes through `api`.
// With NEXT_PUBLIC_USE_MOCKS=true it uses in-browser mock data instead, so the
// screens can be looked at without the Java backend running.
import { ApiError } from "./api-error"
import { mockApi } from "./mock/mock-api"
import type {
  ComplianceReport,
  Establishment,
  Me,
  MonthlyStats,
  PerformancePoint,
  ReturnDetail,
  ReturnFigures,
  ReturnSummary,
  ReviewQueueItem,
  StatsFilter,
} from "./types"

export interface Api {
  login(username: string, password: string): Promise<void>
  logout(): Promise<void>
  me(): Promise<Me | null>

  // Business User
  myReturns(): Promise<ReturnSummary[]>
  myReturn(period: string): Promise<ReturnDetail>
  saveDraft(period: string, figures: ReturnFigures): Promise<ReturnDetail>
  submit(period: string): Promise<ReturnDetail>
  myPerformance(): Promise<PerformancePoint[]>

  // Ministry Analyst
  reviewQueue(): Promise<ReviewQueueItem[]>
  getReturn(id: number): Promise<ReturnDetail>
  accept(id: number): Promise<ReturnDetail>
  sendBack(id: number, reason: string): Promise<ReturnDetail>
  reopen(id: number, reason: string): Promise<ReturnDetail>
  compliance(period?: string): Promise<ComplianceReport>
  stats(filter: StatsFilter): Promise<MonthlyStats[]>
  establishments(): Promise<Establishment[]>
  exportCsv(): Promise<string>
}

function csrfToken(): string {
  const match = document.cookie.match(/(?:^|; )XSRF-TOKEN=([^;]*)/)
  return match ? decodeURIComponent(match[1]) : ""
}

async function request<T>(method: string, path: string, body?: unknown, asText = false): Promise<T> {
  const headers: Record<string, string> = { "X-XSRF-TOKEN": csrfToken() }
  let payload: BodyInit | undefined
  if (body instanceof URLSearchParams) {
    payload = body
  } else if (body !== undefined) {
    headers["Content-Type"] = "application/json"
    payload = JSON.stringify(body)
  }
  const res = await fetch(path, { method, headers, body: payload, credentials: "same-origin" })
  if (!res.ok) {
    const error = await res.json().catch(() => ({}))
    throw new ApiError(error.message ?? `Request failed (${res.status})`, res.status, error.violations ?? [])
  }
  if (res.status === 204) return undefined as T
  return (asText ? res.text() : res.json()) as Promise<T>
}

const query = (filter: StatsFilter) => {
  const params = new URLSearchParams()
  if (filter.district) params.set("district", filter.district)
  if (filter.category) params.set("category", filter.category)
  const s = params.toString()
  return s ? `?${s}` : ""
}

const httpApi: Api = {
  async login(username, password) {
    await request("GET", "/api/auth/csrf") // makes the backend set the XSRF-TOKEN cookie
    try {
      await request("POST", "/api/auth/login", new URLSearchParams({ username, password }))
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) throw new ApiError("Wrong username or password.", 401)
      throw e
    }
  },
  logout: () => request("POST", "/api/auth/logout"),
  async me() {
    try {
      return await request<Me>("GET", "/api/me")
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) return null
      throw e
    }
  },
  myReturns: () => request("GET", "/api/my/returns"),
  myReturn: (period) => request("GET", `/api/my/returns/${period}`),
  saveDraft: (period, figures) => request("PUT", `/api/my/returns/${period}`, figures),
  submit: (period) => request("POST", `/api/my/returns/${period}/submit`),
  myPerformance: () => request("GET", "/api/my/performance"),
  reviewQueue: () => request("GET", "/api/returns/queue"),
  getReturn: (id) => request("GET", `/api/returns/${id}`),
  accept: (id) => request("POST", `/api/returns/${id}/accept`),
  sendBack: (id, reason) => request("POST", `/api/returns/${id}/send-back`, { reason }),
  reopen: (id, reason) => request("POST", `/api/returns/${id}/reopen`, { reason }),
  compliance: (period) => request("GET", `/api/compliance${period ? `?period=${period}` : ""}`),
  stats: (filter) => request("GET", `/api/stats${query(filter)}`),
  establishments: () => request("GET", "/api/establishments"),
  exportCsv: () => request("GET", "/api/export/returns.csv", undefined, true),
}

export const USING_MOCKS = process.env.NEXT_PUBLIC_USE_MOCKS === "true"

export const api: Api = USING_MOCKS ? mockApi : httpApi

export { ApiError }
