import { AlertTriangle, CheckCircle2, CircleDashed, Clock, PencilLine, Undo2 } from "lucide-react"
import { cn } from "@/lib/utils"
import type { FilingStatus } from "@/lib/types"

// Status always shows an icon and a label, never colour alone.
const STYLES: Record<FilingStatus, { label: string; icon: typeof Clock; className: string }> = {
  NOT_STARTED: { label: "Not started", icon: CircleDashed, className: "border-border text-muted-foreground" },
  DRAFT: { label: "Draft", icon: PencilLine, className: "border-border bg-muted text-foreground" },
  SUBMITTED: { label: "Submitted", icon: Clock, className: "border-sky-200 bg-sky-50 text-sky-800 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-200" },
  ACCEPTED: { label: "Accepted", icon: CheckCircle2, className: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-200" },
  RETURNED: { label: "Returned", icon: Undo2, className: "border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-200" },
}

const pill = "inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap"

export function StatusBadge({ status }: { status: FilingStatus }) {
  const { label, icon: Icon, className } = STYLES[status]
  return (
    <span className={cn(pill, className)}>
      <Icon className="size-3.5" aria-hidden />
      {label}
    </span>
  )
}

export function OverdueBadge() {
  return (
    <span className={cn(pill, "border-red-200 bg-red-50 text-red-800 dark:border-red-900 dark:bg-red-950 dark:text-red-200")}>
      <AlertTriangle className="size-3.5" aria-hidden />
      Overdue
    </span>
  )
}

export function FlagBadge({ count }: { count?: number }) {
  return (
    <span className={cn(pill, "border-amber-300 bg-accent text-accent-foreground")}>
      <AlertTriangle className="size-3.5" aria-hidden />
      {count && count > 1 ? `${count} flags` : "Flagged"}
    </span>
  )
}
