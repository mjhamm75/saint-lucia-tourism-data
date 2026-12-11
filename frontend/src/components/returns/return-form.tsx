"use client"

import { useState } from "react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { api, ApiError } from "@/lib/api"
import { daysInMonth, formatNumber, formatPercent, formatXcd } from "@/lib/format"
import { averageDailyRate, occupancyRate, sumOfSourceMarkets, violations } from "@/lib/rules"
import { cn } from "@/lib/utils"
import { SOURCE_MARKETS, SOURCE_MARKET_LABELS, type ReturnDetail, type ReturnFigures, type RuleViolation } from "@/lib/types"

type NumberField = Exclude<keyof ReturnFigures, "arrivalsBySourceMarket">

/** Text in each input, keyed by field name ("roomRevenue", "arrivals.USA", ...). Kept as text so a half-typed number is not lost. */
type FormText = Record<string, string>

function toText(f: ReturnFigures): FormText {
  const text: FormText = {}
  for (const [key, value] of Object.entries(f)) {
    if (key !== "arrivalsBySourceMarket") text[key] = value === null ? "" : String(value)
  }
  for (const m of SOURCE_MARKETS) text[`arrivals.${m}`] = f.arrivalsBySourceMarket[m]?.toString() ?? ""
  return text
}

function toFigures(text: FormText): ReturnFigures {
  const num = (key: string) => (text[key]?.trim() ? Number(text[key]) : null)
  const arrivals: ReturnFigures["arrivalsBySourceMarket"] = {}
  for (const m of SOURCE_MARKETS) {
    const v = num(`arrivals.${m}`)
    if (v !== null) arrivals[m] = v
  }
  return {
    roomsAvailable: num("roomsAvailable"),
    roomNightsSold: num("roomNightsSold"),
    guestArrivals: num("guestArrivals"),
    guestNights: num("guestNights"),
    arrivalsBySourceMarket: arrivals,
    roomRevenue: num("roomRevenue"),
    totalRevenue: num("totalRevenue"),
    staffNationals: num("staffNationals"),
    staffNonNationals: num("staffNonNationals"),
  }
}

