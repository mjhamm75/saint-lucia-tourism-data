import { cn } from "@/lib/utils"

/** A simple mark inspired by the flag's colours: two peaks over the sea. Not an official emblem. */
export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("size-8", className)} aria-hidden>
      <rect width="48" height="48" rx="12" className="fill-primary" />
      <path d="M12 36 L21 14 L27 28 L30 20 L37 36 Z" fill="#fcd116" />
      <path d="M12 36 L21 14 L25 24 L20 36 Z" fill="#111827" opacity="0.85" />
      <rect x="10" y="35" width="28" height="3" rx="1.5" fill="white" />
    </svg>
  )
}
