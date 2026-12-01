import { cn } from "cn"
import type { MetricSpec } from "@/lib/registry"
import type { Effect } from "@/lib/stats/engine"
import { rawClaimed, rawEffect, signed, unit } from "@/lib/format"

type Row = { label: string; effect: Effect | null; kind: "skill" | "placebo" | "alt" }

function niceStep(span: number) {
  const raw = span / 4
  const p = 10 ** Math.floor(Math.log10(raw))
  return [1, 2, 2.5, 5, 10].map((m) => m * p).find((s) => s >= raw)!
}

/**
 * The interval chart the PRD asks for: skill, placebo and no skill on one axis, with the
 * claimed size marked. Drawn in HTML so the labels stay legible at 390px; the numbers
 * themselves are printed in the line items, so the drawing is aria-hidden.
 */
export function ForestPlot({ rows, metric, claimed }: { rows: Row[]; metric: MetricSpec; claimed: number | null }) {
  const shown = rows.filter((r) => r.effect).map((r) => ({ ...r, raw: rawEffect(r.effect!, metric) }))
  const c = rawClaimed(claimed, metric)
  const xs = [0, ...shown.flatMap((r) => [r.raw.lo, r.raw.hi]), ...(c === null ? [] : [c])]
  let min = Math.min(...xs)
  let max = Math.max(...xs)
  const step = niceStep(max - min || 10)
  min = Math.floor(min / step) * step
  max = Math.ceil(max / step) * step
  if (min === max) max = min + step
  const x = (v: number) => `${((v - min) / (max - min)) * 100}%`
  const ticks: number[] = []
  for (let t = min; t <= max + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100)
  const favoursRight = metric.better === "higher"

  return (
    <figure className="mt-5">
      <div aria-hidden="true" className="grid grid-cols-[6.5rem_1fr] gap-x-3 text-[13px] sm:grid-cols-[8rem_1fr]">
        <div className="flex flex-col">
          <div className="h-6" />
          <div className="flex h-8 items-center text-muted-foreground">No skill</div>
          {shown.map((r) => (
            <div key={r.label} className={cn("flex h-8 items-center", r.kind === "skill" ? "font-bold" : "text-muted-foreground")}>
              {r.label}
            </div>
          ))}
        </div>
        <div className="relative">
          <div className="relative h-6">
            {c !== null && (
              <span className="figure absolute top-0 -translate-x-1/2 text-[11px] whitespace-nowrap" style={{ left: x(c) }}>
                claimed {signed(c, 0)}
                {unit(metric)}
              </span>
            )}
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 w-px bg-ink" style={{ left: x(0) }} />
            {c !== null && <span className="absolute inset-y-0 border-l border-dashed border-ink" style={{ left: x(c) }} />}
            <div className="relative h-8">
              <span className="absolute top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 bg-ink" style={{ left: x(0) }} />
            </div>
            {shown.map((r) => (
              <div key={r.label} className="relative h-8">
                <span
                  className={cn("absolute top-1/2 h-0.5 -translate-y-1/2", r.kind === "skill" ? "bg-ink" : "bg-inconclusive")}
                  style={{ left: x(r.raw.lo), width: `calc(${x(r.raw.hi)} - ${x(r.raw.lo)})` }}
                />
                <span
                  className={cn(
                    "absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2",
                    r.kind === "skill" ? "border-ink bg-ink" : "border-inconclusive bg-receipt",
                  )}
                  style={{ left: x(r.raw.est) }}
                />
              </div>
            ))}
          </div>
          <div className="relative mt-1 h-5 border-t border-rule">
            {ticks.map((t) => (
              <span key={t} className="figure absolute top-1 -translate-x-1/2 text-[11px] text-muted-foreground" style={{ left: x(t) }}>
                {signed(t, 0)}
              </span>
            ))}
          </div>
        </div>
      </div>
      <figcaption className="mt-2 flex justify-between gap-4 text-[13px] text-muted-foreground">
        <span>
          Change vs. no skill, {metric.compare === "relative" ? "percent" : "percentage points"}. Dots are estimates, lines
          are adjusted 95% intervals.
        </span>
        <span className="shrink-0 font-bold text-foreground">{favoursRight ? "favours skill →" : "← favours skill"}</span>
      </figcaption>
    </figure>
  )
}