export function ReturnForm({ detail, onChange }: { detail: ReturnDetail; onChange: (d: ReturnDetail) => void }) {
  const [text, setText] = useState<FormText>(() => toText(detail.figures))
  const [problems, setProblems] = useState<RuleViolation[]>([])
  const [busy, setBusy] = useState<"save" | "submit" | null>(null)

  const figures = toFigures(text)
  const period = detail.period
  const days = daysInMonth(period)
  const split = sumOfSourceMarkets(figures)
  const problemFor = (field: string) => problems.find((p) => p.field === field)?.message

  function set(field: string, value: string) {
    setText((t) => ({ ...t, [field]: value }))
    // Clear a field's message as soon as the user edits it.
    setProblems((p) => p.filter((x) => x.field !== field))
  }

  async function save() {
    setBusy("save")
    try {
      onChange(await api.saveDraft(period, figures))
      toast.success("Draft saved")
    } catch (e) {
      toast.error((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  async function submit() {
    // Check in the browser first for quick feedback; the server checks again.
    const local = violations(figures, period)
    if (local.length) {
      setProblems(local)
      toast.error("Please fix the highlighted figures before submitting.")
      return
    }
    setBusy("submit")
    try {
      await api.saveDraft(period, figures)
      onChange(await api.submit(period))
      toast.success("Return submitted to the Ministry")
    } catch (e) {
      if (e instanceof ApiError && e.violations.length) setProblems(e.violations)
      toast.error((e as Error).message)
    } finally {
      setBusy(null)
    }
  }

  const field = (name: NumberField | string, label: string, hint?: string, prefix?: string) => {
    const message = problemFor(name)
    return (
      <div className="space-y-1.5">
        <Label htmlFor={name}>{label}</Label>
        <div className="relative">
          {prefix && <span className="pointer-events-none absolute inset-y-0 left-2.5 flex items-center text-xs text-muted-foreground">{prefix}</span>}
          <Input
            id={name}
            inputMode="decimal"
            type="number"
            min={0}
            step={prefix ? "0.01" : "1"}
            value={text[name] ?? ""}
            onChange={(e) => set(name, e.target.value)}
            aria-invalid={!!message}
            aria-describedby={message ? `${name}-error` : undefined}
            className={cn("tabular-nums", prefix && "pl-11")}
          />
        </div>
        {message ? (
          <p id={`${name}-error`} className="text-xs text-destructive">{message}</p>
        ) : (
          hint && <p className="text-xs text-muted-foreground">{hint}</p>
        )}
      </div>
    )
  }

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <Card>
        <CardHeader>
          <CardTitle>Rooms and guests</CardTitle>
          <CardDescription>For the whole month ({days} days).</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {field("roomsAvailable", "Rooms available", "Rooms you could let this month.")}
          {field(
            "roomNightsSold",
            "Room nights sold",
            figures.roomsAvailable ? `At most ${formatNumber(figures.roomsAvailable * days)} (rooms × ${days} days).` : undefined,
          )}
          {field("guestArrivals", "Guest arrivals", "Guests who checked in this month.")}
          {field("guestNights", "Guest nights", "One guest staying one night counts as 1.")}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Guest arrivals by source market</CardTitle>
          <CardDescription>Where your guests came from. These must add up to total guest arrivals.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">{SOURCE_MARKETS.map((m) => <div key={m}>{field(`arrivals.${m}`, SOURCE_MARKET_LABELS[m])}</div>)}</div>
          <p
            className={cn(
              "rounded-lg px-3 py-2 text-sm tabular-nums",
              figures.guestArrivals !== null && split === figures.guestArrivals ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-muted",
            )}
          >
            Source markets add up to <strong>{formatNumber(split)}</strong> of{" "}
            <strong>{figures.guestArrivals === null ? "—" : formatNumber(figures.guestArrivals)}</strong> guest arrivals.
          </p>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue</CardTitle>
            <CardDescription>In East Caribbean dollars, before tax.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {field("roomRevenue", "Room revenue", "Income from letting rooms only.", "XCD")}
            {field("totalRevenue", "Total revenue", "Rooms, food and drink, activities and everything else.", "XCD")}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Staff</CardTitle>
            <CardDescription>People employed on the last day of the month.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            {field("staffNationals", "Saint Lucian nationals")}
            {field("staffNonNationals", "Non-nationals")}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Check your numbers</CardTitle>
          <CardDescription>Worked out from what you entered.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <div className="text-muted-foreground">Occupancy rate</div>
            <div className="text-lg font-semibold tabular-nums">{figures.roomNightsSold !== null && figures.roomsAvailable ? formatPercent(occupancyRate(figures, period)) : "—"}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Average daily rate</div>
            <div className="text-lg font-semibold tabular-nums">{figures.roomNightsSold && figures.roomRevenue !== null ? formatXcd(averageDailyRate(figures), 2) : "—"}</div>
          </div>
          <div>
            <div className="text-muted-foreground">Average stay</div>
            <div className="text-lg font-semibold tabular-nums">
              {figures.guestArrivals && figures.guestNights !== null ? `${(figures.guestNights / figures.guestArrivals).toFixed(1)} nights` : "—"}
            </div>
          </div>
        </CardContent>
        <CardFooter className="mt-2 justify-end gap-2">
          <Button type="button" variant="outline" onClick={save} disabled={busy !== null}>
            {busy === "save" ? "Saving…" : "Save draft"}
          </Button>
          <Button type="submit" disabled={busy !== null}>
            {busy === "submit" ? "Submitting…" : "Submit to Ministry"}
          </Button>
        </CardFooter>
      </Card>
    </form>
  )
}
