import { cn } from "cn"
import type { Verdict } from "@/lib/registry"
import { VERDICT_LABEL } from "@/lib/verdict"

const INK: Record<Verdict, string> = {
  holds: "text-holds",
  partial: "text-partial",
  not_supported: "text-not-supported",
  inconclusive: "text-inconclusive",
  harmful: "bg-harmful text-primary-foreground",
}

/** Small deterministic tilt from the seed, so a page of stamps doesn't look cloned. */
function tilt(seed: string) {
  let h = 0
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) | 0
  return -2 - (Math.abs(h) % 21) / 10
}

export function Stamp({
  verdict,
  seed,
  size = "lg",
  simulated,
  press,
  className,
}: {
  verdict: Verdict
  seed: string
  size?: "lg" | "sm"
  simulated?: boolean
  /** Index in the page's press sequence; omit for a stamp that is simply there. */
  press?: number
  className?: string
}) {
  return (
    <span
      className={cn("inline-block shrink-0", press !== undefined && "stamp-press", className)}
      style={{ rotate: `${tilt(seed)}deg`, ...(press !== undefined ? ({ "--i": press } as React.CSSProperties) : {}) }}
    >
      <span
        className={cn(
          verdict !== "harmful" && "stamp-ink",
          "font-stamp inline-flex flex-col items-center rounded-md border-2 border-current text-center leading-none font-extrabold uppercase",
          size === "lg" ? "px-3 py-1.5 text-[18px] tracking-[0.03em]" : "px-1.5 py-1 text-[16px] tracking-[0.02em]",
          verdict === "harmful" && "border-harmful",
          INK[verdict],
        )}
      >
        {VERDICT_LABEL[verdict]}
        {simulated && size === "lg" && (
          <span className="mt-1 text-[12px] font-bold normal-case" style={{ fontVariationSettings: '"wdth" 100' }}>
            simulated
          </span>
        )}
      </span>
    </span>
  )
}

/** One shared filter for the uneven-ink look, referenced by .stamp-ink. Rendered once in the layout. */
export function InkFilter() {
  return (
    <svg width="0" height="0" aria-hidden="true" className="absolute">
      <filter id="ink" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
        <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 6.1" result="specks" />
        <feComposite in="SourceGraphic" in2="specks" operator="in" />
      </filter>
    </svg>
  )
}
