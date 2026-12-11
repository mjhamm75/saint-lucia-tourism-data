// The shapes the Java API sends and receives. Keep in step with the backend DTOs.

export type Role = "BUSINESS" | "ANALYST"

export type ReturnStatus = "DRAFT" | "SUBMITTED" | "ACCEPTED" | "RETURNED"

/** A Return's status, or NOT_STARTED when the business has not opened one for that month. */
export type FilingStatus = ReturnStatus | "NOT_STARTED"

export const SOURCE_MARKETS = ["USA", "UK", "CANADA", "CARIBBEAN", "OTHER_EUROPE", "REST_OF_WORLD"] as const
export type SourceMarket = (typeof SOURCE_MARKETS)[number]

export const SOURCE_MARKET_LABELS: Record<SourceMarket, string> = {
  USA: "USA",
  UK: "UK",
  CANADA: "Canada",
  CARIBBEAN: "Caribbean",
  OTHER_EUROPE: "Other Europe",
  REST_OF_WORLD: "Rest of World",
}

export const CATEGORIES = {
  HOTEL: "Hotel",
  RESORT: "Resort",
  GUESTHOUSE: "Guesthouse",
  VILLA_APARTMENT: "Villa/Apartment",
} as const
export type Category = keyof typeof CATEGORIES

export const DISTRICTS = {
  ANSE_LA_RAYE: "Anse la Raye",
  CANARIES: "Canaries",
  CASTRIES: "Castries",
  CHOISEUL: "Choiseul",
  DENNERY: "Dennery",
  GROS_ISLET: "Gros Islet",
  LABORIE: "Laborie",
  MICOUD: "Micoud",
  SOUFRIERE: "Soufrière",
  VIEUX_FORT: "Vieux Fort",
} as const
export type District = keyof typeof DISTRICTS

export interface Establishment {
  id: number
  name: string
  category: Category
  categoryLabel: string
  district: District
  districtLabel: string
  rooms: number
}

export interface Me {
  username: string
  displayName: string
  role: Role
  establishment: Establishment | null
}

/** Money is in East Caribbean dollars (XCD). Any figure may be null while the Return is a Draft. */
export interface ReturnFigures {
  roomsAvailable: number | null
  roomNightsSold: number | null
  guestArrivals: number | null
  guestNights: number | null
  arrivalsBySourceMarket: Partial<Record<SourceMarket, number>>
  roomRevenue: number | null
  totalRevenue: number | null
  staffNationals: number | null
  staffNonNationals: number | null
}

export interface ReturnSummary {
  period: string // "2026-11"
  dueDate: string // "2026-12-15"
  status: FilingStatus
  overdue: boolean
  flagged: boolean
  submittedAt: string | null
}

export interface StatusChange {
  fromStatus: ReturnStatus
  toStatus: ReturnStatus
  changedBy: string
  changedAt: string
  reason: string | null
}

export interface ReturnDetail {
  id: number | null
  period: string
  dueDate: string
  status: FilingStatus
  overdue: boolean
  editable: boolean
  establishment: Establishment
  figures: ReturnFigures
  flags: string[]
  submittedAt: string | null
  history: StatusChange[]
  /** The Establishment's most recent Accepted Return before this one, for comparison. */
  previous: { period: string; figures: ReturnFigures } | null
}

export interface RuleViolation {
  field: string
  message: string
}

export interface ReviewQueueItem {
  id: number
  establishment: Establishment
  period: string
  submittedAt: string
  flagCount: number
}

export interface ComplianceRow {
  establishment: Establishment
  status: FilingStatus
  overdue: boolean
  submittedAt: string | null
  returnId: number | null
}

export interface ComplianceReport {
  period: string
  dueDate: string
  counts: Record<FilingStatus | "OVERDUE", number>
  rows: ComplianceRow[]
}

export interface MonthlyStats {
  period: string
  establishmentsReporting: number
  occupancyRate: number // 0..1
  averageDailyRate: number
  revPar: number
  guestArrivals: number
  guestNights: number
  arrivalsBySourceMarket: Record<SourceMarket, number>
  roomRevenue: number
  totalRevenue: number
  staffNationals: number
  staffNonNationals: number
}

export interface StatsFilter {
  district?: District
  category?: Category
}

export interface Metrics {
  occupancyRate: number
  averageDailyRate: number
  revPar: number
}

export interface PerformancePoint {
  period: string
  own: Metrics | null
  benchmark: Metrics | null
  /** e.g. "Guesthouses in Soufrière" or "All of Saint Lucia"; null when no Benchmark can be shown. */
  benchmarkScope: string | null
  benchmarkSize: number
}
