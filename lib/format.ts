import type { MetricSpec } from "@/lib/registry"
import type { Effect } from "@/lib/stats/engine"

const MINUS = "\u2212"

export function signed(n: number, digits = 1) {
  const v = Math.abs(n) < 0.05 && digits === 1 ? 0 : n
  const s = Math.abs(v).toFixed(digits)
  return v > 0 ? `+${s}` : v < 0 ? `${MINUS}${s}` : s
}

export const unit = (m: Pick<MetricSpec, "compare">) => (m.compare === "relative" ? "%" : " pts")

/**
 * The engine orients every effect so positive means "in the claim's direction".
 * People read raw changes ("−41% output tokens"), so the page prints the raw sign and the
 * plot marks which side favours the skill.
 */
export function rawEffect(e: Pick<Effect, "est" | "lo" | "hi">, m: Pick<MetricSpec, "better">) {
  return m.better === "lower" ? { est: -e.est, lo: -e.hi, hi: -e.lo } : { est: e.est, lo: e.lo, hi: e.hi }
}

export const rawClaimed = (claimed: number | null, m: Pick<MetricSpec, "better">) =>
  claimed === null ? null : m.better === "lower" ? -claimed : claimed

export function effectText(e: Pick<Effect, "est" | "lo" | "hi">, m: Pick<MetricSpec, "better" | "compare">) {
  const r = rawEffect(e, m)
  return { est: `${signed(r.est)}${unit(m)}`, ci: `${signed(r.lo)} to ${signed(r.hi)}` }
}

/**
 * A guard's line. One decimal can round a failing −5.04 to "−5.0", which reads as inside a
 * "more than 5" limit, or an interval end of −0.04 to "−0.0"; near either edge, print more digits until it clears.
 */
export function guardText(e: Pick<Effect, "est" | "lo" | "hi">, m: Pick<MetricSpec, "better" | "compare">, limit: number) {
  const r = rawEffect(e, m)
  const onEdge = (d: number) =>
    [r.est, r.lo, r.hi].some((x) =>
      [limit, 0].some((edge) => Number(Math.abs(x).toFixed(d)) === edge && Math.abs(Math.abs(x) - edge) > 1e-9),
    )
  let d = 1
  while (d < 3 && onEdge(d)) d++
  return { est: `${signed(r.est, d)}${unit(m)}`, ci: `${signed(r.lo, d)} to ${signed(r.hi, d)}` }
}

export const usd = (micro: number) => {
  const d = micro / 1_000_000
  return d < 1 ? `$${d.toFixed(3)}` : `$${d.toFixed(2)}`
}

export const tokens = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(1)}k` : Math.round(n).toString())

export const pct = (x: number | null, digits = 0) => (x === null ? "n/a" : `${(x * 100).toFixed(digits)}%`)

export const minutes = (ms: number) => `${(ms / 60000).toFixed(1)} min`
